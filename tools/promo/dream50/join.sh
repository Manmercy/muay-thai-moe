# join.sh v|w out.mp4 : every scene one file, joined without encoding twice, then the sound
cd "$(dirname "$0")"; F=$1; O=$2; mkdir -p seg; : > seg/$F.txt
for s in run1 talk run2 pick b1 b2 b3 b4 t1 t2 t3 top end; do
 ffmpeg -y -loglevel error -framerate 30 -i cap/${F}_$s/%04d.jpg -c:v libx264 -preset medium -crf 18 -g 30 -pix_fmt yuv420p -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709" -colorspace bt709 -color_primaries bt709 -color_trc bt709 seg/${F}_$s.tmp.mp4 && mv seg/${F}_$s.tmp.mp4 seg/${F}_$s.mp4; echo "file '${F}_$s.mp4'" >> seg/$F.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i seg/$F.txt -i sound.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest "$O"; ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$O"
