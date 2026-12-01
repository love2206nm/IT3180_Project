import React from 'react';
import { redirect } from 'next/navigation';
import { KiotHeader } from '../../presentation/components/layout/kiot-header';
import { getCurrentUserSession, getEffectiveHubId } from '../../presentation/actions/session.helper';
import { appContainer } from '../../infrastructure/di';
import { HUB_STATUS, USER_ROLE } from '../../domain';
import { isSuccess } from '../../application/interfaces';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUserSession();

  if (!session) {
    redirect('/login');
  }

  // Nếu là Shipper, chuyển sang giao diện chuyên biệt Mobile Web-App
  if (session.role === USER_ROLE.SHIPPER) {
    redirect('/shipper/deliveries');
  }

  const effectiveHubId = await getEffectiveHubId(session);
  const hubsRes = await appContainer.hubs.getHubList().execute(
    { status: HUB_STATUS.ACTIVE },
    session
  );
  const availableHubs = isSuccess(hubsRes)
    ? hubsRes.data.map((h) => ({ id: h.id, code: h.code, name: h.name }))
    : [];

  const matchedHub = effectiveHubId
    ? availableHubs.find((h) => String(h.id) === String(effectiveHubId))
    : undefined;

  const userProp = {
    username: session.username,
    role: session.role,
    hubId: effectiveHubId ? Number(effectiveHubId) : null,
    hubName: matchedHub
      ? `${matchedHub.code} - ${matchedHub.name}`
      : session.hubId
        ? `Bưu Cục #${session.hubId}`
        : 'Trung Tâm Toàn Quốc',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-slate-800">
      {/* Thanh Topbar ngang chuẩn KiotViet */}
      <KiotHeader
        user={userProp}
        availableHubs={session.role === USER_ROLE.ADMIN ? availableHubs : undefined}
        activeHubId={effectiveHubId}
      />

      {/* Vùng nội dung chính Full Width */}
      <main className="flex-1 w-full max-w-[1680px] mx-auto p-3 sm:p-4 lg:p-5">
        {children}
      </main>
    </div>
  );
}
