#!/usr/bin/env bash
# One mistake, two designs. Compares how much a single wrong value can break when
# everything shares one Terraform state, and when each layer has its own.
#
# It uses only Terraform's built-in terraform_data resource, so it needs no cloud
# account and creates nothing real. All names and counts are invented.
#
#     bash tools/terraform_blast_radius.sh          # needs the terraform command
set -euo pipefail
tf="${TERRAFORM:-terraform}"
work="$(mktemp -d)"
echo "Working in $work"

# layer name : number of resources
layers="network:6 access:10 database:4 application:16 monitoring:12"

resource() { # layer, count, [protected]
  cat <<EOF
resource "terraform_data" "$1" {
  count            = $2
  input            = "\${var.project}-$1-\${count.index}"
  triggers_replace = var.project # like many real resources, a new name means a new resource
  ${3:+lifecycle { prevent_destroy = true \}}
}
EOF
}
project() { printf 'variable "project" { default = "%s" }\n' "$1"; }
summary() { "$tf" "-chdir=$1" plan -no-color -input=false 2>&1 | grep -E '^Plan:|^No changes|^Error:' | sort -u; }

one="$work/one-state"; mkdir -p "$one"
project parcels > "$one/project.tf"
for l in $layers; do resource "${l%%:*}" "${l##*:}" >> "$one/main.tf"; done
"$tf" "-chdir=$one" init -no-color >/dev/null
"$tf" "-chdir=$one" apply -no-color -auto-approve >/dev/null
for l in $layers; do
  d="$work/layered/${l%%:*}"; mkdir -p "$d"
  project parcels > "$d/project.tf"; resource "${l%%:*}" "${l##*:}" > "$d/main.tf"
  "$tf" "-chdir=$d" init -no-color >/dev/null
  "$tf" "-chdir=$d" apply -no-color -auto-approve >/dev/null
done

echo; echo "The mistake: someone types \"parcel\" instead of \"parcels\"."
echo; echo "One state holds everything:"
project parcel > "$one/project.tf"; summary "$one"
echo; echo "Five layers, with the same mistake made in the monitoring layer:"
project parcel > "$work/layered/monitoring/project.tf"
for l in $layers; do printf '%-12s ' "${l%%:*}"; summary "$work/layered/${l%%:*}"; done

echo; echo "One state again, with the database protected:"
: > "$one/main.tf"
for l in $layers; do n="${l%%:*}"; if [ "$n" = database ]; then resource "$n" "${l##*:}" protected; else resource "$n" "${l##*:}"; fi >> "$one/main.tf"; done
summary "$one" || true
