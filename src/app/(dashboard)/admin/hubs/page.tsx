'use client';

/**
 * @file page.tsx (admin/hubs)
 * @description Màn hình Quản trị Mạng lưới Bưu cục & Tuyến giao (UC24 - UC28).
 * Chỉ dành riêng cho ADMIN; hỗ trợ tạo mới, cập nhật, tạm ngừng/kích hoạt và quản lý tuyến giao từng trạm.
 * @module app/(dashboard)/admin/hubs
 */

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Building2,
  ArrowLeft,
  PlusCircle,
  Search,
  Edit,
  Power,
  MapPin,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../../../presentation/components/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../../../presentation/components/ui/table';
import { HubFormDialog } from '../../../../presentation/components/hubs/hub-form-dialog';
import { ZoneManagementDialog } from '../../../../presentation/components/hubs/zone-management-dialog';
import { HUB_STATUS, type HubStatus } from '../../../../domain/constants/hub-status.constant';
import { USER_ROLE } from '../../../../domain/constants/roles.constant';
import { useServerAction } from '../../../../presentation/hooks/use-server-action';
import { getCurrentUserAction } from '../../../../presentation/actions/auth.actions';
import {
  getHubListAction,
  createHubAction,
  updateHubAction,
  toggleHubStatusAction,
} from '../../../../presentation/actions/hub.actions';
import { isSuccess, isFailure } from '../../../../application/interfaces';
import type { CreateHubInputDTO, UpdateHubInputDTO, HubItemDTO } from '../../../../application/dtos/hub.dto';

