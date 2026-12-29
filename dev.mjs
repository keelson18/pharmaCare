import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const projects = [
  { name: 'server', cwd: join(root, 'server') },
  { name: 'client', cwd: join(root, 'client') },
];

const children = new Set();
let stopping = false;
let exitCode = 0;

function finishIfStopped() {
  if (stopping && children.size === 0) process.exitCode = exitCode;
}

function stopChild(child) {
  if (process.platform === 'win32' && child.pid) {
    const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], {
      stdio: 'ignore',
      windowsHide: true,
    });
    killer.on('error', () => child.kill());
    return;
  }

  child.kill('SIGTERM');
}

function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  for (const child of children) stopChild(child);
  finishIfStopped();
}

for (const project of projects) {
  const command = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : 'npm';
  const args = process.platform === 'win32'
    ? ['/d', '/s', '/c', 'npm run dev']
    : ['run', 'dev'];
  const child = spawn(command, args, {
    cwd: project.cwd,
    stdio: 'inherit',
    windowsHide: true,
  });

  children.add(child);
  child.on('error', (error) => {
    console.error(`[${project.name}] failed to start: ${error.message}`);
    stopAll(1);
  });
  child.on('close', (code, signal) => {
    children.delete(child);
    if (!stopping) {
      const reason = signal ? `signal ${signal}` : `exit code ${code}`;
      console.error(`[${project.name}] stopped with ${reason}`);
      stopAll(code ?? 1);
    }
    finishIfStopped();
  });
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));

console.log('Starting PharmaCare server and client. Press Ctrl+C to stop both.');
