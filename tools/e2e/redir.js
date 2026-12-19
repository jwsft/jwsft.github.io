const {app,BrowserWindow}=require('electron');
app.on('ready',()=>{const w=new BrowserWindow({show:false});
 w.loadURL('http://localhost:8080/IPcam/index.html?x=1#h',{userAgent:'Mozilla/5.0 (Linux; Android 6.0.1; SM-G906K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/54.0.2840.85 Mobile Safari/537.36'});
 setTimeout(()=>{w.webContents.executeJavaScript('location.href+" | legacy="+(window.jwLegacy===true)+" | guide="+!!document.getElementById("jwGuide")+" | err="+(typeof jwErr!=="undefined"?jwErr.filter(function(x){return /오류/.test(x)}).length:"?")',r=>{console.log('REDIR '+r);app.quit()})},4000)});
