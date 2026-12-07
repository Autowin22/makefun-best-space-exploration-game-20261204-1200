// Starforge Survey — Voyage of the Kestrel - Screenshot Staged States

import { CONFIG } from './config.js';
import { getAllPlanetPositions } from './system.js';

export function applyScreenshotState(state, searchParams) {
  const shot = searchParams.get('shot');
  if (!shot) return;

  const planets = getAllPlanetPositions(0);
  const tidewater = planets.find(p => p.id === 'tidewater');
  const verdant = planets.find(p => p.id === 'verdant');
  const relic = planets.find(p => p.id === 'relic');

  if (shot === 'launch') {
    state.gameStatus = 'flying';
    state.ship.x = CONFIG.STATION.x - 100;
    state.ship.y = CONFIG.STATION.y + 60;
    state.ship.vx = 1.8;
    state.ship.vy = -0.8;
    state.ship.angle = -Math.PI / 4;
    state.missionTime = 120;
    state.currentObjective = 'Survey Ember or Tidewater';
  } else if (shot === 'cover' || shot === 'approach') {
    state.gameStatus = 'flying';
    state.discoveredPlanets = ['ember'];
    if (tidewater) {
      state.ship.x = tidewater.x - 165;
      state.ship.y = tidewater.y + 35;
      state.ship.vx = 2.0;
      state.ship.vy = 0.5;
      state.ship.angle = 0.1;
      state.scanTarget = {
        type: 'planet',
        id: tidewater.id,
        name: tidewater.name,
        radius: tidewater.radius,
        x: tidewater.x,
        y: tidewater.y,
        progress: 70
      };
    }
    state.missionTime = 450;
    state.currentObjective = 'Survey Tidewater (Ocean World)';
  } else if (shot === 'scan') {
    state.gameStatus = 'flying';
    if (verdant) {
      state.ship.x = verdant.x - 145;
      state.ship.y = verdant.y + 5;
      state.ship.vx = 0.5;
      state.ship.vy = 0.2;
      state.ship.angle = 0;
      state.scanTarget = {
        type: 'planet',
        id: verdant.id,
        name: verdant.name,
        radius: verdant.radius,
        x: verdant.x,
        y: verdant.y,
        progress: 90 // nearly full
      };
    }
    state.discoveredPlanets = ['ember', 'tidewater'];
    state.resources.helium3 = 50;
    state.resources.water = 40;
    state.log = [
      { text: 'Verdant +45 Titanium', time: '02:15' },
      { text: 'Tidewater +40 Water Ice', time: '01:10' },
      { text: 'Ember +50 Helium-3', time: '00:30' },
      { text: 'Kestrel launched from Hearth Station.', time: '00:00' }
    ];
    state.missionTime = 900;
    state.currentObjective = 'Survey Verdant (Forest World)';
  } else if (shot === 'discovery' || shot === 'relic') {
    state.gameStatus = 'flying';
    if (relic) {
      state.ship.x = relic.x - 80;
      state.ship.y = relic.y - 10;
      state.ship.vx = 0.1;
      state.ship.vy = 0.1;
      state.ship.angle = -0.2;
    }
    state.discoveredPlanets = ['ember', 'tidewater', 'verdant', 'frostbite', 'relic'];
    state.resources.helium3 = 150;
    state.resources.titanium = 105;
    state.resources.water = 40;
    state.resources.xenocrystal = 1;
    state.activeBanner = {
      title: 'DISCOVERY: Relic World',
      subtitle: 'Ancient Ruin | +1 XENOCRYSTAL',
      timer: 100000
    };
    state.log = [
      { text: 'Relic World +1 Xenocrystal', time: '05:40' },
      { text: 'Frostbite +60 Titanium', time: '04:10' },
      { text: 'Verdant +45 Titanium', time: '02:15' },
      { text: 'Tidewater +40 Water Ice', time: '01:10' }
    ];
    state.missionTime = 2100;
    state.currentObjective = 'Return to Hearth Station and dock (E)';
  }
}
