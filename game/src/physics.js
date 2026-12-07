// Starforge Survey — Voyage of the Kestrel - Ship Physics & Game State Logic (Pure Logic)

import { CONFIG } from './config.js';
import { getAllPlanetPositions, checkScanRange, checkDockRange } from './system.js';

export function createInitialGameState() {
  return {
    ship: {
      x: 1450,
      y: -150, // start near Hearth Station
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2, // pointing up
      fuel: CONFIG.SHIP.FUEL_MAX,
      hull: CONFIG.SHIP.HULL_MAX,
      speed: 0
    },
    resources: {
      helium3: 0,
      titanium: 0,
      water: 0,
      xenocrystal: 0
    },
    discoveredPlanets: [], // IDs of discovered planets
    scannedAnomalies: [], // IDs of scanned anomalies
    log: [
      { text: 'Kestrel launched from Hearth Station. Mission: Survey Vireo Reach.', time: '00:00' }
    ],
    currentObjective: 'Survey Ember or Tidewater',
    scanTarget: null, // { type: 'planet'|'anomaly', id: string, progress: 0 }
    docked: false,
    missionTime: 0, // in frames (60 fps)
    gameStatus: 'title', // 'title' | 'flying' | 'paused' | 'complete' | 'wrecked' | 'stranded'
    audioMuted: false,
    stats: {
      rank: null,
      surfedPlanets: 0
    }
  };
}

