'use server';

/**
 * @file hub.actions.ts
 * @description Server Actions cho phân hệ Quản lý Bưu cục, Tuyến giao & Bộ chọn Bưu cục Admin (UC24 - UC28).
 * @module presentation/actions/hub.actions
 */

import { HUB_STATUS, USER_ROLE, type HubStatus } from '../../domain';
import {
  GetHubListQuerySchema,
  CreateHubInputSchema,
  UpdateHubInputSchema,
  ToggleHubStatusInputSchema,
  GetDeliveryZonesByHubQuerySchema,
  CreateDeliveryZoneInputSchema,
  type GetHubListQueryDTO,
  type HubItemDTO,
  type CreateHubInputDTO,
  type UpdateHubInputDTO,
  type ToggleHubStatusInputDTO,
  type GetDeliveryZonesByHubQueryDTO,
  type CreateDeliveryZoneInputDTO,
  type DeliveryZoneItemDTO,
} from '../../application/dtos/hub.dto';
import type { Result } from '../../application/interfaces';
import { failure, success, isFailure } from '../../application/interfaces';
import { appContainer } from '../../infrastructure/di';
import {
  requireAuth,
  setAdminActiveHubCookie,
} from './session.helper';
import { parseActionInput } from './form-parser.helper';
import { formatZodFailure, safeRevalidatePath } from './action-utils.helper';

const ADMIN_ONLY_ROLES = [USER_ROLE.ADMIN];
const ZONE_MANAGEMENT_ROLES = [USER_ROLE.ADMIN, USER_ROLE.HUB_MANAGER];

/**
 * Server Action: Lấy danh sách bưu cục (UC24).
 *
 * @param {GetHubListQueryDTO} [query] Tiêu chí lọc bưu cục
 * @returns {Promise<Result<HubItemDTO[], string>>}
 */
