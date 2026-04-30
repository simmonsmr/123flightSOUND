# Release notes: 123flightSOUND v3.0.0

## 123flightSOUND v3.0.0 - SimConnect Auto-Play

This release turns 123flightSOUND from a manual cabin PA soundboard into an automatic MSFS cabin-audio companion.

### New in v3.0.0

- **SimConnect Auto-Play**: 123flightSOUND reads live MSFS flight data and triggers cabin audio automatically.
- **Automatic phase detection**: boarding, taxi out, takeoff, climb, cruise, descent, approach, rollout, taxi in and arrival.
- **Auto-Connect**: the app connects to MSFS automatically and retries if the simulator is not ready yet.
- **Smarter cue flow**: boarding music, welcome, safety, service, descent, landing and after-landing announcements follow the actual flight.
- **Manual mode remains available**: every sound can still be triggered directly from the soundboard.
- **Multi-language profiles**: English, German, Hindi and Hawaiian profile slots.
- **Electron hardening**: context isolation, preload bridge and a local audio protocol.

### Notes

- Windows SmartScreen may warn because the installer is not code-signed yet.
- The app is freeware and open source.
- The recommended user download remains the packaged release on Flightsim.to.

### Build

```bash
npm install
npm run dist
```

### Checks

```bash
npm run check
```
