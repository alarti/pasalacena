import test from 'node:test';
import assert from 'node:assert/strict';
import { SobremesaEngine } from './engine';
import { SCENARIOS } from './scenarios';

function advance(engine: SobremesaEngine, seconds: number, stepSize = 0.05) {
  let elapsed = 0;
  const triggers = [];
  while (elapsed < seconds) {
    const dt = Math.min(stepSize, seconds - elapsed);
    triggers.push(...engine.step(dt));
    elapsed += dt;
  }
  return triggers;
}

test('starts easier with 4 lives, 3 starting Mejoras, and triggers Grandma wine + Level 2 after round 3', () => {
  const engine = new SobremesaEngine({ rng: () => 0.5, wineInterval: 3 });
  assert.equal(engine.getPhase(), 'title');

  engine.startNewRun();
  let snap = engine.getSnapshot();
  assert.equal(snap.phase, 'playing');
  assert.equal(snap.scenario?.id, 'politica');
  assert.equal(snap.lives, 4);
  assert.equal(snap.maxLives, 4);
  assert.equal(snap.wineCups, 0);
  assert.deepEqual(snap.powerUps, {
    cafe_anis: 1,
    taper_croquetas: 1,
    zambomba_loca: 1,
  });

  // Round 1: swipe-left wins politica
  engine.handleInput({ type: 'swipe-left' });
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
  assert.equal(snap.roundsCleared, 1);

  // Advance past resolved + intro beat into Round 2 (polvoron)
  advance(engine, 1.4);
  snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'polvoron');
  assert.equal(snap.roundPhase, 'active');

  // Round 2: rapid taps win polvoron & awards a Mejora drop!
  const needed = snap.tapsRequired;
  assert.equal(needed, 4);
  for (let i = 0; i < needed; i++) {
    engine.handleInput({ type: 'tap' });
  }
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
  assert.equal(snap.roundsCleared, 2);
  assert.equal(snap.powerUps.cafe_anis, 2);

  // Advance into Round 3 (vino)
  advance(engine, 1.4);
  snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'vino');

  // Round 3: hold wins vino -> triggers Level 2, Party Mode (streak 3), AND Grandma wine dizzy spell!
  engine.handleInput({ type: 'hold-start' });
  const triggers = advance(engine, 2.8);
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
  assert.equal(snap.roundsCleared, 3);
  assert.equal(snap.partyMode, true);
  assert.equal(snap.speedTier, 2);
  assert.equal(snap.wineCups, 1);
  assert.ok(snap.tipsyRemaining > 2.5);
  assert.ok(snap.tipsyBanner !== null);
  assert.ok(snap.tipsyShiftX !== 0 || snap.tipsyShiftY !== 0);
  assert.ok(triggers.some((t) => t.type === 'grandma-wine' && t.wineCount === 1));

  // Drunkenness is now PERMANENT from Level 2 onward (never fades back to 0 even after tipsy banner ends!)
  advance(engine, 5.2);
  snap = engine.getSnapshot();
  assert.equal(snap.tipsyRemaining, 0);
  assert.ok(snap.drunkLevel >= 0.3, `Expected permanent drunkLevel >= 0.3, got ${snap.drunkLevel}`);
  assert.ok(snap.tipsyShiftX !== 0 || snap.tipsyShiftY !== 0);
});

test('includes all 8 new crazy Spanish Nochebuena stories plus novia_sobrino & policia', () => {
  assert.equal(SCENARIOS.gambas.mechanic, 'tap-rapid');
  assert.equal(SCENARIOS.perro_jamon.mechanic, 'swipe-left');
  assert.equal(SCENARIOS.loteria.mechanic, 'swipe-left');
  assert.equal(SCENARIOS.cuentachistes.mechanic, 'swipe-right');
  assert.equal(SCENARIOS.suegra_receta.mechanic, 'hold');
  assert.equal(SCENARIOS.plomos.mechanic, 'tap-rapid');
  assert.equal(SCENARIOS.cripto_primo.mechanic, 'swipe-right');
  assert.equal(SCENARIOS.bingo.mechanic, 'hold');
  assert.equal(SCENARIOS.novia_sobrino.mechanic, 'hold');
  assert.match(SCENARIOS.novia_sobrino.situation, /madre de tu sobrino/i);
  assert.equal(SCENARIOS.policia.mechanic, 'swipe-right');

  // Plomos automatically triggers the blackout crazy event!
  const engine = new SobremesaEngine({ rng: () => 0.5 });
  engine.startNewRun('plomos');
  let snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'plomos');
  assert.equal(snap.crazyEvent, 'apagon');
  for (let i = 0; i < snap.tapsRequired; i++) {
    engine.handleInput({ type: 'tap' });
  }
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');

  // Gambas resolves cleanly
  engine.startNewRun('gambas');
  snap = engine.getSnapshot();
  for (let i = 0; i < snap.tapsRequired; i++) {
    engine.handleInput({ type: 'tap' });
  }
  assert.equal(engine.getSnapshot().outcome, 'win');
});