export async function getHubListAction(
  query: GetHubListQueryDTO = {}
): Promise<Result<HubItemDTO[], string>> {
  try {
    const sessionRes = await requireAuth();
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const parsed = GetHubListQuerySchema.safeParse(query);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    return appContainer.hubs.getHubList().execute(parsed.data, sessionRes.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tải danh sách bưu cục';
    return failure(`Không thể tải danh sách bưu cục: ${message}`);
  }
}

/**
 * Server Action: Tạo mới bưu cục (UC25 - Chỉ ADMIN).
 *
 * @param {CreateHubInputDTO | FormData} input Dữ liệu bưu cục mới
 * @returns {Promise<Result<HubItemDTO, string>>}
 */
export async function createHubAction(
  input: CreateHubInputDTO | FormData
): Promise<Result<HubItemDTO, string>> {
  try {
    const sessionRes = await requireAuth(ADMIN_ONLY_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const rawData = parseActionInput(input);
    const parsed = CreateHubInputSchema.safeParse(rawData);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const result = await appContainer.hubs.createHub().execute(parsed.data, sessionRes.data);
    if (result.success) {
      safeRevalidatePath('/admin/hubs');
      safeRevalidatePath('/', 'layout');
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tạo bưu cục mới';
    return failure(`Tạo bưu cục thất bại: ${message}`);
  }
}

/**
 * Server Action: Cập nhật thông tin bưu cục (UC26 - Chỉ ADMIN).
 *
 * @param {UpdateHubInputDTO | FormData} input Thông tin cập nhật
 * @returns {Promise<Result<HubItemDTO, string>>}
 */
export async function updateHubAction(
  input: UpdateHubInputDTO | FormData
): Promise<Result<HubItemDTO, string>> {
  try {
    const sessionRes = await requireAuth(ADMIN_ONLY_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const rawData = parseActionInput(input);
    const parsed = UpdateHubInputSchema.safeParse(rawData);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const result = await appContainer.hubs.updateHub().execute(parsed.data, sessionRes.data);
    if (result.success) {
      safeRevalidatePath('/admin/hubs');
      safeRevalidatePath('/', 'layout');
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi cập nhật bưu cục';
    return failure(`Cập nhật bưu cục thất bại: ${message}`);
  }
}

/**
 * Server Action: Tạm ngừng hoặc Kích hoạt lại bưu cục (UC27 - Chỉ ADMIN).
 *
 * @param {ToggleHubStatusInputDTO | FormData} input ID bưu cục và trạng thái mục tiêu
 * @returns {Promise<Result<{ id: string; status: HubStatus; message: string }, string>>}
 */
export async function toggleHubStatusAction(
  input: ToggleHubStatusInputDTO | FormData
): Promise<Result<{ id: string; status: HubStatus; message: string }, string>> {
  try {
    const sessionRes = await requireAuth(ADMIN_ONLY_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const rawData = parseActionInput(input);
    const parsed = ToggleHubStatusInputSchema.safeParse(rawData);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const result = await appContainer.hubs.toggleHubStatus().execute(parsed.data, sessionRes.data);
    if (isFailure(result)) {
      return result;
    }

    safeRevalidatePath('/admin/hubs');
    safeRevalidatePath('/', 'layout');

    return success({
      id: result.data.id,
      status: result.data.status,
      message:
        result.data.status === HUB_STATUS.ACTIVE
          ? 'Đã kích hoạt lại bưu cục thành công'
          : 'Đã tạm ngừng hoạt động bưu cục thành công',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi đổi trạng thái bưu cục';
    return failure(`Thay đổi trạng thái bưu cục thất bại: ${message}`);
  }
}

/**
 * Server Action: Lấy danh sách tuyến giao hàng thuộc một bưu cục (UC28).
 *
 * @param {GetDeliveryZonesByHubQueryDTO} query Chứa hubId cần truy vấn
 * @returns {Promise<Result<DeliveryZoneItemDTO[], string>>}
 */
export async function getDeliveryZonesByHubAction(
  query: GetDeliveryZonesByHubQueryDTO
): Promise<Result<DeliveryZoneItemDTO[], string>> {
  try {
    const sessionRes = await requireAuth(ZONE_MANAGEMENT_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const parsed = GetDeliveryZonesByHubQuerySchema.safeParse(query);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    return appContainer.hubs.getZonesByHub().execute(parsed.data, sessionRes.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tải danh sách tuyến giao';
    return failure(`Không thể tải danh sách tuyến giao: ${message}`);
  }
}

/**
 * Server Action: Tạo mới tuyến giao hàng thuộc một bưu cục (UC28).
 *
 * @param {CreateDeliveryZoneInputDTO | FormData} input Dữ liệu tạo tuyến mới
 * @returns {Promise<Result<DeliveryZoneItemDTO, string>>}
 */
export async function createDeliveryZoneAction(
  input: CreateDeliveryZoneInputDTO | FormData
): Promise<Result<DeliveryZoneItemDTO, string>> {
  try {
    const sessionRes = await requireAuth(ZONE_MANAGEMENT_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const rawData = parseActionInput(input);
    const parsed = CreateDeliveryZoneInputSchema.safeParse(rawData);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const result = await appContainer.hubs.createDeliveryZone().execute(parsed.data, sessionRes.data);
    if (result.success) {
      safeRevalidatePath('/admin/hubs');
      safeRevalidatePath('/hub/staff');
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tạo tuyến giao hàng';
    return failure(`Tạo tuyến giao hàng thất bại: ${message}`);
  }
}

/**
 * Server Action: Chuyển đổi Bưu cục đang thao tác riêng cho ADMIN (UC24).
 *
 * @param {string | null} hubId ID bưu cục muốn chọn, hoặc null để quay về chế độ Toàn quốc
 * @returns {Promise<Result<{ activeHubId: string | null }, string>>}
 */
export async function switchAdminActiveHubAction(
  hubId: string | null
): Promise<Result<{ activeHubId: string | null }, string>> {
  try {
    const sessionRes = await requireAuth(ADMIN_ONLY_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const normalized = hubId?.trim() || null;
    if (normalized) {
      const hub = await appContainer.hubRepository.findById(normalized);
      if (!hub) {
        return failure('Bưu cục được chọn không tồn tại trên hệ thống');
      }
    }

    await setAdminActiveHubCookie(normalized);
    safeRevalidatePath('/', 'layout');
    safeRevalidatePath('/hub/dashboard');
    safeRevalidatePath('/orders');
    safeRevalidatePath('/hub/staff');
    safeRevalidatePath('/hub/cod-settlements');
    safeRevalidatePath('/shipments/inbound');
    safeRevalidatePath('/shipments/dispatch');
    safeRevalidatePath('/shipments/returns');

    return success({ activeHubId: normalized });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi chuyển bưu cục thao tác';
    return failure(`Chuyển bưu cục thất bại: ${message}`);
  }
}
