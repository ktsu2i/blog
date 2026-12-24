#!/usr/bin/env bash
# Usage: deploy/smoke-test.sh <image>
set -euo pipefail

# Same restrictions as the Kubernetes Deployment in the homelab repository
container=$(docker run --detach --read-only --tmpfs /tmp --cap-drop ALL \
  --publish 127.0.0.1::8080 "$1")
trap 'docker rm --force "$container" >/dev/null' EXIT
base="http://$(docker port "$container" 8080/tcp)"

curl --silent --output /dev/null --retry 10 --retry-delay 1 --retry-all-errors \
  "$base/healthz"

failed=0
check() {
  local path=$1 expected=$2 actual
  actual=$(curl --silent --output /dev/null \
    --write-out '%{http_code} %header{location}' "$base$path")
  actual=${actual% }
  if [[ $actual == "$expected" ]]; then
    echo "ok   $path ($actual)"
  else
    echo "FAIL $path: expected '$expected', got '$actual'"
    failed=1
  fi
}

check_lang() {
  local path=$1 lang=$2
  if curl --silent "$base$path" | grep --quiet "<html lang=\"$lang\""; then
    echo "ok   $path (lang=$lang)"
  else
    echo "FAIL $path: expected lang=$lang"
    failed=1
  fi
}

check /healthz 204
check / 200
check /en/ 200
check /blog/ 200
check /blog "301 /blog/"
check /feed.xml 200
check /sitemap-index.xml 200
check /nope/ 404
check /en/nope/ 404
check /og/ 404
check /en/og/ 404
check /.assetsignore 404
check_lang /nope/ ja
check_lang /en/nope/ en
check_lang /og/ ja
check_lang /en/og/ en

exit "$failed"
