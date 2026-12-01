/**
 * @file toggle-hub-status.use-case.ts
 * @description Use Case Tạm ngừng / Kích hoạt lại Bưu cục (UC27).
 * Cấm xóa cứng bưu cục; chặn chuyển INACTIVE nếu còn đơn hàng đang xử lý hoặc phiên COD PENDING.
 * @module application/use-cases/hubs
 */

import type { IUseCase } from '../../interfaces/use-case.interface';
import { type Result, success, failure } from '../../interfaces/result.interface';
import type { SecurityContext } from '../../interfaces/security-context.interface';
import type { IHubRepository } from '../../../domain/interface/repositories/hub.repository.interface';
import type { IOrderRepository } from '../../../domain/interface/repositories/order.repository.interface';
import type { ICODSettlementRepository } from '../../../domain/interface/repositories/cod-settlement.repository.interface';
import { type ToggleHubStatusInputDTO } from '../../dtos/hub.dto';
import { HUB_STATUS, type HubStatus } from '../../../domain/constants/hub-status.constant';
import { ORDER_STATUS } from '../../../domain/constants/order-status.constant';
import { COD_SETTLEMENT_STATUS } from '../../../domain/constants/cod-status.constant';
import { USER_ROLE } from '../../../domain/constants/roles.constant';

const ACTIVE_ORDER_STATUSES = [
  ORDER_STATUS.CREATED,
  ORDER_STATUS.AT_HUB,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.FAILED_ATTEMPT,
  ORDER_STATUS.RETURN_PENDING,
] as const;

export class ToggleHubStatusUseCase
  implements IUseCase<ToggleHubStatusInputDTO, Result<{ id: string; status: HubStatus }, string>>
{
  constructor(
    private readonly hubRepository: IHubRepository,
    private readonly orderRepository: IOrderRepository,
    private readonly codSettlementRepository: ICODSettlementRepository
  ) {}

  /**
   * Thực thi chuyển trạng thái hoạt động của bưu cục (ACTIVE <-> INACTIVE).
   *
   * @param input ID bưu cục và trạng thái mục tiêu
   * @param securityContext Ngữ cảnh người dùng (bắt buộc là ADMIN)
   * @returns {Promise<Result<{ id: string; status: HubStatus }, string>>}
   * @throws Không ném lỗi ra ngoài; trả về Result.failure nếu còn tồn đọng đơn hàng/COD
   */
  public async execute(
    input: ToggleHubStatusInputDTO,
    securityContext?: SecurityContext
  ): Promise<Result<{ id: string; status: HubStatus }, string>> {
    try {
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      if (securityContext.role !== USER_ROLE.ADMIN) {
        return failure('Chỉ Quản trị viên (Admin) mới có quyền thay đổi trạng thái bưu cục');
      }

      const hub = await this.hubRepository.findById(input.id);
      if (!hub) {
        return failure('Bưu cục không tồn tại trên hệ thống');
      }

      if (input.status === HUB_STATUS.INACTIVE) {
        // Kiểm tra tồn đọng đơn hàng đang xử lý tại trạm
        const activeOrders = await this.orderRepository.findByHubAndStatus(
          input.id,
          [...ACTIVE_ORDER_STATUSES]
        );
        if (activeOrders.length > 0) {
          return failure(
            `Không thể tạm ngừng bưu cục "${hub.getName()}" vì vẫn còn ${activeOrders.length} đơn hàng chưa hoàn tất tại trạm`
          );
        }

        // Kiểm tra phiên đối soát COD đang chờ duyệt
        const pendingSettlements = await this.codSettlementRepository.findByHub(
          input.id,
          COD_SETTLEMENT_STATUS.PENDING
        );
        if (pendingSettlements.length > 0) {
          return failure(
            `Không thể tạm ngừng bưu cục "${hub.getName()}" vì vẫn còn ${pendingSettlements.length} phiên đối soát COD đang chờ duyệt`
          );
        }

        hub.deactivate();
      } else {
        hub.activate();
      }

      const saved = await this.hubRepository.save(hub);
      return success({
        id: String(saved.getId() ?? input.id),
        status: saved.getStatus(),
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Cập nhật trạng thái bưu cục thất bại: ${errorMsg}`);
    }
  }
}
