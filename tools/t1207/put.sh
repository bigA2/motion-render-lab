#!/bin/bash
# PUT a result back to the founder's laptop through the tunnel in 5 MB parts (quick tunnels drop long uploads), then a .done marker.
set -e; f="$1"; n=$(basename "$f"); split -b 5M -d -a 3 "$f" "$n.part."
for p in "$n".part.*; do
  for i in 1 2 3 4 5 6; do curl -fsS -T "$p" "$B/out/$p" && break; sleep $((i * 5)); done
done
echo "$(ls "$n".part.* | wc -l)" > "$n.done"; curl -fsS -T "$n.done" "$B/out/$n.done"; echo "sent $n"
