import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRegistrarPayments,
  calculateSalarySupportValues,
  calculateRuralGrants,
  calculateHecsValues,
  sumAmounts,
  formatCurrencyAmount,
  getCurrentYear,
} from '../lib/calculations.ts';

const MMM_LEVELS = ['MMM 1', 'MMM 2', 'MMM 3', 'MMM 4', 'MMM 5', 'MMM 6', 'MMM 7'];
const NCP_BY_MMM: Record<string, number> = {
  'MMM 1': 0,
  'MMM 2': 3771.16,
  'MMM 3': 7175.70,
  'MMM 4': 7175.70,
  'MMM 5': 10077.40,
  'MMM 6': 19379.60,
  'MMM 7': 19379.60,
};
const PATHWAYS: Array<[string, string]> = [
  ['ACRRM', 'AGPT'],
  ['ACRRM', 'RVTS'],
  ['RACGP', 'AGPT'],
  ['RACGP', 'RVTS'],
];

for (const mmm of MMM_LEVELS) {
  for (const [college, pathway] of PATHWAYS) {
    test(`Registrar Payments (NCP) at ${mmm} for ${college} ${pathway}`, () => {
      const amount = NCP_BY_MMM[mmm];
      assert.deepEqual(
        calculateRegistrarPayments(mmm, 'Yes', college, pathway),
        [amount, amount, 0, 0, 0, 0]
      );
    });
  }
}

for (const [college, pathway] of [['ACRRM', 'RVTS'], ['RACGP', 'RVTS']] as Array<[string, string]>) {
  test(`${college} RVTS gets Registrar Payments (NCP) in Years 1 and 2 only`, () => {
    const result = calculateRegistrarPayments('MMM 5', 'Yes', college, pathway);
    assert.equal(result[0], 10077.40);
    assert.equal(result[1], 10077.40);
    assert.deepEqual(result.slice(2), [0, 0, 0, 0]);
    assert.deepEqual(
      result,
      calculateRegistrarPayments('MMM 5', 'Yes', college, 'AGPT')
    );
  });
}

test('Registrar Payments (NCP) are zero for non-registrars', () => {
  assert.deepEqual(calculateRegistrarPayments('MMM 6', 'No', 'RACGP', 'RVTS'), [0, 0, 0, 0, 0, 0]);
});

test('Independent and Fellowship Support stay at zero', () => {
  assert.deepEqual(calculateRegistrarPayments('MMM 6', 'Yes', 'ACRRM', 'Independent'), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(calculateRegistrarPayments('MMM 6', 'Yes', 'RACGP', 'Fellowship Support'), [0, 0, 0, 0, 0, 0]);
});

for (const [college, pathway] of PATHWAYS) {
  test(`Salary Incentive is $30,780 in Year 1 for ${college} ${pathway}`, () => {
    assert.deepEqual(
      calculateSalarySupportValues('Yes', college, pathway, 'No'),
      [30780, 0, 0, 0, 0, 0]
    );
  });
}

test('Rural Procedural Grants amounts are unchanged', () => {
  assert.deepEqual(calculateRuralGrants('MMM 3', ['Surgery'], ''), [20000, 20000, 20000, 20000, 20000, 20000]);
  assert.deepEqual(calculateRuralGrants('MMM 7', [], 'Both'), [12000, 12000, 12000, 12000, 12000, 12000]);
  assert.deepEqual(calculateRuralGrants('MMM 2', ['Surgery', 'Anaesthesia'], 'Both'), [0, 0, 0, 0, 0, 0]);
});

test('Year totals with cents have no floating-point drift', () => {
  // Plain addition drifts: 3771.16 + 7175.70 + 10077.40 = 21024.260000000002.
  assert.notEqual(3771.16 + 7175.70 + 10077.40, 21024.26);
  assert.equal(sumAmounts([3771.16, 7175.70, 10077.40]), 21024.26);
  assert.equal(sumAmounts([3771.16, 7175.70, 2446.44]), 13393.30);
  assert.equal(sumAmounts([3771.16, 30780, 2446.44]), 36997.60);
  assert.equal(sumAmounts([0, 0, 0]), 0);
  assert.equal(formatCurrencyAmount(sumAmounts([3771.16, 7175.70, 10077.40])), '$21,024.26');
});

test('Currency formatting keeps whole dollars plain and shows cents exactly', () => {
  assert.equal(formatCurrencyAmount(0), '$0');
  assert.equal(formatCurrencyAmount(20000), '$20,000');
  assert.equal(formatCurrencyAmount(30780), '$30,780');
  assert.equal(formatCurrencyAmount(3771.16), '$3,771.16');
  assert.equal(formatCurrencyAmount(7175.70), '$7,175.70');
  assert.equal(formatCurrencyAmount(19379.60), '$19,379.60');
  assert.equal(formatCurrencyAmount(2587.42), '$2,587.42');
  assert.equal(formatCurrencyAmount(1234.5), '$1,234.50');
});

test('Footer year helper returns the current year', () => {
  assert.equal(getCurrentYear(new Date(2027, 0, 1)), 2027);
  assert.equal(getCurrentYear(new Date(2028, 11, 31)), 2028);
  assert.equal(getCurrentYear(), new Date().getFullYear());
});

for (const [college, pathway] of [['ACRRM', 'Independent'], ['RACGP', 'Fellowship Support']] as Array<[string, string]>) {
  test(`Salary Incentive is $0 for ${college} ${pathway}`, () => {
    assert.deepEqual(calculateSalarySupportValues('Yes', college, pathway, 'No'), [0, 0, 0, 0, 0, 0]);
  });
}

test('Salary Incentive is $0 for non-registrars', () => {
  for (const pathway of ['AGPT', 'RVTS']) {
    assert.deepEqual(calculateSalarySupportValues('No', 'RACGP', pathway, 'No'), [0, 0, 0, 0, 0, 0]);
    assert.deepEqual(calculateSalarySupportValues('', 'ACRRM', pathway, 'No'), [0, 0, 0, 0, 0, 0]);
  }
});

test('HELP Reduction halves of an odd-cent balance do not add up 1 cent over', () => {
  const result = calculateHecsValues('MMM 6', '10000.01', '4');
  assert.deepEqual(result, [5000, 5000, 0, 0, 0, 0]);
  assert.equal(sumAmounts(result), 10000);
  const odd = calculateHecsValues('MMM 3', '50000.03', '5');
  assert.equal(odd[2], 25000.01);
  assert.equal(odd[4], 25000.01);
  assert.ok(sumAmounts(odd) <= 50000.03);
});

test('HELP Reduction halves of an even-cent balance stay exact', () => {
  assert.deepEqual(calculateHecsValues('MMM 7', '60000', '4'), [30000, 30000, 0, 0, 0, 0]);
  assert.deepEqual(calculateHecsValues('MMM 4', '10000.02', '6'), [0, 0, 5000.01, 0, 0, 5000.01]);
});

test('Footer year helper uses Australia/Sydney time', () => {
  // 31 Dec 2026 13:30 UTC is 1 Jan 2027 00:30 in Sydney (AEDT, UTC+11).
  assert.equal(getCurrentYear(new Date('2026-12-31T13:30:00Z')), 2027);
  assert.equal(getCurrentYear(new Date('2026-12-31T12:59:00Z')), 2026);
});
