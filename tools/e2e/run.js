const {spawn,execSync}=require('child_process'),fs=require('fs'),http=require('http'),path=require('path');
const puppeteer=require('puppeteer-core');
const SITE='/home/claude/site/jwsft.github.io',T='/tmp/e2e/site';
const SENDER_PAGE=process.argv[2]||'legacy.html';   // legacy.html(크롬54) 또는 index.html
const SENDER_ENGINE=process.argv[3]||'electron';    // electron(크롬54) 또는 chrome(최신)
execSync(`rm -rf ${T} out/* && mkdir -p ${T} out && cp -r ${SITE}/IPcam ${T}/IPcam && cp ${SITE}/guide.js ${SITE}/platform-guard.js ${T}/ 2>/dev/null; true`);
const opt="host:'localhost',port:9000,path:'/',secure:false,";
for(const f of ['index.html','legacy.html']){const p=`${T}/IPcam/${f}`;let s=fs.readFileSync(p,'utf8');const re=/new Peer\(ID,\s*\{/;if(!re.test(s)) throw new Error('patch '+f);fs.writeFileSync(p,s.replace(re,'new Peer(ID,{'+opt))}
{const p=`${T}/IPcam/view.html`;let s=fs.readFileSync(p,'utf8');if(!s.includes('new Peer({config'))throw new Error('patch view');fs.writeFileSync(p,s.replace('new Peer({config','new Peer({'+opt+'config'))}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(T,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('nf');return}r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d)})}).listen(8080);
const {PeerServer}=require('peer');PeerServer({port:9000,path:'/',host:'0.0.0.0'});
(async()=>{
  const log=[];const L=m=>{console.log(m);log.push(m)};
  const url=`http://localhost:8080/IPcam/${SENDER_PAGE}`;
  let sp,sb;
  if(SENDER_ENGINE==='electron'){
    const EB=process.env.EBIN||'/tmp/e2e/node_modules/electron/dist/electron';const envx=Object.assign({},process.env,{DISPLAY:':99',SURL:url,SID:'korea2',SSECS:process.env.SSECS||'30',SCHROME:process.env.SCHROME||'54.0.2840.85'});if(process.env.OLDPANGO)envx.LD_LIBRARY_PATH='/tmp/e2e/debs/pango/usr/lib/x86_64-linux-gnu';sp=spawn(EB,['--no-sandbox','--disable-gpu','/tmp/e2e/sender.js'],{env:envx});
    sp.stdout.on('data',d=>{fs.appendFileSync('out/sender_raw.txt',d);String(d).split('\n').filter(x=>x.startsWith('S:')).forEach(L)});sp.stderr.on('data',d=>fs.appendFileSync('out/sender_raw.txt',d));
  }else{
    sb=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
    const pg=await sb.newPage();await pg.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36');pg.on('console',m=>fs.appendFileSync('out/sender_console.txt',m.text()+'\n'));await pg.goto(url);await new Promise(r=>setTimeout(r,1500));
    await pg.evaluate("typeof jwGuideOk==='function'&&jwGuideOk()");await new Promise(r=>setTimeout(r,1500));
    await pg.evaluate("document.getElementById('tel').value='korea2';document.getElementById('telSave').click()");
    sb.pg=pg;
  }
  await new Promise(r=>setTimeout(r,12000));
  const vb=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const vp=await vb.newPage();await vp.evaluateOnNewDocument(()=>{window.__pcs=[];const O=window.RTCPeerConnection;window.RTCPeerConnection=function(...a){const pc=new O(...a);window.__pcs.push(pc);return pc};window.RTCPeerConnection.prototype=O.prototype;});vp.on('console',m=>fs.appendFileSync('out/viewer_console.txt',m.text()+'\n'));vp.on('pageerror',e=>fs.appendFileSync('out/viewer_console.txt','PAGEERROR '+e.message+'\n'));
  await vp.goto('http://localhost:8080/IPcam/view.html?id=korea2');
  let ok=false,st;
  for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,1000));
    st=await vp.evaluate(()=>{const v=document.getElementById('v');const m=document.getElementById('msg');return {w:v&&v.videoWidth,h:v&&v.videoHeight,t:v&&v.currentTime,live:document.getElementById('live').textContent,msg:m&&!m.classList.contains('hide')?document.getElementById('msgT').textContent+' / '+document.getElementById('msgW').textContent:'(없음)'}});
    if(st.w>0&&st.t>0){ok=true;break}}
  L('V: 시청 결과 '+JSON.stringify(st)+' 성공='+ok);
  const info=await vp.evaluate(async()=>{const v=document.getElementById('v');const o={tracks:v.srcObject?v.srcObject.getVideoTracks().map(t=>t.readyState+' muted='+t.muted+' enabled='+t.enabled):'srcObject 없음',paused:v.paused,readyState:v.readyState,pcs:[]};
    for(const pc of window.__pcs){const r={sig:pc.signalingState,ice:pc.iceConnectionState,rd:pc.remoteDescription&&pc.remoteDescription.sdp.split('\r\n').filter(l=>/^(m=|a=sendonly|a=recvonly|a=sendrecv|a=inactive|a=msid|a=ssrc:.*msid|a=rtpmap)/.test(l)).slice(0,14)};try{const st=await pc.getStats();st.forEach(x=>{if(x.type==='inbound-rtp'&&x.kind==='video')r.inbound={packets:x.packetsReceived,bytes:x.bytesReceived,framesDecoded:x.framesDecoded,framesReceived:x.framesReceived,w:x.frameWidth,h:x.frameHeight,lost:x.packetsLost}})}catch(e){r.statsErr=String(e)}o.pcs.push(r)}return o});
  L('V: 시청 상세 '+JSON.stringify(info,null,1));
  await vp.screenshot({path:'out/viewer.png'});
  if(sb){const d=await sb.pg.evaluate('jwDiag()');fs.writeFileSync('out/sender_diag.txt',d)}
  await vb.close();if(sb)await sb.close();
  if(sp){await new Promise(r=>{sp.on('exit',r);setTimeout(()=>{sp.kill();r()},60000)})}
  fs.writeFileSync('out/result.json',JSON.stringify({ok,st}));
  process.exit(0);
})().catch(e=>{console.error('ERR',e);process.exit(1)});
