/**
 * @file order-status-events.ts
 * @description Subject chia sẻ cho các Server Actions và observer làm mới dashboard.
 * @module presentation/observers
 */

import { safeRevalidatePath } from '../actions/action-utils.helper';
import { DashboardRefreshObserver, OrderStatusSubject } from './order-status.observer';

export const orderStatusSubject: OrderStatusSubject = new OrderStatusSubject();

orderStatusSubject.subscribe(new DashboardRefreshObserver(safeRevalidatePath));
