/**
 * @file create-hub.use-case.ts
 * @description Use Case Tạo mới Bưu cục (UC25).
 * Chỉ dành cho ADMIN; kiểm tra tính duy nhất của mã bưu cục (code) và khởi tạo trạng thái ACTIVE.
 * @module application/use-cases/hubs
 */

import type { IUseCase } from '../../interfaces/use-case.interface';
import { type Result, success, failure } from '../../interfaces/result.interface';
import type { SecurityContext } from '../../interfaces/security-context.interface';
import type { IHubRepository } from '../../../domain/interface/repositories/hub.repository.interface';
import { Hub } from '../../../domain/entities/hub.entity';
import { PhoneNumber } from '../../../domain/value-objects/phone-number.vo';
import { type CreateHubInputDTO, type HubItemDTO } from '../../dtos/hub.dto';
import { USER_ROLE } from '../../../domain/constants/roles.constant';
import { HUB_STATUS } from '../../../domain/constants/hub-status.constant';
import { toHubItemDTO } from './hub-dto.converter';

export class CreateHubUseCase
  implements IUseCase<CreateHubInputDTO, Result<HubItemDTO, string>>
{
  constructor(private readonly hubRepository: IHubRepository) {}

  /**
   * Thực thi tạo mới bưu cục.
   *
   * @param input Thông tin bưu cục cần tạo
   * @param securityContext Ngữ cảnh người dùng (bắt buộc là ADMIN)
   * @returns {Promise<Result<HubItemDTO, string>>}
   * @throws Không ném lỗi ra ngoài; trả về Result.failure nếu thiếu quyền hoặc trùng mã trạm
   */
  public async execute(
    input: CreateHubInputDTO,
    securityContext?: SecurityContext
  ): Promise<Result<HubItemDTO, string>> {
    try {
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      if (securityContext.role !== USER_ROLE.ADMIN) {
        return failure('Chỉ Quản trị viên (Admin) mới có quyền tạo mới bưu cục');
      }

      const normalizedCode = input.code.trim().toUpperCase();
      const existing = await this.hubRepository.findByCode(normalizedCode);
      if (existing) {
        return failure(`Mã bưu cục "${normalizedCode}" đã tồn tại trên hệ thống`, {
          code: ['Mã bưu cục đã được sử dụng'],
        });
      }

      const phoneVo =
        input.phone && input.phone.trim().length > 0
          ? PhoneNumber.create(input.phone.trim())
          : null;

      const hub = new Hub({
        code: normalizedCode,
        name: input.name,
        address: input.address,
        province: input.province,
        district: input.district,
        ward: input.ward ?? null,
        phone: phoneVo,
        status: HUB_STATUS.ACTIVE,
      });

      const saved = await this.hubRepository.save(hub);
      return success(toHubItemDTO(saved));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Tạo mới bưu cục thất bại: ${errorMsg}`);
    }
  }
}
