/**
 * @file hub_use_cases.test.ts
 * @description Unit Tests cho các Use Cases Quản lý Bưu cục & Tuyến giao (UC24 - UC28 / F07).
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  GetHubListUseCase,
  CreateHubUseCase,
  UpdateHubUseCase,
  ToggleHubStatusUseCase,
  GetDeliveryZonesByHubUseCase,
  CreateDeliveryZoneUseCase,
} from '../../src/application/use-cases/hubs';
import { CreateStaffUseCase } from '../../src/application/use-cases/staff';
import { CreateOrderUseCase } from '../../src/application/use-cases/orders';
import {
  InMemoryUserRepository,
  InMemoryHubRepository,
  InMemoryOrderRepository,
  InMemoryDeliveryZoneRepository,
  InMemoryCODSettlementRepository,
  MockPasswordHasherService,
} from './mocks/in-memory-repositories';
import { Hub } from '../../src/domain/entities/hub.entity';
import { Order } from '../../src/domain/entities/order.entity';
import { CODSettlement, CODSettlementDetail } from '../../src/domain/entities/cod-settlement.entity';
import { TrackingCode } from '../../src/domain/value-objects/tracking-code.vo';
import { PhoneNumber } from '../../src/domain/value-objects/phone-number.vo';
import { Address } from '../../src/domain/value-objects/address.vo';
import { Money } from '../../src/domain/value-objects/money.vo';
import { PackageDimensions } from '../../src/domain/value-objects/package-dimensions.vo';
import { HUB_STATUS } from '../../src/domain/constants/hub-status.constant';
import { ORDER_STATUS } from '../../src/domain/constants/order-status.constant';
import { PAYMENT_BY } from '../../src/domain/constants/payment.constant';
import { COD_SETTLEMENT_STATUS } from '../../src/domain/constants/cod-status.constant';
import { USER_ROLE } from '../../src/domain/constants/roles.constant';
import type { SecurityContext } from '../../src/application/interfaces/security-context.interface';

describe('Application Layer: Hub & Zone Management Use Cases (UC24 - UC28)', () => {
  let userRepo: InMemoryUserRepository;
  let hubRepo: InMemoryHubRepository;
  let orderRepo: InMemoryOrderRepository;
  let zoneRepo: InMemoryDeliveryZoneRepository;
  let codRepo: InMemoryCODSettlementRepository;
  let passwordHasher: MockPasswordHasherService;

  const adminCtx: SecurityContext = {
    userId: 'admin-01',
    username: 'admin',
    role: USER_ROLE.ADMIN,
    hubId: null,
  };

  const managerCtx: SecurityContext = {
    userId: 'mgr-01',
    username: 'manager.cg',
    role: USER_ROLE.HUB_MANAGER,
    hubId: 'hub-01',
  };

  const staffCtx: SecurityContext = {
    userId: 'staff-01',
    username: 'staff.cg',
    role: USER_ROLE.HUB_STAFF,
    hubId: 'hub-01',
  };

  beforeEach(async () => {
    userRepo = new InMemoryUserRepository();
    hubRepo = new InMemoryHubRepository();
    orderRepo = new InMemoryOrderRepository();
    zoneRepo = new InMemoryDeliveryZoneRepository();
    codRepo = new InMemoryCODSettlementRepository();
    passwordHasher = new MockPasswordHasherService();

    await hubRepo.save(
      new Hub({
        id: 'hub-01',
        code: 'HUB-HAN-01',
        name: 'Trạm Cầu Giấy',
        address: '144 Xuân Thủy',
        province: 'Hà Nội',
        district: 'Cầu Giấy',
        ward: 'Dịch Vọng Hậu',
        phone: PhoneNumber.create('02437689999'),
        status: HUB_STATUS.ACTIVE,
      })
    );

    await hubRepo.save(
      new Hub({
        id: 'hub-02',
        code: 'HUB-SGN-01',
        name: 'Trạm Bến Nghé',
        address: '2 Nguyễn Bỉnh Khiêm',
        province: 'Hồ Chí Minh',
        district: 'Quận 1',
        ward: 'Bến Nghé',
        phone: PhoneNumber.create('02838291111'),
        status: HUB_STATUS.INACTIVE,
      })
    );
  });

  describe('UC24: GetHubListUseCase', () => {
    it('[TC-07.01.01] returns filtered hubs for Admin by status and search keyword', async () => {
      const uc = new GetHubListUseCase(hubRepo);
      const allRes = await uc.execute({}, adminCtx);
      assert.equal(allRes.success, true);
      if (allRes.success) {
        assert.equal(allRes.data.length, 2);
      }

      const activeRes = await uc.execute({ status: HUB_STATUS.ACTIVE, search: 'Cầu Giấy' }, adminCtx);
      assert.equal(activeRes.success, true);
      if (activeRes.success) {
        assert.equal(activeRes.data.length, 1);
        assert.equal(activeRes.data[0].code, 'HUB-HAN-01');
      }
    });

    it('[TC-07.01.02] rejects unauthenticated request (Fail-Closed) and isolates non-Admin hub', async () => {
      const uc = new GetHubListUseCase(hubRepo);
      const unauth = await uc.execute({}, undefined);
      assert.equal(unauth.success, false);

      const mgrRes = await uc.execute({}, managerCtx);
      assert.equal(mgrRes.success, true);
      if (mgrRes.success) {
        assert.equal(mgrRes.data.length, 1);
        assert.equal(mgrRes.data[0].id, 'hub-01');
      }
    });
  });

  describe('UC25: CreateHubUseCase', () => {
    it('[TC-07.02.01] allows Admin to create new hub with normalized uppercase code', async () => {
      const uc = new CreateHubUseCase(hubRepo);
      const res = await uc.execute(
        {
          code: 'hub-dad-01',
          name: 'Trạm Hải Châu - Đà Nẵng',
          address: '150 Nguyễn Văn Linh',
          province: 'Đà Nẵng',
          district: 'Hải Châu',
          ward: 'Nam Dương',
          phone: '02363888999',
        },
        adminCtx
      );

      assert.equal(res.success, true);
      if (res.success) {
        assert.equal(res.data.code, 'HUB-DAD-01');
        assert.equal(res.data.status, HUB_STATUS.ACTIVE);
      }
    });

    it('[TC-07.02.02] rejects duplicate hub code and blocks Hub Manager from creating hub', async () => {
      const uc = new CreateHubUseCase(hubRepo);

      const dupRes = await uc.execute(
        {
          code: 'HUB-HAN-01',
          name: 'Trạm Trùng Mã',
          address: '10 Cầu Giấy',
          province: 'Hà Nội',
          district: 'Cầu Giấy',
        },
        adminCtx
      );
      assert.equal(dupRes.success, false);

      const rbacRes = await uc.execute(
        {
          code: 'HUB-NEW-01',
          name: 'Trạm Mới',
          address: '10 Cầu Giấy',
          province: 'Hà Nội',
          district: 'Cầu Giấy',
        },
        managerCtx
      );
      assert.equal(rbacRes.success, false);
    });
  });

  describe('UC26: UpdateHubUseCase', () => {
    it('[TC-07.03.01] allows Admin to update hub details while keeping code immutable', async () => {
      const uc = new UpdateHubUseCase(hubRepo);
      const res = await uc.execute(
        {
          id: 'hub-01',
          name: 'Trạm Cầu Giấy (Mới)',
          address: '200 Xuân Thủy',
          phone: '0912345678',
        },
        adminCtx
      );

      assert.equal(res.success, true);
      if (res.success) {
        assert.equal(res.data.code, 'HUB-HAN-01');
        assert.equal(res.data.name, 'Trạm Cầu Giấy (Mới)');
        assert.equal(res.data.phone, '0912345678');
      }
    });
  });

  describe('UC27: ToggleHubStatusUseCase & Inactive Hub Guard', () => {
    it('[TC-07.04.01] toggles clean hub between INACTIVE and ACTIVE', async () => {
      const uc = new ToggleHubStatusUseCase(hubRepo, orderRepo, codRepo);

      const offRes = await uc.execute({ id: 'hub-01', status: HUB_STATUS.INACTIVE }, adminCtx);
      assert.equal(offRes.success, true);
      if (offRes.success) assert.equal(offRes.data.status, HUB_STATUS.INACTIVE);

      const onRes = await uc.execute({ id: 'hub-01', status: HUB_STATUS.ACTIVE }, adminCtx);
      assert.equal(onRes.success, true);
      if (onRes.success) assert.equal(onRes.data.status, HUB_STATUS.ACTIVE);
    });

    it('[TC-07.04.02] blocks deactivating hub with active orders or pending COD settlements', async () => {
      const uc = new ToggleHubStatusUseCase(hubRepo, orderRepo, codRepo);

      // Tạo đơn hàng đang AT_HUB tại hub-01
      await orderRepo.save(
        new Order({
          id: 'ord-01',
          trackingCode: TrackingCode.generate(),
          currentHubId: 'hub-01',
          senderName: 'Shop A',
          senderPhone: PhoneNumber.create('0911111111'),
          senderAddress: 'Hà Nội',
          receiverName: 'Khách B',
          receiverPhone: PhoneNumber.create('0922222222'),
          receiverAddress: Address.create({ street: '1 Xuân Thủy', province: 'Hà Nội', district: 'Cầu Giấy' }),
          dimensions: PackageDimensions.create(10, 10, 10, 500),
          codAmount: Money.fromNumber(100000),
          shippingFee: Money.fromNumber(20000),
          paymentBy: PAYMENT_BY.RECEIVER,
          currentStatus: ORDER_STATUS.AT_HUB,
        })
      );

      const blockedByOrder = await uc.execute({ id: 'hub-01', status: HUB_STATUS.INACTIVE }, adminCtx);
      assert.equal(blockedByOrder.success, false);

      // Tạo phiên COD PENDING tại hub-02 (nếu hub-02 đang ACTIVE)
      await uc.execute({ id: 'hub-02', status: HUB_STATUS.ACTIVE }, adminCtx);
      await codRepo.save(
        new CODSettlement({
          id: 'set-01',
          settlementCode: 'COD-20261201-01',
          hubId: 'hub-02',
          shipperId: 'ship-01',
          totalCodAmount: Money.fromNumber(200000),
          totalOrdersCount: 1,
          status: COD_SETTLEMENT_STATUS.PENDING,
          details: [new CODSettlementDetail({ orderId: 'ord-99', codCollected: Money.fromNumber(200000) })],
        })
      );

      const blockedByCod = await uc.execute({ id: 'hub-02', status: HUB_STATUS.INACTIVE }, adminCtx);
      assert.equal(blockedByCod.success, false);
    });

    it('[TC-07.04.03] blocks creating staff or order into INACTIVE hub', async () => {
      const createStaffUc = new CreateStaffUseCase(userRepo, hubRepo, passwordHasher);
      const staffRes = await createStaffUc.execute(
        {
          username: 'staff.sgn',
          password: 'Password@123',
          fullName: 'Nhân Viên SGN',
          email: 'staff.sgn@deliveryhub.vn',
          phone: '0933333333',
          role: USER_ROLE.HUB_STAFF,
          hubId: 'hub-02', // INACTIVE
        },
        adminCtx
      );
      assert.equal(staffRes.success, false);

      const createOrderUc = new CreateOrderUseCase(orderRepo, hubRepo);
      const orderRes = await createOrderUc.execute(
        {
          currentHubId: 'hub-02', // INACTIVE
          senderName: 'Shop A',
          senderPhone: '0911111111',
          senderAddress: '10 Nguyễn Huệ',
          receiverName: 'Khách B',
          receiverPhone: '0922222222',
          receiverAddress: '20 Lê Lợi',
          receiverProvince: 'Hồ Chí Minh',
          receiverDistrict: 'Quận 1',
          weightGram: 500,
          lengthCm: 10,
          widthCm: 10,
          heightCm: 5,
          codAmount: 0,
          paymentBy: PAYMENT_BY.SENDER,
        },
        adminCtx
      );
      assert.equal(orderRes.success, false);
    });
  });

  describe('UC28: DeliveryZone Management per Hub', () => {
    it('[TC-07.05.01] creates and lists delivery zones for a Hub', async () => {
      const createZoneUc = new CreateDeliveryZoneUseCase(zoneRepo, hubRepo);
      const listZonesUc = new GetDeliveryZonesByHubUseCase(zoneRepo, hubRepo);

      const created = await createZoneUc.execute(
        {
          hubId: 'hub-01',
          code: 'zone-cg-03',
          name: 'Tuyến Nghĩa Tân',
          district: 'Cầu Giấy',
          ward: 'Nghĩa Tân',
          description: 'Khu vực Hoàng Quốc Việt',
        },
        managerCtx
      );
      assert.equal(created.success, true);
      if (created.success) {
        assert.equal(created.data.code, 'ZONE-CG-03');
      }

      const listed = await listZonesUc.execute({ hubId: 'hub-01' }, managerCtx);
      assert.equal(listed.success, true);
      if (listed.success) {
        assert.equal(listed.data.length, 1);
      }
    });

    it('[TC-07.05.02] blocks Hub Manager from other hub and blocks duplicate zone code or staff role', async () => {
      const createZoneUc = new CreateDeliveryZoneUseCase(zoneRepo, hubRepo);

      const otherHubRes = await createZoneUc.execute(
        {
          hubId: 'hub-02',
          code: 'ZONE-Q1-01',
          name: 'Tuyến Q1',
          district: 'Quận 1',
        },
        managerCtx
      );
      assert.equal(otherHubRes.success, false);

      const staffDenied = await createZoneUc.execute(
        {
          hubId: 'hub-01',
          code: 'ZONE-CG-04',
          name: 'Tuyến 4',
          district: 'Cầu Giấy',
        },
        staffCtx
      );
      assert.equal(staffDenied.success, false);

      await createZoneUc.execute(
        {
          hubId: 'hub-01',
          code: 'ZONE-DUP-01',
          name: 'Tuyến A',
          district: 'Cầu Giấy',
        },
        adminCtx
      );
      const dupRes = await createZoneUc.execute(
        {
          hubId: 'hub-01',
          code: 'ZONE-DUP-01',
          name: 'Tuyến B',
          district: 'Cầu Giấy',
        },
        adminCtx
      );
      assert.equal(dupRes.success, false);
    });
  });
});
