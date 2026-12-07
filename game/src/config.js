// Starforge Survey — Voyage of the Kestrel - Configuration and Constants

export const CONFIG = {
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,
  WORLD_SIZE: 6000, // system bounds radius
  
  // Ship physics tuning
  SHIP: {
    RADIUS: 16,
    MAX_SPEED: 12,
    ACCEL: 0.22,
    RETRO_ACCEL: 0.15,
    ROTATION_SPEED: Math.PI * 1.1, // radians per second
    DRAG: 0.985, // velocity damping per frame
    FUEL_MAX: 100,
    FUEL_BURN_THRUST: 0.012, // per frame at full thrust
    FUEL_BURN_BRAKE: 0.008,
    HULL_MAX: 100,
    BOUNCE_DAMPING: 0.65,
    COLLISION_DAMAGE: 15,
    SCAN_RANGE: 120,
    DOCK_RANGE: 80,
    SCAN_DURATION_FRAMES: 120 // ~2 seconds at 60fps
  },

  RESOURCES: {
    HELIUM3: { name: 'Helium-3', key: 'helium3', color: '#ff7733', icon: 'He3' },
    TITANIUM: { name: 'Titanium', key: 'titanium', color: '#aabbcc', icon: 'Ti' },
    WATER: { name: 'Water Ice', key: 'water', color: '#33aaff', icon: 'H2O' },
    XENOCRYSTAL: { name: 'Xenocrystal', key: 'xenocrystal', color: '#cc44ff', icon: 'Xen' }
  },

  PLANETS: [
    {
      id: 'ember',
      name: 'Ember',
      subtitle: 'Lava World',
      orbitRadius: 900,
      orbitAngleOffset: 0.436, // ~25 degrees
      radius: 55,
      color: '#ff4422',
      surfacePattern: 'lava',
      resourceKey: 'helium3',
      resourceYield: 50,
      fact: 'Surface temperatures exceed 900K; rich in unrefined Helium-3 isotopes.',
      requiresSurveyCount: 0
    },
    {
      id: 'tidewater',
      name: 'Tidewater',
      subtitle: 'Ocean World',
      orbitRadius: 1500,
      orbitAngleOffset: 1.745, // ~100 degrees
      radius: 70,
      color: '#2277ff',
      surfacePattern: 'ocean',
      resourceKey: 'water',
      resourceYield: 40,
      fact: 'Vast saline oceans harbor deep hydrothermal vent complexes and pure water ice.',
      requiresSurveyCount: 0
    },
    {
      id: 'verdant',
      name: 'Verdant',
      subtitle: 'Forest World',
      orbitRadius: 2100,
      orbitAngleOffset: 3.228, // ~185 degrees
      radius: 65,
      color: '#22bb55',
      surfacePattern: 'forest',
      resourceKey: 'titanium',
      resourceYield: 45,
      fact: 'Dense carbon-silicate flora blankets mountainous continental plates.',
      requiresSurveyCount: 0
    },
    {
      id: 'frostbite',
      name: 'Frostbite',
      subtitle: 'Ice World',
      orbitRadius: 2800,
      orbitAngleOffset: 4.625, // ~265 degrees
      radius: 60,
      color: '#88ddff',
      surfacePattern: 'ice',
      resourceKey: 'titanium',
      resourceYield: 60,
      fact: 'Sub-zero methane glaciers overlay rich heavy-metal ore deposits.',
      requiresSurveyCount: 0
    },
    {
      id: 'relic',
      name: 'Relic World',
      subtitle: 'Ancient Ruin',
      orbitRadius: 3600,
      orbitAngleOffset: 5.847, // ~335 degrees
      radius: 50,
      color: '#9933cc',
      surfacePattern: 'relic',
      resourceKey: 'xenocrystal',
      resourceYield: 1,
      fact: 'Crystalline megastructures orbit the core, pulsing with unknown energy.',
      requiresSurveyCount: 3
    }
  ],

  STATION: {
    id: 'hearth',
    name: 'Hearth Station',
    x: 1500,
    y: -150, // near Tidewater's orbit path
    radius: 45,
    color: '#00ffff'
  },

  DEPOTS: [
    { id: 'depot1', name: 'Fuel Depot Alpha', x: -1200, y: 1000, radius: 25 },
    { id: 'depot2', name: 'Fuel Depot Beta', x: 2200, y: -1800, radius: 25 }
  ],

  ANOMALIES: [
    { id: 'anom1', name: 'Anomaly V-1', x: -800, y: -900, radius: 30, resourceKey: 'helium3', yield: 25, fact: 'High-energy subspace echo detected.' },
    { id: 'anom2', name: 'Anomaly V-2', x: 1800, y: 1400, radius: 30, resourceKey: 'helium3', yield: 30, fact: 'Unusual magnetic monopole fluctuations.' },
    { id: 'anom3', name: 'Anomaly V-3', x: -2400, y: -600, radius: 30, resourceKey: 'helium3', yield: 35, fact: 'Ancient beacon transmission fragment.' }
  ]
};
