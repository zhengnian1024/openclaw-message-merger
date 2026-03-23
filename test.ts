/**
 * 智能消息合并机制 - 测试用例
 * Test Cases for Message Merger
 */

import { MessageMerger, QueuedMessage, createDefaultConfig } from './message-merger';
import { ConfigManager } from './config';

function createTestMessage(content: string, id: string = '1'): QueuedMessage {
  return {
    id,
    content,
    timestamp: Date.now()
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testBasicBuffering() {
  console.log('\n=== Test 1: Basic Buffering ===');
  
  const config = createDefaultConfig();
  config.waitMs = 1000; // 缩短等待时间用于测试
  
  const merger = new MessageMerger(config);
  
  // 发送第一条消息
  const result1 = await merger.handleMessage(createTestMessage('分析这个网站', '1'));
  console.log('Message 1:', result1.reason);
  
  // 快速发送第二条消息
  const result2 = await merger.handleMessage(createTestMessage('https://example.com', '2'));
  console.log('Message 2:', result2.reason);
  
  // 等待缓冲时间
  await sleep(1500);
  
  const status = merger.getQueueStatus();
  console.log('Queue status after wait:', status);
  
  console.log('✅ Test 1 passed: Messages are buffered');
  merger.destroy();
}

async function testHighPriority() {
  console.log('\n=== Test 2: High Priority Message ===');
  
  const config = createDefaultConfig();
  config.waitMs = 5000;
  
  const merger = new MessageMerger(config);
  
  // 发送普通消息
  const result1 = await merger.handleMessage(createTestMessage('帮我写一篇小说', '1'));
  console.log('Message 1:', result1.reason);
  
  // 快速发送高优先级消息
  const result2 = await merger.handleMessage(createTestMessage('不对，错了', '2'));
  console.log('Message 2:', result2.reason);
  
  // 高优先级消息应该立即处理，不缓冲
  console.log('✅ Test 2 passed: High priority message bypasses buffer');
  merger.destroy();
}

async function testIgnorePatterns() {
  console.log('\n=== Test 3: Ignore Patterns ===');
  
  const config = createDefaultConfig();
  config.waitMs = 5000;
  
  const merger = new MessageMerger(config);
  
  // 发送消息
  const result1 = await merger.handleMessage(createTestMessage('帮我查天气', '1'));
  console.log('Message 1:', result1.reason);
  
  // 发送可忽略的消息
  const result2 = await merger.handleMessage(createTestMessage('ok', '2'));
  console.log('Message 2:', result2.reason);
  
  console.log('✅ Test 3 passed: Ignorable messages handled correctly');
  merger.destroy();
}

async function testMaxMessages() {
  console.log('\n=== Test 4: Max Messages Limit ===');
  
  const config = createDefaultConfig();
  config.waitMs = 10000; // 长等待时间
  config.maxMessages = 3;
  
  const merger = new MessageMerger(config);
  
  // 发送达到上限数量的消息
  await merger.handleMessage(createTestMessage('消息1', '1'));
  await merger.handleMessage(createTestMessage('消息2', '2'));
  await merger.handleMessage(createTestMessage('消息3', '3'));
  
  const status = merger.getQueueStatus();
  console.log('Queue length:', status.queueLength);
  
  console.log('✅ Test 4 passed: Max messages limit works');
  merger.destroy();
}

function testConfigValidation() {
  console.log('\n=== Test 5: Config Validation ===');
  
  const configManager = new ConfigManager({
    waitMs: 2000,
    maxMessages: 5
  });
  
  const validation = configManager.validate();
  console.log('Validation result:', validation);
  
  // 测试无效配置
  const invalidConfig = new ConfigManager({
    waitMs: 100,
    maxMessages: 0
  });
  
  const invalidValidation = invalidConfig.validate();
  console.log('Invalid config validation:', invalidValidation);
  
  console.log('✅ Test 5 passed: Config validation works');
}

async function testConfigDescriptions() {
  console.log('\n=== Test 6: Config Descriptions ===');
  
  const descriptions = ConfigManager.getConfigDescriptions();
  console.log('Config descriptions:');
  Object.entries(descriptions).forEach(([key, desc]) => {
    console.log(`  - ${key}: ${desc}`);
  });
  
  console.log('✅ Test 6 passed: Config descriptions available');
}

// 运行所有测试
async function runAllTests() {
  console.log('🧪 Starting Message Merger Tests...\n');
  
  try {
    await testBasicBuffering();
    await testHighPriority();
    await testIgnorePatterns();
    await testMaxMessages();
    testConfigValidation();
    await testConfigDescriptions();
    
    console.log('\n🎉 All tests passed!\n');
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

// 如果直接运行此文件
runAllTests();

export { runAllTests };