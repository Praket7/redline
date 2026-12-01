# REDLINE v187 Stage 1 performance candidate

Build: `node scripts/build159.cjs` (output `dist159`). The original authored sources and compatibility fallbacks remain in Git. Production v182 was not changed.

Implemented: exact distant forest cards with shared instanced geometry; trunk-derived near/mid proxies; 431 streamed detail tiles with intermediate forest tier; spatially batched terrain; material/motion-root rigid Kestrel geometry batching; GPU compressed 4K materials; persistent versioned asset cache; native CSS resolution cap; deterministic build allowlist. The full-detail triangle inventory remains 4,355,056. Physics and network revisions remain 153 and 156.

Frost v187 local hardware Chrome: 22,879,163 bytes resident geometry; 242.3 ms mesh decode; 243 driving draws; 1,861,026 submitted driving triangles; 181 RAF samples over 3 s; p95 19.9 ms; 0.70 render scale; 64,140,391 total measured transfer bytes; 5.238 s navigation-to-race-run including intentional countdown. These are short local measurements, not broadband or mobile guarantees. The earlier v186 test reached 242 draws. Kestrel 255 visible meshes to 57, equal triangle count; preserve six named animation targets and original showroom template.

Targets not yet demonstrated: 30 MB total cold race transfer, sustained native-resolution 60 FPS, fewer than 1M submitted triangles, cold broadband loading under 3 s, physical mobile hardware and multiplayer load tests.

Tests: `REDLINE_TEST_COURSE=frost node scripts/local187-materials.cjs`; set `REDLINE_FAIL_TEXTURES=1` to test fallback, use iron/grand/raven for circuit regressions. `node scripts/local187-hangar.cjs` and `node scripts/local187-cache.cjs` cover vehicle transitions and cache persistence. Offline bake of the forest source requires Python NumPy/SciPy; committed baked inputs are used by the ordinary build.
