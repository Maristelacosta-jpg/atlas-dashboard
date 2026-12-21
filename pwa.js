'use strict';
(() => {
  const button = document.getElementById('install-app');
  const dialog = document.getElementById('install-help');
  const status = document.getElementById('connection-status');
  let promptEvent = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function updateConnection() { status.hidden = navigator.onLine; }
  function showHelp() {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else alert('Use a opção Instalar aplicativo ou Adicionar à tela inicial no menu do navegador.');
  }
  if (standalone()) button.hidden = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
  });
  window.addEventListener('appinstalled', () => { promptEvent = null; button.hidden = true; });
  button.addEventListener('click', async () => {
    if (!promptEvent) { showHelp(); return; }
    const event = promptEvent;
    promptEvent = null;
    try { await event.prompt(); await event.userChoice; }
    catch { showHelp(); }
  });
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  updateConnection();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Falha ao ativar o modo offline', error));
    });
  }
})();
