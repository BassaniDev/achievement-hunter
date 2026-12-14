#!/usr/bin/env node
/**
 * Gera o esqueleto de `achievements.json` de um jogo a partir da página pública de
 * conquistas da Steam (nome EN, nome/descrição PT-BR, ícones, apiName). Não precisa de chave de API.
 *
 * Uso:
 *   node scripts/fetch-steam-achievements.mjs <appId> <gameId>
 *   ex.: node scripts/fetch-steam-achievements.mjs 1086940 bg3
 *
 * Saída: src/data/games/<gameId>/achievements.json
 * Os campos de guia (category, tags, difficulty, missable, steps) vêm vazios ou com valores
 * padrão: preencha-os depois. O teste de dados (`npm test`) aponta os que faltam.
 * Se o arquivo já existir, os guias e as descrições revisadas são preservados (casados por
 * steamApiName); nomes e ícones são atualizados.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [appId, gameId] = process.argv.slice(2);
if (!/^\d+$/.test(appId ?? '') || !/^[a-z0-9-]+$/.test(gameId ?? '')) {
  console.error('Uso: node scripts/fetch-steam-achievements.mjs <appId> <gameId>');
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src', 'data', 'games', gameId, 'achievements.json');
const iconUrl = (hash) =>
  `https://shared.fastly.steamstatic.com/community_assets/images/apps/${appId}/${hash}`;

async function fetchAchievements(language) {
  const res = await fetch(
    `https://steamcommunity.com/stats/${appId}/achievements?l=${language}`,
    { headers: { 'User-Agent': 'Mozilla/5.0', Cookie: `Steam_Language=${language}` } },
  );
  if (!res.ok) throw new Error(`Steam respondeu ${res.status} (${language})`);
  const html = await res.text();

  // A página embute os dados como JSON dentro de <script>. Procura objetos com api_name.
  const found = new Map();
  const walk = (node) => {
    if (typeof node === 'string') {
      if (node.includes('api_name')) {
        try {
          walk(JSON.parse(node));
        } catch {
          /* string comum */
        }
      }
      return;
    }
    if (Array.isArray(node)) return node.forEach(walk);
    if (node && typeof node === 'object') {
      if (typeof node.api_name === 'string' && 'name' in node) found.set(node.api_name, node);
      Object.values(node).forEach(walk);
    }
  };
  for (const [, body] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
    if (!body.includes('api_name')) continue;
    try {
      walk(JSON.parse(body.trim()));
    } catch {
      /* script que não é JSON */
    }
  }
  if (found.size === 0) {
    throw new Error('Nenhuma conquista encontrada: o formato da página da Steam pode ter mudado.');
  }
  return found;
}

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’!,.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const [en, br] = await Promise.all([fetchAchievements('english'), fetchAchievements('brazilian')]);
const existing = existsSync(outPath)
  ? new Map(JSON.parse(readFileSync(outPath, 'utf8')).map((a) => [a.steamApiName, a]))
  : new Map();

const achievements = [...en.values()].map((a) => {
  const pt = br.get(a.api_name) ?? a;
  const prev = existing.get(a.api_name);
  return {
    id: prev?.id ?? slug(a.name.trim()),
    steamApiName: a.api_name,
    name: pt.name.trim(),
    nameEn: a.name.trim(),
    // Mantém a descrição já revisada (ex.: erro de digitação corrigido na tradução da Steam).
    description: prev?.description ?? pt.description.trim(),
    icon: iconUrl(a.icon_achieved),
    iconLocked: iconUrl(a.icon_unachieved),
    hidden: Boolean(a.hidden),
    category: prev?.category ?? 'geral',
    tags: prev?.tags ?? [],
    difficulty: prev?.difficulty ?? 'media',
    missable: prev?.missable ?? false,
    steps: prev?.steps ?? [],
    ...(prev?.tips ? { tips: prev.tips } : {}),
  };
});

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(achievements, null, 2) + '\n');
const missing = achievements.filter((a) => a.steps.length === 0).length;
console.log(`${achievements.length} conquistas salvas em ${outPath}`);
if (missing) console.log(`${missing} ainda sem passo a passo (campo "steps").`);
