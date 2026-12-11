// Phone-night suggestions (public/night.js): what the storyteller is offered to send.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suggest, followUps } from '../public/night.js';

const seat = (id, role, extra = {}) => ({ id, name: id.toUpperCase(), role: { id: role, team: extra.team || 'townsfolk' }, align: 'good', reminders: [], dead: false, ...extra });

test('Chambermaid: picks 2 living players, not herself; the answer counts who woke tonight', () => {
  const cm = seat('a', 'chambermaid');
  const seats = [cm, seat('b', 'empath'), seat('c', 'soldier'), seat('d', 'poisoner', { team: 'minion', align: 'evil' }), seat('e', 'imp', { team: 'demon', align: 'evil' })];
  const step = { id: 'chambermaid', text: 'The Chambermaid chooses 2 living players. Give a finger signal.', seats: [{ id: 'a' }] };
  const [s] = suggest(step, { seats });
  assert.equal(s.kind, 'choose');
  assert.equal(s.count, 2);
  assert.equal(s.notSelf, true);
  assert.equal(s.alive, true);

  const order = { list: [{ id: 'poisoner', seats: [{ id: 'd' }] }, { id: 'imp', seats: [{ id: 'e' }] }, { id: 'chambermaid', seats: [{ id: 'a' }] }, { id: 'empath', seats: [{ id: 'b' }] }, { id: 'dawn', special: true, seats: [] }] };
  const ctx = { seats, order, night: 2, script: [], roleOf: () => null };
  const send = (ids) => followUps({ step: 'chambermaid', seatId: 'a', kind: 'choose', answer: { seats: ids.map((id) => ({ id })) } }, ctx).find((f) => f.compose);
  assert.equal(send(['b', 'd']).compose.number, 2, 'Empath and Poisoner both woke');
  assert.equal(send(['c', 'e']).compose.number, 1, 'Soldier sleeps, Imp woke');
  assert.equal(send(['c', 'b']).compose.number, 1);

  // a drunk Chambermaid gets a different number
  cm.reminders = [{ label: 'Poisoned' }];
  const f = send(['b', 'd']);
  assert.notEqual(f.compose.number, 2);
  assert.equal(f.compose.falseInfo, true);
});

test('reminder text with "2 living players" asks for 2', () => {
  const [s] = suggest({ id: 'somehomebrew', text: 'The Thing chooses 2 living players.', seats: [{ id: 'a' }] }, { seats: [seat('a', 'somehomebrew')] });
  assert.equal(s.count, 2);
  assert.equal(s.alive, true);
});
