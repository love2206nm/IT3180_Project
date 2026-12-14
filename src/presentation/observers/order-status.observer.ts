/**
 * @file order-status.observer.ts
 * @description Observer cho các thay đổi trạng thái đơn hàng và làm mới các màn hình điều phối.
 * @module presentation/observers
 */

export interface OrderStatusChangedEvent {
  readonly orderIds: readonly string[];
  readonly refreshPaths: readonly string[];
}

export interface OrderStatusObserver {
  /**
   * Nhận thông báo sau khi thao tác thay đổi trạng thái thành công.
   *
   * @param event Đơn hàng bị ảnh hưởng và các tuyến cần làm mới
   * @returns Không trả về giá trị
   * @throws {Error} Nếu subscriber không xử lý được sự kiện
   */
  onOrderStatusChanged(event: OrderStatusChangedEvent): void;
}

export type RouteRevalidator = (path: string) => void;

export class OrderStatusSubject {
  private readonly observers: Set<OrderStatusObserver> = new Set<OrderStatusObserver>();

  /**
   * Đăng ký một observer nhận sự kiện trạng thái đơn hàng.
   *
   * @param observer Observer cần đăng ký
   * @returns Hàm hủy đăng ký observer
   * @throws {Error} Nếu không thể đăng ký observer
   */
  public subscribe(observer: OrderStatusObserver): () => void {
    this.observers.add(observer);
    return (): void => {
      this.observers.delete(observer);
    };
  }

  /**
   * Gửi sự kiện cho các observer đã đăng ký.
   *
   * @param event Sự kiện trạng thái đơn hàng đã được commit
   * @returns Không trả về giá trị
   * @throws {Error} Nếu một observer phát sinh lỗi
   */
  public notify(event: OrderStatusChangedEvent): void {
    for (const observer of this.observers) {
      observer.onOrderStatusChanged(event);
    }
  }
}

export class DashboardRefreshObserver implements OrderStatusObserver {
  /**
   * Tạo observer làm mới các tuyến điều phối liên quan.
   *
   * @param revalidatePath Hàm adapter làm mới cache của một tuyến
   * @returns Instance của observer
   * @throws {Error} Nếu không thể tạo observer
   */
  public constructor(private readonly revalidatePath: RouteRevalidator) {}

  /**
   * Làm mới từng tuyến liên quan đến các đơn vừa đổi trạng thái.
   *
   * @param event Sự kiện trạng thái đơn hàng đã được commit
   * @returns Không trả về giá trị
   * @throws {Error} Nếu adapter làm mới tuyến phát sinh lỗi
   */
  public onOrderStatusChanged(event: OrderStatusChangedEvent): void {
    for (const path of event.refreshPaths) {
      this.revalidatePath(path);
    }
  }
}
