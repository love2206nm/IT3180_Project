import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FixedShippingFeeStrategy,
  WeightBasedShippingFeeStrategy,
} from '../../src/domain/services/shipping-fee.strategy';
import { Money } from '../../src/domain/value-objects/money.vo';
import { PackageDimensions } from '../../src/domain/value-objects/package-dimensions.vo';

describe('Shipping fee strategies', () => {
  it('charges the base fee through the included weight and rounds excess up by tariff step', () => {
    const strategy = new WeightBasedShippingFeeStrategy();
    const baseWeight = PackageDimensions.create(0, 0, 0, 1000);
    const firstGramOver = PackageDimensions.create(0, 0, 0, 1001);

    assert.equal(strategy.calculate(baseWeight).getAmountAsNumber(), 20000);
    assert.equal(strategy.calculate(firstGramOver).getAmountAsNumber(), 25000);
  });

  it('calculates extra fee steps from billable weight, including volumetric weight', () => {
    const strategy = new WeightBasedShippingFeeStrategy();
    const dimensions = PackageDimensions.create(30, 20, 10, 500);

    assert.equal(strategy.calculate(dimensions).getAmountAsNumber(), 25000);
  });

  it('uses the supplied fixed fee instead of the standard weight tariff', () => {
    const strategy = new FixedShippingFeeStrategy(Money.fromNumber(42000));
    const dimensions = PackageDimensions.create(10, 10, 10, 500);

    assert.equal(strategy.calculate(dimensions).getAmountAsNumber(), 42000);
  });
});
