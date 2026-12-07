// Starforge Survey — Voyage of the Kestrel - Star System Layout & Logic

import { CONFIG } from './config.js';

export function getPlanetPosition(planet, time = 0) {
  // Planets orbit slowly over time or remain at base angle
  const baseAngle = planet.orbitAngleOffset || (planet.orbitRadius * 0.0001);
  const speed = 0.00005 * (1000 / planet.orbitRadius); // inner planets faster
  const angle = baseAngle + time * speed;
  return {
    x: Math.cos(angle) * planet.orbitRadius,
    y: Math.sin(angle) * planet.orbitRadius
  };
}

export function getAllPlanetPositions(time = 0) {
  return CONFIG.PLANETS.map(p => {
    const pos = getPlanetPosition(p, time);
    return {
      ...p,
      x: pos.x,
      y: pos.y
    };
  });
}

export function checkScanRange(shipX, shipY, targetX, targetY, targetRadius) {
  const dx = shipX - targetX;
  const dy = shipY - targetY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return {
    distance: dist,
    inRange: dist <= (targetRadius + CONFIG.SHIP.SCAN_RANGE)
  };
}

export function checkDockRange(shipX, shipY, stationX, stationY, stationRadius) {
  const dx = shipX - stationX;
  const dy = shipY - stationY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return {
    distance: dist,
    inRange: dist <= (stationRadius + CONFIG.SHIP.DOCK_RANGE)
  };
}