export function updateGameState(state, input, audioCallbacks = {}) {
  if (state.gameStatus !== 'flying') return state;

  const ship = state.ship;
  const time = state.missionTime;
  state.missionTime++;

  // 1. Rotation (A / D or Left / Right)
  if (input.keys['KeyA'] || input.keys['ArrowLeft']) {
    ship.angle -= CONFIG.SHIP.ROTATION_SPEED / 60;
  }
  if (input.keys['KeyD'] || input.keys['ArrowRight']) {
    ship.angle += CONFIG.SHIP.ROTATION_SPEED / 60;
  }

  let isThrusting = false;
  let isBraking = false;

  // 2. Thrust (W / Up)
  if ((input.keys['KeyW'] || input.keys['ArrowUp']) && ship.fuel > 0) {
    if (!ship.fuelCheckWarningOnly) {
      ship.vx += Math.cos(ship.angle) * CONFIG.SHIP.ACCEL;
      ship.vy += Math.sin(ship.angle) * CONFIG.SHIP.ACCEL;
      ship.fuel = Math.max(0, ship.fuel - CONFIG.SHIP.FUEL_BURN_THRUST);
      isThrusting = true;
      if (audioCallbacks.onThrust) audioCallbacks.onThrust();
    }
  }

  // 3. Brake (S / Down)
  if ((input.keys['KeyS'] || input.keys['ArrowDown']) && ship.fuel > 0) {
    ship.vx -= Math.cos(ship.angle) * CONFIG.SHIP.RETRO_ACCEL;
    ship.vy -= Math.sin(ship.angle) * CONFIG.SHIP.RETRO_ACCEL;
    ship.fuel = Math.max(0, ship.fuel - CONFIG.SHIP.FUEL_BURN_BRAKE);
    isBraking = true;
    if (audioCallbacks.onBrake) audioCallbacks.onBrake();
  }

  // 4. Speed limit & drag
  const currentSpeed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (currentSpeed > CONFIG.SHIP.MAX_SPEED) {
    ship.vx = (ship.vx / currentSpeed) * CONFIG.SHIP.MAX_SPEED;
    ship.vy = (ship.vy / currentSpeed) * CONFIG.SHIP.MAX_SPEED;
  }
  ship.vx *= CONFIG.SHIP.DRAG;
  ship.vy *= CONFIG.SHIP.DRAG;
  ship.speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);

  // Update position
  ship.x += ship.vx;
  ship.y += ship.vy;

  // 5. Planet collision checks
  const planets = getAllPlanetPositions(time);
  for (const p of planets) {
    const dx = ship.x - p.x;
    const dy = ship.y - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const minDist = p.radius + CONFIG.SHIP.RADIUS;

    if (dist < minDist) {
      // Collision!
      const nx = dx / dist;
      const ny = dy / dist;
      // Push ship out
      ship.x = p.x + nx * minDist;
      ship.y = p.y + ny * minDist;

      // Bounce velocity along normal
      const dot = ship.vx * nx + ship.vy * ny;
      if (dot < 0) {
        ship.vx -= (1 + CONFIG.SHIP.BOUNCE_DAMPING) * dot * nx;
        ship.vy -= (1 + CONFIG.SHIP.BOUNCE_DAMPING) * dot * ny;
      }

      // Hull damage if impact speed was significant
      const impactSpeed = Math.abs(dot);
      if (impactSpeed > 2.5) {
        const dmg = Math.round(impactSpeed * 3);
        ship.hull = Math.max(0, ship.hull - dmg);
        if (audioCallbacks.onImpact) audioCallbacks.onImpact(dmg);
        addLog(state, `Hull collision with ${p.name}! Damage: -${dmg}`, time);
      }
    }
  }

  // 6. Scanning logic (E key)
  let scanCandidate = null;
  // Check planets for scan range
  for (const p of planets) {
    const check = checkScanRange(ship.x, ship.y, p.x, p.y, p.radius);
    if (check.inRange) {
      scanCandidate = { type: 'planet', id: p.id, name: p.name, radius: p.radius, x: p.x, y: p.y, data: p };
      break;
    }
  }
  // Check anomalies if no planet in range
  if (!scanCandidate) {
    for (const a of CONFIG.ANOMALIES) {
      if (state.scannedAnomalies.includes(a.id)) continue;
      const check = checkScanRange(ship.x, ship.y, a.x, a.y, a.radius);
      if (check.inRange) {
        scanCandidate = { type: 'anomaly', id: a.id, name: a.name, radius: a.radius, x: a.x, y: a.y, data: a };
        break;
      }
    }
  }

  // Handle scan progress
  const pressingScan = input.keys['KeyE'] || input.keyPressedOnce?.['KeyE'];
  if (scanCandidate) {
    // Check if relic world is locked
    let isLocked = false;
    if (scanCandidate.type === 'planet' && scanCandidate.data.requiresSurveyCount > 0) {
      if (state.discoveredPlanets.length < scanCandidate.data.requiresSurveyCount) {
        isLocked = true;
      }
    }

    if (isLocked) {
      state.scanTarget = { ...scanCandidate, locked: true, requiredCount: scanCandidate.data.requiresSurveyCount };
    } else {
      if (!state.scanTarget || state.scanTarget.id !== scanCandidate.id) {
        state.scanTarget = { ...scanCandidate, progress: 0, locked: false };
      }

      if (pressingScan || input.scanHeld) {
        state.scanTarget.progress++;
        if (audioCallbacks.onScanPing && state.scanTarget.progress % 30 === 0) {
          audioCallbacks.onScanPing();
        }

        if (state.scanTarget.progress >= CONFIG.SHIP.SCAN_DURATION_FRAMES) {
          // Scan complete!
          executeScanCompletion(state, state.scanTarget, time, audioCallbacks);
          state.scanTarget = null;
        }
      }
    }
  } else {
    state.scanTarget = null;
  }

  // 7. Docking check at Hearth Station (E key or automatic proximity)
  const station = CONFIG.STATION;
  const dockCheck = checkDockRange(ship.x, ship.y, station.x, station.y, station.radius);
  if (dockCheck.inRange) {
    state.nearStation = true;
    if (pressingScan || input.dockPressed) {
      // Refuel / Repair or Win check
      ship.fuel = CONFIG.SHIP.FUEL_MAX;
      ship.hull = CONFIG.SHIP.HULL_MAX;
      if (audioCallbacks.onDock) audioCallbacks.onDock();

      if (state.discoveredPlanets.length >= CONFIG.PLANETS.length) {
        // WIN!
        state.gameStatus = 'complete';
        calculateRank(state);
        if (audioCallbacks.onWin) audioCallbacks.onWin();
        addLog(state, 'Mission Accomplished! All planets surveyed and returned to Hearth Station.', time);
      } else {
        addLog(state, 'Docked at Hearth Station: Ship refueled and repaired.', time);
      }
    }
  } else {
    state.nearStation = false;
  }

  // Fuel Depots check (refuel if close)
  for (const depot of CONFIG.DEPOTS) {
    const dCheck = checkScanRange(ship.x, ship.y, depot.x, depot.y, depot.radius);
    if (dCheck.inRange && ship.fuel < CONFIG.SHIP.FUEL_MAX) {
      ship.fuel = Math.min(CONFIG.SHIP.FUEL_MAX, ship.fuel + 0.5);
    }
  }

  // 8. Win / Lose checks
  if (ship.hull <= 0) {
    state.gameStatus = 'wrecked';
    if (audioCallbacks.onWreck) audioCallbacks.onWreck();
    addLog(state, 'CRITICAL: Ship hull breached. Mission failed.', time);
  }

  if (ship.fuel <= 0 && ship.speed < 0.1 && !state.nearStation) {
    // Stranded check
    state.gameStatus = 'stranded';
  }

  // Update objective line
  updateObjective(state);

  return state;
}

