# REDLINE V04 — Polished hybrid cockpit fleet

V04 replaces the V02 cockpit geometry retained by V03 with purpose-built interiors in all eight GLB variants. The generated live dashboard is retained as an alpha-tested, depth-tested 3D face, now fitted to a shaped, beveled housing. Non-cockpit source geometry, original articulated assemblies, animation clips, collision proxy file, runtime dashboard interface, and thrust nodes are preserved. The cockpit material palettes are separate from exterior paint. The driver camera has been raised 15 mm relative to V03 and pitched downward to 0.205 radians (11.75 degrees). This was chosen to keep the track, gauges and controls visible in the inspection view.

Three visual passes: replace generic brow and controls; lower the intrusive lower fascia and adjust the view; move and raise the pilot controls to be visible without covering the numerical readouts. Podracer has bronze/blue industrial consoles and grips; Apex has carbon/silver trim and a central racing yoke; Batmobile has graphite and red side sticks; Skycar has warm aviation trim, a pilot yoke, passenger fascia and center console. Driver seats are remodeled. Skycar's other three seats retain their prior geometry.

## Inspection
Open each `vehicle/Viewer.html` directly in a browser, select **Interior**. The page is self-contained and does not load remote resources. Look yaw and pitch sliders show real geometry and panel perspective. Speed, altitude, and boost sliders redraw the panel's actual texture. The simple ring course is a synthetic inspection backdrop (not a REDLINE map), available in the software renderer. Select Front ¾ or another inspection camera for the exterior. On a phone use landscape for a more representative FPV field of view.

## Game integration
Host this folder, retaining `assets/` and vehicle subfolders. Use your existing THREE and GLTFLoader, and the included `redline_vehicles.mjs` instead of the V02 adapter. Do NOT use the old CSS dashboard overlay, or hide the local craft in the FPV pass. Use a camera whose parent has no nonuniform scaling. The original forward axis is -Z; use a vehicle root or transform wrapper consistent with the existing game.

```js
import {loadVehicle} from './redline_vehicles.mjs';
const craft = await loadVehicle({THREE,loader,id:'podracer',baseUrl:'/vehicles/v04',scale:1,telemetryHz:30,maxSpeedKmh:800,maxAltitudeM:310});
scene.add(craft.root);
// once per simulation/render tick, after applying physics transforms:
craft.setFPV(isFirstPerson);
craft.update(dtSeconds,{speedMps,altitudeM,boost01,throttle01,steer,hover01,canopy01});
if (isFirstPerson) craft.syncCamera(camera,{yaw:lookYawRadians,pitch:lookPitchRadians});
// use existing chase camera otherwise; keep craft.root visible in both modes.
renderer.render(scene,camera);
// vehicle switch: craft.dispose(); then use your existing GLTF asset ownership / cache cleanup.
```

Altitude and speed are passed from the game, not estimated by the artwork. `boost01` is a normalized remaining boost fraction. Default meter limits are 800 km/h and 310 m, adjustable per craft. Numeric values do not saturate at the meter limit. The controller updates a single canvas texture only when readings change and no faster than 30 Hz by default, and suspends dashboard uploads outside FPV. The GLB includes a baked sample panel if loaded without the adapter; the live adapter is required for telemetry. Reuse your existing game environment reflections, collision world and flight state. Collision proxies are inherited V02 approximations; actual collision and race tests have not been performed.

## Verification and constraints
`validation.json` reports checks on all eight GLBs, including exact preservation of all non-cockpit body geometry (positions, normals, indices and UVs after removal of the old source blocks), original animation data and zero detected degenerate triangles. Four browser tests confirmed visible pixel changes from live telemetry and look-around. `test_runtime.mjs` passed against mocked Three.js objects. Native WebGL2 did not initialize in this environment: inspection uses Canvas software rendering on a synthetic course, not the REDLINE game. Actual game collisions, GPU rendering, performance, and full cockpit clearance across all animations/view angles remain untested. This is a stylized procedural rebuild, not a photorealistic scan. The generated panel face remains flat and the original canopy architecture is retained. The new interior geometry may overlap some existing internal body parts; a full penetration/clearance analysis was not performed.

## Reproducing the retrofit
Extract the original V03 archive in a clean directory and copy `polish.py` and `source/` into its `redline_hybrid_fpv/` folder. Run `python polish.py` once (requires Python, numpy, scipy, trimesh, opencv-python, shapely and Pillow). This source-block matcher deliberately refuses to remove geometry if the original block does not uniquely match. `verify_v04.py /path/to/original/V03.zip` checks the updated model against V03; run `test_hybrid.py VEHICLE` first for current browser reports. Do not run the obsolete V03 builder on the finished V04 package. The original collision proxies remain approximate. Public distribution of fictional vehicle replicas may require licensing.
