// Usa apenas APIs nativas do Node.js e o protocolo de depuração do Chrome local.
const cp = require('node:child_process');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

module.exports = async function runChrome(target, profile, width, height, screenshot) {
  const browser = cp.spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
  let socket;
  const pending = new Map();
  let sequence = 0;
  const exited = new Promise(resolve => browser.once('exit', resolve));
  try {
    const endpoint = await new Promise((resolve, reject) => {
      let logs = '';
      const timeout = setTimeout(() => reject(Error('Chrome não disponibilizou a depuração local.')), 15000);
      browser.once('error', error => { clearTimeout(timeout); reject(error); });
      browser.once('exit', code => { clearTimeout(timeout); reject(Error('Chrome encerrou antes da conexão: ' + code)); });
      browser.stderr.on('data', chunk => {
        logs = (logs + chunk.toString()).slice(-20000);
        const match = logs.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) { clearTimeout(timeout); resolve(match[1]); }
      });
    });
    socket = new WebSocket(endpoint);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', () => reject(Error('Falha na conexão local com Chrome.')), { once: true }); });
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      const request = pending.get(message.id);
      if (request) {
        clearTimeout(request.timeout);
        pending.delete(message.id);
        if (message.error) request.reject(Error(message.error.message));
        else request.resolve(message.result);
      }
    });
    const command = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      const id = ++sequence;
      const timeout = setTimeout(() => { pending.delete(id); reject(Error('Tempo esgotado: ' + method)); }, 10000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    const version = await command('Browser.getVersion');
    const page = await command('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await command('Target.attachToTarget', { targetId: page.targetId, flatten: true });
    await command('Page.enable', {}, sessionId);
    await command('Runtime.enable', {}, sessionId);
    await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
    await command('Page.navigate', { url: pathToFileURL(target).href }, sessionId);
    const deadline = Date.now() + 60000;
    let result;
    while (Date.now() < deadline) {
      try {
        const evaluation = await command('Runtime.evaluate', { expression: '(() => { const r = document.getElementById("smoke-result"); return r && /^(PASS|FAIL):/.test(r.textContent) ? { text: r.textContent, width: innerWidth, height: innerHeight } : null; })()', returnByValue: true }, sessionId);
        result = evaluation.result.value;
        if (result) break;
      } catch (error) {
        if (!/context|navigat/i.test(error.message)) throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 120));
    }
    if (!result) throw Error('O teste não concluiu em 60 segundos.');
    if (result.width !== width || result.height !== height) throw Error(`Viewport incorreto: ${result.width}x${result.height}; esperado ${width}x${height}.`);
    if (screenshot) {
      const capture = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, sessionId);
      fs.writeFileSync(screenshot, Buffer.from(capture.data, 'base64'));
    }
    await command('Browser.close').catch(() => {});
    return { ...result, browser: version.product };
  } finally {
    for (const request of pending.values()) clearTimeout(request.timeout);
    socket?.close();
    if (browser.exitCode === null) {
      await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 1500))]);
      if (browser.exitCode === null) { browser.kill(); await exited; }
    }
  }
};
