import React from 'react';
import { redirect } from 'next/navigation';
import { Header } from '../../presentation/components/layout/header';
import { ShipperBottomNav } from '../../presentation/components/layout/shipper-bottom-nav';
import { getCurrentUserSession } from '../../presentation/actions/session.helper';
import { appContainer } from '../../infrastructure/di';
import { HUB_STATUS } from '../../domain';
import { isSuccess } from '../../application/interfaces';

export default async function ShipperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUserSession();

  if (!session) {
    redirect('/login');
  }

  let resolvedHubName = session.hubId ? `Bưu Cục #${session.hubId}` : undefined;
  if (session.hubId) {
    const hubsRes = await appContainer.hubs.getHubList().execute(
      { status: HUB_STATUS.ACTIVE },
      session
    );
    if (isSuccess(hubsRes)) {
      const matched = hubsRes.data.find((h) => String(h.id) === String(session.hubId));
      if (matched) {
        resolvedHubName = `${matched.code} - ${matched.name}`;
      }
    }
  }

  const userProp = {
    username: session.username,
    role: session.role,
    hubName: resolvedHubName,
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 max-w-md mx-auto relative shadow-xl border-x border-slate-200">
      <Header user={userProp} />
      <main className="flex-1 p-3 pb-20 overflow-y-auto">
        {children}
      </main>
      <ShipperBottomNav />
    </div>
  );
}

