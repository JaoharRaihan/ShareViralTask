import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { CourseListScreen } from '../screens/CourseListScreen';
import { CourseDetailScreen } from '../screens/CourseDetailScreen';

export type RootStackParamList = {
  CourseList: undefined;
  CourseDetail: { courseId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="CourseList"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0F172A', // Slate 900
          shadowColor: 'transparent',
          elevation: 0,
        },
        headerTintColor: '#F8FAFC', // Slate 50
        headerTitleStyle: {
          fontWeight: '700',
          fontFamily: 'System',
        },
        headerBackTitleVisible: false,
        cardStyle: { backgroundColor: '#020617' }, // Slate 950
      }}
    >
      <Stack.Screen
        name="CourseList"
        component={CourseListScreen}
        options={{ title: 'Course Portal' }}
      />
      <Stack.Screen
        name="CourseDetail"
        component={CourseDetailScreen}
        options={{ title: 'Course Details' }}
      />
    </Stack.Navigator>
  );
}
