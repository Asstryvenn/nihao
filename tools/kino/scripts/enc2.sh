#!/bin/zsh
# длинные фильмы: потолок потока ниже, чтобы файл был меньше 95 МБ. У «Синтел» длинные титры обрезаны после имён создателей
cd "$(dirname $0)/.."
e(){ nice -n 10 ffmpeg -v error -y -i $1 ${=4} -map 0:v:0 -map 0:a:0 -vf "scale=-2:'min(720,ih)',fps=24,format=yuv420p" -c:v libx264 -preset medium -crf 27 -maxrate $3 -bufsize 3000k -g 48 -c:a aac -b:a 96k -ac 2 -movflags +faststart ../../site/video/$2.tmp.mp4 && mv ../../site/video/$2.tmp.mp4 ../../site/video/$2.mp4 && echo "$2 $(($(stat -f%z ../../site/video/$2.mp4)/1000000)) МБ"; }
e films/bunny.webm bunny 950k "-t 597"; e films/sintel.ogv sintel 800k "-t 775"; echo готово
