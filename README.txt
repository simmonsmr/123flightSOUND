123flightSOUND v3.0.0
======================

This file is kept for users who open the source package outside GitHub.
For the full documentation, read README.md.

Short description:
  Automatic cabin announcements for Microsoft Flight Simulator 2020/2024,
  powered by SimConnect.

Run from source:
  npm install
  npm start

Build installer:
  npm install
  npm run dist

Syntax check:
  node --check main.js
  node --check preload.js
  node --check renderer.js

Audio folders:
  audio/en/
  audio/de/
  audio/hindi/
  audio/hawai/

Each folder expects 001.mp3 to 011.mp3. See docs/AUDIO_FILES.md.
