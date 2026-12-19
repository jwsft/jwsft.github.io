# IPcam 시험환경 구축 방법과 시험 내용

목적: 실제 휴대폰 없이, 구형부터 최신까지 여러 크롬 버전으로 "촬영 → 시청" 전체 흐름을 자동으로 시험한다.
전제: 리눅스 컴퓨터, Node.js, Google Chrome(최신), 화면 없는 서버면 Xvfb.
함께 보낸 `IPcam 시험환경 스크립트.zip` 에 스크립트가 들어 있다 (경로는 `/tmp/e2e` 기준으로 작성되어 있어 그 위치에 풀면 된다).

## 1. 전체 구조

```
[송신: 구형/신형 크롬 엔진(Electron)]  --WebRTC-->  [시청: 최신 크롬(puppeteer)]
        촬영 페이지(index.html)                         view.html?id=korea2
                 \                                       /
                  +----- 로컬 PeerJS 서버 (포트 9000) ---+
                  +----- 로컬 웹서버 (포트 8080, 사이트 사본) -----+
```

- 송신 쪽은 Electron 버전을 바꿔 가며 크롬 엔진 버전을 고른다. 시험 환경에서는 Electron이 쓰는 크롬 엔진이 그 버전의 크롬 역할을 한다.
- 시청 쪽은 항상 최신 크롬(시험 당시 158)이다.
- 카메라는 가짜 장치(`--use-fake-device-for-media-stream`)를 쓰고, 권한 창은 자동 승인(`--use-fake-ui-for-media-stream`)한다.
- 인터넷의 공용 PeerJS 서버 대신 로컬 서버를 써서 외부 영향 없이 반복 시험한다.

## 2. 구축 순서

### 2-1. 기본 도구
```
mkdir -p /tmp/e2e && cd /tmp/e2e
# zip 의 e2e-kit 내용을 /tmp/e2e 에 복사
npm install            # electron@1.5.1, peer@1, puppeteer-core 설치
Xvfb :99 -screen 0 1280x800x24 &      # 화면이 없는 서버일 때
```
- 사이트 사본 경로: `run.js` 맨 위의 `SITE` (`/home/claude/site/jwsft.github.io`) 를 실제 저장소 위치로 바꾼다.
- 시청용 크롬 경로: `run.js` 의 `/usr/bin/google-chrome` 을 실제 위치로 바꾼다.
- Electron은 root 로 실행할 때 `--no-sandbox` 가 필요하다 (`run.js` 가 이미 붙인다).

### 2-2. 크롬 54 엔진 (Electron 1.5.1) 을 최신 리눅스에서 돌리는 방법
Electron 1.5.1 은 오래돼서 그대로는 실행되지 않는다. 시험 당시 필요했던 조치는 다음과 같다.
1. 필요한 시스템 라이브러리 설치: libgtk2.0-0t64, libdbus-glib-1-2, libnss3, libxss1, libasound2t64, libxtst6, libxkbfile1.
2. `libgconf-2.so.4` 가 없으므로 옛 배포판(focal)의 libgconf 패키지에서 꺼내 라이브러리 경로에 둔다.
3. 최신 pango/harfbuzz 와 충돌해 비정상 종료되므로, 옛 pango 1.40.14 라이브러리를 따로 풀어 두고 `LD_LIBRARY_PATH` 로 지정한다. `matrix.sh`/`run.js` 는 Electron 1.x 일 때 `OLDPANGO=1` 로 이 경로를 자동 지정한다 (`/tmp/e2e/debs/pango/usr/lib/x86_64-linux-gnu`).
4. 그래도 `hb_ot_var_get_axis_*` 심볼 오류가 나면 `stub.c` 처럼 빈 함수를 만든 공유 라이브러리를 `LD_PRELOAD` 로 지정한다 (시험 당시 사용한 보조 수단).
- 이 조치는 Electron 1.x (크롬 54~58 계열) 에만 필요했다. Electron 6 이상 (크롬 76 이상) 은 시스템 라이브러리 설치만으로 실행됐다.

