
const {app,BrowserWindow}=require('electron');
const fs=require('fs');
const URL_=process.env.SURL, ID=process.env.SID||'korea2', SECS=+(process.env.SSECS||30), CHROME=process.env.SCHROME||'54.0.2840.85';
const MAJOR=parseInt(process.versions.electron);
app.commandLine.appendSwitch('use-fake-device-for-media-stream');
app.commandLine.appendSwitch('use-fake-ui-for-media-stream');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.on('ready',()=>{
  const w=new BrowserWindow({show:false,width:360,height:640,webPreferences:{nodeIntegration:false}});
  const wc=w.webContents;
  const ex=js=>new Promise(r=>{if(MAJOR>=6){wc.executeJavaScript(js).then(r,e=>r('EXERR '+e))}else{wc.executeJavaScript(js,r)}});
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const UA='Mozilla/5.0 (Linux; Android 6.0.1; SM-G906K Build/MMB29M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/'+CHROME+' Mobile Safari/537.36';
  w.loadURL(URL_,{userAgent:UA});
  sleep(6000)
  .then(()=>ex('location.href')).then(u=>console.log('S: href '+u))
  .then(()=>ex('navigator.userAgent')).then(u=>console.log('S: engine '+process.versions.chrome))
  .then(()=>ex("typeof jwGuideOk==='function'&&jwGuideOk();1"))
  .then(()=>sleep(2000))
  .then(()=>ex("document.getElementById('tel').value='"+ID+"';document.getElementById('telSave').click();1"))
  .then(()=>sleep(SECS*1000))
  .then(()=>ex('jwDiag()')).then(d=>{fs.writeFileSync('/tmp/e2e/out/sender_diag.txt',String(d));console.log('S: done');app.quit()});
});
