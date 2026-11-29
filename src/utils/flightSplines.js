import * as THREE from 'three';

/**
 * Curated open-space transit waypoints placed far away from facilities,
 * the Stargate (0, -14), and the Tech Asteroid Belt (0, -80).
 */
export const CORRIDOR_HUBS = {
  C: { x: 0, z: 42 },       // Open southern hub (south of Launch Alpha at Z=10)
  MID_W: { x: -42, z: 0 },  // Open west transit lane
  MID_E: { x: 42, z: 0 },   // Open east transit lane
  NW: { x: -45, z: -42 },   // Northwest basin
  NE: { x: 45, z: -42 },    // Northeast basin
  SW: { x: -42, z: 42 },    // Southwest basin
  SE: { x: 42, z: 42 },     // Southeast basin
  N_W: { x: -38, z: -68 },  // West approach to Tech Orbital Deck (0, -76)
  N_E: { x: 38, z: -68 }    // East approach to Tech Orbital Deck (0, -76)
};

/**
 * Topological transit lanes between chapter indices (0..5) keeping routes
 * sweeping gracefully around obstacles without sharp corner flips.
 */
const TRANSIT_GRAPH = {
  '0->1': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.NW],
  '0->2': [CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.NE],
  '0->3': [CORRIDOR_HUBS.C, CORRIDOR_HUBS.SW],
  '0->4': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.N_W],
  '0->5': [CORRIDOR_HUBS.C, CORRIDOR_HUBS.SE],

  '1->0': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.MID_W],
  '1->2': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.C, CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.NE],
  '1->3': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.SW],
  '1->4': [CORRIDOR_HUBS.N_W],
  '1->5': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.C, CORRIDOR_HUBS.SE],

  '2->0': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.MID_E],
  '2->1': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.C, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.NW],
  '2->3': [CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.C, CORRIDOR_HUBS.SW],
  '2->4': [CORRIDOR_HUBS.N_E],
  '2->5': [CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.SE],

  '3->0': [CORRIDOR_HUBS.SW, CORRIDOR_HUBS.C],
  '3->1': [CORRIDOR_HUBS.SW, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.NW],
  '3->2': [CORRIDOR_HUBS.SW, CORRIDOR_HUBS.C, CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.NE],
  '3->4': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.N_W],
  '3->5': [CORRIDOR_HUBS.SW, CORRIDOR_HUBS.C, CORRIDOR_HUBS.SE],

  '4->0': [CORRIDOR_HUBS.N_W, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.C],
  '4->1': [CORRIDOR_HUBS.N_W],
  '4->2': [CORRIDOR_HUBS.N_E],
  '4->3': [CORRIDOR_HUBS.N_W, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.SW],
  '4->5': [CORRIDOR_HUBS.N_E, CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.SE],

  '5->0': [CORRIDOR_HUBS.SE, CORRIDOR_HUBS.C],
  '5->1': [CORRIDOR_HUBS.SE, CORRIDOR_HUBS.C, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.NW],
  '5->2': [CORRIDOR_HUBS.SE, CORRIDOR_HUBS.MID_E],
  '5->3': [CORRIDOR_HUBS.SE, CORRIDOR_HUBS.C, CORRIDOR_HUBS.SW],
  '5->4': [CORRIDOR_HUBS.SE, CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.N_E]
};

/**
 * Push a control point safely outside all obstacle clearance circles.
 */
function resolveSafePoint(pt, obstacles, margin = 7.5) {
  let x = pt.x;
  let z = pt.z;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      const dx = x - obs.x;
      const dz = z - obs.z;
      const dist = Math.hypot(dx, dz);
      const minDist = obs.radius + margin;
      if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dz / dist : 0;
        x = obs.x + nx * minDist;
        z = obs.z + nz * minDist;
      }
    }
  }
  return { x, z };
}

/**
 * Build a C1/G1-smooth centripetal Catmull-Rom 3D flight spline between the ship's
 * live position/heading and the destination landing platform.
 *
 * Key design choices that eliminate abrupt jerks:
 * - Pads 1..5 face *into* their background landmark. Rather than snapping 180 degrees at launch,
 *   the departure anchor slides gently upward and outward along the open side corridor away
 *   from the facility, creating a graceful banking arc.
 * - Final approach always enters strictly from *behind* `destPad` along `targetYaw`
 *   so the vessel flies straight onto the pad center facing the monument with zero spin.
 */
