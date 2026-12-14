import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DashboardRefreshObserver,
  OrderStatusSubject,
  type OrderStatusChangedEvent,
} from '../../src/presentation/observers/order-status.observer';

describe('Order status Observer', () => {
  it('notifies subscribers and stops notifying after unsubscribe', () => {
    const subject = new OrderStatusSubject();
    const receivedEvents: OrderStatusChangedEvent[] = [];
    const unsubscribe = subject.subscribe({
      onOrderStatusChanged(event: OrderStatusChangedEvent): void {
        receivedEvents.push(event);
      },
    });
    const event: OrderStatusChangedEvent = {
      orderIds: ['order-1'],
      refreshPaths: ['/orders'],
    };

    subject.notify(event);
    unsubscribe();
    subject.notify(event);

    assert.deepEqual(receivedEvents, [event]);
  });

  it('refreshes each route and propagates observer failures', () => {
    const refreshedPaths: string[] = [];
    const observer = new DashboardRefreshObserver((path: string): void => {
      refreshedPaths.push(path);
    });
    const event: OrderStatusChangedEvent = {
      orderIds: ['order-1', 'order-2'],
      refreshPaths: ['/orders', '/shipments/dispatch'],
    };

    observer.onOrderStatusChanged(event);
    assert.deepEqual(refreshedPaths, ['/orders', '/shipments/dispatch']);

    const subject = new OrderStatusSubject();
    subject.subscribe(new DashboardRefreshObserver((): never => {
      throw new Error('refresh failed');
    }));
    assert.throws(() => subject.notify(event), /refresh failed/);
  });
});
