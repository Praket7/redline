# V279: Redline Mastery and startup performance

V279 carries forward V278's player-ready start, Raven drills, Cadet and personal ghosts, retry guidance, and fixed weekly solo challenges. No network protocol or physics revision changed.

- Race-only dependencies travel in the hashed engine, so a dropped request for the separate mastery module cannot leave the engine half-initialized.
- Quickplay skips a duplicate boot reset and a redundant precompile before the first real render. The original deterministic Raven heightfield can be restored from a versioned gzip pack, with a bounded fetch timeout and the full generator as fallback. The source heights, colors, vertex normals, shoreline weights, and triangle topology stay identical.
- Raven's terrain and large static prop batches are partitioned into frustum-culled cells. Every instance keeps its mesh, original transform, and color. Collision continues to use the original heightfield and collision proxies.
- Sustained frame pressure reduces optional visual work and limits distant cosmetic scatter without changing the fixed simulation clock. High-quality normal-speed scenes still render at the device's usual rate.

The benchmark samples Chromium on one Mac under normal and simulated 4× CPU load. Neither measurement certifies mobile hardware or represents all CPU/GPU combinations. Network comparisons must distinguish the optional terrain download from procedural generation.
