import type {
  Apartment,
  ApartmentImage,
  Booking,
  ContactRequest,
  PlatformSettings,
  Profile,
  RoomRecord,
  AdminLog,
  Payment,
} from '../types/database';

const DB_KEY = 'sakany_demo_db_v1';
const SESSION_KEY = 'sakany_demo_session_v1';

interface DemoAccount {
  id: string;
  email: string;
  password: string;
}

interface DemoDb {
  accounts: DemoAccount[];
  profiles: Profile[];
  apartments: Apartment[];
  apartment_images: ApartmentImage[];
  rooms: RoomRecord[];
  beds: Record<string, unknown>[];
  contact_requests: ContactRequest[];
  bookings: Booking[];
  payments: Payment[];
  admin_logs: AdminLog[];
  platform_settings: PlatformSettings[];
  counters: {
    owner: number;
    student: number;
    apartment: number;
    request: number;
    booking: number;
    payment: number;
  };
}

export const DEMO_ACCOUNTS = [
  {
    role: 'student' as const,
    label: 'حساب طالب تجريبي',
    name: 'أحمد محمود حسن',
    email: 'student@sakany.eg',
    password: 'Sakany123!',
    code: 'STU-001',
  },
  {
    role: 'owner' as const,
    label: 'حساب مالك / تاجر تجريبي',
    name: 'محمد طارق السيد',
    email: 'owner@sakany.eg',
    password: 'Sakany123!',
    code: 'OWN-001',
  },
  {
    role: 'super_admin' as const,
    label: 'حساب الإدارة العليا (Admin)',
    name: 'إدارة سَكَني',
    email: 'admin@sakany.eg',
    password: 'Sakany123!',
    code: 'ADM-001',
  },
];

