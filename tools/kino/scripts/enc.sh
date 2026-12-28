#!/bin/zsh
# сжимает фильмы в 720p для сайта, обложка из кадра p (filmy.json)
cd "$(dirname $0)/.."; for f in dweebs llama1 llama2 llama3 coffee glass class hero charge koji pepper6 bunny sintel; do s=(films/$f.*); o=../../site/video/$f.mp4; [[ -s $o ]] && continue
p=$(python3 -I -c "import json;print(json.load(open('text/filmy.json'))['f']['$f']['p'])")
ffmpeg -v error -y -ss $p -i $s -frames:v 1 -vf "scale=960:540:force_original_aspect_ratio=increase,crop=960:540" -q:v 4 ../../site/img/kino/$f.jpg
nice -n 10 ffmpeg -v error -y -i $s -map 0:v:0 -map 0:a:0 -vf "scale=-2:'min(720,ih)',fps=24,format=yuv420p" -c:v libx264 -preset medium -crf 25 -maxrate 1800k -bufsize 3600k -g 48 -c:a aac -b:a 112k -ac 2 -movflags +faststart $o.tmp.mp4 && mv $o.tmp.mp4 $o && echo "$f $(($(stat -f%z $o)/1000000)) МБ"; done; echo готово
