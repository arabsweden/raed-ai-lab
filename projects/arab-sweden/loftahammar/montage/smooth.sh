#!/bin/bash
# name target_seconds
f=$1; t=$2
len=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f.mp4)
k=$(python3 -c "print(round($t*1.03/$len,4))")
ffmpeg -v error -y -i $f.mp4 -vf "setpts=$k*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -af "atempo=$(python3 -c "print(round(1/$k,4))")" -c:v libx264 -crf 16 -preset veryfast -c:a aac -b:a 128k ${f}s.mp4 && echo "$f done k=$k"
