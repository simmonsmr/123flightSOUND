123flightSOUND - Setup-Anleitung
=================================

Voraussetzungen:
  - Node.js 18+  (https://nodejs.org)

Dateien im Projektordner:
  main.js       – Electron-Hauptprozess
  preload.js    – Sicheres IPC-Bridge-Script (wird von Electron automatisch geladen)
  index.html    – App-Oberfläche
  style.css     – Styles
  renderer.js   – Logik / Soundboard-Engine
  audio/        – Audiodateien nach Airline-Profil

Installation & Build:
  1. Diesen Ordner irgendwo entpacken
  2. Die Audiodateien müssen als .mp3 vorliegen und in den jeweiligen
     Unterordner gelegt werden:

     audio/general/
       After_landing.mp3
       Boarding_Music.mp3        ← muss .mp3 sein (nicht .m4a)
       Captain_Decent.mp3
       Captain_Prepare_Departure.mp3
       Crew_SeatUpright.mp3
       Safety_Video.mp3          ← muss .mp3 sein (nicht .m4a)
       Welcome_Captain_.mp3
       arrivalcrosscheck.mp3
       cabinambient.mp3          ← muss .mp3 sein (nicht .m4a)
       coffe.mp3
       dingdong.mp3

     audio/indigo/  (gleiche Dateinamen wie oben)

  3. Eingabeaufforderung (CMD) in diesem Ordner öffnen
  4. Ausführen:
       npm install
       npm run dist
  5. Setup-EXE liegt dann unter: dist\123flightSOUND Setup 2.0.0.exe

Direkt starten (ohne Setup):
  npm install
  npm start

─────────────────────────────────────────
TASTATUR-SHORTCUTS (nur im Soundboard)
─────────────────────────────────────────
  C         Intercom / Chime (Dingdong)
  A         Cabin Ambient (Loop)
  B         Boarding Music (Loop)
  W         Welcome Captain PA
  S         Safety Video
  D         Departure PA
  F         Coffee / Food Service PA
  P         Prepare for Landing PA
  X         Captain Descent PA
  K         Arrival Crosscheck
  L         After Landing PA
  Escape    Alle Sounds stoppen

─────────────────────────────────────────
EIGENE SOUNDS HINZUFÜGEN (nur "General")
─────────────────────────────────────────
  Hover über einen Button → Ordner-Icon erscheint unten rechts → klicken.
  Rechtsklick auf das Ordner-Icon → Standard-Sound wiederherstellen.
