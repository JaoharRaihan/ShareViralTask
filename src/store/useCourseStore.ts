import { create } from 'zustand';
import { Course, FilterState } from '../types/course';
import { courseRepository } from '../repository/courseRepository';
import { localStore } from '../storage/localStore';

interface CourseState {
  courses: Course[];
  filters: FilterState;
  isLoading: boolean;
  isSyncing: boolean;
  syncError: string | null;
  lastSynced: string | null;
  isOffline: boolean;

  // Actions
  loadLocalData: () => Promise<void>;
  syncFromRemote: () => Promise<void>;
  updateFilters: (updates: Partial<FilterState>) => Promise<void>;
  toggleEnrollment: (courseId: string, isEnrolled: boolean) => Promise<void>;
  setOffline: (status: boolean) => void;
  resetFilters: () => Promise<void>;
}

const defaultFilters: FilterState = {
  searchQuery: '',
  premiumFilter: 'all',
  enrollmentFilter: 'all',
  sortBy: 'rating',
  sortOrder: 'desc',
};

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: [],
  filters: defaultFilters,
  isLoading: true,
  isSyncing: false,
  syncError: null,
  lastSynced: null,
  isOffline: false,

  loadLocalData: async () => {
    set({ isLoading: true });
    try {
      const cached = await courseRepository.getCourses(get().filters);
      const syncedTime = await localStore.getLastSyncedTime();
      set({
        courses: cached,
        lastSynced: syncedTime,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to load local courses:', error);
      set({ isLoading: false });
    }
  },

  syncFromRemote: async () => {
    set({ isSyncing: true, syncError: null });
    try {
      // Sync background data
      await courseRepository.syncCourses();
      const syncedTime = await localStore.getLastSyncedTime();
      const updated = await courseRepository.getCourses(get().filters);
      
      set({
        courses: updated,
        lastSynced: syncedTime,
        isSyncing: false,
        isOffline: false,
        syncError: null,
      });
    } catch (error: any) {
      console.warn('Sync failed:', error.message);
      // Retain existing cached courses, set error status and offline flag if network fails
      const isNetworkError = error.message.includes('Fetch') || error.message.includes('network') || error.message.includes('ENOTFOUND') || error.message.includes('EHOSTUNREACH');
      set({
        isSyncing: false,
        isOffline: isNetworkError ? true : get().isOffline,
        syncError: error.message || 'Sync failed',
      });
    }
  },

  updateFilters: async (updates: Partial<FilterState>) => {
    const newFilters = { ...get().filters, ...updates };
    set({ filters: newFilters, isLoading: true });
    try {
      const updated = await courseRepository.getCourses(newFilters);
      set({ courses: updated, isLoading: false });
    } catch (error) {
      console.error('Failed to filter courses:', error);
      set({ isLoading: false });
    }
  },

  toggleEnrollment: async (courseId: string, isEnrolled: boolean) => {
    // 1. Optimistic UI update for instantaneous responsiveness
    const currentCourses = get().courses;
    const optimisticCourses = currentCourses.map(course =>
      course.course_id === courseId ? { ...course, is_enrolled: isEnrolled } : course
    );
    set({ courses: optimisticCourses });

    try {
      // 2. Persist locally (updates AsyncStorage enrollments list)
      await courseRepository.updateEnrollment(courseId, isEnrolled);
      // 3. Reload from data layer to guarantee state coherence
      const updated = await courseRepository.getCourses(get().filters);
      set({ courses: updated });
    } catch (error) {
      console.error('Failed to update enrollment:', error);
      // Revert UI on error
      set({ courses: currentCourses });
    }
  },

  setOffline: (status: boolean) => {
    set({ isOffline: status });
  },

  resetFilters: async () => {
    set({ filters: defaultFilters, isLoading: true });
    try {
      const updated = await courseRepository.getCourses(defaultFilters);
      set({ courses: updated, isLoading: false });
    } catch (error) {
      console.error('Failed to reset filters:', error);
      set({ isLoading: false });
    }
  },
}));
