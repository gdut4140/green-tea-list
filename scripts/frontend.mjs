// 「根目录三件套 → dist/」的拷贝逻辑，构建和开发共用一份。
//
// 为什么不直接把 frontendDist 指向项目根目录：
//   根目录还有 .git / README.md / 图标 / src-tauri / scripts，全都会被打进二进制里。
//   复制到 dist/ 只保留真正需要的东西，同时根目录的 index.html
//   保持原样 —— 双击依然能当网页用。
//
// 零依赖，只用 Node 内置模块。

import { mkdir, copyFile, rm, stat } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

// 网页本体就这三个文件，多一个都不要
export const FILES = ['index.html', 'quotes.js', 'bg.png']

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, 'dist')

/**
 * 重建 dist/，返回拷贝的总字节数。源文件缺失时抛错。
 */
export async function copyFrontend() {
  await rm(OUT, { recursive: true, force: true })
  await mkdir(OUT, { recursive: true })

  let bytes = 0
  for (const name of FILES) {
    const src = resolve(ROOT, name)
    try {
      await stat(src)
    } catch {
      throw new Error(`缺少源文件: ${name}`)
    }
    await copyFile(src, resolve(OUT, name))
    bytes += (await stat(src)).size
  }
  return bytes
}
