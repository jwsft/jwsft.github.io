#!/usr/bin/env python3
"""커플룩 도움말(help.html) 만들기.

공개 저장소 jwsft/couplelook 의 README.md (사용 설명 부분) → 홈페이지 디자인의 도움말 페이지들.
사용: python3 tools/make_help.py <README.md 경로> <버전> <홈페이지 폴더>
  예: python3 tools/make_help.py ../couplelook/README.md 2026.12.13 .
만드는 파일: help.html (목차) + help/<쪽>.html ("## 제목" 하나에 한 파일)
필요: pip install markdown
"""
import html, os, re, sys
import markdown

# README 의 "## 제목" → 파일 이름 (앞부분이 같으면 그 이름, 처음 보는 제목은 partN)
PAGE_NAMES = [
    ("설치하기", "install"),
    ("화면 다루기", "screen"),
    ("처음 실행할 때", "first-run"),
    ("버튼과 메뉴", "menu"),
    ("메인 화면을 닫았을 때", "background"),
    ("시보", "chime"),
    ("커플 등록", "couple"),
]

# "버튼과 메뉴" 는 길어서 최상위 메뉴 ("### 메뉴 ▾") 하나에 한 파일로 나눔. 제목의 "(" 앞부분에 이 글자가 있으면 그 이름
MENU_NAMES = [
    ("모드", "menu-mode"),
    ("커플", "menu-couple"),
    ("아나로그", "menu-analog"),
    ("디지탈", "menu-digital"),
    ("스케쥴", "menu-schedule"),
    ("일정관리", "menu-sync"),
    ("play", "menu-play"),
    ("달력", "menu-calendar"),
]
MENU_GROUP = "버튼과 메뉴"
# 한 메뉴 안에서 이 글자로 시작하는 "#### 소제목" 이 있으면 거기서 한 파일 더 나눔 (play 가 길어서)
#   (소제목 앞글자, 새 파일 이름 끝, 목차 · 쪽 이동에 붙일 말)
MENU_SPLITS = [("전용 상세 메뉴", "2", "상세 · 주고받기")]

def split_menu(title, sec):
    """버튼과 메뉴 쪽을 "### 제목" 마다 나눔. 앞의 공통 설명은 첫 파일 맨 위에. [(파일, 제목, html), …]"""
    chunks = re.split(r"(?=<h3 )", sec)
    intro, subs = chunks[0], chunks[1:]
    out = []
    for k, sub in enumerate(subs):
        h3 = plain(re.search(r"<h3[^>]*>(.*?)</h3>", sub).group(1))
        short = h3.split("(")[0].strip()
        name = next((n for key, n in MENU_NAMES if key in short), f"menu-{k + 1}")
        if k == 0:
            body = intro + sub
        else:
            # 나머지 파일은 그 메뉴 제목을 쪽 제목(h2 모양)으로
            body = re.sub(r"<h3 (id=\"[^\"]+\")>(.*?)</h3>", r"<h2 \1>\2</h2>", sub, count=1)
        for key, suffix, label in MENU_SPLITS:
            m = re.search(r'<h4 (id="[^"]+")>(' + re.escape(key) + r'.*?)</h4>', body)
            if m:
                out.append((f"help/{name}.html", f"{title} · {short}", body[:m.start()]))
                rest = f'<h2 {m.group(1)}>{short} · {m.group(2)}</h2>' + body[m.end():]
                out.append((f"help/{name}{suffix}.html", f"{title} · {short} {label}", rest))
                break
        else:
            out.append((f"help/{name}.html", f"{title} · {short}", body))
    return out

def slug(text, seen):
    # GitHub 와 같은 규칙: 소문자, 글자·숫자·_·-·공백만 남기고 공백 → -
    s = re.sub(r"<[^>]+>", "", text)
    s = html.unescape(s).strip().lower()
    s = re.sub(r"[^\w\- ]", "", s).replace(" ", "-")
    n = seen.get(s, 0); seen[s] = n + 1
    return s if n == 0 else f"{s}-{n}"

def plain(s):
    return re.sub(r"<[^>]+>", "", s)

def page_name(title, n):
    for prefix, name in PAGE_NAMES:
        if title.startswith(prefix):
            return name
    return f"part{n}"

