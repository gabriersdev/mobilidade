import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = 'https://mobilidade.lts.app.br';
const HIDDEN_PATHS = new Set(['*', '/404']);
const STATIC_ASSET_ALLOW_PATHS = [
  '/assets/',
  '/favicon.png',
  '/fonts/',
  '/images/',
  '/manifest.json',
  '/register.build.json',
  '/sitemap.xml',
  '/static/',
];

function extractOpenRoutePaths(openRoutesFilePath) {
  const source = fs.readFileSync(openRoutesFilePath, 'utf-8');
  // Remove comentários de linha e bloco antes de extrair as definições de rota
  const cleanedSource = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  const seenPaths = new Set();
  const routeBlocks = cleanedSource.match(/\{[^{}]+\}/g) || [];

  for (const block of routeBlocks) {
    if (/hideInRobots\s*:\s*true/.test(block)) {
      continue;
    }

    const pathMatch = block.match(/path\s*:\s*["'`]([^"'`]+)["'`]/);
    const rawPath = pathMatch?.[1]?.trim();

    if (!rawPath || HIDDEN_PATHS.has(rawPath)) {
      continue;
    }

    // Remove parâmetros opcionais ao final da rota (ex: "/news/:id?" -> "/news")
    const cleanPath = rawPath.replace(/\/:[^/]+\?$/g, '') || '/';

    // Ignora rotas com parâmetros obrigatórios ou curingas
    if (cleanPath.includes(':') || cleanPath.includes('*')) {
      continue;
    }

    // Caso a raiz "/" seja pública, usa "/$" para permitir a home sem liberar subrotas bloqueadas
    const robotsPath = cleanPath === '/' ? '/$' : cleanPath;
    seenPaths.add(robotsPath);
  }

  return Array.from(seenPaths).sort((a, b) => a.localeCompare(b));
}

function generateRobots() {
  const openRoutesFilePath = path.join(__dirname, '..', 'src', 'resources', 'open-routes.jsx');
  const openRoutePaths = extractOpenRoutePaths(openRoutesFilePath);

  const lines = [
    '# Gerado automaticamente por scripts/generate-robots.js',
    '# Permite apenas rotas públicas (OpenForAll) e assets necessários para renderização da SPA.',
    '',
    'User-agent: *',
    'Disallow: /',
    '',
    '# Assets estáticos necessários para renderização pelos buscadores',
    ...STATIC_ASSET_ALLOW_PATHS.map((assetPath) => `Allow: ${assetPath}`),
    '',
    '# Rotas públicas (OpenForAll)',
    ...openRoutePaths.map((routePath) => `Allow: ${routePath}`),
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ];

  const outputPath = path.join(__dirname, '..', 'public', 'robots.txt');
  fs.writeFileSync(outputPath, lines.join('\n'), 'utf-8');

  return {outputPath, openRoutePaths};
}

try {
  const {outputPath, openRoutePaths} = generateRobots();
  console.log(`OK! robots.txt gerado com sucesso em ${outputPath} (${openRoutePaths.length} rotas públicas).`);
} catch (error) {
  console.log('Ocorreu um erro na geração do robots.txt.');
  console.error(error);
  process.exit(1);
}
