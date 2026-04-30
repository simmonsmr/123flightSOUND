# 123flightSOUND

**Automatic cabin announcements for Microsoft Flight Simulator 2020/2024, powered by SimConnect.**

123flightSOUND is a lightweight Windows companion app for MSFS. It can be used as a manual cabin PA soundboard or as an automatic flight-phase audio assistant that triggers boarding, taxi, cruise, descent, landing and arrival sounds based on live SimConnect data.

[Download on Flightsim.to](https://flightsim.to/addon/107318/123flightsound-elevate-your-simulation) · [Watch the demo](https://www.youtube.com/watch?v=ZNmEZacEmNE)

## Highlights

- **SimConnect Auto-Play:** detects flight phases from MSFS live data and triggers the matching cabin audio.
- **Auto-Connect:** keeps trying to connect to MSFS and reconnects after simulator restarts.
- **Manual soundboard:** all announcements can still be triggered manually.
- **Multi-language profiles:** English, German, Hindi and Hawaiian profile slots.
- **Custom sounds:** replace default sounds from inside the app.
- **Always-on-top mode:** keep the app visible over the simulator.
- **Hardened Electron setup:** context isolation enabled, no Node integration in the renderer, local audio served through a dedicated protocol.

## What Auto-Play uses

The app reads SimConnect values once per second, including:

- on-ground state
- true airspeed
- ground speed
- altitude above ground
- vertical speed
- gear handle position
- aircraft altitude

From these values, it detects the flight phase and advances through the flight flow. Phase reversals are ignored to avoid false triggers, and a small hysteresis buffer reduces unstable phase switching.

Detected phases include:

1. Boarding / parked at gate
2. Taxi out
3. Takeoff
4. Climb
5. Cruise
6. Descent
7. Approach
8. Rollout
9. Taxi in
10. Arrival / parked after landing

## Audio cue flow

| Trigger | Sound |
| --- | --- |
| Auto-Play enabled | Cabin ambient loop |
| Boarding | Boarding music, welcome PA, departure PA |
| Taxi out | Safety video / safety PA |
| Cruise | Coffee service PA |
| Descent | Captain descent PA |
| Approach | Prepare for landing PA |
| Touchdown | Arrival crosscheck |
| Taxi in | After landing PA |
| Arrival parked | Boarding music can restart for next turnaround |

## Keyboard shortcuts

| Key | Sound |
| --- | --- |
| `C` | Intercom / chime |
| `A` | Cabin ambient loop |
| `B` | Boarding music loop |
| `W` | Welcome PA |
| `S` | Safety video / safety PA |
| `D` | Departure PA |
| `F` | Coffee service PA |
| `P` | Prepare for landing PA |
| `X` | Captain descent PA |
| `K` | Arrival crosscheck |
| `L` | After landing PA |
| `Esc` | Stop all sounds |

## Install for users

The easiest way is the packaged Windows release from Flightsim.to:

[Download 123flightSOUND on Flightsim.to](https://flightsim.to/addon/107318/123flightsound-elevate-your-simulation)

Windows SmartScreen may show a warning because this is a new unsigned freeware app. The source code is public in this repository. See [docs/SMARTSCREEN.md](docs/SMARTSCREEN.md) for details.

## Build from source

### Requirements

- Windows
- Node.js 18 or newer
- Microsoft Flight Simulator 2020 or 2024

### Run locally

```bash
npm install
npm start
```

### Build Windows installer

```bash
npm install
npm run dist
```

The installer is created in `dist/`.

### Syntax check

```bash
npm run check
```

## Audio files

This repository may not include the final packaged audio files. The app expects MP3 files named `001.mp3` to `011.mp3` inside each language profile folder:

```text
audio/en/
audio/de/
audio/hindi/
audio/hawai/
```

See [docs/AUDIO_FILES.md](docs/AUDIO_FILES.md) for the full mapping.

## Privacy

123flightSOUND does not need an account and does not require background telemetry. The app only sends feedback if the user explicitly submits the feedback form inside the app.

## Known limitations

- The app is currently a separate desktop window. VR users may need a desktop-window workaround or a second monitor.
- The Windows installer is not code-signed yet, so SmartScreen warnings are expected on some systems.
- SimConnect must be available through MSFS.

## License

GPL-3.0-only. See [LICENSE](LICENSE).
