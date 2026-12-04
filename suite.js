/* =========================================================
   Estudio · script común de las apps.
   Todo vive dentro de window.Suite para no chocar con el código
   de cada app (Cromateca también lo usa para el selector de apps).
   ========================================================= */
(function(){
  const APPS=[
    {id:'cromateca',name:'Cromateca',href:'cromateca.html',desc:'3.100 colores con nombre, paletas y herramientas de color',color:'wheel'},
    {id:'iconoteca',name:'Iconoteca',href:'iconoteca.html',desc:'1.500 iconos para buscar, recolorear y descargar',color:'#2563C9',mark:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><circle cx="17.2" cy="7.2" r="3.2"/><path d="M7.2 13.5l3.4 6.5H3.8z"/><rect x="13.8" y="13.8" width="6.5" height="6.5" rx="3.2"/></svg>'}];
  const MOODS={portal:['#F4A6B8','#87CEEB','#E9B44C'],iconoteca:['#9CC4F5','#8FE3D6','#B9B2F2']};

  const ICO={
    apps:'<path d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01" stroke-width="3.4"/>',
    moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    check:'<path d="M5 12l5 5 9-10"/>',
    rotate:'<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>'};
  const ico=(n,cls='ico')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]||''}</svg>`;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const num=(x,d=1)=>Number(x).toLocaleString('es',{maximumFractionDigits:d,minimumFractionDigits:0});
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const store={get(k,d){try{const v=localStorage.getItem('estudio.'+k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem('estudio.'+k,JSON.stringify(v));}catch(e){}}};

  /* Tema compartido con Cromateca */
  function getTheme(){try{return JSON.parse(localStorage.getItem('cromateca.theme')||'null');}catch(e){return null;}}
  function applyTheme(){const t=getTheme();if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;}
  function toggleTheme(){const t=getTheme(),dark=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;try{localStorage.setItem('cromateca.theme',JSON.stringify(dark?'light':'dark'));}catch(e){}applyTheme();}
  applyTheme();
  addEventListener('storage',e=>{if(e.key==='cromateca.theme')applyTheme();});

  const markHTML=a=>a.color==='wheel'?'<span class="amark wheel"></span>':`<span class="amark" style="background:${a.color}">${a.mark||''}</span>`;
  const portalMark='<span class="amark sx-pm"><i></i><i></i><i></i><i></i></span>';

  /* Selector de apps (funciona en cualquier página, con estilos propios) */
  const SXCSS=`.sx-pop{position:fixed;z-index:95;width:min(340px,calc(100vw - 24px));padding:8px;border-radius:20px;background:color-mix(in srgb,var(--bg,#F5F4F1) 92%,transparent);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);border:1px solid var(--glass-brd,rgba(255,255,255,.7));box-shadow:0 24px 60px -18px rgba(0,0,0,.35);opacity:0;transform:translateY(-6px) scale(.98);transform-origin:top right;transition:opacity .18s ease,transform .22s cubic-bezier(.2,.7,.2,1);pointer-events:none;font-family:Montserrat,system-ui,sans-serif;color:var(--ink,#1C1B19)}
.sx-pop.on{opacity:1;transform:none;pointer-events:auto}
.sx-pop .sx-h{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--muted,#77746C);font-weight:600;padding:8px 10px 6px}
.sx-pop a{display:flex;gap:12px;align-items:center;padding:9px 10px;border-radius:13px;text-decoration:none;color:inherit;transition:background .15s}
.sx-pop a:hover{background:var(--hover,rgba(0,0,0,.05))}
.sx-pop a.on{background:var(--active,rgba(0,0,0,.08))}
.sx-pop a b{display:block;font-size:14px;font-weight:650;line-height:1.2}.sx-pop a small{display:block;font-size:12px;color:var(--muted,#77746C);line-height:1.3;margin-top:2px}
.sx-pop .sx-all{border-top:1px solid var(--line,rgba(0,0,0,.08));margin-top:6px;padding-top:6px}
.sx-pop .sx-all a{font-size:13px;color:var(--muted,#77746C);justify-content:center}
.amark{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;flex:none;color:#fff}
.amark b{font-size:12px;font-weight:700;letter-spacing:-.02em;font-family:Montserrat,system-ui,sans-serif}
.amark svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.amark.wheel{background:conic-gradient(from 20deg,#E8455A,#F7B500,#2E9E47,#30D5C8,#1F5FBF,#7F3FBF,#E8455A);border-radius:50%;box-shadow:inset 0 0 0 4px rgba(255,255,255,.45)}
.sx-pm{display:grid;place-items:stretch;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3px;padding:4px;background:transparent!important}
.sx-pm i{border-radius:3px}.sx-pm i:nth-child(1){background:#E8455A}.sx-pm i:nth-child(2){background:#F7B500}.sx-pm i:nth-child(3){background:#2563C9}.sx-pm i:nth-child(4){background:#23885A}
/* Botón único del menú de Estudio */
.sx-launch{position:relative;height:38px;padding:0 7px 0 8px;border-radius:12px;border:0;background:transparent;display:inline-flex;align-items:center;gap:5px;cursor:pointer;color:var(--ink,#1C1B19);flex:none;transition:background .2s}
.sx-launch:hover,.sx-launch[aria-expanded="true"]{background:var(--hover,rgba(0,0,0,.05))}
.sx-launch .sx-pm{width:22px;height:22px;gap:2.5px;padding:2px;border-radius:6px}.sx-launch .sx-pm i{border-radius:2px}
.sx-launch .sx-av,.sx-acc .sx-av{width:24px;height:24px;border-radius:50%;object-fit:cover;display:grid;place-items:center;background:#2563C9;color:#fff;font:700 11px/1 Montserrat,system-ui,sans-serif;flex:none}
.sx-launch .sx-dot{position:absolute;left:24px;bottom:6px;width:8px;height:8px;border-radius:50%;box-shadow:0 0 0 2px var(--bg,#F5F4F1);background:#2E9E47}
.sx-dot[data-s="sync"]{background:#E2A31B!important}.sx-dot[data-s="error"]{background:#E8455A!important}.sx-dot[data-s="offline"]{background:#9B988F!important}
.sx-launch .sx-chev{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:.5;transition:transform .2s}
.sx-launch[aria-expanded="true"] .sx-chev{transform:rotate(180deg)}
/* Contenido del menú */
.sx-acc{display:flex;width:100%;gap:12px;align-items:center;padding:10px;border-radius:14px;border:0;background:var(--field,rgba(0,0,0,.05));color:inherit;text-align:left;cursor:pointer;font:inherit;transition:background .15s;margin-bottom:6px}
.sx-acc:hover{background:var(--active,rgba(0,0,0,.08))}
.sx-acc .sx-av{width:34px;height:34px;font-size:14px}
.sx-acc .sx-ui{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--glass-strong,#fff);flex:none}
.sx-acc svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sx-acc b{display:block;font-size:14px;font-weight:650;line-height:1.2}.sx-acc small{display:block;font-size:12px;color:var(--muted,#77746C);margin-top:2px}
.sx-acc>span:nth-child(2){flex:1;min-width:0}.sx-acc .sx-go{opacity:.4}
.sx-pop .sx-pm{width:26px;height:26px}
.sx-acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:6px;border-top:1px solid var(--line,rgba(0,0,0,.08));margin-top:6px;padding-top:8px}
.sx-acts button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px;border-radius:12px;border:0;background:transparent;color:inherit;font:500 12px Montserrat,system-ui,sans-serif;cursor:pointer;transition:background .15s;text-align:center}
.sx-acts button:hover{background:var(--hover,rgba(0,0,0,.05))}
.sx-acts svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sx-ver{font-size:11px;color:var(--muted,#77746C);text-align:center;padding:8px 0 2px;border-top:1px solid var(--line,rgba(0,0,0,.08));margin-top:6px}
/* Aviso de nueva versión (app de escritorio) */
.sx-upd{position:fixed;right:20px;bottom:20px;z-index:97;width:min(360px,calc(100vw - 32px));display:flex;gap:14px;align-items:flex-start;padding:16px;border-radius:20px;background:color-mix(in srgb,var(--bg,#F5F4F1) 94%,transparent);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);border:1px solid var(--glass-brd,rgba(255,255,255,.7));box-shadow:0 24px 60px -18px rgba(0,0,0,.4);font-family:Montserrat,system-ui,sans-serif;color:var(--ink,#1C1B19);opacity:0;transform:translateY(16px);transition:opacity .25s ease,transform .35s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.sx-upd.on{opacity:1;transform:none;pointer-events:auto}
.sx-upd .sx-pm{width:34px;height:34px;flex:none;gap:3px;padding:3px}
.sx-upd-t{flex:1;min-width:0}.sx-upd-t>b{display:block;font-size:15px}.sx-upd-t small{display:block;font-size:12px;color:var(--muted,#77746C);margin-top:2px}
.sx-upd-t p{font-size:12px;line-height:1.45;color:var(--muted,#77746C);margin:8px 0 0;max-height:60px;overflow:hidden}
.sx-upd-bar{height:6px;border-radius:99px;background:var(--field,rgba(0,0,0,.06));overflow:hidden;margin-top:10px}.sx-upd-bar i{display:block;height:100%;width:0;background:#2563C9;border-radius:99px;transition:width .2s}
.sx-upd-b{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.sx-upd-b button{height:34px;padding:0 14px;border-radius:10px;font:600 13px Montserrat,system-ui,sans-serif;cursor:pointer;border:1px solid var(--line,rgba(0,0,0,.1));background:var(--glass-strong,#fff);color:inherit}
.sx-upd-b .sx-upd-go{background:var(--ink,#1C1B19);color:var(--bg,#F5F4F1);border-color:var(--ink,#1C1B19)}
.sx-upd-b button:disabled{opacity:.6;cursor:wait}`;
  function ensureCss(){if(!document.getElementById('sx-css')){const s=document.createElement('style');s.id='sx-css';s.textContent=SXCSS;document.head.appendChild(s);}}
  const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const MI={user:'<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',go:'<path d="M9 6l6 6-6 6"/>',chev:'<path d="M6 9l6 6 6-6"/>',
    moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    kbd:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upd:'<path d="M4 12a8 8 0 0 1 13.7-5.6M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-13.7 5.6M4 20v-5h5"/>'};
  const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;};
  const homeHTML=()=>'';/* compatibilidad: ahora el inicio de Estudio está dentro del menú */
  let pop=null,popBtn=null,popCfg=null;
  function renderLaunch(btn){const C=window.Cloud,u=C&&C.enabled&&C.user;
    btn.innerHTML=u?`${C.avatar().replace('cl-av','sx-av')}<span class="sx-dot" data-s="${C.state}"></span><svg class="sx-chev" viewBox="0 0 24 24">${MI.chev}</svg>`:`${portalMark}<svg class="sx-chev" viewBox="0 0 24 24">${MI.chev}</svg>`;
    btn.setAttribute('aria-label',u?`Menú de Estudio · ${u.displayName||u.email}`:'Menú de Estudio: apps, cuenta y ajustes');btn.title='Estudio: apps, cuenta y ajustes';}
  function menuHTML(){const{cur,extras=[]}=popCfg,C=window.Cloud,u=C&&C.enabled&&C.user;
    const acc=C&&C.enabled?`<button class="sx-acc" data-sxa="account">${u?C.avatar().replace('cl-av','sx-av'):`<span class="sx-ui">${SV(MI.user)}</span>`}<span><b>${u?esc(u.displayName||'Tu cuenta'):'Iniciar sesión'}</b><small>${u?esc(C.stateText):'Guarda tus cosas en la nube'}</small></span>${SV(MI.go).replace('<svg','<svg class="sx-go"')}</button>`:'';
    const acts=[{id:'theme',label:isDark()?'Modo claro':'Modo oscuro',icon:isDark()?MI.sun:MI.moon},...extras.filter(x=>!x.when||x.when()).map((x,i)=>({id:'x'+extras.indexOf(x),label:x.label,icon:MI[x.icon]||MI.kbd}))];
    if(canUpdate())acts.push({id:'upd',label:'Buscar actualizaciones',icon:MI.upd});
    return`${acc}<a href="index.html" class="${cur==='portal'?'on':''}" role="menuitem">${portalMark}<span><b>Inicio de Estudio</b><small>Todas las apps</small></span></a>
      ${APPS.map(a=>`<a href="${a.href}" class="${a.id===cur?'on':''}" role="menuitem">${markHTML(a)}<span><b>${a.name}</b><small>${a.desc}</small></span></a>`).join('')}
      <div class="sx-acts">${acts.map(a=>`<button data-sxa="${a.id}">${SV(a.icon)}<span>${a.label}</span></button>`).join('')}</div>
      ${window.IS_DESKTOP?`<div class="sx-ver">Estudio${APPVER?' '+esc(APPVER):''} · app de escritorio</div>`:''}`;}
  function ensurePop(){ensureCss();
    if(!pop){pop=document.createElement('div');pop.className='sx-pop';pop.setAttribute('role','menu');document.body.appendChild(pop);
      document.addEventListener('click',e=>{if(!pop.classList.contains('on'))return;if(e.target.closest('.sx-pop')||e.target.closest('[data-sx]'))return;closePop();},true);
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop.classList.contains('on')){e.stopPropagation();closePop();popBtn&&popBtn.focus();}},true);
      addEventListener('resize',closePop);
      pop.addEventListener('click',e=>{const b=e.target.closest('[data-sxa]');if(!b)return;const a=b.dataset.sxa;
        if(a==='account'){closePop();window.Cloud.open(popBtn);return;}
        if(a==='theme'){(popCfg.theme||toggleTheme)();setTimeout(()=>{pop.innerHTML=menuHTML();},30);return;}
        if(a==='upd'){closePop();checkUpdates(true);return;}
        const x=popCfg.extras[+a.slice(1)];closePop();x&&x.run();});}
    pop.innerHTML=menuHTML();}
  function openPop(btn){ensurePop();popBtn=btn;const r=btn.getBoundingClientRect(),w=Math.min(340,innerWidth-24);pop.style.left=clamp(r.right-w,12,innerWidth-w-12)+'px';pop.style.top=(r.bottom+8)+'px';requestAnimationFrame(()=>pop.classList.add('on'));btn.setAttribute('aria-expanded','true');}
  function closePop(){if(!pop)return;pop.classList.remove('on');if(popBtn)popBtn.setAttribute('aria-expanded','false');}
  /* Convierte un botón en el menú de Estudio. o: {theme: función propia de tema, extras:[{label,icon,run,when}]} */
  function bindSwitcher(btn,cur,o={}){ensureCss();btn.classList.add('sx-launch');btn.setAttribute('data-sx','');btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded','false');
    const cfg={cur,theme:o.theme,extras:o.extras||[]};renderLaunch(btn);
    if(window.Cloud&&Cloud.onChange)Cloud.onChange(()=>{renderLaunch(btn);if(pop&&pop.classList.contains('on')&&popBtn===btn)pop.innerHTML=menuHTML();});
    btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(pop&&pop.classList.contains('on'))closePop();else{popCfg=cfg;openPop(btn);}});}

  /* ---------- Actualizaciones de la app de escritorio ----------
     Al abrir la app (como mucho cada 30 min) consulta el último lanzamiento de GitHub;
     si hay versión nueva, muestra un aviso para instalarla y reiniciar. */
  const TA=()=>window.__TAURI__||{};
  const canUpdate=()=>!!(window.IS_DESKTOP&&TA().updater&&TA().updater.check);
  let APPVER='',updCard=null;
  if(window.IS_DESKTOP&&TA().app&&TA().app.getVersion)TA().app.getVersion().then(v=>{APPVER=v;}).catch(()=>{});
  async function checkUpdates(manual){if(!canUpdate()){if(manual)toast('Las actualizaciones automáticas son de la app de escritorio');return;}
    try{if(manual)toast('Buscando actualizaciones…');const u=await TA().updater.check();
      if(!u){if(manual)toast('Tienes la última versión'+(APPVER?` (${APPVER})`:''));return;}
      showUpdate(u);}
    catch(e){console.warn('Estudio · actualizaciones',e);if(manual)toast('No se pudo comprobar si hay actualizaciones');}}
  function showUpdate(u){ensureCss();if(updCard)updCard.remove();
    updCard=document.createElement('div');updCard.className='sx-upd';updCard.setAttribute('role','dialog');updCard.setAttribute('aria-label','Nueva versión disponible');
    updCard.innerHTML=`${portalMark}<div class="sx-upd-t"><b>Nueva versión de Estudio</b><small>${esc(u.currentVersion||APPVER)} → <b>${esc(u.version)}</b></small>${u.body?`<p>${esc(String(u.body).slice(0,280))}</p>`:''}
      <div class="sx-upd-bar" hidden><i></i></div><div class="sx-upd-b"><button class="sx-upd-go">Instalar y reiniciar</button><button class="sx-upd-no">Más tarde</button></div></div>`;
    document.body.appendChild(updCard);requestAnimationFrame(()=>updCard.classList.add('on'));
    const go=updCard.querySelector('.sx-upd-go'),no=updCard.querySelector('.sx-upd-no'),bar=updCard.querySelector('.sx-upd-bar'),fill=bar.querySelector('i');
    no.onclick=()=>{updCard.classList.remove('on');try{sessionStorage.setItem('estudio.updLater','1');}catch(e){}};
    go.onclick=async()=>{go.disabled=no.disabled=true;go.textContent='Descargando…';bar.hidden=false;let total=0,got=0;
      try{await u.downloadAndInstall(ev=>{if(ev.event==='Started')total=(ev.data&&ev.data.contentLength)||0;
          else if(ev.event==='Progress'){got+=(ev.data&&ev.data.chunkLength)||0;if(total)fill.style.width=Math.min(100,got/total*100)+'%';}
          else if(ev.event==='Finished'){fill.style.width='100%';go.textContent='Instalando…';}});
        go.textContent='Reiniciando…';if(TA().process&&TA().process.relaunch)await TA().process.relaunch();}
      catch(err){console.warn('Estudio · instalar actualización',err);go.disabled=no.disabled=false;go.textContent='Reintentar';toast('No se pudo instalar la actualización');}};}
  if(window.IS_DESKTOP){const auto=()=>{let later=false,last=0;try{later=sessionStorage.getItem('estudio.updLater')==='1';last=+sessionStorage.getItem('estudio.updChecked')||0;}catch(e){}
      if(later||Date.now()-last<30*60*1000)return;try{sessionStorage.setItem('estudio.updChecked',String(Date.now()));}catch(e){}setTimeout(()=>checkUpdates(false),2500);};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();}

  /* Aviso breve */
  let toastEl=null,toastT=0;
  function toast(msg){if(!toastEl){toastEl=document.createElement('div');toastEl.className='stoast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl);}
    toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),1900);}
  async function copy(text,msg='Copiado'){try{await navigator.clipboard.writeText(text);}catch(e){const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}toast(msg);}
  function download(name,data,type='application/octet-stream'){const blob=data instanceof Blob?data:new Blob([data],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},600);}
  const slug=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

  /* ZIP sin compresión (STORE) */
  const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
  const crc32=d=>{let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;};
  function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
    for(const f of files){const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
      const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
      parts.push(new Uint8Array(h.buffer),name,data);
      const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
      cen.push(new Uint8Array(c.buffer),name);off+=30+name.length+data.length;}
    const cs=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'});}

  /* SVG → PNG */
  function svgToPng(svg,w,h){return new Promise((ok,ko)=>{const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    img.onload=()=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);URL.revokeObjectURL(url);cv.toBlob(ok,'image/png');};img.onerror=e=>{URL.revokeObjectURL(url);ko(e);};img.src=url;});}

  /* Paletas guardadas en Cromateca (mismo sitio, mismo navegador) */
  function palettes(){try{const p=JSON.parse(localStorage.getItem('cromateca.palettes')||'[]');return p.filter(x=>x&&x.colors&&x.colors.length).map(x=>({name:x.name,colors:x.colors}));}catch(e){return[];}}

  /* Cabecera común */
  function init(o){const app=APPS.find(a=>a.id===o.app);const mood=MOODS[o.app]||MOODS.portal,r=document.documentElement.style;
    r.setProperty('--b1',mood[0]);r.setProperty('--b2',mood[1]);r.setProperty('--b3',mood[2]);if(app&&app.color!=='wheel')r.setProperty('--app',app.color);
    document.body.insertAdjacentHTML('afterbegin',`<div class="bgfx" aria-hidden="true"></div><header class="snav glass">
      <a class="slogo" href="index.html" title="Todas las apps">${app?markHTML(app):portalMark}<span>${app?app.name:'Estudio'}</span></a>
      ${o.tabs?`<nav class="stabs" role="tablist" aria-label="Secciones">${o.tabs.map(([id,l])=>`<button role="tab" data-stab="${id}" aria-selected="${id===o.tab}">${l}</button>`).join('')}</nav>`:''}
      <span class="sp"></span>
      ${o.search?`<label class="search">${ico('search')}<input type="search" id="sq" placeholder="${esc(o.search)}" autocomplete="off" aria-label="${esc(o.search)}"></label>`:''}
      <button id="sxBtn"></button></header>`);
    bindSwitcher($('#sxBtn'),o.app,{extras:o.extras});
    if(o.tabs){$$('[data-stab]').forEach(b=>b.onclick=()=>{setTab(b.dataset.stab);o.onTab&&o.onTab(b.dataset.stab);});requestAnimationFrame(()=>setTab(o.tab));}
    if(o.search){const q=$('#sq');q.addEventListener('input',()=>o.onSearch&&o.onSearch(q.value));
      document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest('input,textarea,select')){e.preventDefault();q.focus();}});}}
  function setTab(id){$$('[data-stab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.stab===id));
    const on=$(`[data-stab="${id}"]`),bar=$('.stabs');if(on&&bar&&bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:on.offsetLeft-bar.clientWidth/2+on.offsetWidth/2,behavior:'smooth'});}

  /* Superposición genérica */
  function overlay(id){let o=document.getElementById(id);if(!o){o=document.createElement('div');o.className='ov';o.id=id;o.innerHTML='<div class="modal glass" role="dialog" aria-modal="true"></div>';document.body.appendChild(o);
      o.addEventListener('click',e=>{if(e.target===o)closeOv(o);});}
    return o;}
  function openOv(o){o.classList.add('on');document.body.style.overflow='hidden';const f=o.querySelector('button,[tabindex]');setTimeout(()=>f&&f.focus({preventScroll:true}),50);}
  function closeOv(o){o.classList.remove('on');document.body.style.overflow='';}
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const o=document.querySelector('.ov.on');if(o){closeOv(o);}});

  window.Suite={homeHTML,APPS,ico,esc,$,$$,num,clamp,store,toast,copy,download,slug,zip,svgToPng,palettes,init,setTab,bindSwitcher,overlay,openOv,closeOv,markHTML,portalMark,toggleTheme};
})();
