// Starforge Survey — Voyage of the Kestrel - Canvas Rendering & HUD

import { CONFIG } from './config.js';
import { getAllPlanetPositions } from './system.js';
import { formatTime } from './physics.js';
import { RNG } from './random.js';

export function renderGame(ctx, state, particleSystem) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  // Clear canvas
  ctx.fillStyle = '#060913';
  ctx.fillRect(0, 0, width, height);

  // Camera follow ship smoothly
  const ship = state.ship;
  const camX = ship.x - width / 2;
  const camY = ship.y - height / 2;

  ctx.save();
  ctx.translate(-camX, -camY);

  // 1. Starfield & Nebula background (fixed in world or parallax)
  renderStarfield(ctx, camX, camY, width, height);
  renderNebula(ctx);

  // 2. Central Star "Vireo"
  renderStar(ctx);

  // 3. Orbit rings
  renderOrbitRings(ctx);

  // 4. Planets, Station, Depots, Anomalies
  const planets = getAllPlanetPositions(state.missionTime);
  for (const p of planets) {
    renderPlanet(ctx, p, state);
  }

  renderStation(ctx, CONFIG.STATION, state);

  for (const depot of CONFIG.DEPOTS) {
    renderDepot(ctx, depot);
  }

  for (const anom of CONFIG.ANOMALIES) {
    renderAnomaly(ctx, anom, state);
  }

  // 5. Particles (exhaust rings, sparks)
  particleSystem.draw(ctx);

  // 6. Kestrel Ship
  renderShip(ctx, ship, state);

  ctx.restore();

  // Star glow at frame edge if star is outside view
  renderStarGlowEdge(ctx, ship, width, height, state);

  // 7. HUD & Overlays (Screen Space)
  renderHUD(ctx, state);
  renderOverlays(ctx, state);
}

