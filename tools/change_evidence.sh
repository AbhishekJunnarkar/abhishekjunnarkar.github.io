#!/usr/bin/env bash
# Six changes, two ways to check them. Shows what an "approved" tick can miss.
#
# It makes a small Git repository in a temporary folder, with six invented changes
# that somebody marked as approved. Then it checks them twice: once by reading the
# status, and once by following the evidence from approval to what is running.
#
#     bash tools/change_evidence.sh        # needs git and sha256sum
set -euo pipefail
work="$(mktemp -d)"; repo="$work/repo"; ledger="$work/ledger"; live="$work/live"
mkdir -p "$repo" "$live"; : > "$ledger"
echo "Working in $work"
g() { git -C "$repo" -c user.name="$who" -c user.email="$who@example.com" "$@"; }
digest() { sha256sum | cut -c1-12; }
build() { git -C "$repo" archive --format=tar "$1" | digest; } # same commit, same digest

who=setup; g init -q -b main; echo start > "$repo/app"; g add app; g commit -qm start

write() { who="$1"; echo "$2" >> "$repo/app"; g commit -qam "$2"; }
approve() { by="$1"; seen="$(g rev-parse HEAD)"; }
release() { # name, kind of change, later review, [what was really installed]
  merged="$(g rev-parse HEAD)"; g checkout -q main; g merge -q --ff-only change; g branch -q -d change
  echo "${4:-$(build "$merged")}" > "$live/$1"
  echo "$1|$author|$by|$seen|$merged|$2|$3|approved" >> "$ledger"
}
begin() { author="$1"; who="$1"; g checkout -q -b change; }

begin asha; write asha "new limit";   approve ben;  release "normal change" normal -
begin asha; write asha "new fee";     approve ben;  write asha "one more line"; release "edited after approval" normal -
begin asha; write asha "new rate";    approve asha; release "approved by its author" normal -
begin asha; write asha "new report";  approve ben;  release "built on a laptop" normal - "$(echo "something else" | digest)"
begin asha; write asha "urgent fix";  approve lead; release "emergency, reviewed after" emergency ben
begin asha; write asha "urgent fix 2"; approve lead; release "emergency, never reviewed" emergency -

printf '\n%-28s %-10s %s\n' "Change" "Status" "Evidence"
ticks=0; proven=0; total=0
while IFS='|' read -r name author by seen merged kind later status; do
  why=""
  [ "$by" != "$author" ] || why="author and approver are the same"
  [ "$seen" = "$merged" ] || why="the approved commit is not the merged one"
  [ "$(cat "$live/$name")" = "$(build "$merged")" ] || why="what is running was not built from the merged commit"
  if [ "$kind" = emergency ] && [ "$later" = - ]; then why="no review after the event"; fi
  total=$((total + 1)); [ "$status" != approved ] || ticks=$((ticks + 1))
  [ -n "$why" ] || proven=$((proven + 1))
  printf '%-28s %-10s %s\n' "$name" "$status" "${why:-holds}"
done < "$ledger"
echo; echo "Marked approved: $ticks of $total. Evidence holds: $proven of $total."
