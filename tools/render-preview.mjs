#!/usr/bin/env node
// Renders an n8n workflow.json into a canvas-style preview.png (no n8n instance needed).
// n8n workflow.json dosyasını tuval görünümünde bir preview.png'ye çevirir (n8n kurulumu gerekmez).
//
// Usage / Kullanım:
//   node tools/render-preview.mjs                      -> every folder that has a workflow.json
//   node tools/render-preview.mjs 01-akilli-fatura-ayristirici
//   node tools/render-preview.mjs path/to/workflow.json --html   (also keep the HTML)
//
// Needs Chrome, Chromium or Edge. Set CHROME_PATH to point at a different browser.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NODE = 100;          // main node size (n8n default)
const ROOT_W = 200;        // AI root nodes (agent, extractor, chain) are wide
const SUB = 80;            // AI sub-node circle
const PAD = 90;
const HEADER = 56;
const SCALE = 2;

// ---------- node look-up: icon, colour, subtitle ----------
const LOOKS = [
  [/gmail/i, '✉️', '#ea4335'],
  [/telegram/i, '✈️', '#229ed9'],
  [/slack/i, '#', '#4a154b'],
  [/discord/i, '🎮', '#5865f2'],
  [/googleSheets/i, '▦', '#0f9d58'],
  [/googleDrive/i, '△', '#1a73e8'],
  [/airtable/i, '▤', '#fcb400'],
  [/notion/i, 'N', '#000000'],
  [/youTube/i, '▶', '#ff0000'],
  [/linkedIn/i, 'in', '#0a66c2'],
  [/facebookGraphApi|instagram/i, '◎', '#d62976'],
  [/outputParser/i, '⧉', '#7c5cff'],
  [/\.limit$/i, '⊟', '#3a76f0'],
  [/lmChat|openAi|anthropic|gemini|ollama/i, '✦', '#10a37f'],
  [/memory/i, '🗂️', '#7c5cff'],
  [/agent|informationExtractor|chainLlm|textClassifier|sentimentAnalysis/i, '🧠', '#7c5cff'],
  [/tool/i, '🔧', '#7c5cff'],
  [/httpRequest/i, '🌐', '#5b6cff'],
  [/webhook/i, '⚡', '#ff6d5a'],
  [/schedule|cron/i, '⏰', '#ff6d5a'],
  [/manualTrigger/i, '▶', '#ff6d5a'],
  [/\.code$|function/i, '{ }', '#ff9b26'],
  [/extractFromFile|readBinary|readPDF/i, '📄', '#e8505b'],
  [/convertToFile|writeBinary/i, '💾', '#e8505b'],
  [/\.merge$/i, '⑂', '#00bbce'],
  [/\.if$/i, '⋔', '#3eb76a'],
  [/\.switch$/i, '⇉', '#3eb76a'],
  [/\.filter$/i, '⊻', '#3eb76a'],
  [/\.set$/i, '✎', '#2c5ce6'],
  [/splitInBatches|splitOut|itemLists|aggregate/i, '☰', '#3a76f0'],
  [/wait/i, '⏸', '#8a8f98'],
  [/dateTime/i, '🕒', '#2f8f3a'],
];

const lookFor = (type) => {
  for (const [re, icon, color] of LOOKS) if (re.test(type)) return { icon, color };
  return { icon: '⚙️', color: '#8a8f98' };
};

