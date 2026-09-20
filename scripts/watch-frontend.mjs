// dev 模式下的前端同步。
//
// Tauri dev 监听的是 frontendDist（也就是 dist/），而 dist/ 是从根目录拷出来的。
// 没有这个脚本，改根目录的 index.html 不会刷新窗口 —— 你得去改 dist/index.html，
// 而那份拷贝下次构建就被覆盖了。
//
// 做法：启动先拷一次，之后盯着项目根目录的一级子项，
// 网页本体里有谁动过就重新拷一遍。
//
// 由 tauri.conf.json 的 beforeDevCommand 调用，`tauri dev` 退出时一起结束。

import { watch } from 'node:fs'
import { FILES, DIRS, ROOT, copyFrontend } from './frontend.mjs'

try {
  await copyFrontend()
} catch (e) {
  console.error(`✗ ${e.message}`)
  process.exit(1)
}

console.log(`👀 监听 ${[...FILES, ...DIRS].join(' / ')}，改动自动同步到 dist/`)

let copying = false
let dirty = false

async function sync() {
  if (copying) {
    dirty = true
    return
  }
  copying = true
  try {
    do {
      dirty = false
      await copyFrontend()
      // 编辑器保存往往是「先截断再写入」，会连着触发好几次事件，
      // 停一下把这一串合并掉，也避免拷到写了一半的文件
      await new Promise(r => setTimeout(r, 80))
    } while (dirty)
  } catch (e) {
    console.error(`✗ 同步失败：${e.message}`)
  } finally {
    copying = false
  }
}

// 盯目录而不是盯单个文件：编辑器用「写临时文件再改名覆盖」保存时，
// 按文件路径挂的 watcher 会失效，盯目录则不受影响。
// 非递归只报一级子项，所以 dist/ 内部的写入不会反过来触发这里。
// （也正因为非递归，backgrounds/ 里面改文件这里收不到 —— 那是背景图，
//   换图本来就是低频操作，构建时拷一次就够。）
watch(ROOT, { recursive: false }, (_event, filename) => {
  if (filename && (FILES.includes(filename) || DIRS.includes(filename))) sync()
})
