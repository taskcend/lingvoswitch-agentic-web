// Automated WWAW Conformance, Security & Multi-Agent Engine Test Suite
// Run with: npm test (Node.js 22+, zero external dependencies)

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createStudioServer } from '../server.mjs';
import {
  LayoutSwitchEngine,
  SemanticMathEngine,
  EditorialRewriteEngine,
  WWAWValidator,
  PeerRegistry,
  resolveRouterFromKeyAndSelection,
  registerActions
} from '../public/lingvoswitch-agent.js';
import { registerActions as registerBridgeActions } from '../public/bridge/bridge-actions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

test('1. WWAW MVP 0.3 Manifest, Action Bridge & Neuro SAN Network Graph Conformance', async () => {
  const wellKnownRaw = await fs.readFile(path.join(PUBLIC_DIR, '.well-known/agent-manifest.json'), 'utf8');
  const rootManifestRaw = await fs.readFile(path.join(PUBLIC_DIR, 'agent-manifest.json'), 'utf8');
  assert.equal(wellKnownRaw, rootManifestRaw, '/.well-known/agent-manifest.json and /agent-manifest.json must stay byte-identical');

  const manifest = JSON.parse(wellKnownRaw);
  const network = JSON.parse(await fs.readFile(path.join(PUBLIC_DIR, 'agents/lingvoswitch.network.json'), 'utf8'));
  const links = JSON.parse(await fs.readFile(path.join(PUBLIC_DIR, 'links.json'), 'utf8'));
  const bridgeManifest = JSON.parse(await fs.readFile(path.join(PUBLIC_DIR, 'bridge/agent-manifest.json'), 'utf8'));

  const validation = WWAWValidator.validateManifestAndNetwork(manifest, network);
  assert.equal(validation.ok, true, `Validation failed: ${JSON.stringify(validation.checks.filter((c) => !c.ok))}`);
  assert.equal(manifest.networks[0].name, 'lingvoswitch_studio');
  assert.equal(manifest.networks[0].front_man, 'lingvoswitch_coordinator');
  assert.equal(manifest.networks[0].hocon, './agents/lingvoswitch.network.json');
  assert.equal(manifest.actions.bridge, './bridge/action-bridge.html');
  assert.equal(manifest.actions.module, './lingvoswitch-agent.js');
  assert.equal(bridgeManifest.networks[0].name, 'lingvoswitch_studio');
  assert.equal(bridgeManifest.actions.version, 1);
  assert.equal(manifest.llm_router.base_url, 'https://generativelanguage.googleapis.com/v1beta/openai');
  assert.deepEqual(manifest.actions.effects.irreversible, ['commit_document_replacement']);
  assert.equal(links.version, 1);

  // Verify registerActions exports on both module and cross-origin bridge
  const registered = [];
  registerActions({ register: (d) => registered.push(d) });
  assert.equal(registered.length, 3);
  assert.equal(registered.every((a) => a.effect === 'read'), true);

  const bridgeRegistered = [];
  registerBridgeActions({ register: (d) => bridgeRegistered.push(d) });
  assert.equal(bridgeRegistered.length, 3);
  const layoutExec = await bridgeRegistered[0].execute({ text: 'ghbdtn nmsfte dkssud' });
  assert.equal(layoutExec.ok, true);
  assert.ok(layoutExec.convertedText.includes('привет'));

  // Verify supported Google DeepMind Gemini API & Gemma 4 models in metadata
  assert.ok(manifest.metadata.supported_models.google_gemini_api.includes('models/gemini-3.8-flash'));
  assert.ok(manifest.metadata.supported_models.google_gemini_api.includes('models/gemini-3.5-flash-lite'));
  assert.ok(manifest.metadata.supported_models.local_ollama_gemma4.includes('gemma4:12b'));
  assert.ok(manifest.metadata.supported_models.local_ollama_gemma4.includes('gemma4:e4b'));
});

