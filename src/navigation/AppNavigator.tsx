import { Colors, Fonts } from '../theme';
import { RootStackParamList, MainTabParamList } from '../types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet, BackHandler, Platform, ToastAndroid } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';


// Screens
import HomeScreen from '../screens/Home/HomeScreen';
import DashboardScreen from '../screens/Dashboard';
import LoginScreen from '../screens/Auth/LoginScreen';
import SplashScreen from '../screens/Auth/SplashScreen';
import OnboardingScreen from '../screens/Auth/OnboardingScreen';
import MyAssignmentScreen from '../screens/Home/MyAssignmentScreen';
import CaptureMediaScreen from '../screens/Capture/CaptureMediaScreen';
import CaptureMediaMockScreen from '../screens/Capture/CaptureMediaMockScreen';
import OTPVerificationScreen from '../screens/Auth/OTPVerificationScreen';
import SurveyorDetailScreen from '../screens/Surveyor/SurveyorDetailScreen';
import SurveyorDetailMockScreen from '../screens/Surveyor/SurveyorDetailMockScreen';

// Assets

import {
  ScheduleScreen,
  ScheduleSyncScreen,
} from '../screens/Schedule';
import HomeIcon from '../assets/svg/home.svg';
import TodaySurveyScreen from '../screens/TodaySurvey';
import AssignmentIcon from '../assets/svg/assignment.svg';
import ProfileScreen from '../screens/Home/ProfileScreen';
import { VisitDetailScreen } from '../screens/VisitDetail';
import { AvailabilityScreen } from '../screens/Availability';
import { OverdueTasksScreen } from '../screens/OverdueTasks';
import NotificationsScreen from '../screens/Home/NotificationsScreen';
import { PendingAssignmentsScreen } from '../screens/PendingAssignments';
import { LogExpenseScreen, ExpenseHistoryScreen } from '../screens/Expense';
import { Calendar as CalendarIcon } from 'lucide-react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useRef } from 'react';
import { AppText } from '../components/common';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

function CalendarTabIcon({ width = 22, stroke, color, style }: any) {
  const iconColor = stroke || color || style?.color || Colors.textMuted;
  return <CalendarIcon size={width || 22} color={iconColor} strokeWidth={2.2} />;
}

function TabIcon({
  focused,
  Icon,
  label,
  type = 'stroke'
}: {
  focused: boolean;
  Icon: React.ComponentType<any>;
  label: string;
  type?: 'fill' | 'stroke';
}) {
  const activeColor = Colors.primary;
  const inactiveColor = Colors.textMuted;
  const color = focused ? activeColor : inactiveColor;

  return (
    <View style={tabStyles.iconContainer}>
      <Icon
        width={22}
        height={22}
        style={{ color }}
        {...(type === 'stroke' ? { stroke: color } : { fill: color })}
      />
      <AppText
        style={[tabStyles.label, focused && tabStyles.labelActive]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {label}
      </AppText>
    </View>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          tabStyles.tabBar,
          {
            height: 60 + insets.bottom,
            paddingTop: 10,
            paddingBottom: insets.bottom > 0 ? insets.bottom + 4 : 8,
          },
        ],
        tabBarShowLabel: false,
        tabBarIconStyle: {
          width: '100%',
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} Icon={HomeIcon} label="Home" type="stroke" />
          ),
        }}
      />
      <Tab.Screen
        name="Schedule"
        component={ScheduleScreen}
        options={{
          tabBarLabel: 'Schedule',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} Icon={CalendarTabIcon} label="Schedule" type="stroke" />
          ),
        }}
      />
      <Tab.Screen
        name="MyAssignment"
        component={MyAssignmentScreen}
        options={{
          tabBarLabel: 'My Assignment',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} Icon={AssignmentIcon} label="My Assignment" type="fill" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const lastBackPressTime = useRef(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      if (!navigationRef.isReady()) return false;

      const currentRoute = navigationRef.getCurrentRoute();
      const isHomeScreen = currentRoute?.name === 'Home';

      // 1. Double tap back to exit only on Home screen
      if (isHomeScreen) {
        const now = Date.now();
        if (now - lastBackPressTime.current < 2000) {
          BackHandler.exitApp();
          return true;
        }
        lastBackPressTime.current = now;
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
        return true;
      }

      // 2. Pop to previous screen if stack or tabs have history
      if (navigationRef.canGoBack()) {
        navigationRef.goBack();
        return true;
      }

      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
        <Stack.Screen
          name="SurveyorDetail"
          component={SurveyorDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="SurveyorDetailMock"
          component={SurveyorDetailMockScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="CaptureMedia"
          component={CaptureMediaScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="CaptureMediaMock"
          component={CaptureMediaMockScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="TodaySurvey"
          component={TodaySurveyScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="ScheduleVisitDetail"
          component={VisitDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="VisitDetail"
          component={VisitDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Availability"
          component={AvailabilityScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="ScheduleSync"
          component={ScheduleSyncScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="OverdueTasks"
          component={OverdueTasksScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="PendingAssignments"
          component={PendingAssignmentsScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="LogExpense"
          component={LogExpenseScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="ExpenseHistory"
          component={ExpenseHistoryScreen}
          options={{ animation: 'slide_from_right' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const tabStyles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 8,
  },
  iconContainer: {
    width: '100%',
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 4,
    paddingHorizontal: 4,
  },
  icon: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconActive: {
    opacity: 1,
  },
  label: {
    fontSize: 12,
    color: Colors.textMuted,
    fontFamily: Fonts.medium,
    textAlign: 'center',
  },
  labelActive: {
    color: Colors.primary,
    fontFamily: Fonts.semiBold,
  },
});
