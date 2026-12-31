// LingvoSwitch Agentic Web Studio — Zero-Dependency WWAW Static, CORS & Strict-CSP Server
// Licensed under the Apache License, Version 2.0

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8'
};

const WWAW_PUBLIC_CORS_ROUTES = new Set([
  '/.well-known/agent-manifest.json',
  '/agent-manifest.json',
  '/links.json',
  '/agents/lingvoswitch.network.json',
  '/bridge/agent-manifest.json',
  '/lingvoswitch-agent/.well-known/agent-manifest.json',
  '/lingvoswitch-agent/agent-manifest.json',
  '/lingvoswitch-agent/links.json',
  '/lingvoswitch-agent/agents/lingvoswitch.network.json',
  '/lingvoswitch-agent/bridge/agent-manifest.json'
]);

const ALLOWLISTED_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/lingvoswitch-agent.html', 'index.html'],
  ['/lingvoswitch_studio', 'index.html'],
  ['/lingvoswitch-agent/', 'index.html'],
  ['/lingvoswitch-agent/index.html', 'index.html'],
  ['/lingvoswitch-agent/lingvoswitch-agent.html', 'index.html'],
  ['/lingvoswitch-agent/lingvoswitch_studio', 'index.html'],
  ['/lingvoswitch-agent.css', 'lingvoswitch-agent.css'],
  ['/lingvoswitch-agent.js', 'lingvoswitch-agent.js'],
  ['/lingvoswitch-agent/lingvoswitch-agent.css', 'lingvoswitch-agent.css'],
  ['/lingvoswitch-agent/lingvoswitch-agent.js', 'lingvoswitch-agent.js'],
  ['/lingvoswitch-assets/icon.png', 'lingvoswitch-assets/icon.png'],
  ['/.well-known/agent-manifest.json', '.well-known/agent-manifest.json'],
  ['/agent-manifest.json', 'agent-manifest.json'],
  ['/links.json', 'links.json'],
  ['/agents/lingvoswitch.network.json', 'agents/lingvoswitch.network.json'],
  ['/bridge/action-bridge.html', 'bridge/action-bridge.html'],
  ['/bridge/agent-manifest.json', 'bridge/agent-manifest.json'],
  ['/bridge/bridge-actions.js', 'bridge/bridge-actions.js'],
  ['/bridge/bridge-runtime.js', 'bridge/bridge-runtime.js'],
  ['/lingvoswitch-agent/.well-known/agent-manifest.json', '.well-known/agent-manifest.json'],
  ['/lingvoswitch-agent/agent-manifest.json', 'agent-manifest.json'],
  ['/lingvoswitch-agent/links.json', 'links.json'],
  ['/lingvoswitch-agent/agents/lingvoswitch.network.json', 'agents/lingvoswitch.network.json'],
  ['/lingvoswitch-agent/bridge/action-bridge.html', 'bridge/action-bridge.html'],
  ['/lingvoswitch-agent/bridge/agent-manifest.json', 'bridge/agent-manifest.json'],
  ['/lingvoswitch-agent/bridge/bridge-actions.js', 'bridge/bridge-actions.js'],
  ['/lingvoswitch-agent/bridge/bridge-runtime.js', 'bridge/bridge-runtime.js']
]);

// Companion macOS product pages hosted on live taskcend.com when running standalone
const COMPANION_EXTERNAL_REDIRECTS = new Map([
  ['/lingvoswitch.html', 'https://www.taskcend.com/lingvoswitch.html'],
  ['/lingvoswitch-privacy.html', 'https://www.taskcend.com/lingvoswitch-privacy.html'],
  ['/lingvoswitch-support.html', 'https://www.taskcend.com/lingvoswitch-support.html'],
  ['/downloads/LingvoSwitch-Installer.dmg', 'https://www.taskcend.com/downloads/LingvoSwitch-Installer.dmg']
]);

const STUDIO_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self' https://generativelanguage.googleapis.com http://127.0.0.1:11434 http://localhost:11434 http://127.0.0.1:47621 http://localhost:47621 https:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'"
].join('; ');

const ACTION_BRIDGE_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'"
].join('; ');

export function createStudioServer({ publicDir = PUBLIC_DIR } = {}) {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = reqUrl.pathname;
    const isCorsArtifact = WWAW_PUBLIC_CORS_ROUTES.has(pathname);

    if (isCorsArtifact && req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
        'Access-Control-Max-Age': '600',
        'Cache-Control': 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end();
      return;
    }

    if (pathname === '/lingvoswitch-agent' && (req.method === 'GET' || req.method === 'HEAD')) {
      res.writeHead(301, {
        Location: '/lingvoswitch-agent/' + reqUrl.search,
        'X-Content-Type-Options': 'nosniff'
      });
      res.end();
      return;
    }

    if (COMPANION_EXTERNAL_REDIRECTS.has(pathname) && (req.method === 'GET' || req.method === 'HEAD')) {
      res.writeHead(302, {
        Location: COMPANION_EXTERNAL_REDIRECTS.get(pathname) + reqUrl.search,
        'X-Content-Type-Options': 'nosniff'
      });
      res.end();
      return;
    }

    const relFile = ALLOWLISTED_FILES.get(pathname);
    if (!relFile) {
      res.writeHead(404, {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end('Not found');
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, {
        Allow: isCorsArtifact ? 'GET, HEAD, OPTIONS' : 'GET, HEAD',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end('Method not allowed');
      return;
    }

    try {
      const data = await fs.readFile(path.join(publicDir, relFile));
      const isActionBridge = relFile === 'bridge/action-bridge.html';
      const headers = {
        'Content-Type': CONTENT_TYPES[path.extname(relFile)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': isActionBridge ? ACTION_BRIDGE_CSP : STUDIO_CSP
      };
      if (isCorsArtifact) {
        headers['Access-Control-Allow-Origin'] = '*';
        headers['Access-Control-Allow-Methods'] = 'GET, HEAD, OPTIONS';
        headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept';
      }
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Unable to read public asset');
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || '127.0.0.1';
  const server = createStudioServer();
  server.listen(port, host, () => {
    console.log(`LingvoSwitch WWAW Agentic Web Studio listening at http://${host}:${port}/`);
    console.log(`Public WWAW Manifest: http://${host}:${port}/.well-known/agent-manifest.json`);
  });
}
