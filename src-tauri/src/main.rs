// Estudio · app de escritorio (Tauri 2).
// Abre las páginas web de Estudio en una ventana propia, sin navegador.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        // Abre enlaces en el navegador del sistema (inicio de sesión con Google, webs externas)
        .plugin(tauri_plugin_opener::init())
        // Actualizaciones automáticas firmadas desde los lanzamientos de GitHub
        .plugin(tauri_plugin_updater::Builder::new().build())
        // Reiniciar la app después de actualizar
        .plugin(tauri_plugin_process::init())
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar Estudio");
}
