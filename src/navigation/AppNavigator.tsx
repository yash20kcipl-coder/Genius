import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { navigationRef, onNavigationReady } from './navigationUtils';
import { useAndroidBackHandler } from './hooks/useAndroidBackHandler';
import { MainTabs } from './MainTabs';

// Auth Screens
import SplashScreen from '../screens/Auth/SplashScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import OnboardingScreen from '../screens/Auth/OnboardingScreen';
import OTPVerificationScreen from '../screens/Auth/OTPVerificationScreen';

// Surveyor & Capture Screens
import SurveyorDetailScreen from '../screens/Surveyor/SurveyorDetailScreen';
import SurveyorDetailMockScreen from '../screens/Surveyor/SurveyorDetailMockScreen';
import CaptureMediaScreen from '../screens/Capture/CaptureMediaScreen';
import CaptureMediaMockScreen from '../screens/Capture/CaptureMediaMockScreen';

// Schedule, Visit & Task Screens
import TodaySurveyScreen from '../screens/TodaySurvey';
import { VisitDetailScreen } from '../screens/VisitDetail';
import { AvailabilityScreen } from '../screens/Availability';
import { ScheduleSyncScreen } from '../screens/Schedule';
import { OverdueTasksScreen } from '../screens/OverdueTasks';
import { PendingAssignmentsScreen } from '../screens/PendingAssignments';

// Account & Expense Screens
import ProfileScreen from '../screens/Home/ProfileScreen';
import NotificationsScreen from '../screens/Home/NotificationsScreen';
import { LogExpenseScreen, ExpenseHistoryScreen } from '../screens/Expense';

export { navigationRef };

const Stack = createNativeStackNavigator<RootStackParamList>();
const SLIDE_RIGHT = { animation: 'slide_from_right' as const };

export default function AppNavigator() {
  useAndroidBackHandler();

  return (
    <NavigationContainer ref={navigationRef} onReady={onNavigationReady}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Auth & Entry */}
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />

        {/* Main Bottom Tabs */}
        <Stack.Screen name="MainTabs" component={MainTabs} />

        {/* Surveyor & Media Capture */}
        <Stack.Screen name="SurveyorDetail" component={SurveyorDetailScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="SurveyorDetailMock" component={SurveyorDetailMockScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="CaptureMedia" component={CaptureMediaScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="CaptureMediaMock" component={CaptureMediaMockScreen} options={SLIDE_RIGHT} />

        {/* Schedule, Visits & Tasks */}
        <Stack.Screen name="TodaySurvey" component={TodaySurveyScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="ScheduleVisitDetail" component={VisitDetailScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="VisitDetail" component={VisitDetailScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="Availability" component={AvailabilityScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="ScheduleSync" component={ScheduleSyncScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="OverdueTasks" component={OverdueTasksScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="PendingAssignments" component={PendingAssignmentsScreen} options={SLIDE_RIGHT} />

        {/* Account & Expenses */}
        <Stack.Screen name="Notifications" component={NotificationsScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="LogExpense" component={LogExpenseScreen} options={SLIDE_RIGHT} />
        <Stack.Screen name="ExpenseHistory" component={ExpenseHistoryScreen} options={SLIDE_RIGHT} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
