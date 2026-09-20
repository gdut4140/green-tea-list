// 整个桌面端就是一个无边框透明窗口，里面装一张网页。
// 前端逻辑全部在 index.html 里，这里只负责把窗口开起来、以及三件
// 只有原生层才做得了的事：托盘、「关掉窗口不退出」、单实例。

use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Emitter, Manager, WindowEvent,
};

// 把窗口叫到面前。托盘菜单的「显示主窗口」和「又双击了一次图标」都走这条。
fn bring_to_front(app: &tauri::AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
        // 「收成悬浮块」是前端的账，原生层看不见：窗口确实显示出来了，
        // 但可能还只有一百来像素大。发个事件让它自己摊回去。
        let _ = app.emit("show-window", ());
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // 单实例要第一个注册 —— 它得赶在别的插件之前把第二次启动截下来，
        // 转给已经在跑的那个进程，然后让新进程自己退出。
        // 少了它，点 ✕ 收进托盘之后再双击一次图标就会起第二个进程：
        // 两个托盘图标、两个窗口，各存各的待办。
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            bring_to_front(app);
        }))
        .setup(|app| {
            // 托盘。既然点 ✕ 不退出，它就是重新打开窗口的入口，
            // 所以「显示」和「退出」两个都得给 —— 少一个就有人回不来。
            let show = MenuItem::with_id(app, "show", "显示主窗口", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;

            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("What a Day")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => bring_to_front(app),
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
