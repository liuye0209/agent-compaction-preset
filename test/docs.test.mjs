import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const zh = fs.readFileSync(new URL('../README.zh-CN.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function extractNumberedHeadings(markdown) {
  return [...markdown.matchAll(/^##\s+(\d+)\.\s+(.+)$/gm)].map((match) => ({
    number: Number(match[1]),
    title: match[2].trim(),
  }));
}

test('README documents every agent and the default policy', () => {
  for (const name of ['OpenCode', 'DSH', 'Codex', 'Claude Code', 'Gemini CLI', 'Qwen Code']) {
    assert.match(readme, new RegExp(name));
  }
  assert.match(readme, /190,?000/);
  assert.match(readme, /50,?000/);
  assert.match(readme, /partial/i);
  assert.match(readme, /backup/i);
  assert.match(readme, /restore/i);
});

test('README has the required sections and exact capability rows', () => {
  for (const pattern of [
    /^##\s+\d+\.\s+Capability matrix$/m,
    /^##\s+\d+\.\s+Quick start$/m,
    /^##\s+\d+\.\s+Commands and options$/m,
    /^##\s+\d+\.\s+Exact values written$/m,
    /^##\s+\d+\.\s+Full vs partial support$/m,
    /^##\s+\d+\.\s+Backup, verify, and restore$/m,
    /^##\s+\d+\.\s+Manual template for OpenCode JSONC$/m,
    /^##\s+\d+\.\s+Limitations$/m,
    /^##\s+\d+\.\s+Development and testing$/m,
    /^##\s+\d+\.\s+Roadmap$/m,
    /^##\s+\d+\.\s+License$/m,
  ]) {
    assert.match(readme, pattern);
  }

  const headings = extractNumberedHeadings(readme);
  assert.deepEqual(
    headings.map((h) => h.number),
    headings.map((_, index) => index + 1),
  );

  for (const row of [
    '| OpenCode | `full` | `compaction.auto: true`, `compaction.buffer: 10000` (190K effective on a 200K window) | `compaction.keep.tokens: 50000` | `~/.config/opencode/opencode.json` |',
    '| DSH | `full` | `auto: true`, `thresholdRatio: 0.95`, `headroomTokens: 0`, `maxTokens: 8192` (190K effective on a 200K window) | `retainTokens: 50000` | `~/.dsh/profiles/<profile>/cordis.patch.yml` |',
    '| Codex CLI | `partial` | `model_context_window = 200000`, `model_auto_compact_token_limit = 190000` | `N/A` | `~/.codex/config.toml` |',
    '| Claude Code | `partial` | `autoCompactEnabled: true`, `autoCompactWindow: 190000` (v2.1.288+) | `N/A` | `~/.claude/settings.json` |',
    '| Gemini CLI | `partial` | `model.compressionThreshold: 0.95` | `N/A` | `~/.gemini/settings.json` |',
    '| Qwen Code | `partial` | `context.autoCompactThreshold: 0.95` | `N/A` | `~/.qwen/settings.json` |',
  ]) {
    assert.ok(readme.includes(row), `missing capability row ${row}`);
  }

  const manualSection = headings.find((h) => h.title === 'Manual template for OpenCode JSONC')?.number;
  const limitationsSection = headings.find((h) => h.title === 'Limitations')?.number;
  assert.ok(manualSection && limitationsSection);
  assert.match(readme, new RegExp(`sections ${manualSection} and ${limitationsSection}`));
  assert.match(readme, /95% of/);
  assert.match(readme, /`--context`/);
  assert.match(readme, /`--trigger`/);
  assert.match(readme, /N\/A/);
  assert.match(readme, /190,?000/);
  assert.match(readme, /50,?000/);
  assert.match(readme, /Codex CLI also\s+writes the window as `model_context_window`/);
  assert.match(readme, /no profile or more than one profile exists/);
  assert.match(readme, /failed check returns exit code 1 before `--strict`/);
  assert.match(readme, /checked for parseability as JSON, TOML, or\s+DSH YAML/);
});

