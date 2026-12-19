/* Copyright (c) 2026 정우소프트웨어 (JungWoo Software). All rights reserved. */
// 다운로드 버튼 기기 확인
// data-only="android" : 안드로이드 폰 브라우저에서만 다운로드
// data-only="windows" : 윈도우 PC 브라우저에서만 다운로드
// 맞지 않는 기기에서는 안내문을 15초 동안 보여 주고 아무것도 하지 않는다.
(function () {
  var ua = navigator.userAgent || '';
  var isAndroid = /Android/i.test(ua);
  var isWindows = /Windows NT/i.test(ua) && !/Windows Phone/i.test(ua);
  var en = document.documentElement.lang === 'en';
  var MSG = en ? {
    android: 'This app is for Samsung phones.',
    windows: 'This app is for Windows PCs.'
  } : {
    android: '이 앱은 삼성폰 앱입니다.',
    windows: '이 앱은 윈도우PC 앱입니다.'
  };
  var box = null, timer = null;

  function show(text) {
    if (!box) {
      box = document.createElement('div');
      box.setAttribute('role', 'alert');
      box.style.cssText =
        'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99999;' +
        'max-width:86vw;padding:22px 30px;border-radius:16px;background:rgba(20,24,40,.94);' +
        'color:#fff;font:600 18px/1.5 "Noto Sans KR",sans-serif;text-align:center;' +
        'box-shadow:0 10px 40px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18);cursor:pointer';
      box.title = en ? 'Click to close' : '누르면 닫힙니다';
      box.addEventListener('click', hide);
      document.body.appendChild(box);
    }
    box.textContent = text;
    box.style.display = 'block';
    clearTimeout(timer);
    timer = setTimeout(hide, 15000);
  }
  function hide() {
    if (box) box.style.display = 'none';
    clearTimeout(timer);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-only]');
    if (!a) return;
    var need = a.getAttribute('data-only');
    var ok = need === 'android' ? isAndroid : need === 'windows' ? isWindows : true;
    if (!ok) {
      e.preventDefault();
      show(MSG[need]);
    }
  });
})();
