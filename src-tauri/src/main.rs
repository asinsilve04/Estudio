// Estudio · app de escritorio (Tauri 2).
// Abre las páginas web de Estudio en una ventana propia, sin navegador.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        // Una sola copia de Estudio abierta: si se abre otra vez, se trae al frente la que ya está
        // (evita además que una segunda copia bloquee las actualizaciones)
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        // Abre enlaces en el navegador del sistema (inicio de sesión con Google, webs externas)
        .plugin(tauri_plugin_opener::init())
        // Actualizaciones automáticas firmadas desde los lanzamientos de GitHub
        .plugin(tauri_plugin_updater::Builder::new().build())
        // Reiniciar la app después de actualizar
        .plugin(tauri_plugin_process::init())
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar Estudio");
}
