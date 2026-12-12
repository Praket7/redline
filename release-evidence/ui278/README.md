# V278 qualification evidence

Production was intentionally left on V277 (40dd8f6). This candidate was built and tested locally.

- Core and complete four-course weekly sweep: engine a2c5de8704c85135e13f2dd4. The core run held the clock and rivals until Start Flight, exercised desktop keyboard and emulated touch motion, flew all four one-gate Raven drills, and used a synthetic full-race finish to verify retry against a clean personal ghost.
- Final rules and viewport runs: engine c7e998f1a5ad634ec051297d, manifest SHA-256 50d84e14a3a8a6987ca269ba950843cf54c086fb1ce9ededbb4a05415f283f29. Raven's Weekly Flight comparison and fixed Sport handling were reconfirmed. The existing V276 browser integration suite passed, including the authentication callback fixture and home navigation. The V277 suite passed all 10 viewport sizes and three starting-grid flows without page errors.
- The Iron Tide race-ready crash was fixed before either passing weekly report. The full pack, assets and created variant schedules are covered by the normal integrity manifest.
- **Release hold:** the performance investigation included an intermittent cold UI-init failure and a successful 4× CPU-throttled run with 50 ms p95 frame spacing; the sustained slower-device target is not yet established. No physical iOS/Android certification or independent player replay test has been completed. Account/network coverage uses existing fixtures, not a real ranked session.