test('Chinese README has the same sections and capability rows', () => {
  for (const pattern of [
    /^##\s+\d+\.\s+能力矩阵$/m,
    /^##\s+\d+\.\s+快速开始$/m,
    /^##\s+\d+\.\s+命令和选项$/m,
    /^##\s+\d+\.\s+写入的确切值$/m,
    /^##\s+\d+\.\s+完整支持与部分支持$/m,
    /^##\s+\d+\.\s+备份、验证和恢复$/m,
    /^##\s+\d+\.\s+OpenCode JSONC 手动模板$/m,
    /^##\s+\d+\.\s+限制$/m,
    /^##\s+\d+\.\s+开发和测试$/m,
    /^##\s+\d+\.\s+路线图$/m,
    /^##\s+\d+\.\s+许可证$/m,
  ]) {
    assert.match(zh, pattern);
  }

  const enHeadings = extractNumberedHeadings(readme);
  const zhHeadings = extractNumberedHeadings(zh);
  assert.deepEqual(
    zhHeadings.map((h) => h.number),
    zhHeadings.map((_, index) => index + 1),
  );
  assert.equal(zhHeadings.length, enHeadings.length);

  const zhManualSection = zhHeadings.find((h) => h.title === 'OpenCode JSONC 手动模板')?.number;
  const zhLimitationsSection = zhHeadings.find((h) => h.title === '限制')?.number;
  assert.ok(zhManualSection && zhLimitationsSection);
  assert.match(zh, new RegExp(`第 ${zhManualSection} 节和第 ${zhLimitationsSection} 节`));

  for (const row of [
    '| OpenCode | `full` | `compaction.auto: true`、`compaction.buffer: 10000`（在 200K 窗口上有效触发为 190K） | `compaction.keep.tokens: 50000` | `~/.config/opencode/opencode.json` |',
    '| DSH | `full` | `auto: true`、`thresholdRatio: 0.95`、`headroomTokens: 0`、`maxTokens: 8192`（在 200K 窗口上有效触发为 190K） | `retainTokens: 50000` | `~/.dsh/profiles/<profile>/cordis.patch.yml` |',
    '| Codex CLI | `partial` | `model_context_window = 200000`、`model_auto_compact_token_limit = 190000` | `N/A` | `~/.codex/config.toml` |',
    '| Claude Code | `partial` | `autoCompactEnabled: true`、`autoCompactWindow: 190000`（v2.1.288+） | `N/A` | `~/.claude/settings.json` |',
    '| Gemini CLI | `partial` | `model.compressionThreshold: 0.95` | `N/A` | `~/.gemini/settings.json` |',
    '| Qwen Code | `partial` | `context.autoCompactThreshold: 0.95` | `N/A` | `~/.qwen/settings.json` |',
  ]) {
    assert.ok(zh.includes(row), `missing capability row ${row}`);
  }
  for (const name of ['OpenCode', 'DSH', 'Codex CLI', 'Claude Code', 'Gemini CLI', 'Qwen Code']) {
    assert.match(zh, new RegExp(name));
  }
  for (const support of ['`full`', '`partial`']) {
    assert.ok(zh.includes(support), `missing ${support}`);
  }
  assert.match(zh, /部分支持|partial/i);
  assert.match(zh, /95%/);
  assert.match(zh, /`--context`/);
  assert.match(zh, /`--trigger`/);
  assert.match(zh, /N\/A/);
  assert.match(zh, /190,?000/);
  assert.match(zh, /50,?000/);
  assert.match(zh, /Codex CLI 还会把上下文窗口写入 `model_context_window`/);
  assert.match(zh, /不存在 profile 或存在多个 profile/);
  assert.match(zh, /检查失败会优先返回退出码 1/);
  assert.match(zh, /按 JSON、TOML 或 DSH YAML 检查可解析性/);
});
