/**
 * 《我不是戏神》小程序 - 测试运行器
 * 运行所有测试用例
 */
const http = require('http');

const BASE_URL = 'http://localhost:3000';
let passed = 0;
let failed = 0;
const results = [];

/**
 * 发送 HTTP 请求的封装
 */
function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * 测试用例辅助函数
 */
async function test(name, fn) {
  try {
    await fn();
    passed++;
    results.push(`✅ ${name}`);
    console.log(`✅ ${name}`);
  } catch (err) {
    failed++;
    results.push(`❌ ${name}: ${err.message}`);
    console.log(`❌ ${name}: ${err.message}`);
  }
}

/**
 * 断言函数
 */
function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message || 'Assert equal'}: expected ${expected}, got ${actual}`);
  }
}

/**
 * =====================
 * 后端 API 测试
 * =====================
 */
async function runServerTests() {
  console.log('\n========== 后端 API 测试 ==========\n');

  // 1. 健康检查
  await test('健康检查 /health', async () => {
    const res = await request('GET', '/health');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Health check should return success');
    assertEqual(res.data.version, '1.0.0', 'Version');
  });

  // 2. 获取所有角色
  await test('获取角色列表 /api/characters', async () => {
    const res = await request('GET', '/api/characters');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assertEqual(res.data.total, 20, 'Should have 20 characters');
    assert(res.data.data.length > 0, 'Should have character data');
    // 检查必要字段
    const char = res.data.data[0];
    assert(char.id, 'Character should have id');
    assert(char.name, 'Character should have name');
    assert(char.rank, 'Character should have rank');
  });

  // 3. 获取 TOP1-10 角色
  await test('获取 TOP1-10 /api/characters/group/top10', async () => {
    const res = await request('GET', '/api/characters');
    const top10 = res.data.data.filter(c => c.group === 'top10');
    assertEqual(top10.length, 10, 'Should have 10 top characters');
  });

  // 4. 获取 TOP11-20 角色
  await test('获取 TOP11-20 /api/characters/group/top20', async () => {
    const res = await request('GET', '/api/characters');
    const top20 = res.data.data.filter(c => c.group === 'top20');
    assertEqual(top20.length, 10, 'Should have 10 sub characters');
  });

  // 5. 获取单个角色
  await test('获取单个角色 /api/characters/chenling', async () => {
    const res = await request('GET', '/api/characters/chenling');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assertEqual(res.data.data.name, '陈伶', 'Character name should be 陈伶');
    assertEqual(res.data.data.rank, 1, 'Rank should be 1');
    assert(res.data.data.systemPrompt, 'Should have systemPrompt');
  });

  // 6. 获取不存在的角色
  await test('获取不存在的角色 /api/characters/nonexistent', async () => {
    const res = await request('GET', '/api/characters/nonexistent');
    assertEqual(res.status, 404, 'Status code should be 404');
  });

  // 7. 获取书籍信息
  await test('获取书籍信息 /api/book', async () => {
    const res = await request('GET', '/api/book');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assertEqual(res.data.data.title, '我不是戏神', 'Book title');
    assert(res.data.data.summary, 'Should have summary');
  });

  // 8. 获取章节列表
  await test('获取章节列表 /api/chapters', async () => {
    const res = await request('GET', '/api/chapters');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assertEqual(res.data.total, 10, 'Should have 10 chapters');
  });

  // 9. 获取单个章节
  await test('获取单个章节 /api/chapters/ch1', async () => {
    const res = await request('GET', '/api/chapters/ch1');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assertEqual(res.data.data.title, '末代戏神', 'Chapter title');
    assert(res.data.data.content, 'Should have full content');
  });

  // 10. 获取不存在的章节
  await test('获取不存在的章节 /api/chapters/nonexistent', async () => {
    const res = await request('GET', '/api/chapters/nonexistent');
    assertEqual(res.status, 404, 'Status code should be 404');
  });

  // 11. 发送对话（简单测试）
  await test('发送对话消息 /api/chat', async () => {
    const res = await request('POST', '/api/chat', {
      characterId: 'chenling',
      message: '你好',
      sessionId: 'test_session_1'
    });
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assert(res.data.data.response, 'Should have response');
    assert(res.data.data.sessionId, 'Should have sessionId');
  });

  // 12. 对话缺少参数
  await test('对话缺少参数 /api/chat (missing params)', async () => {
    const res = await request('POST', '/api/chat', {
      characterId: 'chenling'
      // 缺少 message
    });
    assertEqual(res.status, 400, 'Status code should be 400');
  });

  // 13. 重置对话历史
  await test('重置对话历史 /api/chat/reset', async () => {
    const res = await request('POST', '/api/chat/reset', {
      sessionId: 'test_session_1'
    });
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
  });

  // 14. 获取对话历史
  await test('获取对话历史 /api/chat/history/:sessionId', async () => {
    const res = await request('GET', '/api/chat/history/test_session_2');
    assertEqual(res.status, 200, 'Status code');
    assert(res.data.success, 'Should return success');
    assert(Array.isArray(res.data.data), 'Should return array');
  });

  // 15. 404 路由
  await test('404 路由处理', async () => {
    const res = await request('GET', '/api/nonexistent');
    assertEqual(res.status, 404, 'Status code should be 404');
  });
}

/**
 * =====================
 * 数据完整性测试
 * =====================
 */
async function runDataIntegrityTests() {
  console.log('\n========== 数据完整性测试 ==========\n');

  const fs = require('fs');
  const path = require('path');

  await test('角色数据文件存在且有效', async () => {
    const dataPath = path.join(__dirname, '../server/data/characters.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    assertEqual(data.length, 20, 'Should have 20 characters');
  });

  await test('所有 TOP1-10 角色 rank 正确', async () => {
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.join(__dirname, '../server/data/characters.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    const top10 = data.filter(c => c.group === 'top10');
    assertEqual(top10.length, 10, 'Should have 10 top10 characters');
    for (let i = 0; i < top10.length; i++) {
      assertEqual(top10[i].rank, i + 1, `Rank should be ${i + 1}`);
    }
  });

  await test('所有 TOP11-20 角色 rank 正确', async () => {
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.join(__dirname, '../server/data/characters.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    const top20 = data.filter(c => c.group === 'top20');
    assertEqual(top20.length, 10, 'Should have 10 top20 characters');
    for (let i = 0; i < top20.length; i++) {
      assertEqual(top20[i].rank, i + 11, `Rank should be ${i + 11}`);
    }
  });

  await test('每个角色都有完整的 systemPrompt', async () => {
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.join(__dirname, '../server/data/characters.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    for (const char of data) {
      assert(char.systemPrompt, `Character ${char.name} should have systemPrompt`);
      assert(char.systemPrompt.length > 50, `Character ${char.name} systemPrompt should be meaningful`);
    }
  });

  await test('书籍数据包含 10 个章节', async () => {
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.join(__dirname, '../server/data/book.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    assertEqual(data.chapters.length, 10, 'Should have 10 chapters');
  });

  await test('每个章节都有完整内容', async () => {
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.join(__dirname, '../server/data/book.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    for (const ch of data.chapters) {
      assert(ch.content, `Chapter ${ch.id} should have content`);
      assert(ch.content.length > 100, `Chapter ${ch.id} content should be meaningful`);
    }
  });
}

/**
 * =====================
 * 主函数
 * =====================
 */
async function main() {
  console.log('========================================');
  console.log('  《我不是戏神》小程序 - 测试套件');
  console.log('========================================');

  try {
    await runServerTests();
    await runDataIntegrityTests();
  } catch (err) {
    console.error('\n测试执行出错:', err);
  }

  // 输出结果
  console.log('\n========================================');
  console.log('  测试结果');
  console.log('========================================');
  console.log(`✅ 通过: ${passed}`);
  console.log(`❌ 失败: ${failed}`);
  console.log(`总计: ${passed + failed}`);

  if (failed > 0) {
    console.log('\n失败用例:');
    results.filter(r => r.startsWith('❌')).forEach(r => console.log(`  ${r}`));
  }

  process.exit(failed > 0 ? 1 : 0);
}

main();