export default function AdminHubsManagementPage() {
  const [hubs, setHubs] = useState<HubItemDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isForbidden, setIsForbidden] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [selectedHub, setSelectedHub] = useState<HubItemDTO | null>(null);

  const [zoneModalHub, setZoneModalHub] = useState<HubItemDTO | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadHubs = useCallback(async () => {
    setIsLoading(true);
    const userRes = await getCurrentUserAction();
    if (isSuccess(userRes) && userRes.data.role !== USER_ROLE.ADMIN) {
      setIsForbidden(true);
      setIsLoading(false);
      return;
    }

    const res = await getHubListAction({
      status: statusFilter ? (statusFilter as HubStatus) : undefined,
      search: searchTerm.trim() || undefined,
    });

    if (isSuccess(res)) {
      setHubs(res.data);
      setIsForbidden(false);
    } else if (isFailure(res)) {
      setNotification({ type: 'error', message: res.error });
    }
    setIsLoading(false);
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    loadHubs();
  }, [loadHubs]);

  const { execute: executeCreate, isPending: isCreating } = useServerAction(createHubAction, {
    onSuccess: (data) => {
      setIsFormOpen(false);
      setNotification({
        type: 'success',
        message: `Đã tạo bưu cục [${data.code}] ${data.name} thành công!`,
      });
      loadHubs();
    },
    onError: (err) => {
      setNotification({ type: 'error', message: err });
    },
  });

  const { execute: executeUpdate, isPending: isUpdating } = useServerAction(updateHubAction, {
    onSuccess: (data) => {
      setIsFormOpen(false);
      setSelectedHub(null);
      setNotification({
        type: 'success',
        message: `Đã cập nhật thông tin bưu cục [${data.code}] thành công!`,
      });
      loadHubs();
    },
    onError: (err) => {
      setNotification({ type: 'error', message: err });
    },
  });

  const { execute: executeToggle, isPending: isToggling } = useServerAction(toggleHubStatusAction, {
    onSuccess: (data) => {
      setNotification({ type: 'success', message: data.message });
      loadHubs();
    },
    onError: (err) => {
      setNotification({ type: 'error', message: err });
    },
  });

  const handleOpenCreate = (): void => {
    setSelectedHub(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (hub: HubItemDTO): void => {
    setSelectedHub(hub);
    setIsFormOpen(true);
  };

  const handleToggleStatus = async (hub: HubItemDTO): Promise<void> => {
    const isDeactivating = hub.status === HUB_STATUS.ACTIVE;
    const nextStatus = isDeactivating ? HUB_STATUS.INACTIVE : HUB_STATUS.ACTIVE;
    const msg = isDeactivating
      ? `Xác nhận tạm ngừng hoạt động bưu cục [${hub.code}] ${hub.name}?`
      : `Xác nhận kích hoạt lại bưu cục [${hub.code}] ${hub.name}?`;

    if (window.confirm(msg)) {
      await executeToggle({ id: hub.id, status: nextStatus });
    }
  };

  const handleSubmitCreate = async (input: CreateHubInputDTO): Promise<void> => {
    await executeCreate(input);
  };

  const handleSubmitUpdate = async (input: UpdateHubInputDTO): Promise<void> => {
    await executeUpdate(input);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 rounded border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/hub/dashboard">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#0066CC]" />
              Quản Lý Mạng Lưới Bưu Cục
            </h1>
            <p className="text-xs text-slate-500">
              Khởi tạo bưu cục mới, cập nhật thông tin trạm, tạm ngừng và quản lý tuyến giao từng bưu cục
            </p>
          </div>
        </div>

        {!isForbidden && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 rounded bg-[#16A34A] hover:bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Tạo bưu cục mới</span>
          </button>
        )}
      </div>

      {notification && (
        <div
          className={`p-3 rounded border text-xs flex items-center justify-between ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-700 font-semibold px-2"
          >
            Đóng
          </button>
        </div>
      )}

      {isForbidden ? (
        <div className="bg-white border border-rose-200 rounded-lg p-10 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Không có quyền truy cập</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Chức năng Quản lý Mạng lưới Bưu cục chỉ dành riêng cho Quản trị viên (Admin).
          </p>
          <Link href="/hub/dashboard">
            <Button variant="outline" size="sm">Quay lại Bảng điều khiển</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Thanh lọc & tìm kiếm */}
          <div className="bg-white p-3 rounded border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm theo mã trạm, tên bưu cục, quận/huyện, tỉnh/thành..."
                className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-300 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0066CC] focus:bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-2.5 text-xs bg-white border border-slate-300 rounded text-slate-700"
            >
              <option value="">Tất cả trạng thái</option>
              <option value={HUB_STATUS.ACTIVE}>Đang hoạt động (ACTIVE)</option>
              <option value={HUB_STATUS.INACTIVE}>Tạm ngừng (INACTIVE)</option>
            </select>

            <Button variant="outline" size="sm" onClick={loadHubs} disabled={isLoading}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
              Làm mới
            </Button>
          </div>

          {/* Bảng danh sách bưu cục */}
          <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-xs">Mã Bưu Cục</TableHead>
                  <TableHead className="text-xs">Tên Bưu Cục</TableHead>
                  <TableHead className="text-xs">Khu Vực</TableHead>
                  <TableHead className="text-xs">Địa Chỉ & Hotline</TableHead>
                  <TableHead className="text-xs text-center">Trạng Thái</TableHead>
                  <TableHead className="text-xs text-right">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-xs text-slate-400">
                      Đang tải danh sách bưu cục...
                    </TableCell>
                  </TableRow>
                ) : hubs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-xs text-slate-500">
                      Không tìm thấy bưu cục nào phù hợp.
                    </TableCell>
                  </TableRow>
                ) : (
                  hubs.map((hub) => {
                    const isActive = hub.status === HUB_STATUS.ACTIVE;
                    return (
                      <TableRow key={hub.id} className="text-xs hover:bg-slate-50/70">
                        <TableCell className="font-mono font-bold text-[#0066CC]">
                          {hub.code}
                        </TableCell>
                        <TableCell className="font-semibold text-slate-900">
                          {hub.name}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {hub.ward ? `${hub.ward}, ` : ''}{hub.district}, {hub.province}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          <div>{hub.address}</div>
                          {hub.phone && (
                            <div className="text-[11px] font-mono text-slate-400">{hub.phone}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {isActive ? 'Hoạt động' : 'Tạm ngừng'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setZoneModalHub(hub)}
                              title="Quản lý tuyến giao của bưu cục"
                            >
                              <MapPin className="w-3.5 h-3.5 mr-1 text-blue-600" />
                              Tuyến giao
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEdit(hub)}
                              title="Chỉnh sửa thông tin bưu cục"
                            >
                              <Edit className="w-3.5 h-3.5 text-slate-600" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleStatus(hub)}
                              disabled={isToggling}
                              title={isActive ? 'Tạm ngừng bưu cục' : 'Kích hoạt lại bưu cục'}
                            >
                              <Power className={`w-3.5 h-3.5 ${isActive ? 'text-rose-600' : 'text-emerald-600'}`} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <HubFormDialog
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedHub(null);
        }}
        hub={selectedHub}
        onSubmitCreate={handleSubmitCreate}
        onSubmitUpdate={handleSubmitUpdate}
        isPending={isCreating || isUpdating}
      />

      <ZoneManagementDialog
        isOpen={Boolean(zoneModalHub)}
        onClose={() => setZoneModalHub(null)}
        hubId={zoneModalHub?.id ?? null}
        hubName={zoneModalHub ? `[${zoneModalHub.code}] ${zoneModalHub.name}` : undefined}
      />
    </div>
  );
}