### 2-3. 다른 버전 엔진
`matrix.sh` 가 `electron@<버전>` 을 `/tmp/e2e/ev/<버전>/` 에 자동 설치한다. 버전 대응:

| Electron | 크롬 엔진 |
|---|---|
| 1.5.1 | 54 |
| 1.6.18 | 56 |
| 1.7.16 | 58 |
| 2.0.18 | 61 |
| 3.1.13 | 66 |
| 4.2.12 | 69 |
| 5.0.13 | 73 |
| 6.1.12 | 76 |
| 7.3.3 | 78 |
| 8.5.5 | 80 |
| 11.5.0 | 87 |
| 22.3.27 | 108 |
| 28.3.3 | 120 |
| 34.5.8 | 132 |
| 38.8.6 | 140 |

크롬 158 은 Electron 대신 시스템에 설치된 최신 크롬을 puppeteer 로 띄워 송신 쪽으로 썼다 (`node run.js index.html chrome`).

## 3. 스크립트 설명

- `run.js` : 한 번의 시험 전체를 수행한다.
  1. 사이트 사본을 `/tmp/e2e/site` 에 만들고, PeerJS 접속 주소를 로컬 서버(localhost:9000)로 바꿔 끼운다 (`new Peer(ID,{` 와 `view.html` 의 `new Peer({config` 두 곳).
  2. 로컬 PeerJS 서버(9000)와 웹서버(8080)를 띄운다.
  3. 송신 쪽을 실행한다 (Electron 또는 최신 크롬).
  4. 12초 뒤 시청 쪽 크롬이 `view.html?id=korea2` 를 열고, 최대 30초 동안 영상 크기와 재생 시각을 확인한다.
  5. 성공 기준: 영상 가로 크기 > 0 이고 재생 시각 > 0.
  6. 실패 원인 분석용으로 시청 쪽 연결 상태와 수신 통계, 화면 캡처(`out/viewer.png`)를 남긴다.
- `sender.js` : Electron 안에서 도는 송신 흉내. 안드로이드 휴대폰 UA(해당 엔진의 크롬 버전 표기)로 페이지를 열고, 이동(리다이렉트)을 기다린 뒤, `jwGuideOk()` 로 안내 화면을 넘기고, 휴대폰 ID(`korea2`)를 입력해 [저장] 을 누르고, 30초 뒤 진단 정보(`jwDiag()`)를 `out/sender_diag.txt` 로 저장한다. Electron 1.x 는 Node 6 이라 async/await 를 쓰지 않았다.
- `matrix.sh` : `"Electron버전:크롬버전"` 쌍을 여러 개 받아 순서대로 시험하고 `RESULT ...` 줄로 결과를 출력한다. 엔진이 없으면 자동 설치한다.
- `redir.js` : 구형 크롬(54)이 `index.html?x=1#h` 로 접속했을 때 `legacy.html?t=...&x=1#h` 로 이동하는지, 안내 화면과 오류 유무를 확인한다.
- `t/cap.html`, `t/cap.js` : 크롬 54 에서 화면에 붙지 않은 캔버스의 `captureStream` 이 영상을 내지 못함을 증명한 단독 시험.

## 4. 사용법

```
cd /tmp/e2e
export DISPLAY=:99

# (1) 단일 시험: 크롬 54 송신 (자동 이동 포함)
OLDPANGO=1 EBIN=/tmp/e2e/ev/1.5.1/node_modules/electron/dist/electron SCHROME=54.0.2840.101 node run.js index.html electron

# (2) 최신 크롬 송신
node run.js index.html chrome

# (3) 여러 버전 한 번에
./matrix.sh 1.5.1:54 1.6.18:56 8.5.5:80 28.3.3:120 38.8.6:140
```
결과 예: `RESULT 8.5.5 chrome=80 :: ... V: 시청 결과 {"w":640,"h":480,"t":0.77,...} 성공=true`
산출물: `/tmp/e2e/out/` (viewer.png, sender_diag.txt, sender_raw.txt, viewer_console.txt, result.json)

