// Starforge Survey — Voyage of the Kestrel - Main Entry Point & Game Loop

import { CONFIG } from './config.js';
import { createInitialGameState, updateGameState } from './physics.js';
import { InputManager } from './input.js';
import { SoundManager } from './audio.js';
import { ParticleSystem } from './particles.js';
import { renderGame } from './render.js';
import { applyScreenshotState } from './shots.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Canvas not found');
    return;
  }
  const ctx = canvas.getContext('2d');

  // Set internal resolution
  canvas.width = CONFIG.CANVAS_WIDTH;
  canvas.height = CONFIG.CANVAS_HEIGHT;

  const input = new InputManager();
  const sound = new SoundManager();
  const particles = new ParticleSystem();
  let state = createInitialGameState();

  // Check URL for screenshot staging
  const params = new URLSearchParams(window.location.search);
  applyScreenshotState(state, params);

  // Audio callback wiring
  const audioCallbacks = {
    onThrust: () => {
      sound.playThrust();
      particles.emitThrust(state.ship.x, state.ship.y, state.ship.angle, state.ship.speed);
    },
    onBrake: () => sound.playBrake(),
    onScanPing: () => sound.playScanPing(),
    onDiscovery: () => sound.playDiscovery(),
    onImpact: (dmg) => {
      sound.playImpact(dmg);
      particles.emitImpactSparks(state.ship.x, state.ship.y);
    },
    onDock: () => sound.playDock(),
    onWin: () => sound.playDiscovery(),
    onWreck: () => sound.playImpact(50)
  };

  // Keyboard controls for menu actions
  window.addEventListener('keydown', (e) => {
    sound.init();
    if (e.code === 'Enter') {
      if (state.gameStatus === 'title') {
        state.gameStatus = 'flying';
      }
    }
    if (e.code === 'KeyR') {
      if (['complete', 'wrecked', 'stranded'].includes(state.gameStatus)) {
        if (state.gameStatus === 'stranded') {
          // Rescue tow: cost half resources, add 5 mins (18000 frames)
          state.ship.fuel = CONFIG.SHIP.FUEL_MAX;
          state.ship.hull = CONFIG.SHIP.HULL_MAX;
          state.ship.x = CONFIG.STATION.x;
          state.ship.y = CONFIG.STATION.y;
          state.ship.vx = 0;
          state.ship.vy = 0;
          state.missionTime += 18000;
          state.resources.helium3 = Math.floor(state.resources.helium3 / 2);
          state.resources.titanium = Math.floor(state.resources.titanium / 2);
          state.resources.water = Math.floor(state.resources.water / 2);
          state.resources.xenocrystal = Math.floor(state.resources.xenocrystal / 2);
          state.gameStatus = 'flying';
        } else {
          state = createInitialGameState();
          state.gameStatus = 'flying';
        }
      }
    }
    if (e.code === 'KeyP') {
      if (state.gameStatus === 'flying') {
        state.gameStatus = 'paused';
      } else if (state.gameStatus === 'paused') {
        state.gameStatus = 'flying';
      }
    }
    if (e.code === 'KeyM') {
      const muted = sound.toggleMute();
      state.audioMuted = muted;
    }
  });

  // Mouse click handling for title/results screens
  canvas.addEventListener('click', (e) => {
    sound.init();
    if (state.gameStatus === 'title') {
      state.gameStatus = 'flying';
    } else if (['complete', 'wrecked', 'stranded'].includes(state.gameStatus)) {
      state = createInitialGameState();
      state.gameStatus = 'flying';
    }
  });

  // Main Game Loop
  function gameLoop() {
    // Update physics if flying
    if (state.gameStatus === 'flying') {
      updateGameState(state, input, audioCallbacks);
      particles.update();
    }

    // Render
    renderGame(ctx, state, particles);

    // Clear transient input flags
    input.clearFrame();

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
