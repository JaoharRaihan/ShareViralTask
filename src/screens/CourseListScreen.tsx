import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useCourseStore } from '../store/useCourseStore';
import { Course, SortKey, SortOrder } from '../types/course';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CourseList'>;

// Memoized Course Item Component for optimized FlatList performance
const CourseItem = React.memo(({ course, onPress }: { course: Course; onPress: () => void }) => {
  const stars = useMemo(() => {
    const count = Math.round(course.rating);
    return '★'.repeat(count) + '☆'.repeat(5 - count);
  }, [course.rating]);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {course.title}
        </Text>
        {course.is_premium ? (
          <View style={[styles.badge, styles.premiumBadge]}>
            <Text style={styles.badgeText}>PREMIUM</Text>
          </View>
        ) : (
          <View style={[styles.badge, styles.freeBadge]}>
            <Text style={styles.badgeText}>FREE</Text>
          </View>
        )}
      </View>

      <Text style={styles.cardDescription} numberOfLines={2}>
        {course.description_short}
      </Text>

      <View style={styles.instructorContainer}>
        <Text style={styles.instructorLabel}>Instructor:</Text>
        <Text style={styles.instructorName}>{course.instructor_name}</Text>
      </View>

      <View style={styles.tagsContainer}>
        {course.tags.slice(0, 3).map((tag, idx) => (
          <View key={idx} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingStars}>{stars}</Text>
          <Text style={styles.ratingNumber}>{course.rating.toFixed(1)}</Text>
        </View>

        <View style={styles.detailsContainer}>
          <Text style={styles.footerDetailText}>{course.duration_weeks} weeks</Text>
          <Text style={styles.priceText}>
            {course.price_usd > 0 ? `$${course.price_usd.toFixed(2)}` : 'Free'}
          </Text>
        </View>
      </View>

      {course.is_enrolled && (
        <View style={styles.enrolledOverlay}>
          <Text style={styles.enrolledOverlayText}>✓ ENROLLED</Text>
        </View>
      )}
    </TouchableOpacity>
  );
});

export function CourseListScreen() {
  const navigation = useNavigation<NavigationProp>();
  
  const {
    courses,
    filters,
    isLoading,
    isSyncing,
    syncError,
    lastSynced,
    isOffline,
    loadLocalData,
    syncFromRemote,
    updateFilters,
  } = useCourseStore();

  const [searchText, setSearchText] = useState(filters.searchQuery);
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // Load cache on mount, then trigger sync in the background
  useEffect(() => {
    loadLocalData();
    syncFromRemote();
  }, [loadLocalData, syncFromRemote]);

  // Debounce search input to avoid expensive rendering & filtering updates
  useEffect(() => {
    const handler = setTimeout(() => {
      updateFilters({ searchQuery: searchText });
    }, 350);

    return () => clearTimeout(handler);
  }, [searchText, updateFilters]);

  const handleRefresh = useCallback(() => {
    syncFromRemote();
  }, [syncFromRemote]);

  const toggleSort = useCallback((field: SortKey) => {
    const isSameField = filters.sortBy === field;
    const newOrder: SortOrder = isSameField && filters.sortOrder === 'desc' ? 'asc' : 'desc';
    updateFilters({ sortBy: field, sortOrder: newOrder });
  }, [filters.sortBy, filters.sortOrder, updateFilters]);

  const formatLastSynced = useMemo(() => {
    if (!lastSynced) return 'Never';
    const date = new Date(lastSynced);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }, [lastSynced]);

  const renderItem = useCallback(({ item }: { item: Course }) => {
    return (
      <CourseItem
        course={item}
        onPress={() => navigation.navigate('CourseDetail', { courseId: item.course_id })}
      />
    );
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />

      {/* Offline Banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineBannerText}>
            You are offline. Showing cached courses.
          </Text>
        </View>
      )}

      {/* Search and Filters Header */}
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search courses, tags, instructors..."
            placeholderTextColor="#64748B"
            value={searchText}
            onChangeText={setSearchText}
            clearButtonMode="while-editing"
          />
          <TouchableOpacity
            style={[styles.filterIconButton, showFiltersPanel && styles.activeFilterButton]}
            onPress={() => setShowFiltersPanel(!showFiltersPanel)}
          >
            <Text style={styles.filterIconText}>⚙ Filters</Text>
          </TouchableOpacity>
        </View>

        {/* Sync Info Header */}
        <View style={styles.syncRow}>
          <Text style={styles.syncText}>Last synced: {formatLastSynced}</Text>
          {isSyncing && <ActivityIndicator size="small" color="#6366F1" style={styles.syncIndicator} />}
        </View>

        {/* Expandable Detailed Filter Panel */}
        {showFiltersPanel && (
          <View style={styles.filterPanel}>
            <Text style={styles.panelSectionTitle}>Types</Text>
            <View style={styles.filterButtonGroup}>
              {['all', 'free', 'premium'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.panelButton,
                    filters.premiumFilter === type && styles.activePanelButton,
                  ]}
                  onPress={() => updateFilters({ premiumFilter: type as any })}
                >
                  <Text
                    style={[
                      styles.panelButtonText,
                      filters.premiumFilter === type && styles.activePanelButtonText,
                    ]}
                  >
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.panelSectionTitle}>Enrollment</Text>
            <View style={styles.filterButtonGroup}>
              {['all', 'enrolled', 'not_enrolled'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.panelButton,
                    filters.enrollmentFilter === status && styles.activePanelButton,
                  ]}
                  onPress={() => updateFilters({ enrollmentFilter: status as any })}
                >
                  <Text
                    style={[
                      styles.panelButtonText,
                      filters.enrollmentFilter === status && styles.activePanelButtonText,
                    ]}
                  >
                    {status.replace('_', ' ').toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.panelSectionTitle}>Sort By</Text>
            <View style={styles.filterButtonGroup}>
              {['rating', 'price', 'duration'].map((field) => {
                const isActive = filters.sortBy === field;
                const arrow = isActive ? (filters.sortOrder === 'asc' ? ' ↑' : ' ↓') : '';
                return (
                  <TouchableOpacity
                    key={field}
                    style={[styles.panelButton, isActive && styles.activePanelButton]}
                    onPress={() => toggleSort(field as SortKey)}
                  >
                    <Text
                      style={[
                        styles.panelButtonText,
                        isActive && styles.activePanelButtonText,
                      ]}
                    >
                      {field.toUpperCase() + arrow}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* Sync Error Alert (Subtle banner) */}
      {syncError && !isOffline && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>Sync warning: {syncError}</Text>
        </View>
      )}

      {/* Courses List */}
      {isLoading && courses.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Loading course catalog...</Text>
        </View>
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(item) => item.course_id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          initialNumToRender={5}
          maxToRenderPerBatch={10}
          windowSize={10}
          refreshControl={
            <RefreshControl
              refreshing={isSyncing}
              onRefresh={handleRefresh}
              tintColor="#6366F1"
              colors={['#6366F1']}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyTitle}>No Courses Found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search query or filters.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // Slate 950
  },
  offlineBanner: {
    backgroundColor: '#991B1B', // Dark Red
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineBannerText: {
    color: '#FEE2E2',
    fontSize: 13,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#78350F', // Dark Orange
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  errorBannerText: {
    color: '#FEF3C7',
    fontSize: 12,
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#0F172A', // Slate 900
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#F8FAFC',
    fontSize: 15,
  },
  filterIconButton: {
    marginLeft: 10,
    height: 44,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  activeFilterButton: {
    backgroundColor: '#4F46E5', // Indigo 600
  },
  filterIconText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    justifyContent: 'space-between',
  },
  syncText: {
    color: '#64748B',
    fontSize: 12,
  },
  syncIndicator: {
    marginLeft: 6,
  },
  filterPanel: {
    marginTop: 14,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  panelSectionTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: 8,
  },
  filterButtonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  panelButton: {
    backgroundColor: '#0F172A',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  activePanelButton: {
    backgroundColor: '#6366F1', // Indigo 500
    borderColor: '#818CF8',
  },
  panelButtonText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  activePanelButtonText: {
    color: '#F8FAFC',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    position: 'relative',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  premiumBadge: {
    backgroundColor: '#701A75', // Violet
  },
  freeBadge: {
    backgroundColor: '#065F46', // Emerald
  },
  badgeText: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '800',
  },
  cardDescription: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  instructorContainer: {
    flexDirection: 'row',
    marginTop: 12,
  },
  instructorLabel: {
    color: '#64748B',
    fontSize: 13,
  },
  instructorName: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  tag: {
    backgroundColor: '#1E293B',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    color: '#38BDF8', // Sky 400
    fontSize: 11,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingStars: {
    color: '#F59E0B', // Amber
    fontSize: 14,
  },
  ratingNumber: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  detailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerDetailText: {
    color: '#64748B',
    fontSize: 13,
    marginRight: 10,
  },
  priceText: {
    color: '#818CF8', // Indigo 400
    fontSize: 15,
    fontWeight: '800',
  },
  enrolledOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#10B981', // Emerald 500
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderBottomLeftRadius: 10,
  },
  enrolledOverlayText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 12,
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
  },
});
