#!/usr/bin/env bash
# Tests the reminder timing on a computer. Usage: android/test/run.sh ANDROID_JAR
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
out=$(mktemp -d)
javac -nowarn --release 8 -cp "$1" -d "$out" "$here/../src/app/teatime/family/Plan.java" "$here/PlanTest.java"
java -cp "$out:$1" app.teatime.family.PlanTest
