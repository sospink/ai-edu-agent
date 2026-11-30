import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const root = process.cwd();
let locale = 'en-US';
function load(name) {
  const file = path.join(root, 'src/data', name + '.ts');
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(code, { module, exports: module.exports, require: id => {
    assert.equal(id, '@/i18n');
    return { getCurrentLocale: () => locale };
  } });
  return module.exports;
}
const hub = load('agentHubSkills');
const ecosystem = load('aiSquareEcosystem');
const en = JSON.parse(fs.readFileSync('src/data/squareCatalog.en-US.json', 'utf8'));
const uiZH = JSON.parse(fs.readFileSync('src/i18n/square.zh-CN.json', 'utf8'));
const uiEN = JSON.parse(fs.readFileSync('src/i18n/square.en-US.json', 'utf8'));
const han = /[\u3400-\u9fff]/;
const placeholders = text => [...text.matchAll(/\{\{(\w+)\}\}/g)].map(match => match[1]).sort();
assert.deepEqual(Object.keys(uiEN).sort(), Object.keys(uiZH).sort());
for (const [key, text] of Object.entries(uiEN)) {
  assert.ok(!han.test(text), `英文系统文案含中文：${key}`);
  assert.deepEqual(placeholders(text), placeholders(uiZH[key]), `插值参数不一致：${key}`);
}

const source = Object.fromEntries(Object.entries({ ...hub, ...ecosystem }).filter(([, value]) => typeof value !== 'function'));
function compare(a, b, trail = []) {
  const location = trail.join('.');
  if (Array.isArray(a)) {
    assert.equal(b.length, a.length, `数组不一致：${location}`);
    a.forEach((item, index) => compare(item, b[index], [...trail, String(index)]));
  } else if (a && typeof a === 'object') {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), `字段不一致：${location}`);
    for (const key of Object.keys(a)) compare(a[key], b[key], [...trail, key]);
  } else if (typeof a === 'string') {
    assert.equal(typeof b, 'string', location);
    assert.deepEqual(placeholders(b), placeholders(a), `模板参数改变：${location}`);
    // ID、路由、样式和外部链接完全复用，语言只影响展示内容。
    if (['id', 'slug', 'key', 'category', 'kind', 'difficulty', 'recommendedModel', 'iconName', 'layerId', 'code', 'relatedCourseQuery', 'apiBaseUrl', 'apiKeyEnvVar', 'recommendedApiModel', 'value'].includes(trail.at(-1)) ||
        /(?:Class|Color|Url|URL)$/.test(trail.at(-1)) ||
        trail.some(key => ['relatedSkillSlugs', 'recommendedToolIds', 'tracks'].includes(key))) {
      assert.equal(b, a, `稳定标识被翻译：${location}`);
    }
    const skillIndex = trail[0] === 'AGENT_HUB_SKILLS' ? Number(trail[1]) : -1;
    const skill = hub.AGENT_HUB_SKILLS[skillIndex];
    const select = skill?.inputs.find(field => field.type === 'select' &&
      (trail.includes('demoPresets') ? field.key === trail.at(-1) : skill.inputs[Number(trail[3])]?.key === field.key));
    const storedValue = select && (trail.at(-1) === 'value' || trail.at(-1) === 'defaultValue' || trail.includes('demoPresets'));
    if (!storedValue && trail.at(-1) !== 'relatedCourseQuery') assert.ok(!han.test(b), `英文展示数据含中文：${location}`);
  }
}
compare(source, en);
assert.equal(en.AGENT_HUB_SKILLS.length, 30);

for (const skill of en.AGENT_HUB_SKILLS) {
  const initial = skill.demoPresets[0]?.inputs || {};
  const prompt = hub.assembleUserPrompt(skill, initial);
  assert.ok(!/\{\{\w+\}\}/.test(prompt), skill.slug);
  const md = hub.buildSkillMarkdown(skill);
  assert.ok(md.includes('## System Instructions') && md.includes(skill.slug), skill.slug);
  const snippet = hub.buildPythonSnippet(skill, initial);
  assert.ok(snippet.includes('DEEPSEEK_API_KEY'));
}
locale = 'zh-CN';
assert.ok(hub.buildSkillMarkdown(hub.AGENT_HUB_SKILLS[0]).includes('推荐输入参数说明'));

const directory = 'src/components/ai-square';
for (const name of fs.readdirSync(directory).filter(name => name.endsWith('.tsx'))) {
  const file = path.join(directory, name);
  const text = fs.readFileSync(file, 'utf8');
  const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = node => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node) ||
      ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      assert.ok(!han.test(node.text), `业务组件仍有中文展示文案：${file}:${ast.getLineAndCharacterOfPosition(node.pos).line + 1}`);
    }
    if (ts.isCallExpression(node) && node.expression.getText(ast) === 'squareText' && ts.isStringLiteral(node.arguments[0])) {
      assert.ok(node.arguments[0].text in uiEN, `未定义消息：${node.arguments[0].text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
}
console.log(`AI 广场：${Object.keys(uiEN).length} 对 UI 文案、30 个双语 Skill、数据契约、导出模板和 AST 检查通过`);
