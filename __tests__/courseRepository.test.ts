import { courseRepository } from '../src/repository/courseRepository';
import { localStore } from '../src/storage/localStore';
import { Course, FilterState } from '../src/types/course';

jest.mock('../src/storage/localStore', () => ({
  localStore: {
    getCachedCourses: jest.fn(),
    setEnrollment: jest.fn(),
  },
}));

const testCourses: Course[] = [
  {
    course_id: 'RN-001',
    title: 'React Native Development',
    description_short: 'Learn RN',
    instructor_id: '1',
    instructor_name: 'Anika',
    instructor_expertise_level: 'Senior',
    duration_weeks: 8,
    price_usd: 49.99,
    is_premium: true,
    tags: ['Mobile', 'React'],
    rating: 4.8,
    last_updated: '2026-05-20',
    is_enrolled: true,
  },
  {
    course_id: 'JS-002',
    title: 'JavaScript Essentials',
    description_short: 'Learn JS',
    instructor_id: '2',
    instructor_name: 'Bob',
    instructor_expertise_level: 'Mid',
    duration_weeks: 6,
    price_usd: 0.00,
    is_premium: false,
    tags: ['Web', 'Frontend'],
    rating: 4.5,
    last_updated: '2026-05-22',
    is_enrolled: false,
  },
  {
    course_id: 'TS-003',
    title: 'TypeScript Masterclass',
    description_short: 'Learn TS',
    instructor_id: '3',
    instructor_name: 'Charlie',
    instructor_expertise_level: 'Architect',
    duration_weeks: 4,
    price_usd: 19.99,
    is_premium: true,
    tags: ['Static Typing', 'Web'],
    rating: 4.9,
    last_updated: '2026-05-24',
    is_enrolled: false,
  },
];

describe('courseRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (localStore.getCachedCourses as jest.Mock).mockResolvedValue(testCourses);
  });

  test('searches courses by title, tags, or instructor case-insensitively', async () => {
    const filters: FilterState = {
      searchQuery: 'charlie', // instructor name
      premiumFilter: 'all',
      enrollmentFilter: 'all',
      sortBy: 'rating',
      sortOrder: 'desc',
    };

    const results = await courseRepository.getCourses(filters);
    expect(results).toHaveLength(1);
    expect(results[0].course_id).toBe('TS-003');

    // Search by tag
    filters.searchQuery = 'Web';
    const tagResults = await courseRepository.getCourses(filters);
    expect(tagResults).toHaveLength(2); // JS-002 and TS-003
  });

  test('filters by premium status', async () => {
    const filters: FilterState = {
      searchQuery: '',
      premiumFilter: 'free',
      enrollmentFilter: 'all',
      sortBy: 'rating',
      sortOrder: 'desc',
    };

    const results = await courseRepository.getCourses(filters);
    expect(results).toHaveLength(1);
    expect(results[0].course_id).toBe('JS-002');
  });

  test('filters by enrollment status', async () => {
    const filters: FilterState = {
      searchQuery: '',
      premiumFilter: 'all',
      enrollmentFilter: 'enrolled',
      sortBy: 'rating',
      sortOrder: 'desc',
    };

    const results = await courseRepository.getCourses(filters);
    expect(results).toHaveLength(1);
    expect(results[0].course_id).toBe('RN-001');
  });

  test('sorts courses correctly', async () => {
    const filters: FilterState = {
      searchQuery: '',
      premiumFilter: 'all',
      enrollmentFilter: 'all',
      sortBy: 'price',
      sortOrder: 'asc', // Ascending price
    };

    const results = await courseRepository.getCourses(filters);
    expect(results[0].course_id).toBe('JS-002'); // $0
    expect(results[1].course_id).toBe('TS-003'); // $19.99
    expect(results[2].course_id).toBe('RN-001'); // $49.99
  });
});
