import * as THREE from 'three';

/**
 * Open-Space Transit Waypoints kept completely clear of all 6 monuments & runways:
 * 0: (0, 22)      Stargate: (0, -26)
 * 1: (-92, -92)   Citadel:  (-138, -138)
 * 2: (92, -92)    Arka:     (138, -138)
 * 3: (-92, 92)    SMB AI:   (-138, 138)
 * 4: (0, -84)     TechBelt: (0, -140)
 * 5: (92, 92)     Nexus:    (138, 138)
 */
export const CORRIDOR_HUBS = {
  S_BASIN: { x: 0, z: 62 },       // Wide southern approach south of Launch Alpha
  MID_W: { x: -58, z: 0 },        // West transit highway
  MID_E: { x: 58, z: 0 },         // East transit highway
  NW: { x: -54, z: -52 },         // Northwest transit quadrant
  NE: { x: 54, z: -52 },          // Northeast transit quadrant
  SW: { x: -54, z: 54 },          // Southwest transit quadrant
  SE: { x: 54, z: 54 },           // Southeast transit quadrant
  GATE_BYP_W: { x: -32, z: -26 }, // Clean West bypass wide abeam Stargate (0, -26)
  GATE_BYP_E: { x: 32, z: -26 },  // Clean East bypass wide abeam Stargate (0, -26)
  N_BRIDGE: { x: 0, z: -50 }      // Open northern overpass clear between Stargate (-26) & TechBelt (-140)
};

// Direct loop-free outer & bypass transit corridors (never sending a ship past its runway entry!)
const TRANSIT_GRAPH = {
  '0->1': [CORRIDOR_HUBS.GATE_BYP_W, CORRIDOR_HUBS.NW],
  '0->2': [CORRIDOR_HUBS.GATE_BYP_E, CORRIDOR_HUBS.NE],
  '0->3': [CORRIDOR_HUBS.MID_W],
  '0->4': [CORRIDOR_HUBS.GATE_BYP_W],
  '0->5': [CORRIDOR_HUBS.MID_E],

  '1->0': [CORRIDOR_HUBS.MID_W],
  '1->2': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.N_BRIDGE, CORRIDOR_HUBS.NE],
  '1->3': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.MID_W],
  '1->4': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.GATE_BYP_W],
  '1->5': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.SW, CORRIDOR_HUBS.S_BASIN],

  '2->0': [CORRIDOR_HUBS.MID_E],
  '2->1': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.N_BRIDGE, CORRIDOR_HUBS.NW],
  '2->3': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.SE, CORRIDOR_HUBS.S_BASIN],
  '2->4': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.GATE_BYP_E],
  '2->5': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.MID_E],

  '3->0': [],
  '3->1': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.NW],
  '3->2': [CORRIDOR_HUBS.S_BASIN, CORRIDOR_HUBS.MID_E],
  '3->4': [CORRIDOR_HUBS.MID_W, CORRIDOR_HUBS.GATE_BYP_W],
  '3->5': [CORRIDOR_HUBS.S_BASIN],

  '4->0': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.MID_W],
  '4->1': [CORRIDOR_HUBS.NW],
  '4->2': [CORRIDOR_HUBS.NE],
  '4->3': [CORRIDOR_HUBS.NW, CORRIDOR_HUBS.MID_W],
  '4->5': [CORRIDOR_HUBS.NE, CORRIDOR_HUBS.MID_E],

  '5->0': [],
  '5->1': [CORRIDOR_HUBS.S_BASIN, CORRIDOR_HUBS.MID_W],
  '5->2': [CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.NE],
  '5->3': [CORRIDOR_HUBS.S_BASIN],
  '5->4': [CORRIDOR_HUBS.MID_E, CORRIDOR_HUBS.GATE_BYP_E]
};

/**
 * Push a control point safely outside all obstacle clearance circles.
 */
