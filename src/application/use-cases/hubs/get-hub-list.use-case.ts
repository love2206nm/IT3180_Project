/**
 * @file get-hub-list.use-case.ts
 * @description Use Case Xem & Lọc danh sách Bưu cục (UC24).
 * Hỗ trợ lọc theo trạng thái, tỉnh/thành phố và từ khóa mã/tên trạm.
 * @module application/use-cases/hubs
 */

import type { IUseCase } from '../../interfaces/use-case.interface';
import { type Result, success, failure } from '../../interfaces/result.interface';
import type { SecurityContext } from '../../interfaces/security-context.interface';
import type { IHubRepository } from '../../../domain/interface/repositories/hub.repository.interface';
import { type GetHubListQueryDTO, type HubItemDTO } from '../../dtos/hub.dto';
import { HUB_STATUS } from '../../../domain/constants/hub-status.constant';
import { USER_ROLE } from '../../../domain/constants/roles.constant';
import { toHubItemDTO } from './hub-dto.converter';

export class GetHubListUseCase
  implements IUseCase<GetHubListQueryDTO, Result<HubItemDTO[], string>>
{
  constructor(private readonly hubRepository: IHubRepository) {}

  /**
   * Thực thi lấy danh sách bưu cục.
   * Áp dụng Fail-Closed: chỉ nhân sự đã đăng nhập mới được truy vấn;
   * non-Admin chỉ lấy các trạm đang ACTIVE để phục vụ hiển thị/chọn trong trạm.
   *
   * @param query Tiêu chí lọc danh sách bưu cục
   * @param securityContext Ngữ cảnh người dùng đang thao tác
   * @returns {Promise<Result<HubItemDTO[], string>>}
   * @throws Không ném lỗi ra ngoài; trả về Result.failure khi gặp sự cố hệ thống
   */
  public async execute(
    query: GetHubListQueryDTO,
    securityContext?: SecurityContext
  ): Promise<Result<HubItemDTO[], string>> {
    try {
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      const effectiveStatus =
        securityContext.role === USER_ROLE.ADMIN ? query.status : HUB_STATUS.ACTIVE;

      let hubs = await this.hubRepository.findAll(effectiveStatus);

      // Nếu không phải Admin và thuộc trạm cụ thể, chỉ trả về bưu cục của chính nhân sự đó (Hub Isolation)
      if (securityContext.role !== USER_ROLE.ADMIN && securityContext.hubId) {
        hubs = hubs.filter((h) => String(h.getId()) === String(securityContext.hubId));
      }

      if (query.province && query.province.trim().length > 0) {
        const provinceTerm = query.province.trim().toLowerCase();
        hubs = hubs.filter((h) => h.getProvince().toLowerCase().includes(provinceTerm));
      }

      if (query.search && query.search.trim().length > 0) {
        const keyword = query.search.trim().toLowerCase();
        hubs = hubs.filter(
          (h) =>
            h.getCode().toLowerCase().includes(keyword) ||
            h.getName().toLowerCase().includes(keyword) ||
            h.getDistrict().toLowerCase().includes(keyword) ||
            h.getProvince().toLowerCase().includes(keyword)
        );
      }

      return success(hubs.map(toHubItemDTO));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Lấy danh sách bưu cục thất bại: ${errorMsg}`);
    }
  }
}
