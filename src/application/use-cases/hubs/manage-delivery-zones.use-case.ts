/**
 * @file manage-delivery-zones.use-case.ts
 * @description Use Cases Xem và Tạo mới Tuyến giao hàng theo Bưu cục (UC28).
 * Hỗ trợ ADMIN (mọi trạm) và HUB_MANAGER (chỉ trạm mình phụ trách).
 * @module application/use-cases/hubs
 */

import type { IUseCase } from '../../interfaces/use-case.interface';
import { type Result, success, failure } from '../../interfaces/result.interface';
import type { SecurityContext } from '../../interfaces/security-context.interface';
import type { IHubRepository } from '../../../domain/interface/repositories/hub.repository.interface';
import type { IDeliveryZoneRepository } from '../../../domain/interface/repositories/delivery-zone.repository.interface';
import { DeliveryZone } from '../../../domain/entities/delivery-zone.entity';
import {
  type GetDeliveryZonesByHubQueryDTO,
  type CreateDeliveryZoneInputDTO,
  type DeliveryZoneItemDTO,
} from '../../dtos/hub.dto';
import { USER_ROLE } from '../../../domain/constants/roles.constant';
import { toDeliveryZoneItemDTO } from './hub-dto.converter';

export class GetDeliveryZonesByHubUseCase
  implements IUseCase<GetDeliveryZonesByHubQueryDTO, Result<DeliveryZoneItemDTO[], string>>
{
  constructor(
    private readonly deliveryZoneRepository: IDeliveryZoneRepository,
    private readonly hubRepository: IHubRepository
  ) {}

  /**
   * Lấy danh sách tuyến giao hàng trực thuộc một bưu cục (UC28).
   *
   * @param query Chứa hubId cần truy vấn
   * @param securityContext Ngữ cảnh người dùng (ADMIN hoặc HUB_MANAGER cùng trạm)
   * @returns {Promise<Result<DeliveryZoneItemDTO[], string>>}
   * @throws Không ném lỗi ra ngoài; trả về Result.failure nếu thiếu quyền
   */
  public async execute(
    query: GetDeliveryZonesByHubQueryDTO,
    securityContext?: SecurityContext
  ): Promise<Result<DeliveryZoneItemDTO[], string>> {
    try {
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      if (securityContext.role === USER_ROLE.HUB_MANAGER) {
        if (!securityContext.hubId || String(query.hubId) !== String(securityContext.hubId)) {
          return failure('Quản lý trạm chỉ được xem danh sách tuyến giao thuộc trạm của mình');
        }
      } else if (securityContext.role !== USER_ROLE.ADMIN) {
        return failure('Bạn không có quyền truy cập danh sách tuyến giao hàng');
      }

      const hub = await this.hubRepository.findById(query.hubId);
      if (!hub) {
        return failure('Bưu cục không tồn tại trên hệ thống');
      }

      const zones = await this.deliveryZoneRepository.findByHubId(query.hubId);
      return success(zones.map(toDeliveryZoneItemDTO));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Lấy danh sách tuyến giao thất bại: ${errorMsg}`);
    }
  }
}

export class CreateDeliveryZoneUseCase
  implements IUseCase<CreateDeliveryZoneInputDTO, Result<DeliveryZoneItemDTO, string>>
{
  constructor(
    private readonly deliveryZoneRepository: IDeliveryZoneRepository,
    private readonly hubRepository: IHubRepository
  ) {}

  /**
   * Tạo mới tuyến giao hàng trực thuộc một bưu cục (UC28).
   *
   * @param input Dữ liệu tạo tuyến giao mới
   * @param securityContext Ngữ cảnh người dùng (ADMIN hoặc HUB_MANAGER cùng trạm)
   * @returns {Promise<Result<DeliveryZoneItemDTO, string>>}
   * @throws Không ném lỗi ra ngoài; trả về Result.failure nếu trùng mã tuyến hoặc trạm INACTIVE
   */
  public async execute(
    input: CreateDeliveryZoneInputDTO,
    securityContext?: SecurityContext
  ): Promise<Result<DeliveryZoneItemDTO, string>> {
    try {
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      if (securityContext.role === USER_ROLE.HUB_MANAGER) {
        if (!securityContext.hubId || String(input.hubId) !== String(securityContext.hubId)) {
          return failure('Quản lý trạm chỉ được tạo tuyến giao cho trạm của mình');
        }
      } else if (securityContext.role !== USER_ROLE.ADMIN) {
        return failure('Bạn không có quyền tạo mới tuyến giao hàng');
      }

      const hub = await this.hubRepository.findById(input.hubId);
      if (!hub) {
        return failure('Bưu cục không tồn tại trên hệ thống');
      }

      if (!hub.isActive()) {
        return failure('Không thể tạo tuyến giao mới cho bưu cục đang tạm ngừng hoạt động');
      }

      const normalizedCode = input.code.trim().toUpperCase();
      const existing = await this.deliveryZoneRepository.findByCode(normalizedCode);
      if (existing) {
        return failure(`Mã tuyến "${normalizedCode}" đã tồn tại trên hệ thống`, {
          code: ['Mã tuyến đã được sử dụng'],
        });
      }

      const zone = new DeliveryZone({
        hubId: input.hubId,
        code: normalizedCode,
        name: input.name,
        district: input.district,
        ward: input.ward ?? null,
        description: input.description ?? null,
      });

      const saved = await this.deliveryZoneRepository.save(zone);
      return success(toDeliveryZoneItemDTO(saved));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Tạo tuyến giao hàng thất bại: ${errorMsg}`);
    }
  }
}