test('Mejoras work end-to-end: Café con Anís slows time, Croquetas shields/heals, Zambomba auto-wins ×2', () => {
  const engine = new SobremesaEngine({ rng: () => 0.5 });
  engine.startNewRun('politica');
  advance(engine, 0.35); // enter active phase

  // 1. Café con Anís activates slow-mo
  const beforeSlow = engine.getSnapshot().timeRemaining;
  const slowTriggers = engine.usePowerUp('cafe_anis');
  assert.ok(slowTriggers.some((t) => t.type === 'powerup-used' && t.powerUpId === 'cafe_anis'));
  assert.equal(engine.getSnapshot().slowMoActive, true);
  assert.equal(engine.getSnapshot().powerUps.cafe_anis, 0);
  advance(engine, 1.0);
  const drained = beforeSlow - engine.getSnapshot().timeRemaining;
  assert.ok(drained < 0.55, `Expected slow-mo drain < 0.55s, got ${drained}`);

  // 2. Táper de Croquetas at full lives activates Escudo and saves from a wrong swipe!
  engine.usePowerUp('taper_croquetas');
  assert.equal(engine.getSnapshot().shieldActive, true);
  const shieldTriggers = engine.handleInput({ type: 'swipe-right' }); // wrong direction!
  assert.ok(shieldTriggers.some((t) => t.type === 'shield-saved'));
  assert.equal(engine.getSnapshot().lives, 4);
  assert.equal(engine.getSnapshot().shieldActive, false);

  // 3. Advance to next round and use Zambomba Loca for instant win + 2x points!
  advance(engine, 1.4);
  const scoreBefore = engine.getSnapshot().score;
  const zambombaTriggers = engine.usePowerUp('zambomba_loca');
  assert.ok(zambombaTriggers.some((t) => t.type === 'powerup-used' && t.powerUpId === 'zambomba_loca'));
  const afterZ = engine.getSnapshot();
  assert.equal(afterZ.outcome, 'win');
  assert.equal(afterZ.doublePointsRounds, 2);
  assert.ok(afterZ.score >= scoreBefore + 200);
});

test('Level 4 escalates into Road Trip Home -> Guardia Civil -> Breathalyzer sequence', () => {
  const engine = new SobremesaEngine({ rng: () => 0.6, wineInterval: 3 });
  engine.startNewRun();

  // Clear 9 rounds to trigger Level 4 (Vuelta a Casa y Guardia Civil)
  for (let r = 0; r < 9; r++) {
    const s = engine.getSnapshot();
    const mech = s.scenario?.mechanic;
    if (mech === 'swipe-left') engine.handleInput({ type: 'swipe-left' });
    else if (mech === 'swipe-right') engine.handleInput({ type: 'swipe-right' });
    else if (mech === 'tap-rapid') {
      for (let t = 0; t < s.tapsRequired; t++) engine.handleInput({ type: 'tap' });
    } else if (mech === 'hold') {
      engine.handleInput({ type: 'hold-start' });
      advance(engine, 3.0);
      engine.handleInput({ type: 'hold-end' });
    }
    advance(engine, 1.4);
  }

  let snap = engine.getSnapshot();
  assert.equal(snap.speedTier, 4);
  assert.equal(snap.wineCups, 3);
  assert.equal(snap.scenario?.id, 'vuelta_casa');

  // Clear vuelta_casa -> guardia_civil -> alcoholemia
  engine.handleInput({ type: 'swipe-right' });
  advance(engine, 1.4);
  snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'guardia_civil');

  engine.handleInput({ type: 'hold-start' });
  advance(engine, 3.0);
  engine.handleInput({ type: 'hold-end' });
  advance(engine, 1.4);
  snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'alcoholemia');
  // Easier breathalyzer caps wine penalty nicely!
  assert.ok(snap.tapsRequired >= 8 && snap.tapsRequired <= 10);
});

