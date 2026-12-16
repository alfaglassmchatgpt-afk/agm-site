import assert from 'node:assert/strict';
import {drillingTypes, drillingService} from './drilling.mjs';

// Use synthetic rates so a stale fixed surcharge cannot pass as a multiplier.
const rules = {drilling: 17, specialDrilling: 90};
const hidden = new Set(['aero', 'salice', 'secret']);
for (const id of [...drillingTypes.map(type => type.id), 'none', 'custom']) {
  const config = {hinges: [100, 500], drillingType: id};
  for (const selection of ['auto', id]) {
    const result = drillingService({drillingType: selection}, config, rules);
    const expected = id === 'none' ? 0 : rules.drilling * (hidden.has(id) ? 2 : 1);
    assert.equal(result.price, expected, id);
    assert.equal(result.quantity, id === 'none' ? 0 : 2, id);
  }
}
console.log('PASS automatic and explicit drilling rates');
