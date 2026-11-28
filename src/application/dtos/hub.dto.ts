/**
 * @file hub.dto.ts
 * @description Zod Schemas và DTOs phục vụ phân hệ Quản lý Bưu cục & Tuyến giao (UC24 - UC28).
 * @module application/dtos
 */

import { z } from 'zod';
import { HUB_STATUS, type HubStatus } from '../../domain/constants/hub-status.constant';
import { DELIVERY_CONSTRAINTS } from '../../domain/constants/delivery-constraints.constant';
import { createSafeTextSchema } from './common-validators';

const HUB_PHONE_REGEX = /^(03|05|07|08|09)\d{8}$|^02\d{9}$/;

// =============================================================================
// UC24: XEM DANH SÁCH BƯU CỤC
// =============================================================================

export const GetHubListQuerySchema = z.object({
  status: z.nativeEnum(HUB_STATUS).optional(),
  province: createSafeTextSchema(0, 100, 'Tỉnh/Thành phố').optional(),
  search: createSafeTextSchema(0, DELIVERY_CONSTRAINTS.MAX_SEARCH_TERM_LENGTH, 'Từ khóa tìm kiếm').optional(),
});

export type GetHubListQueryDTO = z.infer<typeof GetHubListQuerySchema>;

export interface HubItemDTO {
  id: string;
  code: string;
  name: string;
  address: string;
  province: string;
  district: string;
  ward: string | null;
  phone: string | null;
  status: HubStatus;
  createdAt: Date;
  updatedAt: Date;
}

// =============================================================================
// UC25: TẠO MỚI BƯU CỤC
// =============================================================================

export const CreateHubInputSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'Mã bưu cục phải có ít nhất 3 ký tự')
    .max(50, 'Mã bưu cục không vượt quá 50 ký tự')
    .regex(/^[A-Z0-9-]+$/, 'Mã bưu cục chỉ được chứa chữ in hoa, số và dấu gạch ngang (-)'),

  name: createSafeTextSchema(3, 150, 'Tên bưu cục'),
  address: createSafeTextSchema(5, 255, 'Địa chỉ bưu cục'),
  province: createSafeTextSchema(2, 100, 'Tỉnh/Thành phố'),
  district: createSafeTextSchema(2, 100, 'Quận/Huyện'),
  ward: createSafeTextSchema(0, 100, 'Phường/Xã').nullable().optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => val === '' || HUB_PHONE_REGEX.test(val.replace(/[\s-]/g, '')), {
      message: 'Hotline phải là SĐT di động (10 số) hoặc số cố định Việt Nam (11 số bắt đầu bằng 02)',
    })
    .nullable()
    .optional(),
});

export type CreateHubInputDTO = z.infer<typeof CreateHubInputSchema>;

// =============================================================================
// UC26: CẬP NHẬT THÔNG TIN BƯU CỤC
// =============================================================================

export const UpdateHubInputSchema = z.object({
  id: z.string().trim().min(1, 'ID bưu cục không được để trống'),
  name: createSafeTextSchema(3, 150, 'Tên bưu cục').optional(),
  address: createSafeTextSchema(5, 255, 'Địa chỉ bưu cục').optional(),
  province: createSafeTextSchema(2, 100, 'Tỉnh/Thành phố').optional(),
  district: createSafeTextSchema(2, 100, 'Quận/Huyện').optional(),
  ward: createSafeTextSchema(0, 100, 'Phường/Xã').nullable().optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => val === '' || HUB_PHONE_REGEX.test(val.replace(/[\s-]/g, '')), {
      message: 'Hotline phải là SĐT di động (10 số) hoặc số cố định Việt Nam (11 số bắt đầu bằng 02)',
    })
    .nullable()
    .optional(),
});

export type UpdateHubInputDTO = z.infer<typeof UpdateHubInputSchema>;

// =============================================================================
// UC27: TẠM NGỪNG / KÍCH HOẠT BƯU CỤC
// =============================================================================

export const ToggleHubStatusInputSchema = z.object({
  id: z.string().trim().min(1, 'ID bưu cục không được để trống'),
  status: z.nativeEnum(HUB_STATUS),
});

export type ToggleHubStatusInputDTO = z.infer<typeof ToggleHubStatusInputSchema>;

// =============================================================================
// UC28: QUẢN LÝ TUYẾN GIAO HÀNG THEO BƯU CỤC (DELIVERY ZONES)
// =============================================================================

export const GetDeliveryZonesByHubQuerySchema = z.object({
  hubId: z.string().trim().min(1, 'ID bưu cục không được để trống'),
});

export type GetDeliveryZonesByHubQueryDTO = z.infer<typeof GetDeliveryZonesByHubQuerySchema>;

export const CreateDeliveryZoneInputSchema = z.object({
  hubId: z.string().trim().min(1, 'ID bưu cục không được để trống'),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'Mã tuyến phải có ít nhất 3 ký tự')
    .max(50, 'Mã tuyến không vượt quá 50 ký tự')
    .regex(/^[A-Z0-9-]+$/, 'Mã tuyến chỉ được chứa chữ in hoa, số và dấu gạch ngang (-)'),
  name: createSafeTextSchema(3, 100, 'Tên tuyến giao'),
  district: createSafeTextSchema(2, 100, 'Quận/Huyện'),
  ward: createSafeTextSchema(0, 100, 'Phường/Xã').nullable().optional(),
  description: createSafeTextSchema(0, DELIVERY_CONSTRAINTS.MAX_NOTES_LENGTH, 'Mô tả tuyến').nullable().optional(),
});

export type CreateDeliveryZoneInputDTO = z.infer<typeof CreateDeliveryZoneInputSchema>;

export interface DeliveryZoneItemDTO {
  id: string;
  hubId: string;
  code: string;
  name: string;
  district: string;
  ward: string | null;
  description: string | null;
}