function createInitialDb(): DemoDb {
  const now = new Date().toISOString();
  const earlier = new Date(Date.now() - 86400000 * 3).toISOString();
  const studentId = '11111111-1111-4111-8111-111111111111';
  const ownerId = '22222222-2222-4222-8222-222222222222';
  const adminId = '33333333-3333-4333-8333-333333333333';
  const apt1Id = 'aaaa1111-1111-4111-8111-111111111111';
  const apt2Id = 'aaaa2222-2222-4222-8222-222222222222';

  return {
    accounts: [
      { id: studentId, email: 'student@sakany.eg', password: 'Sakany123!' },
      { id: ownerId, email: 'owner@sakany.eg', password: 'Sakany123!' },
      { id: adminId, email: 'admin@sakany.eg', password: 'Sakany123!' },
    ],
    profiles: [
      {
        id: studentId,
        user_code: 'STU-001',
        full_name: 'أحمد محمود حسن',
        phone: '01012345678',
        email: 'student@sakany.eg',
        gender: 'male',
        role: 'student',
        account_status: 'active',
        admin_notes: null,
        created_at: earlier,
        updated_at: earlier,
      },
      {
        id: ownerId,
        user_code: 'OWN-001',
        full_name: 'محمد طارق السيد',
        phone: '01123456789',
        email: 'owner@sakany.eg',
        gender: 'male',
        role: 'owner',
        account_status: 'active',
        admin_notes: null,
        created_at: earlier,
        updated_at: earlier,
      },
      {
        id: adminId,
        user_code: 'ADM-001',
        full_name: 'إدارة سَكَني',
        phone: '01000000000',
        email: 'admin@sakany.eg',
        gender: 'male',
        role: 'super_admin',
        account_status: 'active',
        admin_notes: null,
        created_at: earlier,
        updated_at: earlier,
      },
    ],
    apartments: [
      {
        id: apt1Id,
        apartment_code: 'APT-1001',
        owner_id: ownerId,
        title: 'شقة طلابية مفروشة بالكامل قريبة من جامعة القاهرة',
        city: 'الجيزة',
        district: 'الدقي',
        approximate_location: 'بالقرب من محطة مترو الدقي، 8 دقائق من جامعة القاهرة',
        description:
          'شقة حديثة ومشرقة بالدور الرابع (يوجد مصعد)، تشطيب ممتاز وتهوية طبيعية ممتازة. الشقة مجهزة بالكامل بالمفروشات والأجهزة الكهربائية وواي فاي سريع، ومناسبة للطلاب الباحثين عن بيئة هادئة ونظيفة للمذاكرة.',
        accommodation_type: 'full_apartment',
        gender_preference: 'male',
        rooms_count: 3,
        total_capacity: 4,
        current_occupants: 1,
        available_places: 3,
        beds_count: 4,
        amenities: [
          'wifi',
          'ac',
          'elevator',
          'washing_machine',
          'fridge',
          'stove',
          'water_heater',
          'furnished',
          'study_desk',
          'near_metro',
          'near_university',
        ],
        rental_price: 2800,
        rental_duration: 'monthly',
        pricing_unit: 'bed',
        status: 'published',
        review_feedback_type: 'none',
        rejection_reason: null,
        requested_edits: null,
        admin_notes: 'وحدة تجريبية للمعاينة.',
        is_featured: true,
        reviewed_by: adminId,
        reviewed_at: earlier,
        published_at: earlier,
        created_at: earlier,
        updated_at: earlier,
      },
      {
        id: apt2Id,
        apartment_code: 'APT-1002',
        owner_id: ownerId,
        title: 'غرفة فردية هادئة ومجهزة للمذاكرة في مدينة نصر',
        city: 'القاهرة',
        district: 'مدينة نصر',
        approximate_location: 'بالقرب من جامعة الأزهر وشارع عباس العقاد',
        description:
          'غرفة فردية واسعة بإضاءة طبيعية ممتازة داخل شقة هادئة ومنظمة، تضم سريرًا مريحًا ومكتب مذاكرة وخزانة ملابس وتكييف. قريبة من المواصلات والخدمات الأساسية والجامعات.',
        accommodation_type: 'private_room',
        gender_preference: 'male',
        rooms_count: 2,
        total_capacity: 2,
        current_occupants: 0,
        available_places: 2,
        beds_count: 2,
        amenities: [
          'wifi',
          'ac',
          'furnished',
          'study_desk',
          'balcony',
          'washing_machine',
          'fridge',
          'near_university',
          'security',
        ],
        rental_price: 4200,
        rental_duration: 'monthly',
        pricing_unit: 'room',
        status: 'published',
        review_feedback_type: 'none',
        rejection_reason: null,
        requested_edits: null,
        admin_notes: 'وحدة تجريبية للمعاينة.',
        is_featured: false,
        reviewed_by: adminId,
        reviewed_at: now,
        published_at: now,
        created_at: now,
        updated_at: now,
      },
    ],
    apartment_images: [
      {
        id: 'img-1001-1',
        apartment_id: apt1Id,
        storage_path: 'demo/hero-apartment.jpg',
        public_url: '/images/hero-apartment.jpg',
        alt_text: 'صالة الشقة المفروشة في الدقي',
        sort_order: 0,
        is_primary: true,
        created_at: earlier,
      },
      {
        id: 'img-1001-2',
        apartment_id: apt1Id,
        storage_path: 'demo/owner-interior.jpg',
        public_url: '/images/owner-interior.jpg',
        alt_text: 'إحدى غرف النوم والمذاكرة',
        sort_order: 1,
        is_primary: false,
        created_at: earlier,
      },
      {
        id: 'img-1002-1',
        apartment_id: apt2Id,
        storage_path: 'demo/owner-interior.jpg',
        public_url: '/images/owner-interior.jpg',
        alt_text: 'غرفة فردية مجهزة للمذاكرة في مدينة نصر',
        sort_order: 0,
        is_primary: true,
        created_at: now,
      },
      {
        id: 'img-1002-2',
        apartment_id: apt2Id,
        storage_path: 'demo/hero-apartment.jpg',
        public_url: '/images/hero-apartment.jpg',
        alt_text: 'منطقة المعيشة المشتركة',
        sort_order: 1,
        is_primary: false,
        created_at: now,
      },
    ],
    rooms: [
      {
        id: 'room-1001-1',
        apartment_id: apt1Id,
        room_label: 'غرفة 1 (ماستر)',
        room_type: 'private',
        capacity: 1,
        current_occupants: 1,
        price_override: null,
        is_available: false,
        notes: null,
        created_at: earlier,
        updated_at: earlier,
      },
      {
        id: 'room-1001-2',
        apartment_id: apt1Id,
        room_label: 'غرفة 2 (مشتركة)',
        room_type: 'shared',
        capacity: 2,
        current_occupants: 0,
        price_override: null,
        is_available: true,
        notes: null,
        created_at: earlier,
        updated_at: earlier,
      },
      {
        id: 'room-1001-3',
        apartment_id: apt1Id,
        room_label: 'غرفة 3 (فردية)',
        room_type: 'private',
        capacity: 1,
        current_occupants: 0,
        price_override: null,
        is_available: true,
        notes: null,
        created_at: earlier,
        updated_at: earlier,
      },
      {
        id: 'room-1002-1',
        apartment_id: apt2Id,
        room_label: 'غرفة فردية أ',
        room_type: 'private',
        capacity: 1,
        current_occupants: 0,
        price_override: null,
        is_available: true,
        notes: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'room-1002-2',
        apartment_id: apt2Id,
        room_label: 'غرفة فردية ب',
        room_type: 'private',
        capacity: 1,
        current_occupants: 0,
        price_override: null,
        is_available: true,
        notes: null,
        created_at: now,
        updated_at: now,
      },
    ],
    beds: [],
    contact_requests: [],
    bookings: [],
    payments: [],
    admin_logs: [
      {
        id: 'log-init-1',
        actor_id: adminId,
        action: 'super_admin_initialized',
        entity_type: 'profile',
        entity_id: adminId,
        entity_code: 'ADM-001',
        details: { mode: 'local_preview' },
        created_at: earlier,
      },
      {
        id: 'log-init-2',
        actor_id: adminId,
        action: 'listing_approved',
        entity_type: 'apartment',
        entity_id: apt1Id,
        entity_code: 'APT-1001',
        details: { decision: 'approve' },
        created_at: earlier,
      },
    ],
    platform_settings: [
      {
        id: 1,
        platform_name_ar: 'سكني',
        platform_name_en: 'SAKANY',
        whatsapp_number: '201000000000',
        support_phone: '+20 100 000 0000',
        support_email: 'support@sakany.eg',
        office_address: 'القاهرة، مصر',
        working_hours: 'السبت – الخميس، 10:00 صباحًا – 8:00 مساءً',
        default_commission_rate: 10,
        facebook_url: null,
        instagram_url: null,
        linkedin_url: null,
        updated_by: adminId,
        updated_at: earlier,
      },
    ],
    counters: {
      owner: 2,
      student: 2,
      apartment: 1003,
      request: 1001,
      booking: 1001,
      payment: 1001,
    },
  };
}

