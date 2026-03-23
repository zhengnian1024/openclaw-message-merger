# 🔄 OpenClaw Message Merger

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="license">
  <img src="https://img.shields.io/badge/node-%3E%3D18-green.svg" alt="node">
  <img src="https://img.shields.io/badge/typescript-%3E%3D5.0-orange.svg" alt="typescript">
</p>

> 当用户快速连续发送多条消息时，智能判断是否需要合并处理，避免重复回复和上下文断裂。

## ✨ 特性

| 特性 | 说明 |
|------|------|
| 📬 **消息缓冲** | 收到新消息后等待 N 秒再处理 |
| 🔍 **相关性检测** | 智能判断消息是否与当前任务相关 |
| ⚡ **优先级跳过** | 紧急消息立即处理，不等待 |
| 🎯 **智能忽略** | 确认词("ok"、"好")不触发新缓冲 |
| 📊 **用户习惯学习** | 自适应调整参数（开发中） |

## 🚀 快速开始

```bash
# 克隆项目
git clone https://github.com/openclaw-community/openclaw-message-merger.git
cd openclaw-message-merger

# 安装依赖
npm install

# 编译
npm run build

# 测试
npm test
```

## ⚙️ 配置

在 `openclaw.json` 中添加：

```json
{
  "gateway": {
    "messageMerge": {
      "enabled": true,
      "waitMs": 3000,
      "maxMessages": 5,
      "maxWaitMs": 10000,
      "relevanceCheck": true,
      "relevanceModel": "nvidia/deepseek-v3.2",
      "priorityKeywords": ["紧急", "立刻", "快", "不对", "错了"],
      "ignorePatterns": ["ok", "好", "👌", "收到"]
    }
  }
}
```

## 📖 使用示例

```typescript
import { MessageMerger, createDefaultConfig } from './message-merger';

const merger = new MessageMerger(createDefaultConfig());

// 处理消息
const result = await merger.handleMessage({
  id: '1',
  content: '帮我分析这个网站',
  timestamp: Date.now()
});

console.log(result);
// { merged: true, messages: [...], reason: 'buffering' }

// 监听处理事件
merger.on('process', (messages) => {
  console.log('处理合并后的消息:', messages.length, '条');
});
```

## 🎬 场景演示

### 场景 1: 用户补充信息
```
用户: "帮我分析这个网站"
用户: "https://example.com"
        ↓
AI: "好的，我来分析 https://example.com..."
```

### 场景 2: 紧急修正
```
用户: "翻译成英文"
用户: "不对，是日文"  ← 立即处理
        ↓
AI: "好的，翻译成日文..."
```

### 场景 3: 确认消息
```
用户: "帮我查天气"
用户: "ok"  ← 不触发新缓冲
        ↓
AI: "今天天气晴..."
```

## 📁 项目结构

```
message-merger/
├── src/
│   ├── message-merger.ts   # 核心逻辑
│   ├── config.ts           # 配置管理
│   └── test.ts             # 测试用例
├── dist/                   # 编译输出
├── README.md               # 使用说明
├── INTEGRATION.md          # 集成指南
├── LICENSE                 # MIT 许可证
└── package.json
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📜 许可证

MIT License - 详情见 [LICENSE](./LICENSE)

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/openclaw">OpenClaw Community</a>
</p>