def main():
    src, version, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    md = open(src, encoding="utf-8").read()
    md = md.split("\n---\n\n## 소스 구성")[0]  # 개발자용 부분은 빼기
    # 문단 바로 다음 줄에 붙은 표도 표로 (GitHub 는 표로 그리지만 markdown 모듈은 빈 줄이 있어야 표로 봄)
    md = re.sub(r"(?m)^([^|\n][^\n]*)\n(\|[^\n]*\|[ \t]*\n\|[ \t:|-]+\|[ \t]*$)", r"\1\n\n\2", md)
    body = markdown.markdown(md, extensions=["tables", "fenced_code", "sane_lists"])
    # "[팝업창](시계 화면 + 위쪽 안내)" 처럼 링크가 아닌 괄호 설명은 GitHub 처럼 글자 그대로
    body = re.sub(r'<a href="([^"]* [^"]*)">(.*?)</a>', lambda m: f"[{m.group(2)}]({m.group(1)})", body)
    body = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', body)

    # 제목에 id, "## 제목" 마다 나누기
    seen = {}
    parts = re.split(r"(?=<h2>)", body)
    intro, sections = parts[0], parts[1:]
    def ids(chunk):
        return re.sub(r"<h([1-6])>(.*?)</h\1>",
                      lambda m: f'<h{m.group(1)} id="{slug(m.group(2), seen)}">{m.group(2)}</h{m.group(1)}>', chunk)
    intro = ids(intro)
    pages = []
    for i, sec in enumerate(sections, 1):
        sec = ids(sec)
        sec = re.sub(r"<hr\s*/?>\s*$", "", sec.strip())
        title = plain(re.search(r"<h2[^>]*>(.*?)</h2>", sec).group(1))
        if title.startswith(MENU_GROUP):
            for f, t, h in split_menu(title, sec):
                pages.append({"file": f, "title": t, "html": h, "group": MENU_GROUP})
        else:
            pages.append({"file": f"help/{page_name(title, i)}.html", "title": title, "html": sec})
    intro = re.sub(r"<hr\s*/?>\s*$", "", intro.strip())

    # #id 링크가 다른 쪽에 있으면 그 파일로
    where = {}
    for pg in pages:
        for hid in re.findall(r'id="([^"]+)"', pg["html"]):
            where[hid] = pg["file"]
    def fix_links(chunk, here):
        def rep(m):
            hid = m.group(1); dest = where.get(hid)
            if dest is None or dest == here:
                return f'href="#{hid}"'
            return f'href="{os.path.relpath(dest, os.path.dirname(here) or ".")}#{hid}"'
        return re.sub(r'href="#([^"]+)"', rep, chunk)

    # 목차 (help.html)
    # 목차: 버튼과 메뉴는 한 줄 아래에 메뉴별 쪽을 묶어서
    toc = ""
    for pg in pages:
        g = pg.get("group")
        if not g:
            toc += f'<li><a href="{pg["file"]}">{html.escape(pg["title"])}</a></li>'
        elif pg is next(q for q in pages if q.get("group") == g):
            items = "".join(f'<li><a href="{q["file"]}">{html.escape(q["title"][len(g) + 3:])}</a></li>'
                            for q in pages if q.get("group") == g)
            toc += f'<li><a href="{pg["file"]}">{html.escape(g)}</a><ul class="sub">{items}</ul></li>'
    
    index = (f'<div class="toc"><b>목차</b><ol>{toc}</ol></div>' + fix_links(intro, "help.html"))
    write(outdir, "help.html", "", "커플룩(CoupleLook) 도움말", version, index, "", "")

    for i, pg in enumerate(pages):
        sub = re.findall(r'<h3 id="([^"]+)">(.*?)</h3>', pg["html"])
        if len(sub) < 3:
            sub = re.findall(r'<h4 id="([^"]+)">(.*?)</h4>', pg["html"])
        mini = ""
        if len(sub) >= 3:
            mini = '<div class="toc"><b>이 쪽의 내용</b><ul>' + "".join(
                f'<li><a href="#{h}">{plain(t)}</a></li>' for h, t in sub) + "</ul></div>"
        prev = pages[i - 1] if i > 0 else None
        nxt = pages[i + 1] if i + 1 < len(pages) else None
        pager = '<div class="pager">'
        pager += f'<a href="{os.path.basename(prev["file"])}">← {html.escape(prev["title"])}</a>' if prev else '<span></span>'
        pager += f'<a href="{os.path.basename(nxt["file"])}">{html.escape(nxt["title"])} →</a>' if nxt else '<span></span>'
        pager += "</div>"
        content = mini + fix_links(pg["html"], pg["file"])
        write(outdir, pg["file"], "../", f'{pg["title"]} - 커플룩 도움말', version, content, pager, f"{i + 1} / {len(pages)}")

    # 예전 파일 중 이번에 안 만든 help/*.html 은 지우기
    made = {pg["file"] for pg in pages}
    d = os.path.join(outdir, "help")
    for f in os.listdir(d):
        if f.endswith(".html") and f"help/{f}" not in made:
            os.remove(os.path.join(d, f))