export function buildSmoothFlightSpline({
  startPos,
  startYaw,
  fromIdx,
  toIdx,
  chapters,
  obstacles,
  dockY = 0.72,
  cruiseY = 4.2
}) {
  const dest = chapters[toIdx];
  const destX = dest.coord.x;
  const destZ = dest.coord.z;
  const destYaw = dest.coord.yaw;

  const destFwdX = Math.sin(destYaw);
  const destFwdZ = Math.cos(destYaw);

  // Entry gate located in open space in front of the landing pad, facing the landmark.
  // Special case for Pad 0 (facing +Z, Stargate behind at Z=-14): approach from open South/West arc
  // or safely clear behind Launch Pad without hitting the Stargate.
  const entryLeadDist = 22.0;
  let entryRaw = {
    x: destX - destFwdX * entryLeadDist,
    z: destZ - destFwdZ * entryLeadDist
  };

  // Approach lead point in front of destination pad facing landmark
  const entrySafe = resolveSafePoint(entryRaw, obstacles, 8.5);

  const pts = [];
  pts.push(new THREE.Vector3(startPos.x, startPos.y, startPos.z));

  // Compute clean departure control point
  const onSourcePad =
    fromIdx !== null &&
    fromIdx >= 0 &&
    Math.hypot(startPos.x - chapters[fromIdx].coord.x, startPos.z - chapters[fromIdx].coord.z) < 8.5;

  // Since Pad 0 faces Stargate (-Z, yaw = PI), always depart sideways/backwards from any facility behind pad
  if (onSourcePad && fromIdx !== toIdx) {
    const src = chapters[fromIdx];
    const srcFwdX = Math.sin(src.coord.yaw);
    const srcFwdZ = Math.cos(src.coord.yaw);

    // Every landmark (including Stargate for Pad 0) sits ahead along srcFwd, so lift backwards & bank sideways
    const departDirX = -srcFwdX;
    const departDirZ = -srcFwdZ;

    // Slight lateral bias toward target so departure banks naturally without an S-kink
    const toTargetX = entrySafe.x - startPos.x;
    const toTargetZ = entrySafe.z - startPos.z;
    const toTargetLen = Math.hypot(toTargetX, toTargetZ) || 1;
    const nToX = toTargetX / toTargetLen;
    const nToZ = toTargetZ / toTargetLen;

    const depRaw = {
      x: startPos.x + departDirX * 14.0 + nToX * 7.5,
      z: startPos.z + departDirZ * 14.0 + nToZ * 7.5
    };
    const depSafe = resolveSafePoint(depRaw, obstacles, 8.0);
    pts.push(new THREE.Vector3(depSafe.x, dockY + 2.8, depSafe.z));
  } else {
    // If airborne already, extend tangent smoothly
    const airDist = Math.hypot(destX - startPos.x, destZ - startPos.z);
    const lead = Math.min(8.0, Math.max(2.5, airDist * 0.22));
    const depSafe = resolveSafePoint(
      {
        x: startPos.x + Math.sin(startYaw) * lead,
        z: startPos.z + Math.cos(startYaw) * lead
      },
      obstacles,
      5.5
    );
    pts.push(new THREE.Vector3(depSafe.x, Math.max(startPos.y, cruiseY - 0.8), depSafe.z));
  }

  // Add curated corridor midpoints when hopping between pads
  if (fromIdx !== null && fromIdx !== toIdx) {
    const key = `${fromIdx}->${toIdx}`;
    const hubs = TRANSIT_GRAPH[key] || [];
    // If airborne already, skip hubs behind us
    let startHubIdx = 0;
    if (!onSourcePad && hubs.length > 0) {
      let bestDist = Infinity;
      for (let i = 0; i < hubs.length; i++) {
        const d = Math.hypot(hubs[i].x - startPos.x, hubs[i].z - startPos.z);
        if (d < bestDist) {
          bestDist = d;
          startHubIdx = i;
        }
      }
    }

    for (let i = startHubIdx; i < hubs.length; i++) {
      const h = resolveSafePoint(hubs[i], obstacles, 9.0);
      const last = pts[pts.length - 1];
      if (Math.hypot(h.x - last.x, h.z - last.z) > 12.0) {
        pts.push(new THREE.Vector3(h.x, cruiseY, h.z));
      }
    }
  }

  // Append smooth approach gate and final pre-touchdown alignment point
  const lastBeforeEntry = pts[pts.length - 1];
  if (Math.hypot(entrySafe.x - lastBeforeEntry.x, entrySafe.z - lastBeforeEntry.z) > 9.0) {
    pts.push(new THREE.Vector3(entrySafe.x, dockY + 2.4, entrySafe.z));
  }

  const preLandRaw = { x: destX - destFwdX * 6.5, z: destZ - destFwdZ * 6.5 };

  pts.push(new THREE.Vector3(preLandRaw.x, dockY + 0.75, preLandRaw.z));
  pts.push(new THREE.Vector3(destX, dockY, destZ));

  // Filter out near-duplicate control points (< 2.5m) so CatmullRom tangents and arc-length tables never degenerate
  const cleanPts = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = cleanPts[cleanPts.length - 1];
    const next = pts[pts.length - 1];
    if (pts[i].distanceTo(prev) > 2.5 && pts[i].distanceTo(next) > 2.5) {
      cleanPts.push(pts[i]);
    }
  }
  const finalDest = pts[pts.length - 1];
  if (finalDest.distanceTo(cleanPts[cleanPts.length - 1]) > 0.25) {
    cleanPts.push(finalDest);
  }
  if (cleanPts.length < 2) {
    cleanPts.push(finalDest.clone());
  }

  const curve = new THREE.CatmullRomCurve3(cleanPts, false, 'centripetal', 0.45);
  const totalLength = Math.max(1.0, curve.getLength());

  // Relaxed, majestic space cruising duration (~4.2s short hops, ~8.2s long interstellar arcs)
  const duration = THREE.MathUtils.clamp(totalLength / 26.0, 4.2, 8.2);

  return {
    curve,
    totalLength,
    duration,
    targetYaw: destYaw
  };
}

/**
 * Quintic ease-in-out curve with zero acceleration at t=0 and t=1,
 * giving silky smooth liftoff spool and buttery cushion landing.
 */
export function easeQuinticInOut(t) {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
