# 集成指南 - Message Merger 接入 OpenClaw Gateway

本文档说明如何将 Message Merger 集成到 OpenClaw Gateway 中。

## 集成方式

### 方式一：作为 Gateway 插件（推荐）

```
1. 编译 TypeScript → JavaScript
2. 放入 Gateway 插件目录
3. 在 Gateway 配置中启用
```

```bash
# 编译
cd message-merger
npm install
npm run build

# 复制到 Gateway 插件目录
cp -r dist/* /path/to/openclaw/gateway/plugins/message-merger/
```

### 方式二：作为独立服务运行

```bash
# 启动独立服务
npm run start

# 服务默认监听端口
# POST http://localhost:3001/merge
```

## Gateway 配置修改

### 修改 openclaw.json

```json
{
  "gateway": {
    "plugins": {
      "message-merger": {
        "enabled": true,
        "config": {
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
  }
}
```

## 消息流程

```
用户发送消息
    ↓
Gateway 接收消息
    ↓
Message Merger 拦截
    ↓
[判断是否需要缓冲？]
    ├─ 是 → 加入队列，等待合并
    └─ 否 → 继续原有流程
    ↓
处理完成，返回响应
```

## API 接口

如果作为独立服务运行：

### POST /merge

合并消息请求

**请求体：**
```json
{
  "messages": [
    { "id": "1", "content": "分析这个", "timestamp": 1234567890 },
    { "id": "2", "content": "https://example.com", "timestamp": 1234567891 }
  ]
}
```

**响应：**
```json
{
  "merged": true,
  "messages": [...],
  "reason": "buffered"
}
```

### GET /status

获取合并器状态

**响应：**
```json
{
  "queueLength": 3,
  "isProcessing": false,
  "enabled": true
}
```

### POST /config

动态更新配置

**请求体：**
```json
{
  "waitMs": 5000
}
```

## 事件监听

在 Gateway 中监听消息合并事件：

```typescript
import { MessageMerger } from './message-merger';

const merger = new MessageMerger(config);

// 监听处理完成事件
merger.on('process', (messages) => {
  console.log('处理了合并后的消息:', messages.length, '条');
});

// 监听分割事件（当有需要分开处理的消息时）
merger.on('split', ({ relevant, irrelevant }) => {
  console.log('相关消息:', relevant.length);
  console.log('不相关消息:', irrelevant.length);
});
```

## 与现有 Gateway 代码集成

在 Gateway 的消息处理流程中找到类似这样的代码：

```typescript
// 原代码
async function handleMessage(ctx, next) {
  const message = ctx.message;
  // 处理消息...
  await next();
}
```

修改为：

```typescript
// 修改后的代码
import { MessageMerger, createDefaultConfig } from './message-merger';

const merger = new MessageMerger(createDefaultConfig());

async function handleMessage(ctx, next) {
  const message = ctx.message;
  
  const result = await merger.handleMessage({
    id: message.id,
    content: message.content,
    timestamp: message.timestamp
  });
  
  if (result.merged && result.messages.length > 1) {
    // 合并处理
    const mergedContent = result.messages.map(m => m.content).join('\n');
    ctx.message.content = mergedContent;
  }
  
  await next();
}
```

## 监控与调试

### 启用调试日志

```json
{
  "gateway": {
    "messageMerge": {
      "enabled": true,
      "debug": true
    }
  }
}
```

### 常见问题

**Q: 消息缓冲时间太长**
A: 调整 `waitMs` 参数，建议 2000-5000ms

**Q: 重要消息被延迟处理**
A: 确保关键词在 `priorityKeywords` 中

**Q: 内存占用过高**
A: 检查 `maxMessages` 设置，不要设置过大

## 性能优化建议

1. **模型调用优化**: relevanceCheck 使用轻量免费模型
2. **缓存**: 用户习惯数据可缓存到 Redis
3. **限流**: 添加 QPS 限制防止滥用

## 后续规划

- [ ] 支持 WebSocket 实时推送
- [ ] 添加 Redis 分布式缓存
- [ ] 支持自定义合并策略
- [ ] 性能监控面板

---

有问题？提交 Issue: https://github.com/your-repo/message-merger/issues