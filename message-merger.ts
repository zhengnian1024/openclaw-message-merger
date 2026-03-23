/**
 * 智能消息合并机制 - 核心模块
 * Intelligent Message Merging for OpenClaw
 * 
 * 功能：当用户快速连续发送多条消息时，智能判断是否需要合并处理
 */

import { EventEmitter } from 'events';

export interface MessageBufferConfig {
  enabled: boolean;
  waitMs: number;           // 基础等待时间（毫秒）
  maxMessages: number;      // 最大缓冲消息数
  maxWaitMs: number;        // 最大等待时间（毫秒）
  relevanceCheck: boolean;  // 是否进行语义相关性检测
  relevanceModel?: string;  // 相关性检测使用的模型
  priorityKeywords: string[];  // 高优先级关键词
  ignorePatterns: string[];    // 可忽略的消息模式
  learnUserPattern: boolean;   // 是否学习用户习惯
}

export interface QueuedMessage {
  id: string;
  content: string;
  timestamp: number;
  metadata?: any;
}

export interface MergeResult {
  merged: boolean;
  messages: QueuedMessage[];
  reason?: string;
}

export class MessageMerger extends EventEmitter {
  private config: MessageBufferConfig;
  private messageQueue: QueuedMessage[] = [];
  private processingTimer: NodeJS.Timeout | null = null;
  private bufferTimer: NodeJS.Timeout | null = null;
  private isProcessing: boolean = false;
  private lastProcessingEnd: number = 0;
  
  // 用户习惯学习
  private userPatterns: Map<string, UserPattern> = new Map();
  
  constructor(config: MessageBufferConfig) {
    super();
    this.config = config;
  }

  /**
   * 处理新消息
   */
  async handleMessage(message: QueuedMessage): Promise<MergeResult> {
    if (!this.config.enabled) {
      return { merged: false, messages: [message] };
    }

    // 检查是否是高优先级消息
    if (this.isHighPriorityMessage(message.content)) {
      this.clearBuffer();
      return { merged: false, messages: [message], reason: 'high_priority' };
    }

    // 检查是否是可忽略的消息
    if (this.isIgnorableMessage(message.content)) {
      return { merged: false, messages: [message], reason: 'ignored' };
    }

    // 如果正在处理中，将消息加入队列
    if (this.isProcessing) {
      this.messageQueue.push(message);
      
      // 限制队列大小
      if (this.messageQueue.length >= this.config.maxMessages) {
        this.processBuffer();
      }
      
      return { merged: true, messages: this.messageQueue, reason: 'queued' };
    }

    // 开始缓冲计时
    this.startBufferTimer();
    this.messageQueue.push(message);
    
    return { merged: true, messages: this.messageQueue, reason: 'buffering' };
  }

  /**
   * 启动缓冲计时器
   */
  private startBufferTimer(): void {
    if (this.bufferTimer) {
      clearTimeout(this.bufferTimer);
    }

    this.bufferTimer = setTimeout(() => {
      this.processBuffer();
    }, this.config.waitMs);
  }

  /**
   * 处理缓冲队列
   */
  private async processBuffer(): Promise<void> {
    if (this.messageQueue.length === 0) return;

    this.clearBuffer();
    this.isProcessing = true;

    const messages = [...this.messageQueue];
    this.messageQueue = [];

    // 触发消息处理事件
    this.emit('process', messages);

    // 如果启用了相关性检测
    if (this.config.relevanceCheck && messages.length > 1) {
      const relevantMessages = await this.checkRelevance(messages);
      
      if (relevantMessages.length < messages.length) {
        // 有不相关的消息，需要分开处理
        this.emit('split', {
          relevant: relevantMessages,
          irrelevant: messages.filter(m => !relevantMessages.includes(m))
        });
      }
    }

    // 标记处理完成
    this.isProcessing = false;
    this.lastProcessingEnd = Date.now();
  }

  /**
   * 检查消息相关性（语义检测）
   */
  private async checkRelevance(messages: QueuedMessage[]): Promise<QueuedMessage[]> {
    if (!this.config.relevanceModel || messages.length <= 1) {
      return messages;
    }

    // TODO: 调用语义模型进行相关性检测
    // 这里需要接入 OpenClaw 的模型调用能力
    
    // 暂时返回所有消息（简化实现）
    return messages;
  }

  /**
   * 判断是否为高优先级消息
   */
  private isHighPriorityMessage(content: string): boolean {
    const lowerContent = content.toLowerCase();
    return this.config.priorityKeywords.some(keyword => 
      lowerContent.includes(keyword.toLowerCase())
    );
  }

  /**
   * 判断是否是可忽略的消息
   */
  private isIgnorableMessage(content: string): boolean {
    const lowerContent = content.toLowerCase().trim();
    return this.config.ignorePatterns.some(pattern => 
      lowerContent === pattern.toLowerCase()
    );
  }

  /**
   * 清空缓冲区
   */
  private clearBuffer(): void {
    if (this.bufferTimer) {
      clearTimeout(this.bufferTimer);
      this.bufferTimer = null;
    }
    if (this.processingTimer) {
      clearTimeout(this.processingTimer);
      this.processingTimer = null;
    }
  }

  /**
   * 获取当前队列状态
   */
  getQueueStatus(): {
    queueLength: number;
    isProcessing: boolean;
    timeSinceLastProcess: number;
  } {
    return {
      queueLength: this.messageQueue.length,
      isProcessing: this.isProcessing,
      timeSinceLastProcess: Date.now() - this.lastProcessingEnd
    };
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<MessageBufferConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * 销毁实例
   */
  destroy(): void {
    this.clearBuffer();
    this.messageQueue = [];
    this.removeAllListeners();
  }
}

/**
 * 用户习惯数据
 */
interface UserPattern {
  userId: string;
  avgMessagesPerBurst: number;
  preferredWaitMs: number;
  messageCount: number;
  totalBursts: number;
}

/**
 * 创建默认配置
 */
export function createDefaultConfig(): MessageBufferConfig {
  return {
    enabled: true,
    waitMs: 3000,
    maxMessages: 5,
    maxWaitMs: 10000,
    relevanceCheck: true,
    relevanceModel: 'nvidia/deepseek-v3.2',
    priorityKeywords: ['紧急', '立刻', '快', '不对', '错了', 'cancel', 'stop'],
    ignorePatterns: ['ok', '好', '👌', '收到', '嗯', 'ok', 'yes'],
    learnUserPattern: true
  };
}