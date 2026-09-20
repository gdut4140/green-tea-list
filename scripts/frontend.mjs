// 「根目录的网页本体 → dist/」的拷贝逻辑，构建和开发共用一份。
//
// 为什么不直接把 frontendDist 指向项目根目录：
//   根目录还有 .git / README.md / icon.png / src-tauri / scripts，全都会被打进二进制里。
//   复制到 dist/ 只保留真正需要的东西，同时根目录的 index.html
//   保持原样 —— 双击依然能当网页用。
//
// 零依赖，只用 Node 内置模块。

import { mkdir, copyFile, readdir, rm, stat } from 'node:fs/promises'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// 网页本体：三个根文件 + 一整个背景图目录
export const FILES = ['index.html', 'quotes.js', 'dock.png']
export const DIRS = ['backgrounds']

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, 'dist')

/**
 * 重建 dist/，返回拷贝的总字节数和文件数。源文件缺失时抛错。
 */
export async function copyFrontend() {
  await rm(OUT, { recursive: true, force: true })
  await mkdir(OUT, { recursive: true })

  let bytes = 0
  let count = 0

  const copyOne = async (rel) => {
    const src = resolve(ROOT, rel)
    try {
      await stat(src)
    } catch {
      throw new Error(`缺少源文件: ${rel}`)
    }
    const dest = resolve(OUT, rel)
    await mkdir(dirname(dest), { recursive: true })
    await copyFile(src, dest)
    bytes += (await stat(src)).size
    count += 1
  }

  for (const name of FILES) await copyOne(name)
  for (const dir of DIRS) {
    let entries
    try {
      entries = await readdir(resolve(ROOT, dir))
    } catch {
      throw new Error(`缺少源目录: ${dir}`)
    }
    for (const name of entries) await copyOne(join(dir, name))
  }

  return { bytes, count }
}
