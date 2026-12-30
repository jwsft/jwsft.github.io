# 정우소프트웨어 홈페이지

https://jwsft.github.io

- `index.html` — 회사 홈페이지 (눈 내리는 애니메이션 배경, 오른쪽 위 '눈 설정'으로 눈 형태·배경 선택)
- `couplelook.html` — 커플룩(CoupleLook) 소개
- `cammaster.html` — 캠마스타(CamMaster) 소개
- `privacy.html` — 커플룩 개인정보처리방침
- `help.html` — 커플룩 도움말 목차 (앱의 [도움말] 이 여는 페이지)
- `help/*.html` — 도움말 각 쪽 (README 의 "## 제목" 하나에 한 파일)
- `cube/` — 루빅스 큐브 시뮬레이터 (영어판 `en/cube/`)
- `snow.html` — 눈 내리는 애니메이션 (눈 형태 10가지 · 배경 10가지 선택)
- `en/` — 영어 버전 (`index.html`, `couplelook.html`, `gshomedowoomi.html`, `cammaster.html`, `IPcam/`). 한국어 쪽을 고치면 영어 쪽도 같이 고칩니다.

커플룩 설명서와 APK는 [jwsft/couplelook](https://github.com/jwsft/couplelook) 에 있습니다.

## 도움말 다시 만들기

`help.html` 과 `help/` 는 직접 고치지 않습니다. 커플룩 README(사용 설명 부분)를 고친 뒤:

```
pip install markdown
python3 tools/make_help.py ../couplelook/README.md 2026.12.13 .
```

(두 번째 값은 도움말 맨 위에 보이는 "몇 버전 기준", 세 번째는 홈페이지 폴더. 새 "## 제목" 은 tools/make_help.py 의 PAGE_NAMES 에 파일 이름을 더하면 되고, 없으면 partN.html)
