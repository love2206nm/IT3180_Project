/**
 * @file update-hub.use-case.ts
 * @description Use Case Cập nhật thông tin Bưu cục (UC26).
 * Chỉ ADMIN được chỉnh sửa tên, địa chỉ, khu vực hành chính và hotline; mã bưu cục (code) bất biến.
 * @module application/use-cases/hubs
 */

import type { IUseCase } from '../../interfaces/use-case.interface';
import { type Result, success, failure } from '../../interfaces/result.interface';
import type { SecurityContext } from '../../interfaces/security-context.interface';
import type { IHubRepository } from '../../../domain/interface/repositories/hub.repository.interface';
import { PhoneNumber } from '../../../domain/value-objects/phone-number.vo';
import { type UpdateHubInputDTO, type HubItemDTO } from '../../dtos/hub.dto';
import { USER_ROLE } from '../../../domain/constants/roles.constant';
import { toHubItemDTO } from './hub-dto.converter';

export class UpdateHubUseCase
  implements IUseCase<UpdateHubInputDTO, Result<HubItemDTO, string>>
{
  constructor(private readonly hubRepository: IHubRepository) {}

  /**
   * Thực thi cập nhật thông tin bưu cục.
   *
   * @param input Dữ liệu cập nhật bưu cục (không bao gồm mã code)
   * @param securityContext Ngữ cảnh người dùng (bắt buộc là ADMIN)
   * @returns {Promise<Result<HubItemDTO, string>>}
   * @throws Không ném lỗi ra ngoài; trả về Result.failure nếu thiếu quyền hoặc không tìm thấy trạm
   */
  public async execute(
    input: UpdateHubInputDTO,
    securityContext?: SecurityContext
  ): Promise<Result<HubItemDTO, string>> {
    try {
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      if (securityContext.role !== USER_ROLE.ADMIN) {
        return failure('Chỉ Quản trị viên (Admin) mới có quyền chỉnh sửa thông tin bưu cục');
      }

      const hub = await this.hubRepository.findById(input.id);
      if (!hub) {
        return failure('Bưu cục không tồn tại trên hệ thống');
      }

      let phoneVo: PhoneNumber | null | undefined = undefined;
      if (input.phone !== undefined) {
        phoneVo =
          input.phone && input.phone.trim().length > 0
            ? PhoneNumber.create(input.phone.trim())
            : null;
      }

      hub.updateInfo({
        name: input.name,
        address: input.address,
        province: input.province,
        district: input.district,
        ward: input.ward,
        phone: phoneVo,
      });

      const saved = await this.hubRepository.save(hub);
      return success(toHubItemDTO(saved));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Cập nhật thông tin bưu cục thất bại: ${errorMsg}`);
    }
  }
}
