import React from 'react';
import { MainTabParamList } from '../types';
import DashboardScreen from '../screens/Dashboard';
import { ScheduleScreen } from '../screens/Schedule';
import MyAssignmentScreen from '../screens/MyAssignment';
import { FloatingGlassTabBar } from './components/FloatingGlassTabBar';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingGlassTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Schedule" component={ScheduleScreen} />
      <Tab.Screen name="MyAssignment" component={MyAssignmentScreen} />
    </Tab.Navigator>
  );
};

export default MainTabs;
