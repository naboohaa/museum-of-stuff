#!/bin/sh
# Run from the project folder (the one containing package.json).
git rm -r \
  client/src/App.jsx client/src/main.jsx client/src/index.css \
  client/src/components client/src/screens client/src/utils \
  server/game.js server/index.js server/scoring.js
