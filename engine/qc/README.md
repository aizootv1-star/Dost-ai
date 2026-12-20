# QC Department

```bash
node engine/qc/qc.mjs <video.mp4> [--out reportDir]
```
Default reportDir: `<videoDir>/qc-<basename>/`.

Checks (PASS/WARN/FAIL in `qc-report.md`, exit 1 if any FAIL):
- ffprobe: resolution, fps, duration, codecs; vertical + H.264 expected
- Loudness: ebur128 integrated LUFS (target -14 ±2) + true peak (≤ -1 dBFS)
- Black frames: `blackdetect` segments ≥0.5s
- Silence: `silencedetect` ≥1s at -45dB
- Frame grabs at 10/30/50/70/90% → `reportDir/frames/frame-*.jpg` (eyeball captions/grade)

Run on every final render before upload.