test('2. Strict CSP Compliance, WWAW <link rel="agent-manifest"> & Zero Secrets Across Entire Repository', async () => {
  for (const relHtml of ['index.html', 'bridge/action-bridge.html']) {
    const html = await fs.readFile(path.join(PUBLIC_DIR, relHtml), 'utf8');
    assert.equal(/<style\b/i.test(html), false, `${relHtml} must contain 0 inline <style> tags`);
    assert.equal(/\sstyle\s*=/i.test(html), false, `${relHtml} must contain 0 inline style= attributes`);
    assert.equal(/\son[a-z]+\s*=/i.test(html), false, `${relHtml} must contain 0 inline on*= event attributes`);
    const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    assert.ok(scriptTags.length >= 1, `${relHtml}: Expected external module script tag`);
    for (const [, attrs, body] of scriptTags) {
      assert.equal(/\bsrc\s*=/i.test(attrs), true, `${relHtml}: Every <script> must load an external src=`);
      assert.equal(body.trim(), '', `${relHtml}: Inline script body must be empty`);
    }
  }

  const indexHtml = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  assert.equal(indexHtml.includes('rel="agent-manifest"'), true, 'Expected WWAW <link rel="agent-manifest">');
  assert.equal(indexHtml.includes('id="staged-dismiss-btn"'), true, 'Expected #staged-dismiss-btn in staged draft card');

  // Required Stage 1 conformance marks
  for (const mark of ['key', 'key-save', 'input', 'send']) {
    assert.equal(indexHtml.includes(`data-agent-check="${mark}"`), true, `Missing data-agent-check="${mark}"`);
  }

  // Scan all text files in repository for secret patterns
  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name.endsWith('.png')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files.push(...await walk(full));
      else files.push(full);
    }
    return files;
  }

  const secretPattern = /\b(AIza[0-9A-Za-z_-]{32,}|sk-[0-9A-Za-z_-]{28,}|otk_[0-9A-Za-z_-]{24,}|gsk_[0-9A-Za-z_-]{24,})\b/;
  for (const file of await walk(ROOT_DIR)) {
    const content = await fs.readFile(file, 'utf8');
    assert.equal(secretPattern.test(content), false, `Potential secret pattern detected in ${file}`);
  }
});

