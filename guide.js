/* Copyright (c) 2026 정우소프트웨어 (JungWoo Software). All rights reserved. */
// guide.js - 휴대폰 CCTV / IP cam 페이지 공통 '시작하기 전에 꼭 읽어 주세요' 안내 (정우소프트웨어)
// 쓰는 곳: IPcam/ (IP cam 원격CCTV), camera/ (공유 카메라), cctv/ (단독 CCTV)
// 페이지를 열 때마다 맨 처음에 화면 전체를 덮고 보이며, [확인했습니다 · 시작하기]를 눌러야 닫힌다.
// 페이지는 window.jwGuide.ready (Promise) 가 끝난 뒤에 카메라를 켜는 등 다음 일을 시작한다.
//   <script src="../guide.js" data-sleep="1"></script>   data-sleep="1": [🌙 절전 화면] 버튼이 있는 페이지, data-pip="1": 송출 영상을 작은 창(PIP)으로 띄우는 페이지
// <body> 바로 다음에 넣는다 (그래야 페이지 내용보다 먼저 보임).
(function () {
  var me = document.currentScript;
  var hasSleep = !!(me && me.getAttribute('data-sleep') === '1');
  var hasPip = !!(me && me.getAttribute('data-pip') === '1');
  var en = document.documentElement.lang === 'en';
  var pwPage = !!(me && me.getAttribute('data-pw') === '1');   // 비밀번호가 있는 페이지 (IP cam v10~)   // 영어 페이지(/en/)면 영어 안내

  var items = en ? [
    ['No security key', 'Anyone who knows the access address can watch this camera. Use an ID that others cannot easily guess, and do not film anyone without their consent.'],
    ['Battery safety', 'Leaving a phone plugged in 24 hours a day can make an old battery swell. If your phone has a charge limit feature (for example 80%), turn it on. Do not use a phone whose battery is swollen or whose back panel is lifting. Keep it where it will not get hot, away from flammable objects. If it feels hot to the touch, unplug the charger right away and stop using it.', 'warn'],
    ['Old phones', 'Very old smartphones may no longer receive updates, so live video may not work. Update Chrome (Android) or Safari (iPhone) to the latest version.'],
    ['Keep the screen on', 'This page works properly only while this screen stays on and is not interrupted by other apps.' +
      (hasSleep ? ' While streaming, tapping [🌙 Sleep screen] covers the screen in black, which helps extend battery and screen life.' : '') +
      (hasPip ? ' On Android, if the streaming video floats in a small window (PIP), streaming continues while you use other apps. Do not close the small window.' : '')],
    ['Recovery from interruptions', 'If Wi-Fi drops briefly, it reconnects automatically. But if the phone is turned off and on again, you must run this page again. In the phone settings, set [Screen timeout] to the longest time.'],
    ['Turn off power saving', 'Turn off [Power saving mode] on this phone. When power saving is on, this screen may stop.']
  ] : [
    ['보안 키 없음', '접속 주소를 아는 사람은 누구나 이 카메라 영상을 볼 수 있습니다. 타인이 짐작하기 어려운 아이디를 쓰고, 다른 사람의 동의 없이 촬영하지 마세요.'],
    ['배터리 안전', '24시간 충전기에 꽂아 두면 오래된 배터리가 부풀 수 있습니다. 충전 제한(예: 80%) 기능이 있으면 켜 두세요. 배터리가 부풀었거나 뒷면이 들뜬 휴대폰은 쓰지 마세요. 뜨거워지지 않는 곳, 불에 타기 쉬운 물건과 떨어진 곳에 두세요. 만져서 뜨거우면 바로 충전기를 뽑고 사용을 멈추세요.', 'warn'],
    ['오래된 휴대폰', '너무 오래된 스마트폰은 업데이트가 중단되어 실시간 영상이 안 될 수 있습니다. 크롬(안드로이드)·사파리(아이폰)를 최신 버전으로 업데이트하세요.'],
    ['화면은 켜 둔 채로', '이 페이지는 다른 앱의 방해를 받지 않고 이 화면이 켜져 있어야 정상 작동합니다.' +
      (hasSleep ? ' 송출 중 [🌙 절전 화면]을 누르면 화면을 까맣게 덮어 배터리와 화면 수명을 늘리는 데 도움이 됩니다.' : '') +
      (hasPip ? ' 안드로이드에서는 송출 영상이 작은 창(PIP)으로 떠 있으면 다른 앱을 쓰는 동안에도 송출이 계속됩니다. 작은 창을 닫지 마세요.' : '')],
    ['끊김 복구', '와이파이가 잠깐 끊기면 자동으로 다시 연결합니다. 하지만 휴대폰이 꺼지거나 다시 켜지면 이 페이지를 다시 실행해야 합니다. 휴대폰 설정에서 [화면 자동 꺼짐] 시간을 가장 길게 설정하세요.'],
    ['절전 모드 끄기', '이 휴대폰의 [절전 모드]는 꺼 두세요. 절전 모드가 켜지면 이 화면이 멈출 수 있습니다.']
  ];

  if (pwPage) items[0] = en ? ['Password', 'Only people who know the camera ID and password can watch this camera. Use a password that others cannot guess, share it only with people you choose, and do not film anyone without their consent.']
    : ['비밀번호', '카메라 ID와 비밀번호를 아는 사람만 이 카메라 영상을 볼 수 있습니다. 남이 짐작하기 어려운 비밀번호를 쓰고, 알려 줄 사람에게만 알려 주세요. 다른 사람의 동의 없이 촬영하지 마세요.'];

  var css =
    '#jwGuide{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:2147483000;background:#0a0b0e;overflow-y:auto;-webkit-overflow-scrolling:touch;' +
    'color:#eef0f4;font:15px/1.6 "Pretendard Variable","Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;letter-spacing:-.01em;text-align:left}' +
    '#jwGuide *{box-sizing:border-box}' +
    '#jwGuide .g-in{max-width:560px;margin:0 auto;padding:16px 14px 24px;padding:max(16px,env(safe-area-inset-top)) 14px max(24px,env(safe-area-inset-bottom))}' +
    '#jwGuide .g-card{background:#111318;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:18px}' +
    '#jwGuide .g-card>*+*{margin-top:12px}' +
    '#jwGuide h2{margin:0;font-size:19px;font-weight:700;color:#eef0f4}' +
    '#jwGuide .g-lead{margin:0;color:#c9ced8;font-size:14px}' +
    '#jwGuide ol{margin:0;padding-left:22px;font-size:14px;color:#c9ced8}' +
    '#jwGuide ol>li+li{margin-top:12px}' +
    '#jwGuide li b{color:#eef0f4}#jwGuide li.warn{color:#ffd8a8}#jwGuide li.warn b{color:#ffb454}' +
    '#jwGuide button{width:100%;min-height:50px;font:inherit;font-size:16px;font-weight:700;cursor:pointer;border-radius:12px;' +
    'background:#eef0f4;color:#0a0b0e;border:0;margin-top:4px}' +
    '#jwGuide button:active{transform:scale(.98)}' +
    'html.jw-guide-open,html.jw-guide-open body{overflow:hidden!important}';

  var resolve;
  var ready = new Promise(function (r) { resolve = r; });
  window.jwGuide = { ready: ready };

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function show() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    var box = document.createElement('div');
    box.id = 'jwGuide';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    var okLabel = en ? 'I have read this · Start' : '확인했습니다 · 시작하기';
    box.innerHTML =
      '<div class="g-in"><div class="g-card">' +
      '<h2>' + (en ? '📱 Please read before you start' : '📱 시작하기 전에 꼭 읽어 주세요') + '</h2>' +
      '<p class="g-lead">' + (en ? 'To use a spare phone as a CCTV or IP cam for a long time, please check the items below first.' : '안 쓰는 휴대폰을 CCTV 또는 IP cam 으로 오래 쓰려면 아래 내용을 먼저 확인해 주세요.') + '</p>' +
      '<ol>' + items.map(function (it) {
        return '<li' + (it[2] ? ' class="' + it[2] + '"' : '') + '><b>' + esc(it[0]) + '</b> — ' + esc(it[1]) + '</li>';
      }).join('') + '</ol>' +
      '<button type="button" class="jwGuideOk">' + okLabel + '</button>' +
      '</div></div>';
    document.body.appendChild(box);
    document.documentElement.classList.add('jw-guide-open');
    var onOk = function () {
      box.remove();
      document.documentElement.classList.remove('jw-guide-open');
      window.scrollTo(0, 0);
      resolve();
    };
    Array.prototype.forEach.call(box.querySelectorAll('.jwGuideOk'), function (b) { b.onclick = onOk; });
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