test('wrong swipe direction immediately fails swipe scenario and costs a life (and Táper heals it back)', () => {
  const engine = new SobremesaEngine({ rng: () => 0.2 });
  engine.startNewRun();
  assert.equal(engine.getSnapshot().scenario?.id, 'politica');

  const triggers = engine.handleInput({ type: 'swipe-right' });
  let snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'fail');
  assert.equal(snap.lives, 3);
  assert.equal(snap.streak, 0);
  assert.ok(triggers.some((t) => t.type === 'round-fail' && t.reason === 'wrong-input'));

  // Use Táper de Croquetas to heal back to 4 lives!
  engine.usePowerUp('taper_croquetas');
  snap = engine.getSnapshot();
  assert.equal(snap.lives, 4);
});

test('losing all 4 lives freezes end-of-run summary including wineCups and levelName', () => {
  let savedScore = -1;
  const engine = new SobremesaEngine({
    rng: () => 0.4,
    onSaveBest: (score) => {
      savedScore = score;
    },
  });

  engine.startNewRun();
  engine.handleInput({ type: 'swipe-left' });
  advance(engine, 1.4);

  for (let i = 0; i < 4; i++) {
    advance(engine, 7.2);
  }

  const snap = engine.getSnapshot();
  assert.equal(snap.phase, 'gameover');
  assert.equal(snap.lives, 0);
  assert.ok(snap.summary !== null);
  assert.equal(snap.summary?.roundsCleared, 1);
  assert.equal(snap.summary?.wineCups, 0);
  assert.equal(snap.summary?.levelName, 'Nivel 1 · Entrantes y Marisco');
  assert.equal(savedScore, snap.summary?.bestScore);
});

test('pause freezes timers and resume continues cleanly', () => {
  const engine = new SobremesaEngine({ rng: () => 0.1 });
  engine.startNewRun();
  advance(engine, 0.5);
  const beforePause = engine.getSnapshot().timeRemaining;

  engine.pause();
  assert.equal(engine.getPhase(), 'paused');
  advance(engine, 3.0);
  assert.equal(engine.getSnapshot().timeRemaining, beforePause);

  engine.resume();
  assert.equal(engine.getPhase(), 'playing');
  advance(engine, 0.5);
  assert.ok(engine.getSnapshot().timeRemaining < beforePause);
});

test('adds 6 new stories and drives addictive Fiebre ×3, Retos, Perfecto, and Story Album', () => {
  assert.equal(SCENARIOS.pacharan.mechanic, 'swipe-right');
  assert.equal(SCENARIOS.amigo_invisible.mechanic, 'hold');
  assert.equal(SCENARIOS.cunado_guitarra.mechanic, 'tap-rapid');
  assert.equal(SCENARIOS.suegro_siesta.mechanic, 'swipe-left');
  assert.equal(SCENARIOS.sobras_taper.mechanic, 'hold');
  assert.equal(SCENARIOS.karaoke_micro.mechanic, 'tap-rapid');

  let savedAlbum: string[] = [];
  const engine = new SobremesaEngine({
    rng: () => 0.5,
    onSaveDiscovered: (list) => {
      savedAlbum = list;
    },
  });

  engine.startNewRun('pacharan');
  let snap = engine.getSnapshot();
  assert.equal(snap.totalScenarios, 29);
  assert.equal(snap.isNewStory, true);
  assert.ok(snap.activeMission !== null);

  // Instant fast swipe triggers ¡PERFECTO!, stamps Story Album, charges Fiebre (1/4)
  engine.handleInput({ type: 'swipe-right' });
  snap = engine.getSnapshot();
  assert.equal(snap.lastWasPerfect, true);
  assert.ok(snap.lastPointsAwarded >= 200);
  assert.equal(snap.discoveredCount, 1);
  assert.ok(savedAlbum.includes('pacharan'));
  assert.equal(snap.feverCharge, 1);

  // Clear 3 more rounds quickly -> hits 4-streak -> activates ¡FIEBRE NAVIDEÑA ×3! & completes first Reto!
  for (let i = 0; i < 3; i++) {
    advance(engine, 1.4);
    const s = engine.getSnapshot();
    const m = s.scenario?.mechanic;
    if (m === 'swipe-left') engine.handleInput({ type: 'swipe-left' });
    else if (m === 'swipe-right') engine.handleInput({ type: 'swipe-right' });
    else if (m === 'tap-rapid') {
      for (let t = 0; t < s.tapsRequired; t++) engine.handleInput({ type: 'tap' });
    } else if (m === 'hold') {
      engine.handleInput({ type: 'hold-start' });
      advance(engine, 2.7);
      engine.handleInput({ type: 'hold-end' });
    }
  }

  snap = engine.getSnapshot();
  assert.equal(snap.feverRounds, 3);
  assert.equal(snap.scoreMultiplier >= 3, true);
  assert.ok(snap.discoveredCount >= 4);
});

