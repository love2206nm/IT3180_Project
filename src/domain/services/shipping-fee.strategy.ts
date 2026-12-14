/**
 * @file shipping-fee.strategy.ts
 * @description Các chiến lược tính cước vận chuyển cho đơn hàng.
 * @module domain/services
 */

import { DELIVERY_CONSTRAINTS } from '../constants/delivery-constraints.constant';
import { InvalidMoneyAmountException, Money } from '../value-objects/money.vo';
import type { PackageDimensions } from '../value-objects/package-dimensions.vo';

export interface ShippingFeeStrategy {
  /**
   * Tính cước vận chuyển theo một chính sách cụ thể.
   *
   * @param dimensions Kích thước và khối lượng bưu kiện
   * @returns Cước vận chuyển dưới dạng Money
   * @throws {InvalidMoneyAmountException} Nếu phép tính tạo ra số tiền không hợp lệ
   */
  calculate(dimensions: PackageDimensions): Money;
}

export class WeightBasedShippingFeeStrategy implements ShippingFeeStrategy {
  /**
   * Tính cước theo khối lượng tính cước và biểu phí chuẩn.
   *
   * @param dimensions Kích thước và khối lượng bưu kiện
   * @returns Cước vận chuyển dưới dạng Money
   * @throws {InvalidMoneyAmountException} Nếu phép tính tạo ra số tiền không hợp lệ
   */
  public calculate(dimensions: PackageDimensions): Money {
    const billableWeight = dimensions.getBillableWeightGram();
    const excessWeight = Math.max(
      0,
      billableWeight - DELIVERY_CONSTRAINTS.BASE_BILLABLE_WEIGHT_GRAM
    );
    const additionalSteps = Math.ceil(
      excessWeight / DELIVERY_CONSTRAINTS.ADDITIONAL_SHIPPING_STEP_GRAM
    );
    const amount =
      DELIVERY_CONSTRAINTS.BASE_SHIPPING_FEE_VND +
      additionalSteps * DELIVERY_CONSTRAINTS.ADDITIONAL_SHIPPING_FEE_VND;

    return Money.fromNumber(amount);
  }
}

export class FixedShippingFeeStrategy implements ShippingFeeStrategy {
  /**
   * Tạo chiến lược dùng mức cước do nhân viên nhập.
   *
   * @param fee Mức cước đã được xác thực
   * @returns Không trả về giá trị
   * @throws {never} Mức cước đã được xác thực trước khi truyền vào
   */
  public constructor(private readonly fee: Money) {}

  /**
   * Trả về mức cước cố định, không phụ thuộc kích thước bưu kiện.
   *
   * @param dimensions Kích thước và khối lượng bưu kiện
   * @returns Mức cước cố định
   * @throws {never} Chiến lược chỉ trả về mức cước đã được xác thực
   */
  public calculate(_dimensions: PackageDimensions): Money {
    return this.fee;
  }
}
