# 食智星 · 部署说明

## 一、线上地址

| 类型 | 地址 | 状态 |
| --- | --- | --- |
| GitHub Pages（正式） | https://zk667-debug.github.io/foodsci/ | 已上线，HTTP 200 |
| WorkBuddy 内置临时链接 | https://shizhixing.app.workbuddy.host/?sharecode=UI3U5ZZTZR | 可用，非正式地址 |

GitHub 仓库：https://github.com/zk667-debug/foodsci

---

## 二、项目文件结构

```
foodsci/
├── index.html                          # 页面结构
├── css/style.css                       # 浅色主题样式、响应式布局
├── js/api.js                           # 本地示例知识库接口（可切换真实 endpoint）
├── js/app.js                           # 图库、SVG 结构图、报告与问答交互
├── .github/workflows/deploy-pages.yml  # GitHub Pages 自动部署工作流
├── .gitignore                          # 排除本地工作数据
└── DEPLOYMENT.md                       # 本文档
```

页面完全由内联 SVG 绘制图形，无外部字体、图片或后端依赖；默认使用 `js/api.js` 中的本地示例知识库，配置 `config.endpoint` 后可接入真实接口。

---

## 三、自动部署配置

部署依靠 `.github/workflows/deploy-pages.yml`：

- **触发条件**：推送到 `main` 分支，或在 Actions 页面手动 `workflow_dispatch`
- **权限**：`contents: read`、`pages: write`、`id-token: write`
- **执行步骤**：
  1. `actions/checkout@v4` 拉取代码
  2. 删除 `.workbuddy/`（避免把本地数据上传）
  3. `actions/configure-pages@v4` 配置 Pages
  4. `actions/upload-pages-artifact@v3`（`path: .`）上传站点文件
  5. `actions/deploy-pages@v4` 发布到 Pages

GitHub Pages 的 Source 必须选择 **GitHub Actions**。对应 API 设置为：

```http
POST /repos/{owner}/{repo}/pages
Content-Type: application/json

{"build_type": "workflow"}
```

> 注意：站点尚未创建时用 `POST`；已存在后才用 `PUT /pages` 修改。字段是 `build_type: workflow`，不是 `source_type: github-actions`。

---

## 四、本次部署记录（2026-11-30）

1. 手动创建公开仓库 `zk667-debug/foodsci`，并添加 `README.md`。
2. WorkBuddy 的 GitHub 连接器只有读权限，批量推送、单文件创建、更新 README 均返回 `403 Resource not accessible by integration`。
3. 改用具备 `repo` + `workflow` 权限的经典 Personal Access Token。
4. 本机 Git 的 HTTPS 握手失败（schannel 与 OpenSSL 均异常），因此改用 **GitHub Contents API** 逐个上传 6 个文件，全部成功。
5. 使用 `POST /pages` 创建 Pages 站点并设为 GitHub Actions 构建。
6. 通过 `workflow_dispatch` 触发部署，约 20 秒后运行成功。
7. 验证：https://zk667-debug.github.io/foodsci/ 返回 HTTP 200，页面标题正确。

Token 未写入项目文件，推送所用的临时 Git remote 已删除。

---

## 五、后续如何更新线上网站

### 方式 A：GitHub 网页直接编辑（最简单）

打开 https://github.com/zk667-debug/foodsci ，进入对应文件点铅笔图标修改并提交。提交到 `main` 后 Actions 会自动重新部署，约 1 分钟生效。

### 方式 B：本地 Git 推送

当前本地仓库在 `master` 分支，线上在 `main`，且两边历史不同（线上多一个 README 提交）。首次从本地推送前需先对齐历史，例如：

```bash
git remote add origin https://github.com/zk667-debug/foodsci.git
git fetch origin main
git merge --allow-unrelated-histories origin/main
git push origin master:main
```

此后保持 `main` 分支即可。

### 方式 C：通过 API 上传单个文件

```bash
curl -X PUT \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Accept: application/vnd.github+json" \
  -H "Content-Type: application/json" \
  -d "{\"message\":\"update\",\"content\":\"$(base64 -w0 index.html)\",\"branch\":\"main\"}" \
  https://api.github.com/repos/zk667-debug/foodsci/contents/index.html
```

如果更新的是 `.github/workflows/` 下的文件，Token 需要额外的 `workflow` 权限。

---

## 六、安全建议

本次使用的 Token 具备仓库写权限，建议部署完成后到 https://github.com/settings/tokens 撤销它。若需要长期自动部署，优先使用 GitHub Actions 内置的 `GITHUB_TOKEN` 或配置专用部署密钥，不要长期保留个人 Token。

---

## 七、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `403 Resource not accessible by integration` | 连接器/Token 无仓库写权限 | 换用具备 `repo`、`workflow` 权限的 Token |
| Actions 在 `Setup Pages` 步骤失败 | 仓库尚未创建 Pages 站点 | 用 `POST /pages` 创建，`build_type: workflow` |
| `PUT /pages` 返回 404 | 站点不存在时不应使用 PUT | 改用 POST 创建 |
| 页面更新后仍是旧内容 | 浏览器缓存或部署未完成 | 查看 Actions 运行状态，强制刷新浏览器 |
| 本机 `git push` SSL 握手失败 | 本机网络/Git SSL 后端问题 | 改用 GitHub Contents API 上传 |
