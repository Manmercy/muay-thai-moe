#!/bin/bash
# Prototype home hub (hub/): bundles tools/hub/main3d.js + three.js into hub/hub.js. Not part of the game build.
# needs: npm i three@0.187.0 esbuild (in a scratch folder), then run from that folder:
#   npx esbuild <repo>/tools/hub/main3d.js --bundle --minify --format=esm --outfile=<repo>/hub/hub.js
cd "$(dirname "$0")" && npx esbuild main3d.js --bundle --minify --format=esm --outfile=../../hub3d/hub.js
