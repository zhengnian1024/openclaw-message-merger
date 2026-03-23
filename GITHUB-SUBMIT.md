# GitHub 提交指南

## 方法一：手动创建仓库（推荐新手）

### 步骤 1: 打开 GitHub
访问 https://github.com/new

### 步骤 2: 创建新仓库
- **Repository name**: `openclaw-message-merger`
- **Description**: 智能消息合并机制 for OpenClaw
- **Public** ✅
- **不要勾选** Add a README file（我们已经有了）
- 点击 **Create repository**

### 步骤 3: 推送代码
在本机终端执行：

```bash
cd /root/.openclaw/workspace/message-merger

# 初始化 git（如果还没初始化）
git init
git add .
git commit -m "feat: 添加智能消息合并功能

- 消息缓冲队列
- 相关性检测
- 优先级跳过
- 忽略模式
- 完整的测试用例"

# 添加远程仓库（把 URL 换成你创建的仓库地址）
git remote add origin https://github.com/你的用户名/openclaw-message-merger.git

# 推送
git push -u origin main
```

---

## 方法二：使用 GitHub CLI

```bash
# 安装 GitHub CLI
# macOS: brew install gh
# Linux: sudo apt install gh

# 登录
gh auth login

# 创建仓库并推送
cd /root/.openclaw/workspace/message-merger
gh repo create openclaw-message-merger --public --source=. --push
```

---

## 仓库信息（可复制）

**仓库名**: openclaw-message-merger

**描述**: 智能消息合并机制 - 当用户快速连续发送多条消息时，AI智能判断是否需要合并处理

**标签**: 
- openclaw
- chatbot
- message-merge
- ai
- typescript

---

## 提交后可以做的事

1. **提交 Issue**: 邀请其他开发者测试
2. **发到 OpenClaw Discord**: 让官方知道这个功能
3. **写一篇博客**: 分享开发经验

---

有问题随时问旺财！🐕💰