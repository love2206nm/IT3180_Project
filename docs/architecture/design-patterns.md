# Design Patterns

## Strategy: shipping fees

`CreateOrderUseCase` delegates fee calculation to `ShippingFeeStrategy`.
`WeightBasedShippingFeeStrategy` applies the configured weight tariff when no
fee is supplied; `FixedShippingFeeStrategy` preserves an explicitly supplied
fee. Both return the domain `Money` value object, and the tariff parameters live
in `DELIVERY_CONSTRAINTS`.

```mermaid
classDiagram
  class ShippingFeeStrategy {
    <<interface>>
    +calculate(dimensions) Money
  }
  class WeightBasedShippingFeeStrategy
  class FixedShippingFeeStrategy
  class CreateOrderUseCase
  CreateOrderUseCase --> ShippingFeeStrategy
  WeightBasedShippingFeeStrategy ..|> ShippingFeeStrategy
  FixedShippingFeeStrategy ..|> ShippingFeeStrategy
```

## Observer: order status changes

After a status-changing use case returns successfully, its Server Action
publishes an `OrderStatusChangedEvent` through `OrderStatusSubject`.
`DashboardRefreshObserver` refreshes only the routes supplied by that action.
The observer runs after the use case has completed its repository operation;
the existing order/audit-log transaction remains unchanged. No email or SMS
notifications are sent.

```mermaid
classDiagram
  class OrderStatusSubject {
    +subscribe(observer)
    +notify(event)
  }
  class OrderStatusObserver {
    <<interface>>
    +onOrderStatusChanged(event)
  }
  class DashboardRefreshObserver
  OrderStatusSubject --> OrderStatusObserver
  DashboardRefreshObserver ..|> OrderStatusObserver
```

Focused tests are in `tests/domain/shipping-fee-strategy.test.ts`,
`tests/application/order_use_cases.test.ts`, and
`tests/presentation/order-status-observer.test.ts`.
