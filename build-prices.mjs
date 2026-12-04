#!/usr/bin/env node
/**
 * GitHub Actions 用：从 jx3qaq 的「外观大全」静态页生成 prices.json
 *
 * 数据来源与主仓库的 build-index.mjs 相同：一次请求取回全部在售外观，
 * 页面里每条链接是官方名、链接文字是玩家代称、<i> 是「当前最低价（元）」。
 *
 * 用法：node build-prices.mjs（在当前目录写出 prices.json）
 */
import fs from 'node:fs/promises';

const UP = 'https://jx3qaq.cn';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getText(url, tries = 5) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'text/html', Referer: UP + '/' },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      lastErr = e;
      await sleep(1500 * (i + 1));
    }
  }
  throw lastErr;
}

// 静态页价格单位是「元」，扩展统一用「分」，这里乘 100。
const toCents = (s) => {
  if (!s || s === '—') return null;
  const n = Number(String(s).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
};

function parse(html) {
  const items = [];
  const sectionRe = /<section id="c(\d+)"><h2>([^<]+)<span>[^<]*<\/span><\/h2><ul>([\s\S]*?)<\/ul><\/section>/g;
  let m;
  while ((m = sectionRe.exec(html))) {
    const category = m[2].trim();
    const liRe = /<a href="\/appearance\/([^"]+)\/">([^<]*)<\/a><i>([^<]*)<\/i>/g;
    let li;
    while ((li = liRe.exec(m[3]))) {
      const name = decodeURIComponent(li[1]);
      const min = toCents(li[3]);
      if (name) items.push([name, min, null, category]);
    }
  }
  items.sort((a, b) => a[0].localeCompare(b[0], 'zh'));
  return items;
}

const html = await getText(`${UP}/all-appearances/`);
const items = parse(html);
if (items.length < 1000) throw new Error(`只解析到 ${items.length} 条，页面结构可能变了，拒绝发布`);
const payload = { v: 1, at: new Date().toISOString(), count: items.length, items };
await fs.writeFile('prices.json', JSON.stringify(payload));
console.log(`prices.json：${items.length} 条（有价 ${items.filter((x) => x[1] != null).length}）`);
