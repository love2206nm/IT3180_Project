'use client';

/**
 * @file hub-form-dialog.tsx
 * @description Hộp thoại (Modal) Tạo mới và Cập nhật thông tin Bưu cục (UC25, UC26).
 * @module presentation/components/hubs
 */

import React, { useState, useEffect } from 'react';
import { Building2, Loader2, Save } from 'lucide-react';
import { Dialog } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import type { CreateHubInputDTO, UpdateHubInputDTO, HubItemDTO } from '../../../application/dtos/hub.dto';

export interface HubFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  hub?: HubItemDTO | null;
  onSubmitCreate: (input: CreateHubInputDTO) => Promise<void>;
  onSubmitUpdate: (input: UpdateHubInputDTO) => Promise<void>;
  isPending?: boolean;
}

export const HubFormDialog: React.FC<HubFormDialogProps> = ({
  isOpen,
  onClose,
  hub,
  onSubmitCreate,
  onSubmitUpdate,
  isPending = false,
}) => {
  const isEditing = Boolean(hub);

  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [province, setProvince] = useState<string>('');
  const [district, setDistrict] = useState<string>('');
  const [ward, setWard] = useState<string>('');
  const [phone, setPhone] = useState<string>('');

  useEffect(() => {
    if (hub) {
      setCode(hub.code);
      setName(hub.name);
      setAddress(hub.address);
      setProvince(hub.province);
      setDistrict(hub.district);
      setWard(hub.ward ?? '');
      setPhone(hub.phone ?? '');
    } else {
      setCode('');
      setName('');
      setAddress('');
      setProvince('');
      setDistrict('');
      setWard('');
      setPhone('');
    }
  }, [hub, isOpen]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    if (isEditing && hub) {
      await onSubmitUpdate({
        id: hub.id,
        name: name.trim(),
        address: address.trim(),
        province: province.trim(),
        district: district.trim(),
        ward: ward.trim() || null,
        phone: phone.trim() || null,
      });
    } else {
      await onSubmitCreate({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        address: address.trim(),
        province: province.trim(),
        district: district.trim(),
        ward: ward.trim() || null,
        phone: phone.trim() || null,
      });
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Cập nhật bưu cục: ${hub?.code}` : 'Tạo mới bưu cục'}
      description={
        isEditing
          ? 'Chỉnh sửa tên trạm, địa chỉ hành chính và hotline. Mã bưu cục là cố định không thể thay đổi.'
          : 'Khởi tạo một trạm giao nhận mới trong mạng lưới DeliveryHub.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mã bưu cục <span className="text-rose-500">*</span>
            </label>
            <Input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VD: HUB-DAD-01"
              required
              disabled={isPending || isEditing}
            />
            {isEditing && (
              <p className="text-[11px] text-slate-400 mt-1">Mã bưu cục cố định sau khi tạo.</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hotline liên hệ
            </label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="02437689999 hoặc 0912345678"
              disabled={isPending}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tên bưu cục <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Trạm Giao Nhận Hải Châu - Đà Nẵng"
            required
            disabled={isPending}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Địa chỉ chi tiết <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Số 150 Nguyễn Văn Linh"
            required
            disabled={isPending}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tỉnh / Thành phố <span className="text-rose-500">*</span>
            </label>
            <Input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Đà Nẵng"
              required
              disabled={isPending}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Quận / Huyện <span className="text-rose-500">*</span>
            </label>
            <Input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Hải Châu"
              required
              disabled={isPending}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phường / Xã
            </label>
            <Input
              type="text"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              placeholder="Nam Dương"
              disabled={isPending}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isPending}>
            Hủy bỏ
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                Đang lưu...
              </>
            ) : isEditing ? (
              <>
                <Save className="w-4 h-4 mr-1.5" />
                Lưu thay đổi
              </>
            ) : (
              <>
                <Building2 className="w-4 h-4 mr-1.5" />
                Tạo bưu cục
              </>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
