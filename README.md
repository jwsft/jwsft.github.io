# 정우소프트웨어 홈페이지

https://jwsft.github.io

- `index.html` — 회사 홈페이지
- `couplelook.html` — 커플룩(CoupleLook) 소개
- `privacy.html` — 커플룩 개인정보처리방침
- `help.html` — 커플룩 도움말 (앱의 [도움말] 이 여는 페이지)

커플룩 설명서와 APK는 [jwsft/couplelook](https://github.com/jwsft/couplelook) 에 있습니다.

## 도움말 다시 만들기

`help.html` 은 직접 고치지 않습니다. 커플룩 README(사용 설명 부분)를 고친 뒤:

```
pip install markdown
python3 tools/make_help.py ../couplelook/README.md 2026.12.13 > help.html
```

(두 번째 값은 도움말 맨 위에 보이는 "몇 버전 기준")
