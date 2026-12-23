const { app, BrowserWindow } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.whenReady().then(() => {
  const win = new BrowserWindow({
    fullscreen: true, kiosk: true, autoHideMenuBar: true, backgroundColor: '#10163a',
    title: 'Katseleikit', webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  // Avustajan pikanäppäimet: F11 = koko näyttö päälle/pois, Ctrl+Q = sulje
  win.webContents.on('before-input-event', (e, inp) => {
    if (inp.type !== 'keyDown') return;
    if (inp.key === 'F11') { const k = !win.isKiosk(); win.setKiosk(k); win.setFullScreen(k); e.preventDefault(); }
    if (inp.control && inp.key.toLowerCase() === 'q') app.quit();
  });
});
app.on('window-all-closed', () => app.quit());
