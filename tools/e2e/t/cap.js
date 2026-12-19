const {app,BrowserWindow}=require('electron');
const SHOW=process.env.SHOW==='1';
app.commandLine.appendSwitch('use-fake-device-for-media-stream');app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.on('ready',()=>{const w=new BrowserWindow({show:SHOW,width:400,height:600});
 w.loadURL('file:///tmp/e2e/t/cap.html');
 let n=0;const iv=setInterval(()=>{n++;w.webContents.executeJavaScript('JSON.stringify({res:window.__res||null,err:window.__err||null})',r=>{const o=JSON.parse(r);if(o.err)console.log('ERR',o.err);if(o.res){console.log('RESULT '+o.res);clearInterval(iv);app.quit()}});if(n>40){console.log('TIMEOUT');app.quit()}},2000)});
