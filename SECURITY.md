# Security policy

## Supported version

The currently supported public version is **123flightSOUND v3.0.0**.

## Reporting issues

Please report security-sensitive issues privately to the maintainer if possible. For normal bugs, use GitHub Issues.

## Electron security notes

The app uses:

- `nodeIntegration: false`
- `contextIsolation: true`
- a preload bridge for IPC
- a dedicated local file protocol for local audio files

Do not enable broad renderer Node access unless there is a clear reason and the risk is understood.
