import { supabase } from '../api/supabaseClient';
import { localStore } from '../storage/localStore';
import { Course, FilterState } from '../types/course';

export const courseRepository = {
  /**
   * Fetches latest courses from Supabase, caches them, and updates last synced time.
   * Throws on network/REST failures so callers can handle offline states gracefully.
   */
  async syncCourses(): Promise<Course[]> {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('course_id');

    if (error) {
      throw new Error(error.message);
    }

    if (!data || !Array.isArray(data)) {
      throw new Error('Invalid data returned from server');
    }

    const courses: Course[] = data.map(item => ({
      course_id: item.course_id,
      title: item.title,
      description_short: item.description_short,
      instructor_id: item.instructor_id,
      instructor_name: item.instructor_name,
      instructor_expertise_level: item.instructor_expertise_level,
      duration_weeks: Number(item.duration_weeks),
      price_usd: Number(item.price_usd),
      is_premium: Boolean(item.is_premium),
      tags: Array.isArray(item.tags) ? item.tags : [],
      rating: Number(item.rating),
      last_updated: item.last_updated,
    }));

    // Cache the retrieved data in background
    await localStore.saveCoursesCache(courses);
    await localStore.saveLastSyncedTime(new Date().toISOString());

    // Retrieve cached courses merged with local enrollments
    return await localStore.getCachedCourses();
  },

  /**
   * Queries local storage courses and filters/sorts/searches at the data/repository layer.
   */
  async getCourses(filters: FilterState): Promise<Course[]> {
    let courses = await localStore.getCachedCourses();

    const { searchQuery, premiumFilter, enrollmentFilter, sortBy, sortOrder } = filters;

    // 1. Search Query (Title, Tags, or Instructor name) - Case Insensitive
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase().trim();
      courses = courses.filter(course => {
        const matchesTitle = course.title.toLowerCase().includes(query);
        const matchesInstructor = course.instructor_name.toLowerCase().includes(query);
        const matchesTags = course.tags.some(tag => tag.toLowerCase().includes(query));
        return matchesTitle || matchesInstructor || matchesTags;
      });
    }

    // 2. Premium / Free Filter
    if (premiumFilter === 'premium') {
      courses = courses.filter(course => course.is_premium);
    } else if (premiumFilter === 'free') {
      courses = courses.filter(course => !course.is_premium);
    }

    // 3. Enrollment Filter
    if (enrollmentFilter === 'enrolled') {
      courses = courses.filter(course => course.is_enrolled);
    } else if (enrollmentFilter === 'not_enrolled') {
      courses = courses.filter(course => !course.is_enrolled);
    }

    // 4. Sorting (Rating, Price, Duration)
    courses.sort((a, b) => {
      let valA: number;
      let valB: number;

      if (sortBy === 'rating') {
        valA = a.rating;
        valB = b.rating;
      } else if (sortBy === 'price') {
        valA = a.price_usd;
        valB = b.price_usd;
      } else {
        valA = a.duration_weeks;
        valB = b.duration_weeks;
      }

      if (sortOrder === 'asc') {
        return valA - valB;
      } else {
        return valB - valA;
      }
    });

    return courses;
  },

  /**
   * Toggles enrollment locally, updating state instantly.
   */
  async updateEnrollment(courseId: string, isEnrolled: boolean): Promise<Course[]> {
    await localStore.setEnrollment(courseId, isEnrolled);
    return await localStore.getCachedCourses();
  },
};
