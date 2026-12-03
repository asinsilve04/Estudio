/* Configuración de Firebase para la cuenta en la nube de Estudio.
   Estos datos NO son secretos: están pensados para ir dentro de la web;
   la seguridad la ponen las reglas de Firestore (archivo firestore.rules).
   Si lo cambias a null, el botón de cuenta desaparece y todo funciona sin nube. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCqJVIDLHNiOEj4KgnoDQefVjuVzSZiAxY",
  authDomain: "estudio-asinsilve.firebaseapp.com",
  projectId: "estudio-asinsilve",
  storageBucket: "estudio-asinsilve.firebasestorage.app",
  messagingSenderId: "1042317426804",
  appId: "1:1042317426804:web:6474ff8e809aea824a5121"
};
