#!/usr/bin/env bash
# Run, hidden, inside the new project: what you would write by hand between
# `lc init` and the first run, namely the specification, the scripts and the
# data.
set -euo pipefail
src="$(dirname "$0")/project"
cp "$src/astra.yaml" .
cp -r "$src/src" .
cp "$src/data/points.csv" data/
