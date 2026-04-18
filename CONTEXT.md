# NexusMap — 项目上下文文档

> 写给下一个 Claude session 看的。读完这份文档，你应该能立刻接手继续工作。

---

## 项目是什么

**NexusMap** 是一个开源的人际 & 公司关系图谱可视化产品。

核心定位：让每个人都能创建、延展、分享属于自己的知识图谱。

目标用户：投资人 / 求职者 / 初创公司创始人

参考产品：[nuwa.world](https://nuwa.world/)，视觉风格参考 Obsidian

---

## 启动方式

```bash
cd Desktop/link
npm install      # 首次安装依赖
npm start        # 启动本地服务器
# 浏览器打开 http://localhost:3001
```

---

## 当前进度

### 已完成

- [x] **项目库**（首页）：多项目管理，localStorage 持久化，可删除，点击继续上次进度
- [x] **API Key 设置**：右上角状态点，弹窗输入，存 localStorage
- [x] **自然语言输入**：输入描述 → 调用真实 Claude API 生成图谱数据
- [x] **Node.js 后端**（`server.js`）：代理 Anthropic API，解析返回 JSON 图谱
- [x] **AI 生成动画**：关键词提取展示、日志逐行出现、错误处理
- [x] **图谱可视化**：D3.js 力导向图，科幻暗色主题
  - 人物（青色）/ 公司（紫色）节点视觉区分
  - 探索 vs 未探索状态（彩色 vs 灰色虚线）
  - 三种视图：综合 / 人物 / 公司
  - 边的动画（虚线流动）+ 关系类型颜色区分
- [x] **点击"点亮"机制**：未探索节点点击展开其关联网络
- [x] **右侧详情面板**：节点信息 + 关联关系列表 + 单独点亮 / 展开全部
- [x] **自动保存**：每次探索节点后自动保存进度到 localStorage

### 下一步计划

1. **图谱分享**
   - 导出为 JSON / PNG
   - 生成可分享链接（URL hash 或 GitHub Gist）

2. **节点路径高亮**
   - 选两个节点，高亮它们之间的最短路径

3. **自动延展（后台爬取）**
   - 用户开启后，系统消耗 Token 自动扩展图谱

4. **"主链"机制**
   - 公开库 + 用户分支 + 点赞排序

5. **GitHub 开源**
   - README、License、仓库创建

---

## 文件结构

```
link/
├── index.html      # 前端（单文件 SPA）
├── server.js       # Node.js 后端（Express + Anthropic SDK）
├── package.json    # 依赖配置
├── node_modules/   # 依赖（已安装）
└── CONTEXT.md      # 本文档
```

---

## 技术栈

| 层 | 技术 |
|---|---|
| 前端可视化 | D3.js v7 力导向图 |
| 前端框架 | 纯 HTML + JS（无框架）|
| 后端 | Node.js + Express |
| LLM | Anthropic Claude Sonnet（用户自带 API Key）|
| 数据存储 | localStorage（无数据库）|

---

## 重要约定

- 用户使用自己的 Anthropic API Key（存 localStorage，不经过产品方服务器）
- 每次推送 GitHub 前必须先更新本文档
- 开发环境：Windows + Claude Code VSCode 插件