test('3. HTTP Server CORS, Action Bridge Framing CSP, Companion Redirects & Method Guards', async () => {
  const server = createStudioServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const manifestResp = await fetch(`${base}/.well-known/agent-manifest.json`, {
      headers: { Origin: 'https://external-caller.example' }
    });
    assert.equal(manifestResp.status, 200);
    assert.equal(manifestResp.headers.get('access-control-allow-origin'), '*');

    const subfolderManifestResp = await fetch(`${base}/lingvoswitch-agent/agent-manifest.json`, {
      headers: { Origin: 'https://external-caller.example' }
    });
    assert.equal(subfolderManifestResp.status, 200);
    assert.equal(subfolderManifestResp.headers.get('access-control-allow-origin'), '*');

    const preflightResp = await fetch(`${base}/agents/lingvoswitch.network.json`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://external-caller.example' }
    });
    assert.equal(preflightResp.status, 204);
    assert.equal(preflightResp.headers.get('access-control-allow-origin'), '*');

    // Action bridge must allow cross-origin framing (no frame-ancestors 'none' or X-Frame-Options)
    const bridgeResp = await fetch(`${base}/bridge/action-bridge.html`);
    assert.equal(bridgeResp.status, 200);
    assert.equal(bridgeResp.headers.get('x-frame-options'), null);
    const bridgeCsp = bridgeResp.headers.get('content-security-policy') || '';
    assert.equal(bridgeCsp.includes("frame-ancestors 'none'"), false);

    // Main studio page keeps frame-ancestors 'none'
    const pageResp = await fetch(`${base}/`);
    assert.equal(pageResp.status, 200);
    const csp = pageResp.headers.get('content-security-policy') || '';
    assert.equal(csp.includes("script-src 'self'"), true);
    assert.equal(csp.includes("frame-ancestors 'none'"), true);

    // Companion macOS links redirect cleanly instead of returning 404
    const macRedirect = await fetch(`${base}/lingvoswitch.html`, { redirect: 'manual' });
    assert.equal(macRedirect.status, 302);
    assert.equal(macRedirect.headers.get('location'), 'https://www.taskcend.com/lingvoswitch.html');

    const postResp = await fetch(`${base}/agent-manifest.json`, { method: 'POST' });
    assert.equal(postResp.status, 405);

    const missingResp = await fetch(`${base}/nonexistent-secret.env`);
    assert.equal(missingResp.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('4. LayoutSwitchAgent — 17 Pairs + Korean 2-Set Hangul Automaton + False-Positive Guard', () => {
  assert.equal(LayoutSwitchEngine.supportedPairs().length, 17);

  assert.equal(LayoutSwitchEngine.composeHangulFromAscii('dkssud'), '안녕');
  assert.equal(LayoutSwitchEngine.composeHangulFromAscii('dkssudgktpdy'), '안녕하세요');
  assert.equal(LayoutSwitchEngine.composeHangulFromAscii('rkatkgkqslek'), '감사합니다');
  assert.equal(LayoutSwitchEngine.decomposeHangulToAscii('안녕하세요'), 'dkssudgktpdy');

  const sample = 'Team: ghbdtn, ghbdsn, nmsfte, dkssud, akuo, ;erci, gro-, espa;ol, servi;o, c2ktv at $450 https://taskcend.com!';
  const switched = LayoutSwitchEngine.switchText(sample, 'auto');
  for (const expected of ['привет', 'привіт', 'नमस्ते', '안녕', 'שלום', 'merci', 'groß', 'español', 'serviço', 'сәлем', 'Team:', '$450', 'https://taskcend.com']) {
    assert.ok(switched.convertedText.includes(expected), `Missing ${expected}`);
  }

  assert.equal(LayoutSwitchEngine.switchText('').convertedText, '');
  assert.equal(LayoutSwitchEngine.switchText('   ').conversions.length, 0);
});

test('5. SemanticMathAgent — Exact Base-10 BigInt Profit/Margin/ROI, Splits, Unit Rates & Grounded Symbolic Formulas', () => {
  // Classic IEEE-754 trap: 0.1 + 0.2 must equal exact 0.30
  const tenthSum = SemanticMathEngine.analyze('0.1 + 0.2');
  assert.equal(tenthSum.ok, true);
  assert.equal(tenthSum.exactDecimal, '0.30');

  // Q4 Financial Audit (profit, gross margin %, ROI %)
  const audit = SemanticMathEngine.analyze(
    'Q4 campaign numbers: revenue $4,850.00, ad spend $1,620.40, platform fee $229.60'
  );
  assert.equal(audit.ok, true);
  assert.equal(audit.totalRevenue, '$4,850.00');
  assert.equal(audit.totalCosts, '$1,850.00');
  assert.equal(audit.netProfit, '$3,000.00');
  assert.equal(audit.grossMarginPct, '61.86%');
  assert.equal(audit.roiPct, '162.16%');

  // Discount calculation
  const disc = SemanticMathEngine.analyze('20% off $450');
  assert.equal(disc.ok, true);
  assert.equal(disc.formattedResult, '$360.00');

  // Split / even division (must divide, never add headcount to dollars!)
  const split = SemanticMathEngine.analyze('Split $1,200.00 evenly among 3 partners');
  assert.equal(split.ok, true);
  assert.equal(split.mode, 'split_division');
  assert.equal(split.perShare, '$400.00');

  // Quantity * unit-rate multiplication + percentage fee
  const unitRate = SemanticMathEngine.analyze('14 licenses at $29.50 each');
  assert.equal(unitRate.ok, true);
  assert.equal(unitRate.formattedResult, '$413.00');

  const billedNet = SemanticMathEngine.analyze('18.5 hours @ $120.00/hr minus 10% agency fee');
  assert.equal(billedNet.ok, true);
  assert.equal(billedNet.formattedResult, '$1,998.00');

  // Grounded symbolic formula evaluation & hallucinated-literal rejection
  const grounded = SemanticMathEngine.evaluateGroundedSymbolicFormula(
    '3 engineers bill $125.50 for 18.5 hours minus 12% fee',
    '(3 * 125.50 * 18.5) * (1 - 12 / 100)'
  );
  assert.equal(grounded.ok, true);
  assert.equal(grounded.formattedResult, '$6,129.42');

  const ungrounded = SemanticMathEngine.evaluateGroundedSymbolicFormula(
    'Revenue $500 minus cost $200',
    '500 - 999'
  );
  assert.equal(ungrounded.ok, false);

  assert.equal(SemanticMathEngine.evaluatePureExpression('100 / 0'), null);
  assert.equal(SemanticMathEngine.analyze('').ok, false);
});

test('6. EditorialRewriteAgent — Dominant-Script Detection, Russian & Ukrainian Rules, 18 Languages & 4 Tones', () => {
  assert.equal(EditorialRewriteEngine.supportedLanguages().length, 18);

  // Mixed-script predominantly English sample document must be classified as 'en', NOT 'ru'
  const mixedDoc = EditorialRewriteEngine.proofreadAndRewrite(
    'Team greeting tokens: ghbdtn коллеги, nmsfte team, dkssud partners, akuo!\nCan we do improvements in Friday for discuss about actual version until tomorrow?'
  );
  assert.equal(mixedDoc.language, 'en');
  assert.ok(mixedDoc.correctedText.includes('make improvements on Friday'));

  // Russian grammar rules
  const ru = EditorialRewriteEngine.proofreadAndRewrite(
    'Мы прийняли участие в встрече в течении дня не смотря на сжатые сроки из за релиза.'
  );
  assert.equal(ru.language, 'ru');
  assert.ok(ru.correctedText.includes('приняли участие'));
  assert.ok(ru.correctedText.includes('в течение дня'));
  assert.ok(ru.correctedText.includes('несмотря на'));
  assert.ok(ru.correctedText.includes('из-за'));

  // Ukrainian literary norms
  const uk = EditorialRewriteEngine.proofreadAndRewrite(
    'Ми прийняли участь у зустрічі на протязі тижня і прийшли до висновку щодо слідуючого релізу.'
  );
  assert.equal(uk.language, 'uk');
  assert.equal(
    uk.correctedText,
    'Ми взяли участь у зустрічі протягом тижня і дійшли висновку щодо наступного релізу.'
  );

  // 18-language offline deterministic translation variants
  for (const lang of ['es', 'de', 'fr', 'hi', 'ko', 'he', 'ar', 'uk', 'pl', 'tr']) {
    const tr = EditorialRewriteEngine.proofreadAndRewrite(
      'Can we do improvements in Friday for discuss about actual version until tomorrow?',
      { targetLanguage: lang }
    );
    assert.equal(tr.targetLanguage, lang);
    assert.ok(tr.tones.natural.length > 10);
    assert.notEqual(tr.tones.professional, tr.tones.concise);
  }
});

test('7. Pluggable Router Detection (Gemini, Ollama Local Flag, Anthropic CORS Header) & PeerRegistry Guards', () => {
  // Anthropic sk-ant- must never leak to generativelanguage.googleapis.com
  const anth = resolveRouterFromKeyAndSelection('gemini', 'models/gemini-3.8-flash', `${'sk-ant'}-unit-placeholder`);
  assert.equal(anth.chatUrl, 'https://api.anthropic.com/v1/chat/completions');
  assert.equal(anth.extraHeaders['anthropic-dangerous-direct-browser-access'], 'true');

  // Local Ollama marks isLocalOllama for reasoning_effort negotiation
  const oll = resolveRouterFromKeyAndSelection('ollama', 'gemma4:e4b', '');
  assert.equal(oll.isLocalOllama, true);
  assert.equal(oll.model, 'gemma4:e4b');

  // Gemini BYOK
  const gem = resolveRouterFromKeyAndSelection('gemini', 'models/gemini-3.8-flash', `${'AIza'}_unit_placeholder`);
  assert.equal(gem.chatUrl, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');

  const reg = new PeerRegistry(3);
  const c1 = reg.verifyHop(['https://a.example::net_a'], 'https://b.example', 'net_b');
  const c2 = reg.verifyHop(c1, 'https://c.example', 'net_c');
  assert.throws(() => reg.verifyHop(c1, 'https://a.example', 'net_a'), (err) => err.code === 'COMPOSITION_CYCLE');
  assert.throws(() => reg.verifyHop(c2, 'https://d.example', 'net_d'), (err) => err.code === 'COMPOSITION_DEPTH');

  const rawSly = { preferred_tone: 'Professional', api_secret: 'MUST_NEVER_PASS' };
  assert.deepEqual(PeerRegistry.filterSlyDataForPeer(rawSly, []), {});
  assert.deepEqual(PeerRegistry.filterSlyDataForPeer(rawSly, ['*']), {});
  assert.deepEqual(PeerRegistry.filterSlyDataForPeer(rawSly, ['preferred_tone']), { preferred_tone: 'Professional' });
});
