#!/usr/bin/env bash
# usage: mux.sh <media_dir=public/talk60v2> <work_dir> <plan.json> <rnnn_model>
# Builds voice (cut pauses, denoise, EQ, loudnorm -13), music (-22 dB under voice, fades), SFX cues -> work/mix.wav
set -euo pipefail
M=$1; W=$2; PLAN=$3; RNN=$4
mkdir -p "$W"
# 1) cut the voice to the same segments as the video (12 ms fades at every join)
FC=""; N=$(jq '.segments|length' "$PLAN"); CAT=""
for i in $(seq 0 $((N-1))); do
  s=$(jq ".segments[$i].s" "$PLAN"); e=$(jq ".segments[$i].e" "$PLAN"); d=$(awk "BEGIN{print $e-$s}")
  FC="$FC[0:a]atrim=$s:$e,asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st=$(awk "BEGIN{print $d-0.012}"):d=0.012[a$i];"
  CAT="$CAT[a$i]"
done
ffmpeg -nostdin -v error -y -i "$M/footage.mp4" -vn -ac 1 -ar 48000 -filter_complex "${FC}${CAT}concat=n=$N:v=0:a=1[o]" -map "[o]" "$W/voice_cut.wav"
# 2) voice chain: rnnoise denoise -> highpass 80 -> compressor 3:1 -> +2 dB @3 kHz -> loudnorm -13 LUFS / -1 TP (louder than v1)
ffmpeg -nostdin -v error -y -i "$W/voice_cut.wav" -af "arnndn=m=$RNN,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=10:release=120:makeup=2,equalizer=f=3000:t=q:w=1:g=2,loudnorm=I=-13:TP=-1:LRA=9" -ar 48000 "$W/voice.wav"
TOTAL=$(jq '.totalSec' "$PLAN"); TALK=$(jq '.talkSec' "$PLAN")
IN=(-i "$W/voice.wav"); FA="[0:a]pan=stereo|c0=c0|c1=c0,apad=whole_dur=$TOTAL[v];"; MIX="[v]"; k=1
# 3) music, -22 dB under the voice (voice -13 LUFS => music -35 LUFS), fade in 1.5 s / out 2 s
MFILE="public/audio/$(jq -r '.music.file' "$PLAN")"
if [ -f "$MFILE" ]; then
  IN+=(-stream_loop -1 -t "$TOTAL" -i "$MFILE")
  FA="${FA}[$k:a]aformat=channel_layouts=stereo,atrim=0:$TOTAL,asetpts=PTS-STARTPTS,loudnorm=I=-35:TP=-8:LRA=7,afade=t=in:d=1.5,afade=t=out:st=$(awk "BEGIN{print $TOTAL-2}"):d=2,apad=whole_dur=$TOTAL[m];"; MIX="$MIX[m]"; k=$((k+1))
fi
# 4) SFX cues (file missing => synthesized fallback for IMPACT/BASS, otherwise skipped)
C=$(jq '.cues|length' "$PLAN")
for i in $(seq 0 $((C-1))); do
  f=$(jq -r ".cues[$i].file" "$PLAN"); at=$(jq ".cues[$i].at" "$PLAN"); vol=$(jq ".cues[$i].vol" "$PLAN"); dur=$(jq ".cues[$i].dur // 0" "$PLAN")
  ms=$(awk "BEGIN{printf \"%d\", $at*1000}")
  if [ -s "$M/sfx/$f" ]; then
    IN+=(-i "$M/sfx/$f"); TR=""; [ "$dur" != "0" ] && TR="atrim=0:$dur,afade=t=out:st=$(awk "BEGIN{print $dur-0.3}"):d=0.3,"
    FA="${FA}[$k:a]aformat=channel_layouts=stereo,${TR}volume=$vol,adelay=${ms}|${ms},apad=whole_dur=$TOTAL[s$i];"
  else
    case "$f" in
      *bass*|*BASS*) fr=48 ;; *) fr=70 ;; esac
    echo "sfx missing ($f): synthesized fallback" >&2
    IN+=(-f lavfi -i "sine=f=$fr:d=0.9")
    FA="${FA}[$k:a]aformat=channel_layouts=stereo,afade=t=in:d=0.005,afade=t=out:st=0.05:d=0.85,volume=$(awk "BEGIN{print $vol*1.6}"),adelay=${ms}|${ms},apad=whole_dur=$TOTAL[s$i];"
  fi
  MIX="$MIX[s$i]"; k=$((k+1))
done
# 5) optional CTA voice recorded later
if [ -s "$M/cta.wav" ]; then
  ms=$(awk "BEGIN{printf \"%d\", $TALK*1000+200}")
  IN+=(-i "$M/cta.wav"); FA="${FA}[$k:a]aformat=channel_layouts=stereo,loudnorm=I=-13:TP=-1,adelay=${ms}|${ms},apad=whole_dur=$TOTAL[cta];"; MIX="$MIX[cta]"; k=$((k+1))
fi
ffmpeg -nostdin -v error -y "${IN[@]}" -filter_complex "${FA}${MIX}amix=inputs=$k:normalize=0:duration=first,atrim=0:$TOTAL,alimiter=limit=0.89[out]" -map "[out]" -t "$TOTAL" -ar 48000 "$W/mix.wav"
echo "mix.wav ready ($k inputs)"
