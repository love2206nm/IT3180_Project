'use client';

/**
 * @file zone-management-dialog.tsx
 * @description Hộp thoại Xem danh sách & Tạo mới Tuyến giao hàng theo Bưu cục (UC28).
 * @module presentation/components/hubs
 */

import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, PlusCircle, Loader2, AlertCircle } from 'lucide-react';
import { Dialog } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  getDeliveryZonesByHubAction,
  createDeliveryZoneAction,
} from '../../actions/hub.actions';
import { isSuccess, isFailure } from '../../../application/interfaces';
import type { DeliveryZoneItemDTO } from '../../../application/dtos/hub.dto';

export interface ZoneManagementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  hubId: string | null;
  hubName?: string;
  onZoneCreated?: (zone: DeliveryZoneItemDTO) => void;
}

export const ZoneManagementDialog: React.FC<ZoneManagementDialogProps> = ({
  isOpen,
  onClose,
  hubId,
  hubName,
  onZoneCreated,
}) => {
  const [zones, setZones] = useState<DeliveryZoneItemDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [district, setDistrict] = useState<string>('');
  const [ward, setWard] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  const loadZones = useCallback(async () => {
    if (!hubId) return;
    setIsLoading(true);
    setErrorMsg(null);
    const res = await getDeliveryZonesByHubAction({ hubId });
    if (isSuccess(res)) {
      setZones(res.data);
    } else if (isFailure(res)) {
      setErrorMsg(res.error);
    }
    setIsLoading(false);
  }, [hubId]);

  useEffect(() => {
    if (isOpen && hubId) {
      loadZones();
      setCode('');
      setName('');
      setDistrict('');
      setWard('');
      setDescription('');
    }
  }, [isOpen, hubId, loadZones]);

  const handleCreateZone = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!hubId) return;

    setIsCreating(true);
    setErrorMsg(null);

    const res = await createDeliveryZoneAction({
      hubId,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      district: district.trim(),
      ward: ward.trim() || null,
      description: description.trim() || null,
    });

    if (isSuccess(res)) {
      setZones((prev) => [...prev, res.data]);
      setCode('');
      setName('');
      setDistrict('');
      setWard('');
      setDescription('');
      onZoneCreated?.(res.data);
    } else if (isFailure(res)) {
      setErrorMsg(res.error);
    }

    setIsCreating(false);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Tuyến giao hàng: ${hubName || `Bưu cục #${hubId ?? ''}`}`}
      description="Xem danh sách tuyến địa bàn hiện có hoặc tạo tuyến mới trực thuộc bưu cục này."
      size="lg"
    >
      <div className="space-y-4">
        {errorMsg && (
          <div className="p-2.5 rounded border border-rose-200 bg-rose-50 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Danh sách tuyến hiện có */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
            <span>Danh sách tuyến đang quản lý ({zones.length})</span>
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />}
          </div>
          {zones.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500">
              Bưu cục này chưa có tuyến giao hàng nào. Hãy thêm tuyến ở biểu mẫu bên dưới.
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
              {zones.map((z) => (
                <div key={z.id} className="px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div>
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <span className="font-mono text-[11px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
                        {z.code}
                      </span>
                      <span>{z.name}</span>
                    </div>
                    {z.description && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{z.description}</p>
                    )}
                  </div>
                  <div className="text-right text-[11px] text-slate-600 flex items-center gap-1 shrink-0">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{z.ward ? `${z.ward}, ` : ''}{z.district}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form tạo tuyến mới */}
        <form onSubmit={handleCreateZone} className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50 space-y-3">
          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4 text-[#16A34A]" />
            <span>Thêm tuyến giao mới cho bưu cục</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Mã tuyến <span className="text-rose-500">*</span>
              </label>
              <Input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="VD: ZONE-HC-01"
                required
                disabled={isCreating}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Tên tuyến giao <span className="text-rose-500">*</span>
              </label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tuyến Nguyễn Văn Linh"
                required
                disabled={isCreating}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Quận / Huyện <span className="text-rose-500">*</span>
              </label>
              <Input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Hải Châu"
                required
                disabled={isCreating}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Phường / Xã
              </label>
              <Input
                type="text"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="Nam Dương"
                disabled={isCreating}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Mô tả phạm vi tuyến
            </label>
            <Input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Các trục đường chính thuộc khu vực..."
              disabled={isCreating}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isCreating}>
              Đóng
            </Button>
            <Button type="submit" size="sm" disabled={isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Đang tạo...
                </>
              ) : (
                <>
                  <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                  Tạo tuyến giao
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
};
