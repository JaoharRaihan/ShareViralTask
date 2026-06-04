import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useCourseStore } from '../store/useCourseStore';

type DetailScreenRouteProp = RouteProp<RootStackParamList, 'CourseDetail'>;

export function CourseDetailScreen() {
  const route = useRoute<DetailScreenRouteProp>();
  const navigation = useNavigation();
  const { courseId } = route.params;

  const { courses, toggleEnrollment } = useCourseStore();

  // Retrieve course details from store
  const course = useMemo(() => {
    return courses.find(c => c.course_id === courseId);
  }, [courses, courseId]);

  const stars = useMemo(() => {
    if (!course) return '';
    const count = Math.round(course.rating);
    return '★'.repeat(count) + '☆'.repeat(5 - count);
  }, [course]);

  if (!course) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Course not found.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleEnrollmentToggle = () => {
    toggleEnrollment(course.course_id, !course.is_enrolled);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Title section */}
        <View style={styles.headerSection}>
          <View style={styles.badgeRow}>
            {course.is_premium ? (
              <View style={[styles.badge, styles.premiumBadge]}>
                <Text style={styles.badgeText}>PREMIUM</Text>
              </View>
            ) : (
              <View style={[styles.badge, styles.freeBadge]}>
                <Text style={styles.badgeText}>FREE</Text>
              </View>
            )}
            {course.is_enrolled && (
              <View style={[styles.badge, styles.enrolledBadge]}>
                <Text style={styles.badgeText}>✓ ENROLLED</Text>
              </View>
            )}
          </View>
          <Text style={styles.title}>{course.title}</Text>
        </View>

        {/* Rating and Duration Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>RATING</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingNumber}>{course.rating.toFixed(1)}</Text>
              <Text style={styles.ratingStars}>{stars}</Text>
            </View>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statLabel}>DURATION</Text>
            <Text style={styles.statValue}>{course.duration_weeks} Weeks</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statLabel}>PRICE</Text>
            <Text style={styles.statValue}>
              {course.price_usd > 0 ? `$${course.price_usd.toFixed(2)}` : 'Free'}
            </Text>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.description}>{course.description_short}</Text>
        </View>

        {/* Instructor Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructor</Text>
          <View style={styles.instructorCard}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {course.instructor_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={styles.instructorDetails}>
              <Text style={styles.instructorName}>{course.instructor_name}</Text>
              <Text style={styles.instructorExpertise}>
                {course.instructor_expertise_level || 'Professional Instructor'}
              </Text>
            </View>
          </View>
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills Covered</Text>
          <View style={styles.tagsContainer}>
            {course.tags.map((tag, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Action Footer Button */}
      <View style={styles.actionFooter}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            course.is_enrolled ? styles.enrolledButton : styles.enrollButton,
          ]}
          onPress={handleEnrollmentToggle}
          activeOpacity={0.8}
        >
          <Text style={styles.actionButtonText}>
            {course.is_enrolled ? 'Unenroll from Course' : 'Enroll Now'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // Slate 955
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, // Leave space for sticky button
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#020617',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#334155',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  headerSection: {
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  badge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  premiumBadge: {
    backgroundColor: '#701A75', // Violet
  },
  freeBadge: {
    backgroundColor: '#065F46', // Emerald
  },
  enrolledBadge: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  badgeText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 34,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 24,
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  statValue: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingNumber: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
    marginRight: 4,
  },
  ratingStars: {
    color: '#F59E0B',
    fontSize: 11,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  description: {
    color: '#CBD5E1',
    fontSize: 16,
    lineHeight: 24,
  },
  instructorCard: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#312E81', // Indigo 900
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6366F1',
  },
  avatarText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  instructorDetails: {
    marginLeft: 16,
    flex: 1,
  },
  instructorName: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  instructorExpertise: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#1E293B',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  tagText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '600',
  },
  actionFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0F172A',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  actionButton: {
    height: 52,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enrollButton: {
    backgroundColor: '#4F46E5', // Indigo 600
  },
  enrolledButton: {
    backgroundColor: '#EF4444', // Red 500
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
