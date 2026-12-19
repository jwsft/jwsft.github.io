// IPcam/index.html -> IPcam/legacy.html + peerjs.legacy.js + legacy-polyfill.js (구형 문법 ES5 버전) 생성
// 사용: npm i @babel/core @babel/preset-env es6-promise acorn  후  node build-legacy.js <사이트 폴더>
// index.html 을 고친 뒤에는 이 스크립트를 다시 실행해 legacy 파일을 새로 만든다.
const b=require('@babel/core'),fs=require('fs'),acorn=require('acorn');
const R=(process.argv[2]||'.')+'/IPcam/';
const opts={presets:[['@babel/preset-env',{targets:{chrome:'38'}}]],sourceType:'script',comments:false};
function es5(code,name){const o=b.transformSync(code,opts).code;acorn.parse(o,{ecmaVersion:5});return o}   // ES5 가 아니면 오류로 멈춤
fs.writeFileSync(R+'peerjs.legacy.js',es5(fs.readFileSync(R+'peerjs.min.js','utf8')));
const shim=String.raw`
if(!Array.prototype.includes)Array.prototype.includes=function(x){return this.indexOf(x)>=0};
if(!String.prototype.includes)String.prototype.includes=function(x,i){return this.indexOf(x,i||0)>=0};
if(!Number.isInteger)Number.isInteger=function(v){return typeof v==='number'&&isFinite(v)&&Math.floor(v)===v};
// 크롬 54 등 구형 WebRTC: 최신 크롬의 데이터 채널 SDP('UDP/DTLS/SCTP webrtc-datachannel')를 못 읽어 연결이 멈춤 -> 옛 형식('DTLS/SCTP 5000' + sctpmap)으로 바꿔 줌
(function(){var P=window.RTCPeerConnection||window.webkitRTCPeerConnection;if(!P||!window.RTCSessionDescription)return;var orig=P.prototype.setRemoteDescription;
function fix(sdp){if(!sdp||sdp.indexOf('UDP/DTLS/SCTP')<0)return sdp;
sdp=sdp.split('UDP/DTLS/SCTP webrtc-datachannel').join('DTLS/SCTP 5000');
sdp=sdp.replace(/a=sctp-port:(\d+)/g,'a=sctpmap:$1 webrtc-datachannel 1024');
return sdp.replace(/a=max-message-size:\d+\r?\n/g,'')}
P.prototype.setRemoteDescription=function(d){try{if(d&&d.sdp&&d.sdp.indexOf('UDP/DTLS/SCTP')>=0){if(window.jwSdpLog)jwSdpLog('원본(변환 전) '+d.type,d.sdp);d=new RTCSessionDescription({type:d.type,sdp:fix(d.sdp)})}}catch(e){}
return orig.apply(this,[d].concat(Array.prototype.slice.call(arguments,1)))}})();
if(!Object.assign)Object.assign=function(t){for(var i=1;i<arguments.length;i++){var s=arguments[i];if(s)for(var k in s)if(Object.prototype.hasOwnProperty.call(s,k))t[k]=s[k]}return t};
`;
fs.writeFileSync(R+'legacy-polyfill.js',fs.readFileSync(require.resolve('es6-promise/dist/es6-promise.auto.min.js'),'utf8')+'\n'+shim);
let h=fs.readFileSync(R+'index.html','utf8');
const main=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.includes('function ipcamMain'));
const rep=(a,c)=>{if(h.split(a).length!==2)throw new Error('찾을 수 없음: '+a.slice(0,40));h=h.split(a).join(c)};
rep(main,'\n'+es5(main)+'\n');
const V=Date.now().toString(36);   // 주소에 붙이는 버전 표시: 고칠 때마다 달라져서 폰이 옛 파일(캐시)을 쓰지 않게 함
rep('<script src="peerjs.min.js"></script>','<script src="legacy-polyfill.js?v='+V+'"></script>\n<script src="peerjs.legacy.js?v='+V+'"></script>');
rep('<body>','<body>\n<script>var jwLegacy=true,jwBuild=\''+new Date(Date.now()+9*3600*1000).toISOString().slice(0,16).replace('T',' ')+' (KST)\';</script>');
fs.writeFileSync(R+'legacy.html',h);
console.log('ok');
