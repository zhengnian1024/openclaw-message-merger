/**
 * 消息合并配置管理
 * Message Merger Configuration Manager
 */

import { MessageBufferConfig, createDefaultConfig } from './message-merger';

export interface GatewayConfig {
  gateway?: {
    messageMerge?: MessageBufferConfig;
  };
}

export class ConfigManager {
  private config: MessageBufferConfig;

  constructor(config?: Partial<MessageBufferConfig>) {
    this.config = {
      ...createDefaultConfig(),
      ...config
    };
  }

  /**
   * 从 OpenClaw 配置加载
   */
  static fromOpenClawConfig(gatewayConfig: GatewayConfig): ConfigManager {
    const mergeConfig = gatewayConfig.gateway?.messageMerge;
    return new ConfigManager(mergeConfig);
  }

  /**
   * 获取当前配置
   */
  getConfig(): MessageBufferConfig {
    return { ...this.config };
  }

  /**
   * 更新配置
   */
  updateConfig(updates: Partial<MessageBufferConfig>): void {
    this.config = {
      ...this.config,
      ...updates
    };
  }

  /**
   * 生成 OpenClaw 配置片段
   */
  toOpenClawConfig(): GatewayConfig {
    return {
      gateway: {
        messageMerge: this.config
      }
    };
  }

  /**
   * 验证配置有效性
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.config.waitMs < 500) {
      errors.push('waitMs must be at least 500ms');
    }

    if (this.config.waitMs > 30000) {
      errors.push('waitMs must be less than 30000ms');
    }

    if (this.config.maxMessages < 1) {
      errors.push('maxMessages must be at least 1');
    }

    if (this.config.maxMessages > 20) {
      errors.push('maxMessages must be less than 20');
    }

    if (this.config.maxWaitMs < this.config.waitMs) {
      errors.push('maxWaitMs must be greater than waitMs');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * 获取配置项的说明
   */
  static getConfigDescriptions(): Record<string, string> {
    return {
      enabled: '是否启用消息合并功能',
      waitMs: '基础等待时间（毫秒），收到消息后等待多久开始合并',
      maxMessages: '最大缓冲消息数，超过这个数量立即处理',
      maxWaitMs: '最大等待时间（毫秒），防止无限等待',
      relevanceCheck: '是否进行语义相关性检测',
      relevanceModel: '相关性检测使用的模型',
      priorityKeywords: '高优先级关键词，包含这些词时立即处理',
      ignorePatterns: '可忽略的消息模式，这些消息不触发新缓冲',
      learnUserPattern: '是否学习用户习惯，自动调整参数'
    };
  }
}

/**
 * 从配置文件加载
 */
export function loadConfigFromFile(filePath: string): MessageBufferConfig {
  try {
    const fs = require('fs');
    const configData = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(configData);
    return {
      ...createDefaultConfig(),
      ...parsed.gateway?.messageMerge
    };
  } catch (error) {
    console.warn(`Failed to load config from ${filePath}, using defaults`);
    return createDefaultConfig();
  }
}

/**
 * 保存配置到文件
 */
export function saveConfigToFile(config: MessageBufferConfig, filePath: string): void {
  const fs = require('fs');
  const configData = {
    gateway: {
      messageMerge: config
    }
  };
  fs.writeFileSync(filePath, JSON.stringify(configData, null, 2));
}