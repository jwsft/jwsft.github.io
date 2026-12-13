#!/usr/bin/env python3
"""커플룩 도움말(help.html) 만들기.

공개 저장소 jwsft/couplelook 의 README.md (사용 설명 부분) → 홈페이지 디자인의 help.html.
사용: python3 tools/make_help.py <README.md 경로> <버전> > help.html
  예: python3 tools/make_help.py ../couplelook/README.md 2026.12.13 > help.html
필요: pip install markdown
"""
import html, re, sys
import markdown

def slug(text, seen):
    # GitHub 와 같은 규칙: 소문자, 글자·숫자·_·-·공백만 남기고 공백 → -
    s = re.sub(r"<[^>]+>", "", text)
    s = html.unescape(s).strip().lower()
    s = re.sub(r"[^\w\- ]", "", s).replace(" ", "-")
    n = seen.get(s, 0); seen[s] = n + 1
    return s if n == 0 else f"{s}-{n}"

def main():
    src, version = sys.argv[1], sys.argv[2]
    md = open(src, encoding="utf-8").read()
    md = md.split("\n---\n\n## 소스 구성")[0]  # 개발자용 부분은 빼기
    body = markdown.markdown(md, extensions=["tables", "fenced_code", "sane_lists"])
    seen, toc = {}, []
    def add_id(m):
        level, inner = m.group(1), m.group(2)
        hid = slug(inner, seen)
        if level == "2":
            toc.append((hid, re.sub(r"<[^>]+>", "", inner)))
        return f'<h{level} id="{hid}">{inner}</h{level}>'
    body = re.sub(r"<h([1-6])>(.*?)</h\1>", add_id, body)
    body = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', body)
    toc_html = "".join(f'<li><a href="#{h}">{t}</a></li>' for h, t in toc)
    print(TEMPLATE.replace("{{VERSION}}", html.escape(version))
                  .replace("{{TOC}}", toc_html).replace("{{BODY}}", body))

TEMPLATE = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>커플룩(CoupleLook) 도움말 - 정우소프트웨어</title>
<meta name="description" content="커플룩(CoupleLook) 앱 사용 설명서">
<!-- 이 파일은 tools/make_help.py 로 만듭니다. 직접 고치지 말고 couplelook README 를 고친 뒤 다시 만드세요. -->
<style>
  :root { --main:#e85a7a; --dark:#222; --gray:#555; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:-apple-system,"Malgun Gothic","Apple SD Gothic Neo",sans-serif; color:var(--dark); background:#fafafa; line-height:1.75; }
  header { background:#fff; border-bottom:1px solid #eee; position:sticky; top:0; z-index:10; }
  .wrap { max-width:860px; margin:0 auto; padding:0 18px; }
  header nav { display:flex; justify-content:space-between; align-items:center; height:56px; }
  .logo { font-weight:800; font-size:1.15rem; color:var(--dark); text-decoration:none; }
  .logo span { color:var(--main); }
  nav a.back { color:#666; text-decoration:none; font-size:.95rem; }
  main { background:#fff; margin:24px auto; padding:32px 28px; border-radius:16px; box-shadow:0 4px 20px rgba(0,0,0,.05); overflow-wrap:anywhere; }
  .ver { color:#999; font-size:.88rem; margin:0 0 18px; }
  .toc { background:#fff5f7; border-radius:12px; padding:14px 18px; margin:0 0 24px; }
  .toc b { display:block; margin-bottom:6px; }
  .toc ul { margin:0; padding-left:20px; columns:2; column-gap:28px; }
  .toc li { font-size:.93rem; }
  h1 { font-size:1.7rem; margin:.2em 0 .4em; }
  h2 { font-size:1.3rem; margin:2em 0 .6em; padding-left:10px; border-left:4px solid var(--main); scroll-margin-top:70px; }
  h3 { font-size:1.08rem; margin:1.6em 0 .5em; scroll-margin-top:70px; }
  h4 { font-size:1rem; margin:1.3em 0 .4em; color:#444; scroll-margin-top:70px; }
  p, li { color:var(--gray); }
  a { color:#c4405f; }
  code { background:#f3f3f3; padding:1px 5px; border-radius:4px; font-size:.9em; }
  pre { background:#f6f6f6; padding:12px; border-radius:8px; overflow-x:auto; }
  pre code { background:none; padding:0; }
  hr { border:none; border-top:1px solid #eee; margin:28px 0; }
  .tbl { overflow-x:auto; margin:10px 0; }
  table { border-collapse:collapse; font-size:.92rem; min-width:100%; }
  th, td { border:1px solid #e5e5e5; padding:7px 9px; text-align:left; vertical-align:top; color:var(--gray); }
  th { background:#fff5f7; color:var(--dark); }
  th:first-child, td:first-child { white-space:nowrap; }
  main { word-break:keep-all; }
  img { max-width:100%; height:auto; }
  footer { text-align:center; padding:26px 18px; color:#999; font-size:.85rem; }
  footer a { color:#999; }
  @media (max-width:640px){ main{padding:24px 16px;} .toc ul{columns:1;} }
</style>
</head>
<body>
<header><div class="wrap"><nav>
  <a class="logo" href="./">정우<span>소프트웨어</span></a>
  <a class="back" href="couplelook.html">커플룩 소개 →</a>
</nav></div></header>
<div class="wrap"><main>
<p class="ver">커플룩(CoupleLook) {{VERSION}} 기준 도움말 · 앱 버전은 [모드 ▾] → 정보 에서 확인</p>
<div class="toc"><b>목차</b><ul>{{TOC}}</ul></div>
{{BODY}}
</main></div>
<footer>
  © 2026 정우소프트웨어 · <a href="./">홈</a> · <a href="couplelook.html">커플룩</a> · <a href="privacy.html">개인정보처리방침</a> · 문의 <a href="mailto:couplelookapp@gmail.com">couplelookapp@gmail.com</a>
</footer>
<script>document.querySelectorAll('main table').forEach(function(t){var d=document.createElement('div');d.className='tbl';t.parentNode.insertBefore(d,t);d.appendChild(t);});</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
