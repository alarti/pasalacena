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

test('starts with the 3 iconic scenarios and triggers Grandma wine + Level 2 after round 3', () => {
  const engine = new SobremesaEngine({ rng: () => 0.5, wineInterval: 3 });
  assert.equal(engine.getPhase(), 'title');

  engine.startNewRun();
  let snap = engine.getSnapshot();
  assert.equal(snap.phase, 'playing');
  assert.equal(snap.scenario?.id, 'politica');
  assert.equal(snap.lives, 3);
  assert.equal(snap.wineCups, 0);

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

  // Round 2: rapid taps win polvoron
  const needed = snap.tapsRequired;
  for (let i = 0; i < needed; i++) {
    engine.handleInput({ type: 'tap' });
  }
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
  assert.equal(snap.roundsCleared, 2);

  // Advance into Round 3 (vino)
  advance(engine, 1.4);
  snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'vino');

  // Round 3: hold wins vino -> triggers Level 2 AND Grandma wine dizzy spell!
  engine.handleInput({ type: 'hold-start' });
  const triggers = advance(engine, 3.0);
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
  assert.equal(snap.roundsCleared, 3);
  assert.equal(snap.speedTier, 2);
  assert.equal(snap.levelName, 'Nivel 2 · Postres y Discurso');
  assert.equal(snap.wineCups, 1);
  assert.ok(snap.tipsyRemaining > 3.0);
  assert.ok(snap.tipsyBanner !== null);
  assert.ok(snap.tipsyShiftX !== 0 || snap.tipsyShiftY !== 0);
  assert.ok(triggers.some((t) => t.type === 'grandma-wine' && t.wineCount === 1));

  // After tipsy duration expires, blur and button shifts clear cleanly
  advance(engine, 5.2);
  snap = engine.getSnapshot();
  assert.equal(snap.tipsyRemaining, 0);
  assert.equal(snap.tipsyShiftX, 0);
  assert.equal(snap.tipsyShiftY, 0);
});

test('includes new scenarios (novia_sobrino, policia, platos, discurso, ia, whatsapp) and resolves novia_sobrino & policia', () => {
  assert.equal(SCENARIOS.novia_sobrino.mechanic, 'hold');
  assert.match(SCENARIOS.novia_sobrino.situation, /madre de tu sobrino/i);
  assert.equal(SCENARIOS.policia.mechanic, 'swipe-right');
  assert.equal(SCENARIOS.platos.mechanic, 'swipe-right');
  assert.equal(SCENARIOS.discurso.mechanic, 'hold');
  assert.equal(SCENARIOS.ia.mechanic, 'swipe-left');
  assert.equal(SCENARIOS.whatsapp.mechanic, 'tap-rapid');

  const engine = new SobremesaEngine({ rng: () => 0.5 });
  engine.startNewRun('novia_sobrino');
  let snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'novia_sobrino');
  engine.handleInput({ type: 'hold-start' });
  advance(engine, 3.0);
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
  assert.equal(snap.roundsCleared, 1);

  engine.startNewRun('policia');
  snap = engine.getSnapshot();
  assert.equal(snap.scenario?.id, 'policia');
  engine.handleInput({ type: 'swipe-right' });
  snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'win');
});

test('Level 4 escalates into Road Trip Home -> Guardia Civil -> Breathalyzer sequence', () => {
  const engine = new SobremesaEngine({ rng: () => 0.3, wineInterval: 3 });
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
      advance(engine, 3.2);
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
  // Wine cups from Grandma make the breathalyzer require extra taps!
  assert.ok(snap.tapsRequired >= 12);
});

test('wrong swipe direction immediately fails swipe scenario and costs a life', () => {
  const engine = new SobremesaEngine({ rng: () => 0.2 });
  engine.startNewRun();
  assert.equal(engine.getSnapshot().scenario?.id, 'politica');

  const triggers = engine.handleInput({ type: 'swipe-right' });
  const snap = engine.getSnapshot();
  assert.equal(snap.outcome, 'fail');
  assert.equal(snap.lives, 2);
  assert.equal(snap.streak, 0);
  assert.ok(triggers.some((t) => t.type === 'round-fail' && t.reason === 'wrong-input'));
});

test('losing all 3 lives freezes end-of-run summary including wineCups and levelName', () => {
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

  for (let i = 0; i < 3; i++) {
    advance(engine, 6.5);
  }

  const snap = engine.getSnapshot();
  assert.equal(snap.phase, 'gameover');
  assert.equal(snap.lives, 0);
  assert.ok(snap.summary !== null);
  assert.equal(snap.summary?.roundsCleared, 1);
  assert.equal(snap.summary?.wineCups, 0);
  assert.equal(snap.summary?.levelName, 'Nivel 1 · Entrantes');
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
