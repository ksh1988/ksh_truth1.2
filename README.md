# 金秀贤事件澄清网站

一个由 `site_data.json` 驱动的 Vue 3 单页网站。进入网站后直接展示司法进展时间线，其他资料通过左侧菜单查看。

正式站由 Cloudflare Pages 托管，GitHub 保存代码，图片和视频由 Cloudflare R2 提供。每次更新请按 [维护规则](AGENTS.md) 检查并按需同步 [网站维护交接手册](网站维护交接.md)。发布与回退见手册第 5 节。

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

## 更新内容

直接修改项目根目录的 `site_data.json`。页面支持：

- `timeline`：时间线
- `comparison`：对比表
- `list`：资料列表
- `two-level`：二级菜单
- `matrix`：矩阵表格

`label` 与 `imgs` 会按照当前的 `zh`、`ko`、`en` 语言显示；`imgs.shared` 中的图片会在所有语言下显示。
# ksh_truth1.2
