// 整个桌面端就是一个无边框透明窗口，里面装一张网页。
// 前端逻辑全部在 index.html 里，这里只负责把窗口开起来、以及两件
// 只有原生层才做得了的事：托盘，和「关掉窗口不退出」。

use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, WindowEvent,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // 托盘。既然点 ✕ 不退出，它就是重新打开窗口的唯一入口，
            // 所以「显示」和「退出」两个都得给 —— 少一个就有人回不来。
            let show = MenuItem::with_id(app, "show", "显示主窗口", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;

            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("What a Day")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .build(app)?;
            Ok(())
        })
        // 点 ✕ 不退出，收进托盘。
        // 待办小组件是常驻的东西，点一下关闭就整个没了不合理；拦在 Rust 层
        // 的好处是前端一个字都不用改 —— 它照旧调 close()，这里换成 hide()。
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("启动 What a Day 失败");
}