function executeScanCompletion(state, target, time, audioCallbacks) {
  const timeStr = formatTime(time);
  if (target.type === 'planet') {
    const planet = target.data;
    if (!state.discoveredPlanets.includes(planet.id)) {
      state.discoveredPlanets.push(planet.id);
      // Add resources
      if (planet.resourceKey && state.resources[planet.resourceKey] !== undefined) {
        state.resources[planet.resourceKey] += planet.resourceYield;
      }
      const resObj = Object.values(CONFIG.RESOURCES).find(function (r) { return r.key === planet.resourceKey; });
      const resName = resObj ? resObj.name : planet.resourceKey;
      addLog(state, `${planet.name} +${planet.resourceYield} ${resName}`, time);
      if (audioCallbacks.onDiscovery) audioCallbacks.onDiscovery();
      
      // Trigger banner popup in state
      state.activeBanner = {
        title: `DISCOVERY: ${planet.name}`,
        subtitle: `${planet.subtitle} | +${planet.resourceYield} ${planet.resourceKey.toUpperCase()}`,
        timer: 180 // 3 seconds
      };
    }
  } else if (target.type === 'anomaly') {
    const anom = target.data;
    if (!state.scannedAnomalies.includes(anom.id)) {
      state.scannedAnomalies.push(anom.id);
      state.resources[anom.resourceKey] += anom.yield;
      const anomResObj = Object.values(CONFIG.RESOURCES).find(function (r) { return r.key === anom.resourceKey; });
      const anomResName = anomResObj ? anomResObj.name : anom.resourceKey;
      addLog(state, `${anom.name} +${anom.yield} ${anomResName}`, time);
      if (audioCallbacks.onDiscovery) audioCallbacks.onDiscovery();
      state.activeBanner = {
        title: `ANOMALY: ${anom.name}`,
        subtitle: `Discovered data packet & +${anom.yield} ${anom.resourceKey.toUpperCase()}`,
        timer: 150
      };
    }
  }
}

function addLog(state, text, time) {
  const timeStr = formatTime(time);
  state.log.unshift({ text, time: timeStr });
  if (state.log.length > 25) state.log.pop();
}

function updateObjective(state) {
  const count = state.discoveredPlanets.length;
  if (count < CONFIG.PLANETS.length) {
    const nextPlanet = CONFIG.PLANETS.find(p => !state.discoveredPlanets.includes(p.id));
    if (nextPlanet) {
      if (nextPlanet.requiresSurveyCount > count) {
        state.currentObjective = `Survey ${nextPlanet.requiresSurveyCount - count} more worlds to unlock Relic World`;
      } else {
        state.currentObjective = `Survey ${nextPlanet.name} (${nextPlanet.subtitle})`;
      }
    }
  } else {
    state.currentObjective = 'Return to Hearth Station and dock (E)';
  }
}

function calculateRank(state) {
  const minutes = state.missionTime / 3600;
  const fuelLeft = state.ship.fuel;
  if (minutes < 3 && fuelLeft > 40) {
    state.stats.rank = 'S';
  } else if (minutes < 6 && fuelLeft > 15) {
    state.stats.rank = 'A';
  } else {
    state.stats.rank = 'B';
  }
}

export function formatTime(frames) {
  const totalSeconds = Math.floor(frames / 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
