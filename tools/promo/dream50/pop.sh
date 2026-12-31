# the light loop of the popup (a/dr_pop.mp4): node rec.js p p1,p2,p3,p4,p5 first
cd "$(dirname "$0")"; mkdir -p pop; rm -f pop/*; i=0; for n in 1 2 3 4 5; do for f in cap/p_p$n/*.jpg; do cp "$f" pop/$(printf %04d $i).jpg; i=$((i+1)); done; done
ffmpeg -y -loglevel error -framerate 30 -i pop/%04d.jpg -vf "scale=480:320:in_range=pc:out_range=tv,fps=20,format=yuv420p" -c:v libx264 -profile:v main -preset veryslow -crf 34 -an -movflags +faststart ../../../a/dr_pop.mp4; ls -la ../../../a/dr_pop.mp4