function resolveSafePoint(pt, obstacles, margin = 10.0) {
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
 * Seamless Aerospace / Fighter-Jet Trajectory Generator:
 * 1. Forward Liftoff: Craft always rolls straight ahead along its nose (+srcFwd),
 *    then enters either a smooth forward curve OR a wide evenly-spaced teardrop arc (R ≈ 28-32m)
 *    oriented directly toward the first open transit hub. Zero backwards flips.
 * 2. Aviation Downwind -> Base -> Final Pattern: If approaching from behind the destination runway axis,
 *    inserts an upstream curved base-leg / downwind beam point rather than a dogleg corner at rOuter.
 * 3. Collinear 34m Airstrip Final Approach: rOuter -> rMid -> rFlare -> destPad sit straight along
 *    destFwd so touchdown happens wings-level straight down the landing centerline.
 */
export function buildSmoothFlightSpline({
  startPos,
  startYaw,
  fromIdx,
  toIdx,
  chapters,
  obstacles,
  dockY = 0.72,
  cruiseY = 5.4
}) {
  const dest = chapters[toIdx];
  const destX = dest.coord.x;
  const destZ = dest.coord.z;
  const destYaw = dest.coord.yaw;

  const destFwdX = Math.sin(destYaw);
  const destFwdZ = Math.cos(destYaw);
  const destRightX = destFwdZ;
  const destRightZ = -destFwdX;

  // Runway outer threshold 34m straight in front of destination pad
  const rOuter = resolveSafePoint(
    { x: destX - destFwdX * 34.0, z: destZ - destFwdZ * 34.0 },
    obstacles,
    8.0
  );

  // Select transit waypoints first so departure arc aims cleanly toward first waypoint
  const transitHubs = [];
  if (fromIdx !== null && fromIdx !== toIdx) {
    const key = `${fromIdx}->${toIdx}`;
    const rawHubs = TRANSIT_GRAPH[key] || [];
    for (let i = 0; i < rawHubs.length; i++) {
      transitHubs.push(resolveSafePoint(rawHubs[i], obstacles, 10.0));
    }
  }

  const firstTarget = transitHubs.length > 0 ? transitHubs[0] : rOuter;
  const pts = [new THREE.Vector3(startPos.x, startPos.y, startPos.z)];

  const onSourcePad =
    fromIdx !== null &&
    fromIdx >= 0 &&
    Math.hypot(startPos.x - chapters[fromIdx].coord.x, startPos.z - chapters[fromIdx].coord.z) < 10.0;

  if (onSourcePad && fromIdx !== toIdx) {
    const src = chapters[fromIdx];
    const sYaw = src.coord.yaw;
    const sFwdX = Math.sin(sYaw);
    const sFwdZ = Math.cos(sYaw);
    const sRightX = sFwdZ;
    const sRightZ = -sFwdX;

    // Roll & climb strictly forward along current nose heading first
    const p1 = resolveSafePoint(
      { x: startPos.x + sFwdX * 15.0, z: startPos.z + sFwdZ * 15.0 },
      obstacles,
      7.0
    );
    pts.push(new THREE.Vector3(p1.x, dockY + 2.0, p1.z));

    // Aim banked departure arc directly toward firstTarget (eliminates opposing S-wiggles)
    const toTargetX = firstTarget.x - p1.x;
    const toTargetZ = firstTarget.z - p1.z;
    const toTargetLen = Math.hypot(toTargetX, toTargetZ) || 1;
    const aimFwd = (toTargetX * sFwdX + toTargetZ * sFwdZ) / toTargetLen;
    const aimSideDot = toTargetX * sRightX + toTargetZ * sRightZ;
    const bankSign = aimSideDot >= 0 ? 1 : -1;
    const bankX = sRightX * bankSign;
    const bankZ = sRightZ * bankSign;

    if (aimFwd < 0.45) {
      // Destination / first hub lies beside or behind: trace wide circular teardrop turn
      const p2 = resolveSafePoint(
        {
          x: startPos.x + sFwdX * 23.0 + bankX * 18.0,
          z: startPos.z + sFwdZ * 23.0 + bankZ * 18.0
        },
        obstacles,
        9.0
      );
      const p3 = resolveSafePoint(
        {
          x: startPos.x + sFwdX * 9.0 + bankX * 32.0,
          z: startPos.z + sFwdZ * 9.0 + bankZ * 32.0
        },
        obstacles,
        9.0
      );
      const p4 = resolveSafePoint(
        {
          x: startPos.x - sFwdX * 14.0 + bankX * 26.0,
          z: startPos.z - sFwdZ * 14.0 + bankZ * 26.0
        },
        obstacles,
        9.0
      );
      pts.push(new THREE.Vector3(p2.x, dockY + 3.8, p2.z));
      pts.push(new THREE.Vector3(p3.x, cruiseY, p3.z));
      pts.push(new THREE.Vector3(p4.x, cruiseY, p4.z));
    } else if (Math.abs(aimSideDot / toTargetLen) > 0.18) {
      // Smooth sweeping forward turn onto outbound transit lane
      const p2 = resolveSafePoint(
        {
          x: startPos.x + sFwdX * 28.0 + bankX * 14.0,
          z: startPos.z + sFwdZ * 28.0 + bankZ * 14.0
        },
        obstacles,
        9.0
      );
      pts.push(new THREE.Vector3(p2.x, dockY + 4.2, p2.z));
    }
  } else {
    // Airborne re-route: extend forward tangent cleanly from current flight velocity
    const airDist = Math.hypot(destX - startPos.x, destZ - startPos.z);
    const lead = THREE.MathUtils.clamp(airDist * 0.16, 8.0, 16.0);
    const depSafe = resolveSafePoint(
      {
        x: startPos.x + Math.sin(startYaw) * lead,
        z: startPos.z + Math.cos(startYaw) * lead
      },
      obstacles,
      8.0
    );
    pts.push(new THREE.Vector3(depSafe.x, Math.max(startPos.y, cruiseY - 0.4), depSafe.z));
  }

  // Append only hubs that move smoothly forward without bunching near rOuter or takeoff arc
  for (let i = 0; i < transitHubs.length; i++) {
    const h = transitHubs[i];
    const prev = pts[pts.length - 1];
    const prevPrev = pts.length >= 2 ? pts[pts.length - 2] : null;
    const distPrev = Math.hypot(h.x - prev.x, h.z - prev.z);
    const distOuter = Math.hypot(h.x - rOuter.x, h.z - rOuter.z);
    if (distPrev < 16.0 || distOuter < 18.0) continue;

    // Skip waypoint if adding it would create an acute backtrack angle
    if (prevPrev) {
      const ax = prev.x - prevPrev.x;
      const az = prev.z - prevPrev.z;
      const bx = h.x - prev.x;
      const bz = h.z - prev.z;
      const aLen = Math.hypot(ax, az) || 1;
      const bLen = Math.hypot(bx, bz) || 1;
      if ((ax * bx + az * bz) / (aLen * bLen) < -0.2) continue;
    }
    pts.push(new THREE.Vector3(h.x, cruiseY, h.z));
  }

  // Check incoming alignment onto runway threshold rOuter
  const lastCruise = pts[pts.length - 1];
  const vx = rOuter.x - lastCruise.x;
  const vz = rOuter.z - lastCruise.z;
  const vLen = Math.hypot(vx, vz) || 1;
  const approachAlign = (vx * destFwdX + vz * destFwdZ) / vLen;

  if (approachAlign < 0.25) {
    // True constant-radius semicircular base-to-final arc tangent to destFwd at rOuter!
    const wingSign = (lastCruise.x - destX) * destRightX + (lastCruise.z - destZ) * destRightZ >= 0 ? 1 : -1;
    const R = 24.0;
    const pushArcPt = (theta, yVal) => {
      const arcPt = resolveSafePoint(
        {
          x: rOuter.x + destRightX * wingSign * R * (1 + Math.cos(theta)) - destFwdX * R * Math.sin(theta),
          z: rOuter.z + destRightZ * wingSign * R * (1 + Math.cos(theta)) - destFwdZ * R * Math.sin(theta)
        },
        obstacles,
        9.0
      );
      const curLast = pts[pts.length - 1];
      if (Math.hypot(arcPt.x - curLast.x, arcPt.z - curLast.z) > 12.0) {
        pts.push(new THREE.Vector3(arcPt.x, yVal, arcPt.z));
      }
    };

    if (approachAlign < -0.25) {
      pushArcPt(0.0, cruiseY);
    }
    pushArcPt(Math.PI / 3, cruiseY - 0.3);
    pushArcPt((2 * Math.PI) / 3, dockY + 4.2);
  }

  // ── COLLINEAR 34m AIRSTRIP FINAL APPROACH (Straight-in Glideslope) ──
  const rMid = { x: destX - destFwdX * 20.0, z: destZ - destFwdZ * 20.0 };
  const rFlare = { x: destX - destFwdX * 8.0, z: destZ - destFwdZ * 8.0 };

  pts.push(new THREE.Vector3(rOuter.x, dockY + 3.6, rOuter.z));
  pts.push(new THREE.Vector3(rMid.x, dockY + 1.9, rMid.z));
  pts.push(new THREE.Vector3(rFlare.x, dockY + 0.55, rFlare.z));
  pts.push(new THREE.Vector3(destX, dockY, destZ));

  // Filter strictly collinear / over-bunched intermediate points
  const cleanPts = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = cleanPts[cleanPts.length - 1];
    const end = pts[pts.length - 1];
    if (pts[i].distanceTo(prev) > 5.0 && pts[i].distanceTo(end) > 4.0) {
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

  const curve = new THREE.CatmullRomCurve3(cleanPts, false, 'centripetal', 0.5);
  curve.arcLengthDivisions = 400;
  const totalLength = Math.max(1.0, curve.getLength());

  // Smooth starship cruise speed across expanded cosmos (~5.5s..10.5s)
  const duration = THREE.MathUtils.clamp(totalLength / 28.0, 5.4, 10.5);

  return {
    curve,
    totalLength,
    duration,
    targetYaw: destYaw
  };
}

/**
 * Quintic ease-in-out envelope (zero velocity & zero acceleration jerk at liftoff and touchdown).
 */
export function easeQuinticInOut(t) {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
