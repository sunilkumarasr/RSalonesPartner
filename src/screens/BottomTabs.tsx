import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../styles/colors';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import { SafeAreaView } from 'react-native-safe-area-context';

// Screens
import DashBoardScreen from './fragments/DashBoardScreen';
import MyAppointmentsScreen from './fragments/MyAppointmentsScreen';
import ProfileMenuScreen from './fragments/ProfileMenuScreen';

export type BottomTabParamList = {
  DashBoard: undefined;
  MyAppointments: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

export default function BottomTabs() {
  useEffect(() => {
    // Ensure status bar is visible
    StatusBar.setHidden(false);
  }, []);

  const insets = useSafeAreaInsets();

  useEffect(() => {
    const handleContinue = async () => {
      await StorageService.setItem(StorageKeys.UserLogin, 'yes');
    };
    handleContinue();
  }, []);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.bgcolor }}
      edges={['top']}
    >
      {/* ✅ Move StatusBar inside the returned JSX */}
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused }) => {
            let icon;

            if (route.name === 'DashBoard') {
              icon = focused
                ? require('../assets/images/selecthome.png')
                : require('../assets/images/home.png');
            } else if (route.name === 'MyAppointments') {
              icon = focused
                ? require('../assets/images/selectsalon.png')
                : require('../assets/images/salon.png');
            } else if (route.name === 'Profile') {
              icon = focused
                ? require('../assets/images/selectprofile.png')
                : require('../assets/images/unselectprofile.png');
            }

            return (
              <Image
                source={icon}
                style={{
                  width: focused ? 25 : 22,
                  height: focused ? 25 : 22,
                }}
                resizeMode="contain"
              />
            );
          },

          tabBarLabel:
            route.name === 'DashBoard'
              ? 'DashBoard'
              : route.name === 'MyAppointments'
              ? 'My Appointments'
              : 'Profile',

          tabBarLabelStyle: {
            fontSize: 11,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.gray,
          tabBarStyle: {
            height: 56 + insets.bottom, // reduce a bit
            paddingBottom: insets.bottom,
            paddingTop: 4,
          },
        })}
      >
        <Tab.Screen name="DashBoard" component={DashBoardScreen} />
        <Tab.Screen name="MyAppointments" component={MyAppointmentsScreen} />
        <Tab.Screen name="Profile" component={ProfileMenuScreen} />
      </Tab.Navigator>
    </SafeAreaView>
  );
}
