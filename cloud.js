/* =========================================================
   Estudio · cuenta en la nube (Firebase: inicio de sesión con Google
   + Firestore). Sincroniza todo lo que las apps guardan en el navegador
   (claves «cromateca.*» y «estudio.*»), salvo cachés.
   Sin configuración (firebase-config.js con null) no hace nada.
   ========================================================= */
(function(){
  /* En la app de escritorio (Tauri), Google no permite iniciar sesión dentro de la
     ventana: se inicia en el navegador del sistema (conectar.html) y la sesión llega
     a la app cifrada con una clave que solo viaja en el enlace (nunca a la red). */
  const DESKTOP=location.protocol==='tauri:'||location.hostname==='tauri.localhost'||!!window.__TAURI_INTERNALS__;
  window.IS_DESKTOP=DESKTOP;
  window.PUBLIC_URL='https://asinsilve04.github.io/Estudio/';
  const CFG=window.FIREBASE_CONFIG;
  /* Abrir enlaces en el navegador del sistema (escritorio) o en una pestaña nueva (web) */
  function openExternal(url){const op=window.__TAURI__&&window.__TAURI__.opener;if(DESKTOP&&op&&op.openUrl)return op.openUrl(url);window.open(url,'_blank','noopener');}
  window.openExternal=openExternal;
  if(DESKTOP)document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
    if(/^(https?:|mailto:)/i.test(h)&&!h.startsWith(location.origin)){e.preventDefault();openExternal(h);}},true);
  const SDK='https://www.gstatic.com/firebasejs/10.14.1/';
  const META_KEY='estudio.sync';
  const SKIP=new Set(['cromateca.lib','cromateca.remote',META_KEY]);
  const syncable=k=>typeof k==='string'&&(k.startsWith('cromateca.')||k.startsWith('estudio.'))&&!SKIP.has(k);
  const CHUNK=700000; /* Firestore admite documentos de hasta 1 MiB */

  const LS=window.localStorage,proto=Storage.prototype,rawSet=proto.setItem,rawRemove=proto.removeItem;
  const readMeta=()=>{try{return JSON.parse(LS.getItem(META_KEY)||'{}');}catch(e){return{};}};
  let meta=readMeta();meta.t=meta.t||{};
  const saveMeta=()=>{try{rawSet.call(LS,META_KEY,JSON.stringify(meta));}catch(e){}};

  /* Registrar cada cambio local para subirlo (sin tocar el código de las apps) */
  let pending=new Set(),applying=false,timer=0,user=null,api=null,db=null,auth=null;
  if(CFG){
    proto.setItem=function(k,v){const old=this===LS?LS.getItem(k):null;rawSet.call(this,k,v);
      if(this===LS&&!applying&&syncable(k)&&old!==String(v)){meta.t[k]=Date.now();saveMeta();queue(k);}};
    proto.removeItem=function(k){const had=this===LS&&LS.getItem(k)!==null;rawRemove.call(this,k);
      if(this===LS&&!applying&&syncable(k)&&had){meta.t[k]=Date.now();saveMeta();queue(k);}};
  }
  function queue(k){pending.add(k);if(!user)return;clearTimeout(timer);timer=setTimeout(push,1500);setState('sync');}

  /* ---------- Firebase ---------- */
  async function load(){if(api)return api;
    const[a,au,fs]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);
    const app=a.initializeApp(CFG);auth=au.getAuth(app);auth.languageCode='es';db=fs.getFirestore(app);api={au,fs};return api;}
  const col=()=>api.fs.collection(db,'users',user.uid,'kv');
  const docId=k=>k.replace(/\//g,'_');

  async function pull(){const{fs}=api,snap=await fs.getDocs(col()),parts={};
    snap.forEach(d=>{const x=d.data();if(!x||!x.k)return;(parts[x.k]=parts[x.k]||[]).push(x);});
    const out={};for(const[k,list]of Object.entries(parts)){const head=list.find(x=>(x.i||0)===0);if(!head)continue;
      if(head.del){out[k]={del:true,t:head.t||0};continue;}
      const n=head.n||1,ch=[];let ok=true;for(let i=0;i<n;i++){const p=list.find(x=>(x.i||0)===i);if(!p){ok=false;break;}ch.push(p.v||'');}
      if(ok)out[k]={v:ch.join(''),t:head.t||0,n};}
    return out;}
  async function push(){if(!user||!pending.size)return;const{fs}=api,keys=[...pending];pending=new Set();
    try{const b=fs.writeBatch(db);let ops=0;
      for(const k of keys){const v=LS.getItem(k),t=meta.t[k]||Date.now(),id=docId(k);
        if(v===null){b.set(fs.doc(col(),id),{k,i:0,del:true,t});ops++;continue;}
        const n=Math.max(1,Math.ceil(v.length/CHUNK));
        for(let i=0;i<n;i++){b.set(fs.doc(col(),i?`${id}~${i}`:id),{k,i,n,t,v:v.slice(i*CHUNK,(i+1)*CHUNK)});ops++;}
        if(ops>400){await b.commit();return push2(keys.slice(keys.indexOf(k)+1));}}
      await b.commit();meta.last=Date.now();saveMeta();setState('ok');}
    catch(e){keys.forEach(k=>pending.add(k));setState(navigator.onLine?'error':'offline');console.warn('Estudio · no se pudo sincronizar',e);}}
  async function push2(rest){rest.forEach(k=>pending.add(k));return push();}

  /* Primera vez en este dispositivo con esta cuenta: unir en lugar de sustituir */
  function merge(local,remote){let L,R;try{L=JSON.parse(local);R=JSON.parse(remote);}catch(e){return remote;}
    if(Array.isArray(L)&&Array.isArray(R)){const keyOf=x=>x&&typeof x==='object'?(x.id??x.name??JSON.stringify(x)):JSON.stringify(x);
      const seen=new Map();[...L,...R].forEach(x=>{const kk=keyOf(x);if(!seen.has(kk))seen.set(kk,x);});return JSON.stringify([...seen.values()]);}
    if(L&&R&&typeof L==='object'&&typeof R==='object')return JSON.stringify(Object.assign({},R,L));
    return remote;}
  function applyLocal(k,v){applying=true;try{if(v===null)rawRemove.call(LS,k);else rawSet.call(LS,k,v);}catch(e){}applying=false;}

  async function sync(){if(!user)return false;setState('sync');let changed=false;
    try{const remote=await pull(),first=meta.uid!==user.uid,localKeys=[];
      for(let i=0;i<LS.length;i++){const k=LS.key(i);if(syncable(k))localKeys.push(k);}
      const all=new Set([...Object.keys(remote),...localKeys]);
      for(const k of all){const r=remote[k],lv=LS.getItem(k),lt=meta.t[k]||0;
        if(first){if(r&&!r.del){if(lv===null){applyLocal(k,r.v);meta.t[k]=r.t;changed=true;}
            else if(lv!==r.v){const m=merge(lv,r.v);if(m!==lv){applyLocal(k,m);changed=true;}meta.t[k]=Date.now();if(m!==r.v)pending.add(k);}}
          else if(lv!==null){meta.t[k]=meta.t[k]||Date.now();pending.add(k);}
          continue;}
        if(r&&r.t>lt){const nv=r.del?null:r.v;if(nv!==lv){applyLocal(k,nv);changed=true;}meta.t[k]=r.t;}
        else if(lt>(r?r.t:0)||(lv!==null&&!r))pending.add(k);}
      meta.uid=user.uid;saveMeta();if(pending.size)await push();else{meta.last=Date.now();saveMeta();setState('ok');}}
    catch(e){setState(navigator.onLine?'error':'offline');console.warn('Estudio · error al sincronizar',e);}
    return changed;}
  /* Si llegan datos de otro dispositivo, se recarga para mostrarlos (una vez) */
  function reloadIfNeeded(changed,silent){if(!changed)return;const k='estudio.syncReload',last=+sessionStorage.getItem(k)||0;
    if(Date.now()-last<15000)return;sessionStorage.setItem(k,Date.now());
    if(silent)location.reload();else{toastMsg('Datos actualizados desde tu cuenta');setTimeout(()=>location.reload(),700);}}

  /* ---------- Interfaz ---------- */
  const CSS=`.cl-btn{width:38px;height:38px;border-radius:12px;border:0;background:transparent;display:grid;place-items:center;flex:none;position:relative;cursor:pointer;color:var(--ink,#1C1B19);transition:background .2s}
.cl-btn:hover{background:var(--hover,rgba(0,0,0,.05))}
.cl-btn svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.cl-av{width:26px;height:26px;border-radius:50%;object-fit:cover;display:grid;place-items:center;background:#2563C9;color:#fff;font:700 12px/1 Montserrat,system-ui,sans-serif}
.cl-dot{position:absolute;right:5px;bottom:6px;width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 2px var(--bg,#F5F4F1);background:#2E9E47;transition:background .3s}
.cl-dot[data-s="sync"]{background:#E2A31B;animation:clp 1s ease-in-out infinite}.cl-dot[data-s="error"]{background:#E8455A}.cl-dot[data-s="offline"]{background:#9B988F}
@keyframes clp{50%{opacity:.35}}
.cl-pop{position:fixed;z-index:96;width:min(340px,calc(100vw - 24px));padding:18px;border-radius:20px;background:color-mix(in srgb,var(--bg,#F5F4F1) 94%,transparent);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);border:1px solid var(--glass-brd,rgba(255,255,255,.7));box-shadow:0 24px 60px -18px rgba(0,0,0,.35);opacity:0;transform:translateY(-6px) scale(.98);transform-origin:top right;transition:opacity .18s ease,transform .22s cubic-bezier(.2,.7,.2,1);pointer-events:none;font-family:Montserrat,system-ui,sans-serif;color:var(--ink,#1C1B19);font-size:14px;line-height:1.45}
.cl-pop.on{opacity:1;transform:none;pointer-events:auto}
.cl-pop h3{margin:0 0 6px;font-size:17px;letter-spacing:-.01em}
.cl-pop p{margin:0 0 14px;color:var(--muted,#77746C);font-size:13px}
.cl-g{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;height:44px;border-radius:12px;border:1px solid var(--line-strong,rgba(0,0,0,.16));background:#fff;color:#1F1F1F;font:600 14px Montserrat,system-ui,sans-serif;cursor:pointer;transition:box-shadow .2s,transform .15s}
.cl-g:hover{box-shadow:0 4px 14px -6px rgba(0,0,0,.3)}.cl-g:active{transform:scale(.98)}.cl-g:disabled{opacity:.6;cursor:wait}
.cl-g svg{width:18px;height:18px}
.cl-small{margin:12px 0 0!important;font-size:12px!important}.cl-small a{color:inherit}
.cl-me{display:flex;gap:12px;align-items:center;margin-bottom:14px}.cl-me .cl-av{width:42px;height:42px;font-size:16px}
.cl-me b{display:block;font-size:15px;line-height:1.2}.cl-me small{color:var(--muted,#77746C);font-size:12px;word-break:break-all}
.cl-st{display:flex;align-items:center;gap:8px;font-size:13px;padding:10px 12px;border-radius:12px;background:var(--field,rgba(0,0,0,.05));margin-bottom:12px}
.cl-st i{width:8px;height:8px;border-radius:50%;background:#2E9E47;flex:none}.cl-st i[data-s="sync"]{background:#E2A31B}.cl-st i[data-s="error"]{background:#E8455A}.cl-st i[data-s="offline"]{background:#9B988F}
.cl-row{display:flex;gap:8px;flex-wrap:wrap}
.cl-b{flex:1;height:36px;border-radius:10px;border:1px solid var(--line,rgba(0,0,0,.09));background:var(--glass-strong,#fff);color:inherit;font:500 13px Montserrat,system-ui,sans-serif;cursor:pointer;white-space:nowrap;padding:0 12px}
.cl-b:hover{border-color:var(--line-strong,rgba(0,0,0,.2))}
.cl-more{margin-top:12px;border-top:1px solid var(--line,rgba(0,0,0,.08));padding-top:10px}
.cl-more summary{cursor:pointer;font-size:12px;color:var(--muted,#77746C);list-style:none}.cl-more summary::-webkit-details-marker{display:none}
.cl-spin{width:14px;height:14px;border-radius:50%;border:2px solid var(--line-strong,rgba(0,0,0,.18));border-top-color:#2563C9;animation:clsp .9s linear infinite;flex:none}
@keyframes clsp{to{transform:rotate(360deg)}}
.cl-danger{background:none;border:0;color:#C2334A;font:500 13px Montserrat,system-ui,sans-serif;padding:8px 0 0;cursor:pointer;display:block;text-align:left}`;
  const G='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  const USER_ICO='<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let anchor=null,pop=null,state='ok';const listeners=[];
  const STATES={ok:'Todo sincronizado',sync:'Sincronizando…',error:'No se pudo sincronizar. Se reintentará.',offline:'Sin conexión: se subirá al volver.'};
  const notify=()=>listeners.forEach(f=>{try{f();}catch(e){}});
  function setState(s){state=s;notify();if(pop&&pop.classList.contains('on'))renderPop();}
  function toastMsg(m){if(window.Suite&&Suite.toast)return Suite.toast(m);if(typeof window.toast==='function')return window.toast(m);}
  const ago=t=>{if(!t)return'';const s=Math.round((Date.now()-t)/1000);return s<60?'hace un momento':s<3600?`hace ${Math.round(s/60)} min`:s<86400?`hace ${Math.round(s/3600)} h`:new Date(t).toLocaleDateString('es');};
  const avatar=()=>user&&user.photoURL?`<img class="cl-av" src="${esc(user.photoURL)}" alt="" referrerpolicy="no-referrer">`:`<span class="cl-av">${esc(((user&&(user.displayName||user.email))||'?').trim()[0].toUpperCase())}</span>`;
  const renderBtn=notify;
  function renderPop(){if(!pop)return;
    pop.innerHTML=user?`<div class="cl-me">${avatar()}<div><b>${esc(user.displayName||'Tu cuenta')}</b><small>${esc(user.email||'')}</small></div></div>
      <div class="cl-st"><i data-s="${state}"></i><span>${STATES[state]}${state==='ok'&&meta.last?' · '+ago(meta.last):''}</span></div>
      <div class="cl-row"><button class="cl-b" data-cl="sync">Sincronizar ahora</button><button class="cl-b" data-cl="out">Cerrar sesión</button></div>
      <details class="cl-more"><summary>Privacidad y datos</summary><p class="cl-small" style="margin:8px 0 0!important">Tus paletas, proyectos, favoritos, notas, librerías Pantone y ajustes se guardan en tu cuenta. <a href="privacidad.html">Política de privacidad</a></p>
        <button class="cl-danger" data-cl="wipe">Borrar mis datos de la nube</button>${DESKTOP?`<p class="cl-small" style="margin:8px 0 0!important">Para eliminar tu cuenta, entra en la <a href="${window.PUBLIC_URL}">versión web</a>.</p>`:'<button class="cl-danger" data-cl="delete">Eliminar mi cuenta</button>'}</details>`
    :waitLogin?`<h3>Termina en tu navegador</h3><p>Se ha abierto tu navegador para iniciar sesión con Google. Cuando elijas tu cuenta, volverás aquí automáticamente.</p>
      <div class="cl-st"><span class="cl-spin"></span><span>Esperando el inicio de sesión…</span></div>
      <div class="cl-row"><button class="cl-b" data-cl="reopen">Abrir de nuevo</button><button class="cl-b" data-cl="cancel">Cancelar</button></div>`
    :`<h3>Guarda tus cosas en la nube</h3><p>Inicia sesión para tener tus paletas, proyectos, favoritos, notas y ajustes en todos tus dispositivos.</p>
      <button class="cl-g" data-cl="google">${G}Continuar con Google</button>
      <p class="cl-small">${DESKTOP?'Se abrirá tu navegador para elegir tu cuenta. Sin cuenta, todo se guarda en este equipo.':'Sin cuenta, todo se sigue guardando en este navegador.'} <a href="privacidad.html">Privacidad</a></p>`;}
  function place(){if(!anchor)return;const r=anchor.getBoundingClientRect(),w=Math.min(340,innerWidth-24);pop.style.left=Math.max(12,Math.min(r.right-w,innerWidth-w-12))+'px';pop.style.top=(r.bottom+8)+'px';}
  function openPop(){renderPop();place();requestAnimationFrame(()=>pop.classList.add('on'));}
  function closePop(){if(pop)pop.classList.remove('on');}

  /* ---------- Inicio de sesión desde la app de escritorio ---------- */
  let waitLogin=null;
  const b64u=u8=>btoa(String.fromCharCode(...u8)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0));
  function stopWait(){if(!waitLogin)return;try{waitLogin.stop();}catch(e){}clearTimeout(waitLogin.to);waitLogin=null;renderPop();}
  async function desktopLogin(){const{au,fs}=api;stopWait();
    const code=b64u(crypto.getRandomValues(new Uint8Array(24))),raw=crypto.getRandomValues(new Uint8Array(32));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const url=`${window.PUBLIC_URL}conectar.html#c=${code}&k=${b64u(raw)}`,ref=fs.doc(db,'handoff',code);
    const stop=fs.onSnapshot(ref,async snap=>{if(!snap.exists())return;const w=waitLogin;stopWait();
      try{const buf=unb64u(snap.data().c),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
        const{idToken,accessToken}=JSON.parse(new TextDecoder().decode(pt));
        await au.signInWithCredential(auth,au.GoogleAuthProvider.credential(idToken||null,accessToken||null));toastMsg('Sesión iniciada en la app');}
      catch(e){console.warn('Estudio · inicio de sesión en escritorio',e);toastMsg('No se pudo completar el inicio de sesión. Inténtalo de nuevo.');}
      finally{fs.deleteDoc(ref).catch(()=>{});}},
      err=>{console.warn(err);stopWait();toastMsg('No se pudo conectar con la nube');});
    waitLogin={stop,url,to:setTimeout(()=>{stopWait();toastMsg('Se agotó el tiempo de espera. Inténtalo de nuevo.');},10*60*1000)};
    renderPop();openExternal(url);}

  async function action(a,el){const{au,fs}=api;
    if(a==='google'&&DESKTOP){desktopLogin();return;}
    if(a==='reopen'){if(waitLogin)openExternal(waitLogin.url);return;}
    if(a==='cancel'){stopWait();return;}
    if(a==='google'){el.disabled=true;el.lastChild.textContent='Abriendo Google…';
      try{const p=new au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await au.signInWithPopup(auth,p);}
      catch(e){el.disabled=false;el.lastChild.textContent='Continuar con Google';
        if(e&&e.code==='auth/popup-blocked'){const p=new au.GoogleAuthProvider();await au.signInWithRedirect(auth,p);return;}
        if(!(e&&/cancelled|closed/.test(e.code||'')))toastMsg('No se pudo iniciar sesión'+(e&&e.code==='auth/unauthorized-domain'?': dominio no autorizado en Firebase':''));}}
    if(a==='sync'){const ch=await sync();renderPop();if(ch)reloadIfNeeded(true);else toastMsg('Todo sincronizado');}
    if(a==='out'){await push();await au.signOut(auth);closePop();toastMsg('Sesión cerrada. Tus datos siguen en este navegador.');}
    if(a==='wipe'){if(!confirm('¿Borrar todos tus datos guardados en la nube? Lo que hay en este navegador se conserva. No se puede deshacer.'))return;
      const snap=await fs.getDocs(col());const docs=[];snap.forEach(d=>docs.push(d.ref));for(let i=0;i<docs.length;i+=400){const b=fs.writeBatch(db);docs.slice(i,i+400).forEach(r=>b.delete(r));await b.commit();}
      meta={t:{}};saveMeta();await au.signOut(auth);closePop();toastMsg('Datos de la nube borrados');}
    if(a==='delete'){if(!confirm('¿Eliminar tu cuenta y todos sus datos en la nube? Lo que hay en este navegador se conserva. No se puede deshacer.'))return;
      try{const snap=await fs.getDocs(col());const docs=[];snap.forEach(d=>docs.push(d.ref));for(let i=0;i<docs.length;i+=400){const b=fs.writeBatch(db);docs.slice(i,i+400).forEach(r=>b.delete(r));await b.commit();}
        try{await auth.currentUser.delete();}catch(e){if(e.code==='auth/requires-recent-login'){await au.reauthenticateWithPopup(auth.currentUser,new au.GoogleAuthProvider());await auth.currentUser.delete();}else throw e;}
        meta={t:{}};saveMeta();closePop();toastMsg('Cuenta eliminada');}
      catch(e){toastMsg('No se pudo eliminar la cuenta');console.warn(e);}}}

  /* Ventana de la cuenta: se abre desde el menú de Estudio (Cloud.open) */
  function mount(){if(pop)return;
    const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
    pop=document.createElement('div');pop.className='cl-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Tu cuenta');document.body.appendChild(pop);
    pop.addEventListener('click',e=>{const b=e.target.closest('[data-cl]');if(b)action(b.dataset.cl,b);});
    document.addEventListener('click',e=>{if(pop.classList.contains('on')&&!e.target.closest('.cl-pop')&&!(anchor&&anchor.contains(e.target)))closePop();},true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop.classList.contains('on')){closePop();anchor&&anchor.focus();}});
    addEventListener('resize',()=>{if(pop.classList.contains('on'))place();});}
  async function open(el){mount();anchor=el||anchor;if(pop.classList.contains('on')){closePop();return;}try{await load();}catch(err){toastMsg('No se pudo conectar con la nube');return;}openPop();}

  async function start(){mount();
    try{await load();}catch(e){console.warn('Estudio · Firebase no disponible',e);return;}
    try{await api.au.getRedirectResult(auth);}catch(e){}
    api.au.onAuthStateChanged(auth,async u=>{const was=user;user=u;renderBtn();renderPop();
      if(u){const ch=await sync();reloadIfNeeded(ch,!was&&document.readyState!=='complete');if(!was&&ch===false&&pop.classList.contains('on'))toastMsg('Conectado: tus datos están en la nube');}});
    document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&user){const ch=await sync();if(ch){toastMsg('Hay cambios de otro dispositivo');reloadIfNeeded(true);}}else if(document.visibilityState==='hidden'&&user)push();});
    addEventListener('online',()=>{if(user)sync();});}

  window.Cloud={enabled:!!CFG,sync:()=>sync(),open,onChange:f=>listeners.push(f),avatar:()=>avatar(),
    get user(){return user;},get state(){return state;},get stateText(){return STATES[state]+(state==='ok'&&meta.last?' · '+ago(meta.last):'');}};
  if(CFG){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();}
})();
