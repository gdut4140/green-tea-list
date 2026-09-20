// 构建前把根目录的三个源文件拷贝进 dist/，供 Tauri 打包进安装包。
// 拷贝逻辑和「为什么需要 dist/」都在 frontend.mjs 里。
//
// 由 tauri.conf.json 的 beforeBuildCommand 调用，也可以单独跑：
//   node scripts/build-frontend.mjs

import { FILES, copyFrontend } from './frontend.mjs'

try {
  const bytes = await copyFrontend()
  console.log(`[OK] dist/ ${FILES.length} 个文件，${(bytes / 1024).toFixed(1)} KB`)
} catch (e) {
  console.error(`✗ ${e.message}`)
  process.exit(1)
}
