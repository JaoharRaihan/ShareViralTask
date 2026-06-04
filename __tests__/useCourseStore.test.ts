import { useCourseStore } from '../src/store/useCourseStore';
import { courseRepository } from '../src/repository/courseRepository';
import { localStore } from '../src/storage/localStore';
import { Course } from '../src/types/course';

jest.mock('../src/repository/courseRepository', () => ({
  courseRepository: {
    getCourses: jest.fn(),
    syncCourses: jest.fn(),
    updateEnrollment: jest.fn(),
  },
}));

jest.mock('../src/storage/localStore', () => ({
  localStore: {
    getLastSyncedTime: jest.fn(),
  },
}));

const mockCourses: Course[] = [
  {
    course_id: 'RN-001',
    title: 'React Native App Development',
    description_short: 'Build cross-platform mobile apps.',
    instructor_id: 'INS-001',
    instructor_name: 'Prof. Anika',
    instructor_expertise_level: 'Senior Mobile Developer',
    duration_weeks: 8,
    price_usd: 49.99,
    is_premium: true,
    tags: ['React Native', 'Navigation'],
    rating: 4.8,
    last_updated: '2026-05-20T10:00:00Z',
    is_enrolled: false,
  },
];

describe('useCourseStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (courseRepository.getCourses as jest.Mock).mockResolvedValue(mockCourses);
    (localStore.getLastSyncedTime as jest.Mock).mockResolvedValue('2026-06-04T18:00:00Z');
  });

  test('loads local courses and synced time on init', async () => {
    const store = useCourseStore.getState();
    await store.loadLocalData();

    expect(useCourseStore.getState().courses).toEqual(mockCourses);
    expect(useCourseStore.getState().lastSynced).toBe('2026-06-04T18:00:00Z');
    expect(useCourseStore.getState().isLoading).toBe(false);
  });

  test('handles remote sync successfully', async () => {
    (courseRepository.syncCourses as jest.Mock).mockResolvedValue([]);
    (localStore.getLastSyncedTime as jest.Mock).mockResolvedValue('2026-06-04T19:00:00Z');

    const store = useCourseStore.getState();
    await store.syncFromRemote();

    expect(useCourseStore.getState().lastSynced).toBe('2026-06-04T19:00:00Z');
    expect(useCourseStore.getState().isOffline).toBe(false);
    expect(useCourseStore.getState().syncError).toBeNull();
  });

  test('gracefully handles remote sync failure without deleting local cache', async () => {
    (courseRepository.syncCourses as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

    const store = useCourseStore.getState();
    await store.syncFromRemote();

    // Cache is still intact from mockup getCourses
    expect(useCourseStore.getState().courses).toEqual(mockCourses);
    expect(useCourseStore.getState().isOffline).toBe(true);
    expect(useCourseStore.getState().syncError).toBe('Fetch failed');
  });

  test('updates filter selections', async () => {
    const store = useCourseStore.getState();
    await store.updateFilters({ premiumFilter: 'premium' });

    expect(useCourseStore.getState().filters.premiumFilter).toBe('premium');
    expect(courseRepository.getCourses).toHaveBeenCalledWith(
      expect.objectContaining({ premiumFilter: 'premium' })
    );
  });
});