function renderStarGlowEdge(ctx, ship, width, height, state) {
  const dx = 0 - ship.x;
  const dy = 0 - ship.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  const camX = ship.x - width / 2;
  const camY = ship.y - height / 2;
  const starOutside = (0 < camX || 0 > camX + width || 0 < camY || 0 > camY + height);

  if (starOutside || dist > Math.min(width, height) * 0.4) {
    const angle = Math.atan2(dy, dx);
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);

    const pad = 40;
    const maxW = width / 2 - pad;
    const maxH = height / 2 - pad;
    let scale = 1;
    if (Math.abs(ux) * maxH > Math.abs(uy) * maxW) {
      scale = maxW / Math.abs(ux);
    } else {
      scale = maxH / Math.abs(uy);
    }
    const edgeX = width / 2 + ux * scale;
    const edgeY = height / 2 + uy * scale;

    const pulse = 0.8 + 0.2 * Math.sin(state.missionTime * 3);
    const alpha = Math.max(0.15, Math.min(0.9, (1200 / (dist + 200)) * pulse));

    ctx.save();
    const glow = ctx.createRadialGradient(edgeX, edgeY, 5, edgeX, edgeY, 120);
    glow.addColorStop(0, `rgba(255, 180, 50, ${alpha})`);
    glow.addColorStop(0.5, `rgba(255, 100, 10, ${alpha * 0.4})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(edgeX, edgeY, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderStarfield(ctx, camX, camY, width, height) {
  ctx.fillStyle = '#ffffff';
  // Deterministic starfield based on grid sectors
  const startX = Math.floor(camX / 300) * 300;
  const startY = Math.floor(camY / 300) * 300;
  
  for (let x = startX; x < startX + width + 600; x += 100) {
    for (let y = startY; y < startY + height + 600; y += 100) {
      const sHash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const sx = x + (sHash % 100);
      const sy = y + ((sHash * 99) % 100);
      const alpha = 0.4 + (sHash % 0.6);
      ctx.globalAlpha = alpha;
      const size = (sHash % 10 > 8) ? 2.5 : 1.5;
      ctx.fillRect(sx, sy, size, size);

      // Sparkle cross for bright stars
      if (sHash % 13 < 1.2) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy + 1);
        ctx.lineTo(sx + 6, sy + 1);
        ctx.moveTo(sx + 1, sy - 4);
        ctx.lineTo(sx + 1, sy + 6);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1.0;
}

function renderNebula(ctx) {
  ctx.save();
  const grad1 = ctx.createRadialGradient(-1000, -800, 200, -1000, -800, 2200);
  grad1.addColorStop(0, 'rgba(80, 20, 140, 0.3)');
  grad1.addColorStop(0.5, 'rgba(50, 10, 100, 0.15)');
  grad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad1;
  ctx.fillRect(-3000, -3000, 6000, 6000);

  const grad2 = ctx.createRadialGradient(2000, 1500, 300, 2000, 1500, 2400);
  grad2.addColorStop(0, 'rgba(10, 100, 120, 0.25)');
  grad2.addColorStop(0.5, 'rgba(0, 60, 80, 0.12)');
  grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad2;
  ctx.fillRect(-3000, -3000, 6000, 6000);

  const grad3 = ctx.createRadialGradient(-1500, 2200, 400, -1500, 2200, 2500);
  grad3.addColorStop(0, 'rgba(20, 40, 140, 0.25)');
  grad3.addColorStop(0.6, 'rgba(10, 20, 80, 0.1)');
  grad3.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad3;
  ctx.fillRect(-3000, -3000, 6000, 6000);

  const grad4 = ctx.createRadialGradient(1800, -1800, 250, 1800, -1800, 1800);
  grad4.addColorStop(0, 'rgba(120, 20, 90, 0.2)');
  grad4.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad4;
  ctx.fillRect(-3000, -3000, 6000, 6000);

  ctx.restore();
}

function renderStar(ctx) {
  ctx.save();
  // Corona glow
  const corona = ctx.createRadialGradient(0, 0, 10, 0, 0, 400);
  corona.addColorStop(0, 'rgba(255, 255, 200, 1)');
  corona.addColorStop(0.2, 'rgba(255, 180, 50, 0.8)');
  corona.addColorStop(0.6, 'rgba(255, 80, 10, 0.2)');
  corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(0, 0, 400, 0, Math.PI * 2);
  ctx.fill();

  // Core star
  ctx.fillStyle = '#ffffee';
  ctx.beginPath();
  ctx.arc(0, 0, 45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderOrbitRings(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 255, 255, 0.14)';
  ctx.lineWidth = 2.0;
  for (const p of CONFIG.PLANETS) {
    ctx.beginPath();
    ctx.arc(0, 0, p.orbitRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function renderPlanet(ctx, p, state) {
  ctx.save();
  ctx.translate(p.x, p.y);

  // Outer glow / surface
  const grad = ctx.createRadialGradient(-p.radius * 0.3, -p.radius * 0.3, p.radius * 0.1, 0, 0, p.radius);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, p.color);
  grad.addColorStop(1, '#050510');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.fill();

  // Surface pattern details
  if (p.surfacePattern === 'lava') {
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.6, 0.5, 2.5);
    ctx.stroke();
  } else if (p.surfacePattern === 'ocean') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.7, 1, 4);
    ctx.stroke();
  } else if (p.surfacePattern === 'relic') {
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  // Planet label & scan indicator
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const ship = state.ship;
  const camX = ship.x - width / 2;
  const camY = ship.y - height / 2;
  const screenX = p.x - camX;
  const screenY = p.y - camY;

  const labelBox = {
    x: screenX - 70,
    y: screenY - p.radius - 22,
    w: 140,
    h: 26
  };

  const hudBoxes = [
    { x: 20, y: 20, w: 340, h: 95 },
    { x: 20, y: height - 130, w: 220, h: 120 },
    { x: width - 380, y: height - 200, w: 360, h: 180 },
    { x: width - 180, y: height - 360, w: 160, h: 150 }
  ];

  function boxesOverlap(b1, b2) {
    return b1.x < b2.x + b2.w && b1.x + b1.w > b2.x &&
           b1.y < b2.y + b2.h && b1.y + b1.h > b2.y;
  }

  const overlapsHUD = hudBoxes.some(box => boxesOverlap(labelBox, box));

  if (!overlapsHUD) {
    ctx.save();
    const discovered = state.discoveredPlanets.includes(p.id);
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    if (discovered) {
      ctx.fillStyle = '#00ffaa';
      ctx.fillText(`${p.name} ✓`, p.x, p.y - p.radius - 12);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${p.name} (${p.subtitle})`, p.x, p.y - p.radius - 12);
    }
    ctx.restore();
  }

  // If active scan target is this planet, draw scan progress ring
  if (state.scanTarget && state.scanTarget.id === p.id) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = state.scanTarget.locked ? '#ff3333' : '#00ffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const progressAngle = (state.scanTarget.progress / CONFIG.SHIP.SCAN_DURATION_FRAMES) * Math.PI * 2;
    ctx.arc(0, 0, p.radius + 18, -Math.PI / 2, -Math.PI / 2 + progressAngle);
    ctx.stroke();

    if (state.scanTarget.locked) {
      ctx.fillStyle = '#ff3333';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`LOCKED (Survey ${state.scanTarget.requiredCount} first)`, 0, p.radius + 38);
    }
    ctx.restore();
  }
}

