/**
 * @file order-status-refresh-paths.constant.ts
 * @description Các tuyến dashboard cần làm mới sau khi trạng thái đơn hàng thay đổi.
 * @module presentation/constants
 */

export const ORDER_STATUS_REFRESH_PATHS = {
  CREATED: ['/orders'],
  CANCELLED: ['/orders'],
  CHECKED_IN: ['/shipments/inbound', '/orders'],
  ASSIGNED: ['/shipments/dispatch', '/shipper/deliveries', '/orders'],
  DELIVERY: ['/shipper/deliveries', '/orders'],
  RETURNED: ['/shipments/returns', '/orders'],
} as const;
