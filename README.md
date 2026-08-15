# ZHUKEAHYEW Home Page

个人主页项目，基于 Vite 管理静态多页面构建流程。

## 页面结构

- `index.html`：主页海报
- `readme.html`：个人基本信息
- `project.html`：项目概况
- `future.html`：未来规划
- `styles.css`：四个页面共用的视觉样式

## 本地开发

需要 Node.js `^20.19.0` 或 `>=22.12.0`，并建议使用 `pnpm`。

```bash
pnpm install
pnpm run dev
```

## 生产构建

```bash
pnpm run build
```

构建产物会生成在 `dist/` 目录。

## 本地预览构建产物

```bash
pnpm run preview
```

## 部署

### Vercel

导入 GitHub 仓库后，Vercel 会读取 `package.json`：

- Build Command: `pnpm run build`
- Output Directory: `dist`

### 阿里云 ECS + Nginx

先执行：

```bash
pnpm run build
```

然后把 `dist/` 上传到服务器，例如：

```text
/var/www/zhukeahyew
```

Nginx 指向该目录即可。
