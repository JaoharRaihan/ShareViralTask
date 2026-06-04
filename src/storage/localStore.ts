import AsyncStorage from '@react-native-async-storage/async-storage';
import { Course } from '../types/course';

const KEYS = {
  COURSES_CACHE: '@courses_cache',
  ENROLLMENTS: '@enrolled_course_ids',
  LAST_SYNCED: '@last_synced_timestamp',
};

export const localStore = {
  /**
   * Fetches cached courses from local storage and merges them with the local enrollment status.
   */
  async getCachedCourses(): Promise<Course[]> {
    try {
      const coursesJson = await AsyncStorage.getItem(KEYS.COURSES_CACHE);
      if (!coursesJson) {
        return [];
      }
      const courses: Course[] = JSON.parse(coursesJson);
      const enrolledIds = await this.getEnrollments();

      return courses.map(course => ({
        ...course,
        is_enrolled: enrolledIds.includes(course.course_id),
      }));
    } catch (error) {
      console.error('Failed to get cached courses:', error);
      return [];
    }
  },

  /**
   * Caches courses locally. Strips UI-only `is_enrolled` fields before caching to keep the cache clean.
   */
  async saveCoursesCache(courses: Course[]): Promise<void> {
    try {
      // Strip is_enrolled from the cache to keep data layers clean and separate
      const cleanCourses = courses.map(({ is_enrolled: _is_enrolled, ...rest }) => rest);
      await AsyncStorage.setItem(KEYS.COURSES_CACHE, JSON.stringify(cleanCourses));
    } catch (error) {
      console.error('Failed to save courses cache:', error);
    }
  },

  /**
   * Fetches list of enrolled course IDs.
   */
  async getEnrollments(): Promise<string[]> {
    try {
      const enrollmentsJson = await AsyncStorage.getItem(KEYS.ENROLLMENTS);
      return enrollmentsJson ? JSON.parse(enrollmentsJson) : [];
    } catch (error) {
      console.error('Failed to get enrollments:', error);
      return [];
    }
  },

  /**
   * Saves or removes a course enrollment status.
   */
  async setEnrollment(courseId: string, isEnrolled: boolean): Promise<string[]> {
    try {
      const current = await this.getEnrollments();
      let updated: string[];

      if (isEnrolled) {
        updated = current.includes(courseId) ? current : [...current, courseId];
      } else {
        updated = current.filter(id => id !== courseId);
      }

      await AsyncStorage.setItem(KEYS.ENROLLMENTS, JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Failed to set enrollment:', error);
      return [];
    }
  },

  /**
   * Retrieves last synced time string.
   */
  async getLastSyncedTime(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KEYS.LAST_SYNCED);
    } catch (error) {
      console.error('Failed to get last synced time:', error);
      return null;
    }
  },

  /**
   * Saves last synced time string.
   */
  async saveLastSyncedTime(timestamp: string): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.LAST_SYNCED, timestamp);
    } catch (error) {
      console.error('Failed to save last synced time:', error);
    }
  },

  /**
   * Clear all storage (for testing or debugging).
   */
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([KEYS.COURSES_CACHE, KEYS.ENROLLMENTS, KEYS.LAST_SYNCED]);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  },
};
