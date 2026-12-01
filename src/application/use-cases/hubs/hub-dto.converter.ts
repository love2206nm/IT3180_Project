/**
 * @file hub-dto.converter.ts
 * @description Hàm chuyển đổi dùng chung từ Hub / DeliveryZone Entity sang DTO cho phân hệ F07.
 * @module application/use-cases/hubs
 */

import type { Hub } from '../../../domain/entities/hub.entity';
import type { DeliveryZone } from '../../../domain/entities/delivery-zone.entity';
import type { HubItemDTO, DeliveryZoneItemDTO } from '../../dtos/hub.dto';

/**
 * Chuyển đổi Hub Entity sang HubItemDTO.
 *
 * @param hub Thực thể Hub từ tầng Domain
 * @returns {HubItemDTO}
 */
export function toHubItemDTO(hub: Hub): HubItemDTO {
  return {
    id: String(hub.getId() ?? ''),
    code: hub.getCode(),
    name: hub.getName(),
    address: hub.getAddress(),
    province: hub.getProvince(),
    district: hub.getDistrict(),
    ward: hub.getWard(),
    phone: hub.getPhone() ? hub.getPhone()!.toStandardString() : null,
    status: hub.getStatus(),
    createdAt: hub.getCreatedAt(),
    updatedAt: hub.getUpdatedAt(),
  };
}

/**
 * Chuyển đổi DeliveryZone Entity sang DeliveryZoneItemDTO.
 *
 * @param zone Thực thể DeliveryZone từ tầng Domain
 * @returns {DeliveryZoneItemDTO}
 */
export function toDeliveryZoneItemDTO(zone: DeliveryZone): DeliveryZoneItemDTO {
  return {
    id: String(zone.getId() ?? ''),
    hubId: String(zone.getHubId()),
    code: zone.getCode(),
    name: zone.getName(),
    district: zone.getDistrict(),
    ward: zone.getWard(),
    description: zone.getDescription(),
  };
}