## 5. 시험 내용과 결과

| 번호 | 시험 | 결과 |
|---|---|---|
| 1 | 구문 검사: 모든 인라인 스크립트를 `node --check` | 통과 |
| 2 | 구형 문법 검사: `legacy.html`, `legacy-polyfill.js`, `peerjs.legacy.js`, `qrcode.js` 를 acorn(ES5)으로 파싱 | 통과 |
| 3 | 정적 검사: ESLint `no-undef` | 정의되지 않은 이름 없음 (선언 전 사용 경고 4건은 기존 코드이며 무해) |
| 4 | 진단 후크 모의 시험: 가짜 연결/웹소켓으로 진단 스크립트 동작 확인 | 통과 |
| 5 | 이동 시험: 크롬 54 로 `index.html?x=1#h` 접속 | `legacy.html?t=...&x=1#h` 로 이동, 안내 화면 표시, 오류 0건 |
| 6 | 송신-시청 연결 시험: 크롬 54 송신 → 크롬 158 시청 | 640x480 재생, 영상 트랙 정상 |
| 7 | 송신-시청 연결 시험: 크롬 158 송신 → 크롬 158 시청 | 통과 |
| 8 | 버전 시험: 54, 56, 58, 61, 66, 69, 73, 76, 78, 80, 87, 108, 120, 132, 140 | 수정 후 전부 통과 |

시험으로 찾아낸 문제 (수정 전 결과 → 원인 → 조치):
- 크롬 56~78 실패 → 해당 버전에서 연결 라이브러리가 `...`, `?.` 문법을 해석하지 못함(진단에 `Unexpected token ...`) → 구형 페이지 이동 조건에 두 문법 검사 추가.
- 크롬 54 데이터 연결 정지 → 연결 후보 수집 상태가 `new` 에서 진행하지 않음 → 연결 정보를 구형 형식으로 변환.
- 크롬 54 검은 화면 → 화면에 붙지 않은 캔버스 문제 → 캔버스를 화면에 붙임.

## 6. 시험 중 겪은 문제와 해결

- Electron 1.x 는 Node 6: async/await 를 쓸 수 없어 송신 스크립트를 콜백/Promise 로 작성.
- 일부 Electron 에서 `console-message` 이벤트가 오지 않아 `executeJavaScript` 로 값을 직접 읽음.
- 크롬 54 의 `new webkitRTCPeerConnection()` 은 인자가 필요함.
- PeerJS 서버가 IPv6 로만 열려 오류 → `host:'0.0.0.0'` 지정.
- 송신 페이지가 휴대폰 화면으로 나오려면 안드로이드 UA 가 필요.
- 시청 화면 요소 ID 는 `#msgT`, `#msgW`, `#live`, 영상은 `#v`.
- 시험이 한꺼번에 실패(결과가 빈 줄)하면 Xvfb 가 죽었는지, 이전 시험의 프로세스가 포트 8080/9000 을 잡고 있지 않은지 먼저 확인한다. 이번 작업에서도 두 번 그랬다.

## 7. 한계

- 실제 S5 의 카메라, 모바일 네트워크, 삼성 인터넷은 재현하지 못했다.
- 시험하지 않은 버전: 55, 57, 59, 60 등 중간 버전과 148~152 (엔진 설치 실패).
- 크롬 44 (삼성 인터넷 4.0) 엔진은 시험하지 않았다. 기능이 없는 것이 이미 확인된 사항이다.
- 시험 환경은 저장소 밖(`/tmp/e2e`)에 있어 작업 공간이 정리되면 사라진다. 보존하려면 함께 보낸 zip 을 보관한다.
