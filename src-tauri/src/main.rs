// Estudio · app de escritorio (Tauri 2).
// Abre las páginas web de Estudio en una ventana propia, sin navegador.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar Estudio");
}