function renderStation(ctx, station, state) {
  ctx.save();
  ctx.translate(station.x, station.y);

  // 4 Docking arms
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 2) * i);
    ctx.fillStyle = '#0088aa';
    ctx.fillRect(18, -4, 26, 8);
    // Blinking dock light at the end of each arm
    const blink = Math.sin(state.missionTime * 0.15 + i * 1.57) > 0;
    ctx.fillStyle = blink ? '#00ffaa' : '#ff3333';
    ctx.beginPath();
    ctx.arc(42, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Rotating outer ring
  ctx.save();
  ctx.rotate(-state.missionTime * 0.01);
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Central Hub Circle
  ctx.fillStyle = '#0a1525';
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner core glow / detail
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  // Station name label
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(station.name, 0, -48);
  ctx.restore();
}

function renderDepot(ctx, depot) {
  ctx.save();
  ctx.translate(depot.x, depot.y);
  ctx.fillStyle = '#ffaa00';
  ctx.beginPath();
  ctx.arc(0, 0, depot.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(depot.name, 0, depot.radius + 15);
  ctx.restore();
}

function renderAnomaly(ctx, anom, state) {
  const scanned = state.scannedAnomalies.includes(anom.id);
  if (scanned) return;

  ctx.save();
  ctx.translate(anom.x, anom.y);
  ctx.fillStyle = '#ff44ff';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ff88ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 20 + Math.sin(state.missionTime * 0.1) * 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ff88ff';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(anom.name, 0, 30);
  ctx.restore();
}

function renderShip(ctx, ship, state) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.scale(1.3, 1.3);

  // Kestrel Silhouette: White/teal survey ship with long nose, solar wings, dish
  ctx.fillStyle = '#e0f0ff';
  ctx.beginPath();
  ctx.moveTo(20, 0); // nose
  ctx.lineTo(-12, 12);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, -12);
  ctx.closePath();
  ctx.fill();

  // Solar wings / panels
  ctx.fillStyle = '#00aacc';
  ctx.fillRect(-8, -18, 10, 6);
  ctx.fillRect(-8, 12, 10, 6);

  // Engine flame if thrusting
  if (ship.vx !== 0 || ship.vy !== 0) {
    const flameRng = new RNG((state.missionTime * 31 + Math.floor(ship.x)) | 0);
    ctx.fillStyle = '#ff6600';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-22 - flameRng.range(0, 8), 0);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fill();

    // Exhaust glow
    ctx.fillStyle = 'rgba(0, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(-24, 0, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderHUD(ctx, state) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.save();

  // Top-Left: Mission Tracker
  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 1.5;
  ctx.fillRect(20, 20, 340, 95);
  ctx.strokeRect(20, 20, 340, 95);

  ctx.fillStyle = '#00ffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`DISCOVERIES: ${state.discoveredPlanets.length} / ${CONFIG.PLANETS.length}`, 35, 45);

  ctx.fillStyle = '#ffffff';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Objective: ${state.currentObjective}`, 35, 70);
  ctx.fillText(`Time: ${formatTime(state.missionTime)} | Mute: [M]`, 35, 95);

  // Top-Right: Fuel & Hull + Timer
  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
  ctx.strokeStyle = '#00ffff';
  ctx.fillRect(width - 360, 20, 340, 95);
  ctx.strokeRect(width - 360, 20, 340, 95);

  ctx.fillStyle = '#ffaa00';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`FUEL: ${Math.round(state.ship.fuel)}%`, width - 340, 50);
  // Fuel bar
  ctx.fillStyle = '#333333';
  ctx.fillRect(width - 230, 36, 180, 16);
  ctx.fillStyle = state.ship.fuel < 20 ? '#ff3333' : '#ffaa00';
  ctx.fillRect(width - 230, 36, (state.ship.fuel / CONFIG.SHIP.FUEL_MAX) * 180, 16);

  ctx.fillStyle = '#00ffaa';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`HULL: ${Math.round(state.ship.hull)}%`, width - 340, 85);
  // Hull bar
  ctx.fillStyle = '#333333';
  ctx.fillRect(width - 230, 71, 180, 16);
  ctx.fillStyle = '#00ffaa';
  ctx.fillRect(width - 230, 71, (state.ship.hull / CONFIG.SHIP.HULL_MAX) * 180, 16);

  // Bottom-Left: Resources
  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
  ctx.strokeStyle = '#00ffff';
  ctx.fillRect(20, height - 150, 280, 135);
  ctx.strokeRect(20, height - 150, 280, 135);

  ctx.fillStyle = '#00ffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('RESOURCES:', 35, height - 125);

  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`He-3 (Helium-3): ${state.resources.helium3}`, 35, height - 100);
  ctx.fillText(`Ti (Titanium): ${state.resources.titanium}`, 35, height - 80);
  ctx.fillText(`H2O (Water Ice): ${state.resources.water}`, 35, height - 60);
  ctx.fillText(`Xen (Xenocrystal): ${state.resources.xenocrystal}`, 35, height - 40);

  // Right Side: Discovery Log Panel
  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
  ctx.strokeStyle = '#00ffff';
  ctx.fillRect(width - 410, height - 200, 390, 180);
  ctx.strokeRect(width - 410, height - 200, 390, 180);

  ctx.fillStyle = '#00ffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('MISSION LOG (Newest first):', width - 395, height - 175);

  ctx.font = '9px sans-serif';
  ctx.fillStyle = '#dddddd';
  const recentLogs = state.log.slice(0, 5);
  recentLogs.forEach((logItem, idx) => {
    const text = `[${logItem.time}] ${logItem.text}`;
    ctx.fillText(text, width - 395, height - 150 + idx * 20);
  });

  // Bottom-Right: Minimap
  const mmX = width - 180;
  const mmY = height - 360;
  ctx.fillStyle = 'rgba(10, 15, 30, 0.9)';
  ctx.strokeStyle = '#00ffff';
  ctx.fillRect(mmX, mmY, 160, 150);
  ctx.strokeRect(mmX, mmY, 160, 150);

  ctx.fillStyle = '#00ffff';
  ctx.font = '10px sans-serif';
  ctx.fillText('SYSTEM MAP', mmX + 45, mmY + 15);

  const mmScale = 160 / (CONFIG.WORLD_SIZE * 2);
  const mmCenterX = mmX + 80;
  const mmCenterY = mmY + 80;

  // Draw star on minimap
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(mmCenterX - 2, mmCenterY - 2, 4, 4);

  // Draw planets on minimap
  const planets = getAllPlanetPositions(state.missionTime);
  for (const p of planets) {
    const px = mmCenterX + p.x * mmScale;
    const py = mmCenterY + p.y * mmScale;
    ctx.fillStyle = p.color;
    ctx.fillRect(px - 2, py - 2, 4, 4);
  }

  // Draw station on minimap
  const stx = mmCenterX + CONFIG.STATION.x * mmScale;
  const sty = mmCenterY + CONFIG.STATION.y * mmScale;
  ctx.fillStyle = '#00ffff';
  ctx.fillRect(stx - 3, sty - 3, 6, 6);

  // Draw ship on minimap
  const sx = mmCenterX + ship.x * mmScale;
  const sy = mmCenterY + ship.y * mmScale;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx, sy, 3, 0, Math.PI * 2);
  ctx.fill();

  // Active Discovery Banner
  if (state.activeBanner) {
    state.activeBanner.timer--;
    ctx.fillStyle = 'rgba(0, 20, 40, 0.9)';
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    ctx.fillRect(width / 2 - 300, 130, 600, 80);
    ctx.strokeRect(width / 2 - 300, 130, 600, 80);

    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.activeBanner.title, width / 2, 165);

    ctx.fillStyle = '#ffffff';
    ctx.font = '14px sans-serif';
    ctx.fillText(state.activeBanner.subtitle, width / 2, 195);
    ctx.textAlign = 'left';

    if (state.activeBanner.timer <= 0) {
      state.activeBanner = null;
    }
  }

  ctx.restore();
}

function renderOverlays(ctx, state) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  if (state.gameStatus === 'title') {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 20, 0.92)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STARFORGE SURVEY', width / 2, height / 2 - 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText('Voyage of the Kestrel', width / 2, height / 2 - 80);

    ctx.fillStyle = '#aaaaaa';
    ctx.font = '15px sans-serif';
    ctx.fillText('Explore the Vireo Reach, survey 5 unique worlds, collect resources, and return home.', width / 2, height / 2 - 30);

    ctx.fillStyle = '#ffaa00';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('CONTROLS: [W] Thrust | [A/D] Rotate | [S] Brake | [E] Scan / Dock | [M] Mute | [P] Pause', width / 2, height / 2 + 30);

    ctx.fillStyle = '#00ffaa';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK HERE TO LAUNCH', width / 2, height / 2 + 100);
    ctx.restore();
  } else if (state.gameStatus === 'paused') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION PAUSED', width / 2, height / 2 - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.fillText('Press [P] to Resume', width / 2, height / 2 + 20);
    ctx.restore();
  } else if (state.gameStatus === 'complete') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 10, 25, 0.95)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#00ffaa';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION COMPLETE!', width / 2, height / 2 - 140);

    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.fillText(`Discoveries: ${state.discoveredPlanets.length} / 5`, width / 2, height / 2 - 90);
    ctx.fillText(`Mission Time: ${formatTime(state.missionTime)}`, width / 2, height / 2 - 60);
    ctx.fillText(`Fuel Remaining: ${Math.round(state.ship.fuel)}%`, width / 2, height / 2 - 30);
    ctx.fillText(`MISSION RANK: ${state.stats.rank || 'A'}`, width / 2, height / 2 + 20);

    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Press [R] or Click to Fly Again', width / 2, height / 2 + 90);
    ctx.restore();
  } else if (state.gameStatus === 'wrecked') {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 0, 0, 0.92)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#ff3333';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHIP WRECKED — MISSION FAILED', width / 2, height / 2 - 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px sans-serif';
    ctx.fillText('Hull breached due to severe impact damage.', width / 2, height / 2 - 10);

    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Press [R] to Restart Mission', width / 2, height / 2 + 50);
    ctx.restore();
  } else if (state.gameStatus === 'stranded') {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 20, 0, 0.92)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#ffaa00';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KESTREL STRANDED — OUT OF FUEL', width / 2, height / 2 - 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px sans-serif';
    ctx.fillText('Emergency rescue tow available: costs half resources & +5m time.', width / 2, height / 2 - 10);

    ctx.fillStyle = '#00ffaa';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Press [R] to Request Rescue & Refuel', width / 2, height / 2 + 50);
    ctx.restore();
  }
}
