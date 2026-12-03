import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';

const API_PORT = Number(process.env.PORT || 3001);

function isBackendRunning() {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${API_PORT}/api/health`, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(600, () => {
      req.destroy();
      resolve(false);
    });
  });
}

const children = [];

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

const alreadyUp = await isBackendRunning();
if (!alreadyUp) {
  const apiChild = spawn(process.execPath, [path.resolve('server', 'index.js')], {
    stdio: 'inherit',
  });
  children.push(apiChild);
  apiChild.on('exit', (code) => {
    if (code && code !== 0) shutdown(code);
  });
} else {
  console.log(`Reusing running backend at http://localhost:${API_PORT}`);
}

const viteBin = path.resolve('node_modules', 'vite', 'bin', 'vite.js');
const viteChild = spawn(process.execPath, [viteBin], {
  stdio: 'inherit',
});
children.push(viteChild);

viteChild.on('exit', (code) => shutdown(code ?? 0));
