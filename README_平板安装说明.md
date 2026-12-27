# SNOW OF BLOOD - Web PWA 0.1.0

这是网页版 PWA 的第一份可运行技术底座，不是完整游戏成品。

## 当前包含
- Three.js 3D 月光馆学园中庭灰盒场景
- 第三人称跟随相机
- 触屏方向键与键盘方向键移动
- 环境调查、基础对话框
- 雾雨葵基础档案、社群档案占位、设备本地存档
- PWA manifest 与 Service Worker 外壳缓存

## 运行方式
必须通过 HTTPS 网站或 localhost 打开，不能直接从文件管理器以 `file://` 打开。
最简单的部署方式是上传本目录全部文件到 GitHub 仓库，再启用 GitHub Pages：
1. 仓库 Settings -> Pages
2. Build and deployment 选择 Deploy from a branch
3. Branch 选择 main，目录选择 /(root)，保存
4. 等待 Pages 发布后，用显示的网址在 Android Chrome 打开
5. Chrome 菜单中选择“安装应用”或“添加到主屏幕”

## 注意
- 3D 引擎从 jsDelivr 加载 Three.js，因此首次启动需要网络。
- Service Worker 缓存本地游戏外壳；本版尚未把 Three.js 引擎打包到本地，不能承诺完全离线运行。
- 本版人物模型为程序化灰盒占位模型，不是正式角色美术。
- 本版只有序章开场片段和基础系统骨架，远未达到 60 小时目标。长篇内容需要继续按章节制作和测试。
- 这是原创同人项目的技术原型。正式发布时应使用自制或获得授权的美术、音乐、语音素材；不要把未经授权的原作资源打包发布。