test('escalating levels lock permanent drunkenness, double-vision, button dodge, blackouts, and 1,000,000-pt victory finale', () => {
  let savedScore = 0;
  const engine = new SobremesaEngine({
    rng: () => 0.2,
    onSaveBest: (s) => {
      savedScore = s;
    },
  });

  engine.startNewRun('karaoke_micro', {
    startTier: 5,
    startScore: 990_000,
    forceLights: 'blackout',
    forceControlMode: 'dock',
  });
  advance(engine, 0.3);

  let snap = engine.getSnapshot();
  assert.equal(snap.speedTier, 5);
  assert.equal(snap.lightsState, 'blackout');
  assert.equal(snap.doubleVision, true);
  assert.ok(snap.drunkLevel >= 0.8);
  assert.ok(snap.buttonScale < 1);
  assert.ok(snap.levelScoreBoost >= 140);

  // Hover dodge works on high drunk dock buttons (capped at 2 dodges per round)
  assert.equal(engine.dodgeActionButton(), true);
  assert.equal(engine.dodgeActionButton(), true);
  assert.equal(engine.dodgeActionButton(), false);

  // Completing the round pushes score past 1,000,000 and enters Movie Credits Victory!
  const triggers = [];
  for (let i = 0; i < snap.tapsRequired; i++) {
    triggers.push(...engine.handleInput({ type: 'tap' }));
  }

  snap = engine.getSnapshot();
  assert.equal(snap.phase, 'victory');
  assert.ok(snap.score >= 1_000_000);
  assert.equal(snap.summary?.isMillionVictory, true);
  assert.equal(savedScore, snap.score);
  assert.ok(triggers.some((t) => t.type === 'million-victory'));
});

test('relocates button anchors across levels and switches rounds into 3D object-as-button mode', () => {
  // Level 1 starts at classic bottom-center dock
  const engineL1 = new SobremesaEngine({ rng: () => 0.8 });
  engineL1.startNewRun('politica');
  let snap = engineL1.getSnapshot();
  assert.equal(snap.controlMode, 'dock');
  assert.equal(snap.buttonAnchor, 'bottom-center');

  // Level 3 with high rng picks dock mode relocated off bottom-center (mid/side flanks)
  const engineDock = new SobremesaEngine({ rng: () => 0.85 });
  engineDock.startNewRun('turron', { startTier: 3 });
  snap = engineDock.getSnapshot();
  assert.equal(snap.controlMode, 'dock');
  assert.notEqual(snap.buttonAnchor, 'bottom-center');

  // Level 3 with low rng switches into 3D object-as-button mode with scenario object label!
  const engineObj = new SobremesaEngine({ rng: () => 0.1 });
  engineObj.startNewRun('turron', { startTier: 3 });
  snap = engineObj.getSnapshot();
  assert.equal(snap.controlMode, 'object');
  assert.equal(snap.targetObjectLabel, 'Turrón de Alicante');

  // Explicit forceControlMode works on highway scenes too
  engineObj.startNewRun('alcoholemia', { startTier: 4, forceControlMode: 'object' });
  snap = engineObj.getSnapshot();
  assert.equal(snap.controlMode, 'object');
  assert.equal(snap.targetObjectLabel, 'El Etilómetro');
});