def write(outdir, rel, root, title, version, content, pager, count):
    path = os.path.join(outdir, rel)
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    crumb = "" if rel == "help.html" else f'<a href="{root}help.html">도움말 목차</a> · {count}<br>'
    out = (TEMPLATE.replace("{{ROOT}}", root).replace("{{TITLE}}", html.escape(title))
           .replace("{{VERSION}}", html.escape(version)).replace("{{CRUMB}}", crumb)
           .replace("{{BODY}}", content).replace("{{PAGER}}", pager))
    open(path, "w", encoding="utf-8").write(out)

TEMPLATE = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{{TITLE}} - 정우소프트웨어</title>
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
  .toc li { font-size:.93rem; break-inside:avoid; }
  .toc ol { margin:0; padding-left:22px; }
  .toc ol li { font-size:1rem; padding:3px 0; }
  .toc ul.sub { columns:2; column-gap:20px; margin:2px 0 0; padding-left:18px; }
  .toc ul.sub li { font-size:.93rem; padding:1px 0; }
  .pager { display:flex; justify-content:space-between; gap:12px; margin-top:36px; padding-top:18px; border-top:1px solid #eee; }
  .pager a { text-decoration:none; font-weight:600; }
  .ver a { color:#c4405f; }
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
  /* 첫 칸은 줄바꿈 허용 + 폭 제한: 첫 칸 글이 길어도 설명 칸이 한 글자 폭으로 눌리지 않게 */
  th:first-child, td:first-child { width:24%; min-width:5.5em; }
  main { word-break:keep-all; }
  img { max-width:100%; height:auto; }
  footer { text-align:center; padding:26px 18px; color:#999; font-size:.85rem; }
  footer a { color:#999; }
  @media (max-width:640px){ main{padding:24px 16px;} .toc ul{columns:1;} }
  /* 가로 화면 (높이가 낮음): 위쪽 머리줄을 고정하지 않아 본문이 넓게 보이게 */
  @media (max-height:520px){ header{position:static;} h2,h3,h4{scroll-margin-top:10px;} }
</style>
</head>
<body>
<header><div class="wrap"><nav>
  <a class="logo" href="{{ROOT}}index.html">정우<span>소프트웨어</span></a>
  <a class="back" href="{{ROOT}}couplelook.html">커플룩 소개 →</a>
</nav></div></header>
<div class="wrap"><main>
<p class="ver">{{CRUMB}}커플룩(CoupleLook) {{VERSION}} 기준 도움말 · 앱 버전은 [모드 ▾] → 정보 에서 확인</p>
{{BODY}}
{{PAGER}}
</main></div>
<footer>
  © 2026 정우소프트웨어 · <a href="{{ROOT}}index.html">홈</a> · <a href="{{ROOT}}help.html">도움말 목차</a> · <a href="{{ROOT}}couplelook.html">커플룩</a> · <a href="{{ROOT}}privacy.html">개인정보처리방침</a> · 문의 <a href="mailto:couplelookapp@gmail.com">couplelookapp@gmail.com</a>
</footer>
<script>document.querySelectorAll('main table').forEach(function(t){var d=document.createElement('div');d.className='tbl';t.parentNode.insertBefore(d,t);d.appendChild(t);});</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