const subtitle = (n) => {
  const p = n.parameters ?? {};
  const t = n.type;
  if (/gmailTrigger/.test(t)) return 'on new email';
  if (/scheduleTrigger|cron/i.test(t)) return 'on schedule';
  if (/webhook/i.test(t)) return `${p.httpMethod ?? 'GET'} /${p.path ?? ''}`.slice(0, 28);
  if (/extractFromFile/.test(t)) return `extract: ${p.operation ?? 'csv'}`;
  if (/\.merge$/.test(t)) return p.combineBy ? p.combineBy.replace(/^combineBy/, 'by ').toLowerCase() : (p.mode ?? 'append');
  if (/\.code$/.test(t)) return 'JavaScript';
  if (/telegram/.test(t)) return p.operation ?? 'send message';
  if (/googleDrive/.test(t)) return p.operation ?? 'upload';
  if (/lmChat/.test(t)) return typeof p.model === 'object' ? p.model.value : (p.model ?? '');
  if (/httpRequest/.test(t)) {
    const host = (p.url ?? '').match(/^=?https?:\/\/([^/{]+)/)?.[1];
    return `${p.method ?? 'GET'} ${host ?? '· dynamic URL'}`;
  }
  if (/facebookGraphApi/.test(t)) return `${p.httpRequestMethod ?? 'GET'} ${p.edge ? '/' + p.edge : 'node'}`;
  if (/telegram/.test(t) && p.operation === 'sendAndWait') return 'send and wait';
  return p.operation ?? '';
};

const isTrigger = (t) => /trigger$/i.test(t) || /\.(cron|webhook|interval)$/i.test(t);

const AI_LABEL = {
  ai_languageModel: 'Model', ai_memory: 'Memory', ai_tool: 'Tool', ai_outputParser: 'Output Parser',
  ai_embedding: 'Embedding', ai_document: 'Document', ai_textSplitter: 'Text Splitter',
  ai_vectorStore: 'Vector Store', ai_retriever: 'Retriever',
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// "---" on its own line splits a sticky note into two side-by-side columns (TR | EN).
const stickyHtml = (md) => {
  const parts = md.split(/\n\s*---\s*\n/);
  if (parts.length < 2) return miniMarkdown(md);
  return `<div class="cols">${parts.map((p) => `<div class="col">${miniMarkdown(p.trim())}</div>`).join('<div class="divider"></div>')}</div>`;
};

// "01 - Smart Invoice Parser (Akıllı Fatura Ayrıştırıcı)" -> { num, en, tr }
const splitTitle = (name = '') => {
  const m = name.match(/^\s*(\d+)\s*[-·.]\s*(.+?)\s*\((.+)\)\s*$/);
  return m ? { num: m[1], en: m[2], tr: m[3] } : { num: '', en: name, tr: '' };
};

const miniMarkdown = (md) => esc(md)
  .split('\n')
  .map((l) => l.replace(/^#{1,3} (.*)$/, '<strong class="h">$1</strong>'))
  .join('<br>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/`(.+?)`/g, '<code>$1</code>');

// ---------- build ----------
function render(wf) {
  const conns = wf.connections ?? {};
  const nodes = wf.nodes.filter((n) => !n.disabled || true);
  const byName = Object.fromEntries(nodes.map((n) => [n.name, n]));

  // classify
  const aiTargets = new Map(); // root name -> Set(ai types)
  const subNodes = new Set();
  const inputCount = {};
  for (const [src, outs] of Object.entries(conns)) {
    for (const [kind, arrs] of Object.entries(outs)) {
      for (const arr of arrs) for (const c of arr ?? []) {
        if (kind === 'main') inputCount[c.node] = Math.max(inputCount[c.node] ?? 1, c.index + 1);
        else {
          subNodes.add(src);
          if (!aiTargets.has(c.node)) aiTargets.set(c.node, []);
          if (!aiTargets.get(c.node).includes(c.type)) aiTargets.get(c.node).push(c.type);
        }
      }
    }
  }

  const geo = {};
  for (const n of nodes) {
    const [x, y] = n.position;
    if (n.type === 'n8n-nodes-base.stickyNote') {
      geo[n.name] = { x, y, w: n.parameters.width ?? 240, h: n.parameters.height ?? 160, kind: 'sticky' };
    } else if (subNodes.has(n.name)) {
      geo[n.name] = { x: x + (NODE - SUB) / 2, y: y + (NODE - SUB) / 2, w: SUB, h: SUB, kind: 'sub' };
    } else {
      geo[n.name] = { x, y, w: aiTargets.has(n.name) ? ROOT_W : NODE, h: NODE, kind: 'main' };
    }
  }

  // bounding box (labels hang ~44px under nodes)
  const xs = [], ys = [];
  for (const g of Object.values(geo)) { xs.push(g.x, g.x + g.w); ys.push(g.y, g.y + g.h + (g.kind === 'sticky' ? 0 : 64)); }
  const minX = Math.min(...xs) - PAD, minY = Math.min(...ys) - PAD;
  const W = Math.ceil(Math.max(...xs) + PAD - minX);
  const H = Math.ceil(Math.max(...ys) + PAD - minY + HEADER);
  const X = (v) => v - minX;
  const Y = (v) => v - minY + HEADER;

  const switchLabels = (n) => {
    const rules = n.parameters?.rules?.values ?? [];
    const labels = rules.map((r, i) => (r.renameOutput && r.outputKey) || String(i));
    if (n.parameters?.options?.fallbackOutput === 'extra') labels.push(n.parameters.options.renameFallbackOutput || 'Fallback');
    return labels;
  };
  const outLabels = (name) => {
    const n = byName[name];
    let labels = [];
    if (/\.if$/.test(n.type)) labels = ['true', 'false'];
    else if (/\.switch$/.test(n.type)) labels = switchLabels(n);
    // "On Error: Continue (using error output)" adds an extra error output
    if (n.onError === 'continueErrorOutput') labels = [...(labels.length ? labels : ['success']), 'error'];
    return labels;
  };
  const outCount = (name) => {
    const arrs = conns[name]?.main?.length ?? 1;
    return Math.max(arrs, outLabels(name).length, 1);
  };

  const portY = (g, i, n) => g.y + (g.h * (i + 1)) / (n + 1);

  // edges
  let edges = '';
  let ports = '';
  for (const [src, outs] of Object.entries(conns)) {
    const gs = geo[src];
    if (!gs) continue;
    for (const [kind, arrs] of Object.entries(outs)) {
      arrs.forEach((arr, oi) => {
        for (const c of arr ?? []) {
          const gt = geo[c.node];
          if (!gt) continue;
          if (kind === 'main') {
            const x1 = X(gs.x + gs.w), y1 = Y(portY(gs, oi, outCount(src)));
            const x2 = X(gt.x), y2 = Y(portY(gt, c.index, inputCount[c.node] ?? 1));
            let d;
            if (x2 > x1 + 20) {
              const k = Math.max(50, (x2 - x1) / 2);
              d = `M${x1},${y1} C${x1 + k},${y1} ${x2 - k},${y2} ${x2},${y2}`;
            } else {
              // backwards: a loop on the same row goes below it; a jump to a lower row runs through the gap between rows
              const low = Math.abs(y2 - y1) > 300 ? (y1 + y2) / 2 : Math.max(y1, y2) + 90;
              const r = 40;
              d = `M${x1},${y1} C${x1 + r},${y1} ${x1 + r},${low} ${x1},${low} L${x2},${low} C${x2 - r},${low} ${x2 - r},${y2} ${x2},${y2}`;
            }
            edges += `<path d="${d}" class="edge"/>`;
            edges += `<path d="M${x2 - 9},${y2 - 5} L${x2 - 1},${y2} L${x2 - 9},${y2 + 5}" class="arrow"/>`;
          } else {
            const types = aiTargets.get(c.node);
            const slot = types.indexOf(kind);
            const x2 = X(gt.x + (gt.w * (slot + 1)) / (types.length + 1));
            const y2 = Y(gt.y + gt.h);
            const x1 = X(gs.x + gs.w / 2), y1 = Y(gs.y);
            edges += `<path d="M${x1},${y1} C${x1},${y1 - 40} ${x2},${y2 + 40} ${x2},${y2}" class="edge ai"/>`;
          }
        }
      });
    }
  }

  // node html
  let html = '';
  for (const n of nodes) {
    const g = geo[n.name];
    const style = `left:${X(g.x)}px;top:${Y(g.y)}px;width:${g.w}px;height:${g.h}px`;
    if (g.kind === 'sticky') {
      html += `<div class="sticky" style="${style}">${stickyHtml(n.parameters.content ?? '')}</div>`;
      continue;
    }
    const { icon, color } = lookFor(n.type);
    const cls = ['node', g.kind, aiTargets.has(n.name) ? 'root' : '', isTrigger(n.type) ? 'trigger' : '', n.disabled ? 'disabled' : ''].join(' ');
    html += `<div class="${cls}" style="${style};--c:${color}"><span class="icon">${esc(icon)}</span>`;
    if (isTrigger(n.type)) html += `<span class="bolt">⚡</span>`;
    if (aiTargets.has(n.name)) {
      const types = aiTargets.get(n.name);
      types.forEach((t, i) => {
        html += `<span class="ailabel" style="left:${(g.w * (i + 1)) / (types.length + 1)}px">${esc(AI_LABEL[t] ?? t.replace('ai_', ''))}</span>`;
      });
    }
    const sub = subtitle(n);
    // English node name + Turkish name from the node's "notes" field + technical subtitle
    const text = `<div class="name">${esc(n.name)}</div>`
      + (n.notes ? `<div class="tr">${esc(n.notes.split('\n')[0])}</div>` : '')
      + (sub ? `<div class="sub">${esc(sub)}</div>` : '');
    if (aiTargets.has(n.name)) {
      // wide root node: name sits inside, like n8n's agent/chain nodes
      html += `<div class="inner">${text}</div></div>`;
    } else {
      html += `</div>`;
      html += `<div class="label" style="left:${X(g.x + g.w / 2) - 90}px;top:${Y(g.y + g.h) + 8}px">${text}</div>`;
    }

    // ports
    if (g.kind === 'main') {
      const ins = isTrigger(n.type) ? 0 : (inputCount[n.name] ?? 1);
      for (let i = 0; i < ins; i++) ports += `<circle cx="${X(g.x)}" cy="${Y(portY(g, i, ins))}" r="5" class="port in"/>`;
      const outs = outCount(n.name);
      const labels = outLabels(n.name);
      for (let i = 0; i < outs; i++) {
        const cy = Y(portY(g, i, outs));
        ports += `<circle cx="${X(g.x + g.w)}" cy="${cy}" r="5.5" class="port"/>`;
        if (labels[i]) ports += `<text x="${X(g.x + g.w) + 10}" y="${cy - 7}" class="plabel">${labels[i]}</text>`;
      }
    }
  }

  const t = splitTitle(wf.name ?? 'workflow');
  const count = nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote').length;
  const num = t.num ? `<span class="num">${esc(t.num)}</span>` : '';
  const header = t.tr
    ? `<div class="side l"><span class="lang">TR</span>${num}<span class="t">${esc(t.tr)}</span></div>
       <span class="chip">${count} düğüm · nodes</span>
       <div class="side r"><span class="t">${esc(t.en)}</span>${num}<span class="lang">EN</span></div>`
    : `<div class="side l"><span class="t">${esc(t.en)}</span></div><span class="chip">${count} nodes</span><div class="side r"></div>`;

  return {
    W, H, html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{font-family:"Segoe UI",Inter,system-ui,sans-serif;color:#2d2e33;
  background:#f5f5f7 radial-gradient(#d4d4d8 1.1px,transparent 1.1px) 0 0/22px 22px}
.header{position:absolute;inset:0 0 auto 0;height:${HEADER}px;background:#fff;border-bottom:1px solid #e4e4e7;
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding:0 24px}
.side{display:flex;align-items:center;gap:10px;min-width:0}
.side.r{justify-content:flex-end}
.header .t{font-weight:600;font-size:16px;white-space:nowrap}
.num{font-size:13px;font-weight:700;color:#ff6d5a}
.lang{font-size:11px;font-weight:700;letter-spacing:.5px;color:#fff;background:#2d2e33;border-radius:4px;padding:2px 6px}
.chip{font-size:12px;background:#ececf1;color:#55565c;border-radius:6px;padding:3px 10px;white-space:nowrap}
svg{position:absolute;left:0;top:0}
.edge{fill:none;stroke:#9b9ca3;stroke-width:2}
.edge.ai{stroke-dasharray:6 5}
.arrow{fill:none;stroke:#9b9ca3;stroke-width:2;stroke-linejoin:round}
.port{fill:#9b9ca3}.port.in{fill:#c4c5ca}
.plabel{font-size:11px;fill:#8a8b91}
.node{position:absolute;background:#fff;border:2px solid #c9cad0;border-radius:10px;
  display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.node.trigger{border-radius:42px 10px 10px 42px}
.node.sub{border-radius:50%}
.node .icon{font-size:38px;line-height:1;color:var(--c);font-weight:700;font-family:"Segoe UI Emoji","Segoe UI Symbol","Segoe UI",sans-serif}
.node.sub .icon{font-size:30px}
.node .bolt{position:absolute;left:-26px;top:50%;transform:translateY(-50%);font-size:16px}
.node.disabled{opacity:.45}
.ailabel{position:absolute;bottom:-20px;transform:translateX(8px);font-size:11px;color:#8a8b91;white-space:nowrap}
.node.root{justify-content:flex-start;padding:0 14px 0 18px;gap:12px}
.inner{text-align:left;min-width:0}
.inner .name{font-size:13px;font-weight:600;line-height:1.25}
.inner .sub{font-size:11px;color:#8a8b91;margin-top:2px}
.label{position:absolute;width:180px;text-align:center}
.label .name{font-size:13px;font-weight:600;line-height:1.25}
.tr{font-size:12px;color:#6a6b72;line-height:1.25;margin-top:1px}
.cols{display:grid;grid-template-columns:1fr 1px 1fr;gap:18px;height:100%}
.divider{background:#ecd28a}
.label .sub{font-size:11px;color:#8a8b91;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sticky{position:absolute;background:#fff5d6;border:1px solid #f0d78c;border-radius:6px;padding:14px 16px;
  font-size:12.5px;line-height:1.5;color:#4a4320;overflow:hidden}
.sticky .h{font-size:15px;display:inline-block;margin-bottom:4px}
.sticky code{background:rgba(0,0,0,.06);border-radius:3px;padding:0 3px;font-size:11.5px}
</style></head><body>
<div class="header">${header}</div>
<svg width="${W}" height="${H}">${edges}${ports}</svg>
${html}
</body></html>`,
  };
}

// ---------- browser ----------
function findBrowser() {
  const c = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('Chrome/Edge not found. Set CHROME_PATH.');
  return hit;
}

function shoot(htmlPath, pngPath, W, H) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'n8n-preview-'));
  try {
    execFileSync(findBrowser(), [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      `--user-data-dir=${profile}`, `--force-device-scale-factor=${SCALE}`,
      `--window-size=${W},${H}`, `--screenshot=${pngPath}`, pathToFileURL(htmlPath).href,
    ], { stdio: 'ignore' });
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

// ---------- main ----------
const args = process.argv.slice(2);
const keepHtml = args.includes('--html');
let targets = args.filter((a) => !a.startsWith('--'));
if (!targets.length) {
  targets = fs.readdirSync(ROOT).filter((d) => fs.existsSync(path.join(ROOT, d, 'workflow.json')));
}

for (const t of targets) {
  let file = path.resolve(t);
  if (!fs.existsSync(file)) file = path.join(ROOT, t);
  if (fs.statSync(file).isDirectory()) file = path.join(file, 'workflow.json');
  const dir = path.dirname(file);
  const wf = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { W, H, html } = render(wf);
  const htmlPath = keepHtml ? path.join(dir, 'preview.html') : path.join(os.tmpdir(), `n8n-preview-${Date.now()}.html`);
  fs.writeFileSync(htmlPath, html);
  const png = path.join(dir, 'preview.png');
  shoot(htmlPath, png, W, H);
  if (!keepHtml) fs.rmSync(htmlPath, { force: true });
  console.log(`✔ ${path.relative(ROOT, png)}  (${W * SCALE}×${H * SCALE})`);
}
