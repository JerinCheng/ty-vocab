# TY不想背单词 🐱🐶

一个装进 iPhone 主屏幕的背单词 PWA：查词 → 加入单词本 → 按遗忘曲线滚动复习。

## 功能

- 🔍 查词：58,000+ 常用词离线中文释义 + 音标 + 词性；在线补充英文释义、中英例句
- 📒 单词本：搜索 / 排序 / 删除，查看复习次数、记忆强度、下次复习时间
- 🔁 背单词：两种卡片自动轮换
  - 看中文 → 拼写英文（💡 提示逐字母揭示）
  - 看英文 → 认识 / 不认识（底部按钮 + 左右滑）
- 🧠 遗忘曲线：类 SM-2 算法，根据对错、是否用提示、反应时长、认识速度自动调整记忆强度与复习间隔
- 🎨 每天随机背景：101 个手绘小角色（深色主题，学习时自动降噪）
- 📴 离线可用：单词本和已加载的词条断网也能背

## 本地预览

```bash
python -m http.server 8765
# 打开 http://127.0.0.1:8765
```

## 部署到 GitHub Pages

1. 在 GitHub 新建一个仓库（例如 `ty-vocab`），不要勾选 README
2. 在本目录执行：

```bash
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

3. 仓库 Settings → Pages → Source 选择 `Deploy from a branch` → `main` / `(root)` → Save
4. 等 1 分钟，访问 `https://<用户名>.github.io/<仓库名>/`

## 安装到 iPhone

1. 用 **Safari** 打开上面的网址（微信内打开不行）
2. 点底部分享按钮 → **添加到主屏幕**
3. 以后从主屏幕打开，全屏运行

> 数据存在 iPhone 本地（localStorage），删除主屏幕图标或清除 Safari 网站数据会丢失记录。

## 数据来源

- 离线词库：[ECDICT](https://github.com/skywind3000/ECDICT)（MIT）
- 英文释义：dictionaryapi.dev
- 例句：Vocabulary.com Corpus API（在线）
- 例句中文：MyMemory 翻译（在线，仅供辅助）