function loadDb(): DemoDb {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DemoDb;
  } catch {
    // ignore corrupted cache
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(db: DemoDb) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getSessionUserId(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { user?: { id?: string } };
    return parsed?.user?.id || null;
  } catch {
    return null;
  }
}

function buildSession(db: DemoDb, userId: string | null) {
  if (!userId) return null;
  const account = db.accounts.find((a) => a.id === userId);
  if (!account) return null;
  const user = {
    id: account.id,
    email: account.email,
    aud: 'authenticated',
    role: 'authenticated',
    created_at: new Date().toISOString(),
    app_metadata: {},
    user_metadata: {},
  };
  return {
    access_token: `demo-token-${account.id}`,
    refresh_token: `demo-refresh-${account.id}`,
    token_type: 'bearer',
    expires_in: 36000,
    user,
  };
}

type AuthListener = (event: string, session: ReturnType<typeof buildSession>) => void;
const authListeners = new Set<AuthListener>();

function emitAuth(event: string, session: ReturnType<typeof buildSession>) {
  authListeners.forEach((cb) => cb(event, session));
}

function enrichRow(db: DemoDb, table: string, row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...row };
  if (table === 'public_apartments') {
    const owner = db.profiles.find((p) => p.id === row.owner_id);
    const images = db.apartment_images
      .filter((i) => i.apartment_id === row.id)
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
      .map(({ id, public_url, alt_text, sort_order, is_primary }) => ({
        id,
        public_url,
        alt_text,
        sort_order,
        is_primary,
      }));
    // Privacy guarantee: NEVER expose phone, email, or owner full_name
    return {
      id: row.id,
      apartment_code: row.apartment_code,
      title: row.title,
      city: row.city,
      district: row.district,
      approximate_location: row.approximate_location,
      description: row.description,
      accommodation_type: row.accommodation_type,
      gender_preference: row.gender_preference,
      rooms_count: row.rooms_count,
      total_capacity: row.total_capacity,
      current_occupants: row.current_occupants,
      available_places: row.available_places,
      beds_count: row.beds_count,
      amenities: row.amenities,
      rental_price: row.rental_price,
      rental_duration: row.rental_duration,
      pricing_unit: row.pricing_unit,
      status: row.status,
      is_featured: row.is_featured,
      published_at: row.published_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      owner_code: owner?.user_code || 'OWN-000',
      images,
    };
  }
  if (table === 'apartments') {
    out.images = db.apartment_images
      .filter((i) => i.apartment_id === row.id)
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
    const owner = db.profiles.find((p) => p.id === row.owner_id);
    if (owner) {
      out.owner = {
        id: owner.id,
        user_code: owner.user_code,
        full_name: owner.full_name,
        phone: owner.phone,
        gender: owner.gender,
        account_status: owner.account_status,
      };
    }
  }
  if (table === 'contact_requests' || table === 'bookings') {
    const apt = db.apartments.find((a) => a.id === row.apartment_id);
    const student = db.profiles.find((p) => p.id === row.student_id);
    const owner = db.profiles.find((p) => p.id === row.owner_id);
    if (apt) out.apartment = apt;
    if (student) out.student = student;
    if (owner) out.owner = owner;
  }
  if (table === 'payments') {
    const booking = db.bookings.find((b) => b.id === row.booking_id);
    const payer = db.profiles.find((p) => p.id === row.payer_id);
    if (booking) out.booking = booking;
    if (payer) out.payer = payer;
  }
  if (table === 'admin_logs') {
    const actor = db.profiles.find((p) => p.id === row.actor_id);
    out.actor = actor ? { id: actor.id, full_name: actor.full_name, user_code: actor.user_code } : null;
  }
  return out;
}

