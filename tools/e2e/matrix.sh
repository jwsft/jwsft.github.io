#!/bin/bash
# 사용: matrix.sh "엔진버전(electron):크롬버전" ...
cd /tmp/e2e
export DISPLAY=:99
for pair in "$@"; do
  ev=${pair%%:*}; ch=${pair##*:}
  d=/tmp/e2e/ev/$ev
  if [ ! -x $d/node_modules/electron/dist/electron ]; then mkdir -p $d && (cd $d && npm init -y >/dev/null && npm i electron@$ev >/tmp/e2e/ev/$ev.install.log 2>&1); fi
  if [ ! -x $d/node_modules/electron/dist/electron ]; then echo "RESULT $ev chrome=$ch INSTALL_FAIL"; continue; fi
  oldp=""; case $ev in 1.*) oldp=1;; esac
  out=$(EBIN=$d/node_modules/electron/dist/electron SCHROME=$ch.0.0.0 OLDPANGO=$oldp timeout 150 node run.js index.html electron 2>&1 | grep "^S: \(href\|engine\)\|^V: 시청 결과\|ERR")
  echo "RESULT $ev chrome=$ch :: $(echo "$out" | tr '\n' ' ' | cut -c1-400)"
done
