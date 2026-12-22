# Aurora Noël · 极光圣诞照片树

让照片和祝福随星光旋转。张开手掌，树枝化成星尘。握拳让珠光小球聚拢，比个耶就能点亮一场烟花。

[在线体验](https://noel-lights.netlify.app/)　·　[下载完整项目 ZIP](https://github.com/blueberry-111/Noel-Lights/archive/refs/heads/main.zip)　·　[互动指南](#互动指南)

![极光、雪山和圣诞照片树](docs/tree.jpg)

## 用 WorkBuddy 安装并分享

复制这段话给 WorkBuddy 或其他编程助手。

> 请从 https://github.com/blueberry-111/Noel-Lights 下载最新 main 分支，用 Node.js 22 或更新版在项目根目录执行 npm test 和 npm start，打开终端显示的本地网址并保留运行。不要用静态服务器或直接双击 HTML。确认「分享」中能看到「上传并生成分享链接」，不用替我上传照片。

**原用户更新**　请先回到旧版的编辑首页，确认照片与祝福还在，保存草稿。用同一个浏览器、主机名和端口打开新版。旧链接和二维码需重新生成。若原端口已占用，可运行 `npm start -- --port 4187` 单独试用，其他端口的草稿不会自动同步。

**发给朋友**　点「编辑 → 保存与分享 → 上传并生成分享链接」，选择「仅观看」，复制 `https://noel-lights.netlify.app/t/…` 或发送对应二维码。微信中如果没有摄像头权限，可以点按互动。「共同编辑」包含编辑权限，请只发给可信的人。分享后本机可以关机。若无法连接分享站，请导出 HTML 并在[在线版](https://noel-lights.netlify.app/)的「编辑 → 照片」中导入，再保存分享。

## 第一次使用

| 想做什么 | 怎么开始 |
| --- | --- |
| 直接体验，保存自己的照片和祝福 | 在 GitHub 选 **Code → Download ZIP**，解压后用桌面浏览器打开 [offline/Noel-Lights.html](offline/Noel-Lights.html)。点「编辑」后可导出带照片的 HTML。 |
| 启用摄像头手势，联网分享和协作 | 安装 [Node.js 22 或更新版](https://nodejs.org/)，在项目根目录运行下方命令。启动使用仓库里的成品，无需先下载依赖。 |
| 给朋友发公网网址或二维码 | 使用上述本机服务上传到项目分享站，或者部署到自己的 Netlify。 |

### 复制仓库链接安装

安装 [Git](https://git-scm.com/) 和 [Node.js 22 或更新版](https://nodejs.org/) 后，复制以下命令到终端即可。

```sh
git clone https://github.com/blueberry-111/Noel-Lights.git noel-lights
cd noel-lights
npm start
```

已下载解压的用户可以进入含有本文件的文件夹，直接运行 `npm start`。Windows 可双击 `Start-Windows.cmd`，macOS 可在终端执行 `bash Start-Mac.command`。运行期间保持终端打开，按 Ctrl+C 停止。

打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。本机服务只监听回环地址。请在「保存与分享」点击「上传并生成分享链接」，把照片和祝福上传到 noel-lights.netlify.app。仅导出本地 HTML 不会上传。请使用生成的 HTTPS 链接或二维码，不要转发地址栏的 127.0.0.1。本机旧版生成的链接需要重新生成。本地编辑草稿由浏览器另行保存，清除网站数据会丢失草稿。

也可以把下面这句话复制给编程助手。

> 请把 https://github.com/blueberry-111/Noel-Lights 克隆到新目录，检查 Node.js 版本，运行 npm test 和 npm start，打开终端显示的本地地址，验证页面可见并保留本地服务。请不要上传照片或部署到公网。

## 互动指南

| 手势 | 动作 | 鼠标或触屏 |
| --- | --- | --- |
| 🖐 张开手掌 | 散开成闪烁的星尘 | 点「散开」 |
| ✊ 握拳 | 收成珠光球，再还原成树 | 点「聚合」 |
| 🤏 捏合 | 食指对准照片，再捏合拇指和食指，松开放回 | 点照片放大，左右切换 |
| ✌️ 比耶 | 烟花升空，亮起专属祝福 | 点「烟花」 |

拖动旋转，滚轮或双指缩放，长按树顶星星约一秒查看彩蛋。点音符播放圣诞音乐。「编辑 → 声音」可关闭互动音效。系统开启减少动态效果时，页面会缩短动画。

![珠光聚拢](docs/pearl.jpg)
![烟花与雪山](docs/fireworks.jpg)

相机手势需要本机服务或 HTTPS、安全权限以及兼容的浏览器。点击「开启手势」后按提示授权。首次加载模型需要时间，摄像头画面在设备上识别。微信内无法使用相机时可以继续点按，或在系统浏览器打开。离线文件支持点按，手势功能在服务版启用。

## 部署自己的分享站

1. 将仓库推送到自己的 GitHub，或 Fork 已发布的项目。确保根目录能看到 `netlify.toml`。
2. 在 [Netlify](https://app.netlify.com/) 从 GitHub 导入仓库。基础目录为仓库根目录，发布目录为 `site`，函数目录为 `netlify/functions`。仓库已含编译成品，构建命令留空。保留根目录依赖安装以使用 Netlify Blobs。
3. 部署完成后进入自己的 HTTPS 地址，点「编辑 → 照片」添加 JPG、PNG 或 WebP 图片，再到「祝福」填写内容，保留问候语里的 `{to}` 会自动替换为对方名字。
4. 选择「保存与分享 → 生成我的分享链接」，在另一个浏览器打开只读链接，验证照片和祝福。更新后记得再点保存。部署到另一站点不会迁移原站的照片和链接。

| 模式 | 谁能做什么 |
| --- | --- |
| 仅观看 | 朋友打开就能读到祝福、查看照片并互动。 |
| 共同编辑 | 持有完整链接的人可改照片、祝福和设置，也能撤销分享。请保留含 `#edit=` 的完整地址，仅发给可信的人。 |
| 空白模板 | 每位访问者从自己浏览器的草稿或默认插画开始，不带分享者的照片。 |

多人保存时会检查版本，出现冲突可另存一棵新树。公网服务使用 Netlify Functions 和 Blobs。纯静态 GitHub Pages 不提供此接口。启用公网分享后，访客可以创建内容，会消耗站点的存储和请求额度。按实际需要设置访问限制和用量提醒。

**隐私**　生成分享链接时上传压缩后的照片、文字和设置。持有链接的人能保存或转发内容。撤销链接不会删除别人已经下载的副本。请勿把自己的照片、导出的个性化 HTML、协作链接或密钥提交到公开仓库。

## 修改与重建

```sh
npm ci
npm run setup
npm test
npm run build
npm start
```

- `client/src/config.ts` 设置默认祝福、配色、礼物数量和音乐。刷新时旧草稿可能覆盖默认值，可在新浏览器配置中检查。
- `client/src/tree.tsx`、`art.ts`、`magic.ts` 和 `fireworks.ts` 负责树、山景、珠光和烟花。`fireAudio.ts` 控制烟花声音。
- `client/src/recognize.ts`、`hand.ts`、`scripts/workerfast.js` 负责手势识别。模型与运行时位于 `site/hand`。构建会重新生成压缩分块。
- `server/tree.mjs` 是分享接口的公共逻辑。`server/local.mjs` 通过 server/relay.mjs 转发至项目网站。`netlify/functions/tree.mjs` 连接 Netlify Blobs。
- `npm test` 检查模拟手势和分享读写、冲突、权限、撤销。`npm run build` 重建 `site` 和 `offline/Noel-Lights.html`。修改源码后请同时提交成品。离线页面的在线入口可在 `client/src/cloud.tsx` 替换为自己的地址。
- 两首音频成品位于 `client/public`。如需重新合成，在仓库根目录用 Python 安装 numpy、scipy、soundfile，并确保 FFmpeg 在 PATH 中。运行 `python scripts/fireworks.py` 生成烟花声，运行 `python scripts/music.py` 生成音乐 WAV。用 `ffmpeg -y -i music.wav -b:a 128k client/public/noel.mp3` 转换，再重建项目。普通用户无需安装这些工具。

第三方组件与素材来源见 [THIRD_PARTY.md](THIRD_PARTY.md)。