class DemoQueryBuilder {
  private table: string;
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: unknown = null;
  private filters: Array<(row: Record<string, unknown>) => boolean> = [];
  private orders: Array<{ field: string; ascending: boolean }> = [];
  private limitNum: number | null = null;
  private rangeSlice: [number, number] | null = null;
  private singleMode: 'none' | 'single' | 'maybe' = 'none';
  private headOnly = false;

  constructor(table: string) {
    this.table = table;
  }

  select(_columns = '*', opts?: { count?: string; head?: boolean }) {
    if (this.op === 'select') this.op = 'select';
    if (opts?.head) this.headOnly = true;
    return this;
  }

  insert(values: Record<string, unknown> | Record<string, unknown>[]) {
    this.op = 'insert';
    this.payload = values;
    return this;
  }

  update(values: Record<string, unknown>) {
    this.op = 'update';
    this.payload = values;
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(field: string, val: unknown) {
    this.filters.push((row) => row[field] === val);
    return this;
  }

  in(field: string, vals: unknown[]) {
    this.filters.push((row) => vals.includes(row[field]));
    return this;
  }

  gte(field: string, val: number) {
    this.filters.push((row) => Number(row[field]) >= val);
    return this;
  }

  lte(field: string, val: number) {
    this.filters.push((row) => Number(row[field]) <= val);
    return this;
  }

  or(expr: string) {
    const clauses = expr.split(',').map((s) => s.trim());
    this.filters.push((row) =>
      clauses.some((clause) => {
        const [field, operator, ...rest] = clause.split('.');
        const value = rest.join('.');
        if (operator === 'ilike') {
          const needle = value.replace(/%/g, '').toLowerCase();
          return String(row[field] ?? '').toLowerCase().includes(needle);
        }
        if (operator === 'eq') {
          return String(row[field] ?? '') === value;
        }
        return false;
      })
    );
    return this;
  }

  order(field: string, opts?: { ascending?: boolean }) {
    this.orders.push({ field, ascending: opts?.ascending !== false });
    return this;
  }

  limit(n: number) {
    this.limitNum = n;
    return this;
  }

  range(from: number, to: number) {
    this.rangeSlice = [from, to];
    return this;
  }

  single() {
    this.singleMode = 'single';
    return this.execute();
  }

  maybeSingle() {
    this.singleMode = 'maybe';
    return this.execute();
  }

  then<TResult1 = unknown, TResult2 = never>(
    onfulfilled?: ((value: { data: unknown; error: { message: string } | null; count: number }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    return this.execute().then(onfulfilled, onrejected);
  }

  private async execute(): Promise<{ data: unknown; error: { message: string } | null; count: number }> {
    const db = loadDb();
    const currentUserId = getSessionUserId();
    const currentProfile = db.profiles.find((p) => p.id === currentUserId) || null;
    const isAdmin = currentProfile?.role === 'super_admin' && currentProfile?.account_status === 'active';

    const getTableArray = (name: string): Record<string, unknown>[] => {
      if (name === 'public_apartments') {
        return (db.apartments as unknown as Record<string, unknown>[]).filter((a) => {
          const owner = db.profiles.find((p) => p.id === a.owner_id);
          return a.status === 'published' && owner?.account_status === 'active';
        });
      }
      if (name === 'public_platform_settings') {
        return db.platform_settings as unknown as Record<string, unknown>[];
      }
      return (db[name as keyof DemoDb] as unknown as Record<string, unknown>[]) || [];
    };

    try {
      if (this.op === 'select') {
        let rows = getTableArray(this.table);

        // Enforce simulated RLS on sensitive tables
        if (this.table === 'profiles' && !isAdmin) {
          rows = rows.filter((r) => r.id === currentUserId);
        }
        if (this.table === 'apartments' && !isAdmin) {
          rows = rows.filter((r) => r.status === 'published' || r.owner_id === currentUserId);
        }
        if (this.table === 'contact_requests' && !isAdmin) {
          rows = rows.filter((r) => r.student_id === currentUserId);
        }
        if (this.table === 'bookings' && !isAdmin) {
          rows = rows.filter((r) => r.student_id === currentUserId);
        }

        rows = rows.filter((r) => this.filters.every((fn) => fn(r)));
        const count = rows.length;

        if (this.headOnly) {
          return { data: null, error: null, count };
        }

        if (this.orders.length > 0) {
          rows = [...rows].sort((a, b) => {
            for (const o of this.orders) {
              const av = a[o.field];
              const bv = b[o.field];
              if (av === bv) continue;
              if (av == null) return 1;
              if (bv == null) return -1;
              const cmp = av < bv ? -1 : 1;
              return o.ascending ? cmp : -cmp;
            }
            return 0;
          });
        }

        if (this.rangeSlice) {
          rows = rows.slice(this.rangeSlice[0], this.rangeSlice[1] + 1);
        } else if (this.limitNum != null) {
          rows = rows.slice(0, this.limitNum);
        }

        const enriched = rows.map((r) => enrichRow(db, this.table, r));

        if (this.singleMode === 'single') {
          if (enriched.length === 0) return { data: null, error: { message: 'Record not found' }, count: 0 };
          return { data: enriched[0], error: null, count: 1 };
        }
        if (this.singleMode === 'maybe') {
          return { data: enriched[0] ?? null, error: null, count: enriched.length };
        }
        return { data: enriched, error: null, count };
      }

      if (this.op === 'insert') {
        const items = Array.isArray(this.payload) ? this.payload : [this.payload];
        const target = db[this.table as keyof DemoDb] as unknown as Record<string, unknown>[];
        const now = new Date().toISOString();
        const created: Record<string, unknown>[] = [];

        for (const rawItem of items) {
          const item: Record<string, unknown> = { ...(rawItem as Record<string, unknown>) };
          if (!item.id) item.id = makeUuid();
          if (!item.created_at) item.created_at = now;
          item.updated_at = now;

          if (this.table === 'apartments') {
            if (!isAdmin && currentProfile?.role !== 'owner') {
              return { data: null, error: { message: 'Only active owners can create listings' }, count: 0 };
            }
            item.apartment_code = `APT-${db.counters.apartment++}`;
            const cap = Number(item.total_capacity || 1);
            const occ = Number(item.current_occupants || 0);
            item.available_places = Math.max(0, cap - occ);
            item.review_feedback_type = 'none';
            if (!isAdmin) {
              item.owner_id = currentUserId;
              item.status = item.status === 'draft' ? 'draft' : 'pending_review';
              item.is_featured = false;
              item.published_at = null;
            } else if (item.status === 'published') {
              item.published_at = now;
              item.reviewed_by = currentUserId;
              item.reviewed_at = now;
            }
          }

          if (this.table === 'contact_requests') {
            if (!isAdmin && currentProfile?.role !== 'student') {
              return { data: null, error: { message: 'Only active students can submit contact requests' }, count: 0 };
            }
            const apt = db.apartments.find((a) => a.id === item.apartment_id);
            if (!apt || apt.status !== 'published') {
              return { data: null, error: { message: 'Contact requests are only allowed for published listings' }, count: 0 };
            }
            item.request_code = `REQ-${db.counters.request++}`;
            item.student_id = isAdmin ? item.student_id : currentUserId;
            item.owner_id = apt.owner_id;
            item.status = 'new';
          }

          if (this.table === 'bookings') {
            if (!isAdmin) return { data: null, error: { message: 'Unauthorized' }, count: 0 };
            item.booking_code = `BKG-${db.counters.booking++}`;
          }

          if (this.table === 'payments') {
            if (!isAdmin) return { data: null, error: { message: 'Unauthorized' }, count: 0 };
            item.payment_code = `PAY-${db.counters.payment++}`;
          }

          target.push(item);
          created.push(enrichRow(db, this.table, item));
        }

        saveDb(db);
        if (this.singleMode !== 'none') return { data: created[0], error: null, count: 1 };
        return { data: created, error: null, count: created.length };
      }

      if (this.op === 'update') {
        const target = db[this.table as keyof DemoDb] as unknown as Record<string, unknown>[];
        const patch = this.payload as Record<string, unknown>;
        const now = new Date().toISOString();
        const updated: Record<string, unknown>[] = [];

        for (let i = 0; i < target.length; i++) {
          const row = target[i];
          if (!this.filters.every((fn) => fn(row))) continue;

          if (this.table === 'apartments' && !isAdmin && row.owner_id !== currentUserId) {
            return { data: null, error: { message: 'Cannot modify another owner listing' }, count: 0 };
          }
          if (this.table === 'profiles' && !isAdmin) {
            if (row.id !== currentUserId) {
              return { data: null, error: { message: 'Unauthorized' }, count: 0 };
            }
            delete patch.role;
            delete patch.account_status;
            delete patch.user_code;
          }

          const next: Record<string, unknown> = { ...row, ...patch, updated_at: now };

          if (this.table === 'apartments') {
            const cap = Number(next.total_capacity || 1);
            const occ = Number(next.current_occupants || 0);
            next.available_places = Math.max(0, cap - occ);
            if (!isAdmin) {
              next.owner_id = row.owner_id;
              next.is_featured = row.is_featured;
              if (patch.status === 'pending_review') {
                next.review_feedback_type = 'none';
                next.rejection_reason = null;
                next.requested_edits = null;
              }
            } else if (patch.status === 'published' && row.status !== 'published') {
              next.published_at = row.published_at || now;
              next.reviewed_at = now;
              next.reviewed_by = currentUserId;
              next.review_feedback_type = 'none';
            }
          }

          target[i] = next;
          updated.push(enrichRow(db, this.table, next));
        }

        saveDb(db);
        if (this.singleMode !== 'none') return { data: updated[0] ?? null, error: null, count: updated.length };
        return { data: updated, error: null, count: updated.length };
      }

      if (this.op === 'delete') {
        const target = db[this.table as keyof DemoDb] as unknown as Record<string, unknown>[];
        const kept = target.filter((row) => !this.filters.every((fn) => fn(row)));
        (db as unknown as Record<string, unknown>)[this.table] = kept;
        saveDb(db);
        return { data: null, error: null, count: target.length - kept.length };
      }
    } catch (err) {
      return {
        data: null,
        error: { message: err instanceof Error ? err.message : 'Demo store error' },
        count: 0,
      };
    }

    return { data: [], error: null, count: 0 };
  }
}

export const demoClient = {
  from(table: string) {
    return new DemoQueryBuilder(table);
  },

  async rpc(fnName: string, args: Record<string, unknown> = {}) {
    const db = loadDb();
    const userId = getSessionUserId();
    const profile = db.profiles.find((p) => p.id === userId) || null;
    const isAdmin = profile?.role === 'super_admin' && profile?.account_status === 'active';

    if (fnName === 'get_owner_contact_requests') {
      const rows = db.contact_requests
        .filter((cr) => cr.owner_id === userId)
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .map((cr) => {
          const apt = db.apartments.find((a) => a.id === cr.apartment_id);
          const stu = db.profiles.find((p) => p.id === cr.student_id);
          return {
            id: cr.id,
            request_code: cr.request_code,
            apartment_id: cr.apartment_id,
            apartment_code: apt?.apartment_code || '',
            apartment_title: apt?.title || '',
            student_gender: stu?.gender || 'male',
            preferred_move_in: cr.preferred_move_in,
            status: cr.status,
            created_at: cr.created_at,
          };
        });
      return { data: rows, error: null };
    }

    if (fnName === 'get_owner_bookings') {
      const rows = db.bookings
        .filter((b) => b.owner_id === userId)
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .map((b) => {
          const apt = db.apartments.find((a) => a.id === b.apartment_id);
          const stu = db.profiles.find((p) => p.id === b.student_id);
          return {
            id: b.id,
            booking_code: b.booking_code,
            apartment_id: b.apartment_id,
            apartment_code: apt?.apartment_code || '',
            apartment_title: apt?.title || '',
            student_gender: stu?.gender || 'male',
            start_date: b.start_date,
            end_date: b.end_date,
            agreed_price: b.agreed_price,
            rental_duration: b.rental_duration,
            commission_rate: b.commission_rate,
            commission_amount: b.commission_amount,
            status: b.status,
            created_at: b.created_at,
          };
        });
      return { data: rows, error: null };
    }

    if (fnName === 'get_admin_dashboard_stats') {
      if (!isAdmin) return { data: null, error: { message: 'Unauthorized' } };
      return {
        data: {
          total_students: db.profiles.filter((p) => p.role === 'student').length,
          total_owners: db.profiles.filter((p) => p.role === 'owner').length,
          total_listings: db.apartments.length,
          published_listings: db.apartments.filter((a) => a.status === 'published').length,
          pending_approvals: db.apartments.filter((a) => a.status === 'pending_review').length,
          rejected_listings: db.apartments.filter((a) => a.status === 'rejected').length,
          contact_requests: db.contact_requests.length,
          new_contact_requests: db.contact_requests.filter((c) => c.status === 'new').length,
          completed_bookings: db.bookings.filter((b) => b.status === 'completed').length,
          total_bookings: db.bookings.length,
          total_commissions: db.bookings
            .filter((b) => b.status === 'confirmed' || b.status === 'completed')
            .reduce((s, b) => s + Number(b.commission_amount || 0), 0),
        },
        error: null,
      };
    }

    if (fnName === 'admin_review_listing') {
      if (!isAdmin) return { data: null, error: { message: 'Unauthorized' } };
      const apt = db.apartments.find((a) => a.id === args.p_apartment_id);
      if (!apt) return { data: null, error: { message: 'Apartment not found' } };
      const now = new Date().toISOString();
      const decision = String(args.p_decision);
      const note = args.p_note ? String(args.p_note).trim() : null;
      let action = 'listing_updated';

      if (decision === 'approve') {
        apt.status = 'published';
        apt.review_feedback_type = 'none';
        apt.rejection_reason = null;
        apt.requested_edits = null;
        apt.published_at = apt.published_at || now;
        action = 'listing_approved';
      } else if (decision === 'reject') {
        apt.status = 'rejected';
        apt.review_feedback_type = 'rejected';
        apt.rejection_reason = note;
        apt.requested_edits = null;
        action = 'listing_rejected';
      } else if (decision === 'request_edits') {
        apt.status = 'draft';
        apt.review_feedback_type = 'edits_requested';
        apt.requested_edits = note;
        apt.rejection_reason = null;
        action = 'listing_edits_requested';
      }
      apt.reviewed_by = userId;
      apt.reviewed_at = now;
      apt.updated_at = now;

      db.admin_logs.unshift({
        id: makeUuid(),
        actor_id: userId,
        action,
        entity_type: 'apartment',
        entity_id: apt.id,
        entity_code: apt.apartment_code,
        details: { decision, note: note || '' },
        created_at: now,
      });
      saveDb(db);
      return { data: apt, error: null };
    }

    if (fnName === 'log_admin_action') {
      if (!isAdmin) return { data: null, error: { message: 'Unauthorized' } };
      db.admin_logs.unshift({
        id: makeUuid(),
        actor_id: userId,
        action: String(args.p_action || 'action'),
        entity_type: String(args.p_entity_type || 'system'),
        entity_id: (args.p_entity_id as string) || null,
        entity_code: (args.p_entity_code as string) || null,
        details: (args.p_details as Record<string, unknown>) || {},
        created_at: new Date().toISOString(),
      });
      saveDb(db);
      return { data: null, error: null };
    }

    return { data: null, error: null };
  },

  storage: {
    from(_bucket: string) {
      return {
        async upload(path: string, file: File) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error('تعذّر قراءة الصورة'));
            reader.readAsDataURL(file);
          });
          sessionStorage.setItem(`demo_img_${path}`, dataUrl);
          return { data: { path }, error: null };
        },
        getPublicUrl(path: string) {
          const saved = sessionStorage.getItem(`demo_img_${path}`);
          return { data: { publicUrl: saved || '/images/hero-apartment.jpg' } };
        },
        async remove(paths: string[]) {
          paths.forEach((p) => sessionStorage.removeItem(`demo_img_${p}`));
          return { data: null, error: null };
        },
      };
    },
  },

  auth: {
    async getSession() {
      const db = loadDb();
      const session = buildSession(db, getSessionUserId());
      return { data: { session }, error: null };
    },

    onAuthStateChange(cb: AuthListener) {
      authListeners.add(cb);
      return {
        data: {
          subscription: {
            unsubscribe: () => authListeners.delete(cb),
          },
        },
      };
    },

    async signInWithPassword({ email, password }: { email: string; password: string }) {
      const db = loadDb();
      const account = db.accounts.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
      );
      if (!account) {
        return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } };
      }
      const session = buildSession(db, account.id)!;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      emitAuth('SIGNED_IN', session);
      return { data: { user: session.user, session }, error: null };
    },

    async signUp({
      email,
      password,
      options,
    }: {
      email: string;
      password: string;
      options?: { data?: { full_name?: string; phone?: string; gender?: 'male' | 'female'; role?: string } };
    }) {
      const db = loadDb();
      const cleanEmail = email.trim().toLowerCase();
      if (db.accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
        return { data: { user: null, session: null }, error: { message: 'User already registered' } };
      }
      const id = makeUuid();
      const role = options?.data?.role === 'owner' ? 'owner' : 'student';
      const userCode =
        role === 'owner'
          ? `OWN-${String(db.counters.owner++).padStart(3, '0')}`
          : `STU-${String(db.counters.student++).padStart(3, '0')}`;
      const now = new Date().toISOString();

      db.accounts.push({ id, email: cleanEmail, password });
      db.profiles.push({
        id,
        user_code: userCode,
        full_name: options?.data?.full_name?.trim() || 'مستخدم سكني',
        phone: options?.data?.phone?.trim() || '01000000000',
        email: cleanEmail,
        gender: options?.data?.gender === 'female' ? 'female' : 'male',
        role,
        account_status: 'active',
        admin_notes: null,
        created_at: now,
        updated_at: now,
      });
      saveDb(db);

      const session = buildSession(db, id)!;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      emitAuth('SIGNED_IN', session);
      return { data: { user: session.user, session }, error: null };
    },

    async signOut() {
      localStorage.removeItem(SESSION_KEY);
      emitAuth('SIGNED_OUT', null);
      return { error: null };
    },
  },
};
