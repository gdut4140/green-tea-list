// 整个桌面端就是一个无边框透明窗口，里面装一张网页。
// 前端逻辑全部在 index.html 里，这里只负责把窗口开起来。

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("启动 What a Day 失败");
}
