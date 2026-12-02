#!/usr/bin/env bash
# Install the simplified Chinese face used in the Linux browser checks.
set -euo pipefail
revision=523d033d6cb47f4a80c58a35753646f5c3608a78
checksum=2c76254f6fc379fddfce0a7e84fb5385bb135d3e399294f6eeb6680d0365b74b
font=NotoSansCJKsc-Regular.otf
font_dir="${XDG_DATA_HOME:-$HOME/.local/share}/fonts"
download=$(mktemp)
trap 'rm -f "$download"' EXIT

curl --fail --location --silent --show-error --retry 2 --max-time 60 \
  "https://raw.githubusercontent.com/notofonts/noto-cjk/$revision/Sans/OTF/SimplifiedChinese/$font" --output "$download"
printf '%s  %s\n' "$checksum" "$download" | shasum -a 256 -c -
install -d "$font_dir"
install -m 644 "$download" "$font_dir/$font"
fc-cache "$font_dir"
fc-match -f '%{family}\n' 'Noto Sans CJK SC:lang=zh-cn' | grep -F 'Noto Sans CJK SC'
