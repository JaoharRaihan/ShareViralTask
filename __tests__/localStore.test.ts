import { localStore } from '../src/storage/localStore';
import { Course } from '../src/types/course';

jest.mock('@react-native-async-storage/async-storage', () => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn(async (key: string) => store[key] || null),
    setItem: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
    multiRemove: jest.fn(async (keys: string[]) => {
      keys.forEach(k => delete store[k]);
    }),
    clear: jest.fn(async () => {
      store = {};
    }),
  };
});

const mockCourses: Course[] = [
  {
    course_id: 'RN-001',
    title: 'React Native',
    description_short: 'Learn RN',
    instructor_id: '1',
    instructor_name: 'Anika',
    instructor_expertise_level: 'Senior',
    duration_weeks: 8,
    price_usd: 49.99,
    is_premium: true,
    tags: ['RN'],
    rating: 4.8,
    last_updated: '2026-05-20',
  },
];

describe('localStore', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await localStore.clearAll();
  });

  test('saves and gets cached courses with default un-enrolled status', async () => {
    await localStore.saveCoursesCache(mockCourses);
    const cached = await localStore.getCachedCourses();
    expect(cached).toHaveLength(1);
    expect(cached[0].course_id).toBe('RN-001');
    expect(cached[0].is_enrolled).toBe(false);
  });

  test('persists enrollment status across fetches', async () => {
    await localStore.saveCoursesCache(mockCourses);
    await localStore.setEnrollment('RN-001', true);

    const cached = await localStore.getCachedCourses();
    expect(cached[0].is_enrolled).toBe(true);

    const enrollments = await localStore.getEnrollments();
    expect(enrollments).toContain('RN-001');
  });

  test('saves and gets last synced timestamp', async () => {
    const now = new Date().toISOString();
    await localStore.saveLastSyncedTime(now);
    const retrieved = await localStore.getLastSyncedTime();
    expect(retrieved).toBe(now);
  });
});
