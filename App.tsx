import React from 'react';
import 'react-native-gesture-handler';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './src/types/types';

import Splash from './src/screens/Splash';
import LoginScreen from './src/screens/Logins/LoginScreen';
import BottomTabs from './src/screens/BottomTabs';
import DashBoardScreen from './src/screens/fragments/DashBoardScreen';
import MyAppointmentsScreen from './src/screens/fragments/DashBoardScreen';
import ProfileMenuScreen from './src/screens/fragments/ProfileMenuScreen';
import FaqScreen from './src/screens/FaqScreen';
import TermsAndConditionsScreen from './src/screens/TermsAndConditionsScreen';
import PrivacyPolicyScreen from './src/screens/PrivacyPolicyScreen';
import OrderDetailsScreen from './src/screens/OrderDetailsScreen';
import MyEearningsScreen from './src/screens/MyEearningsScreen';
import ProfileScreen from './src/screens/ProfileScreen';  
import ForgotPasswordScreen from './src/screens/Logins/ForgotPasswordScreen.tsx';
import OTPForgotPasswordScreen from './src/screens/Logins/OTPForgotPasswordScreen.tsx';
import CreateNewPassword from './src/screens/Logins/CreateNewPassword.tsx';


const Stack = createStackNavigator<RootStackParamList>();

const App = () => {
  return (
    <SafeAreaProvider>
       <StatusBar
        translucent={false}
        backgroundColor="#ff4400"
        barStyle="light-content"
        hidden={false}
      />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="LoginScreen" component={LoginScreen} />
          <Stack.Screen name="BottomTabs" component={BottomTabs} />
          <Stack.Screen name="DashBoardScreen" component={DashBoardScreen} />
          <Stack.Screen name="MyAppointmentsScreen" component={MyAppointmentsScreen} />
          <Stack.Screen name="ProfileMenuScreen" component={ProfileMenuScreen} />
          <Stack.Screen name="FaqScreen" component={FaqScreen} />
          <Stack.Screen name="TermsAndConditionsScreen" component={TermsAndConditionsScreen} />
          <Stack.Screen name="PrivacyPolicyScreen" component={PrivacyPolicyScreen} />
          <Stack.Screen name="OrderDetailsScreen" component={OrderDetailsScreen} />
          <Stack.Screen name="MyEearningsScreen" component={MyEearningsScreen} />
          <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
          <Stack.Screen name="OTPForgotPasswordScreen" component={OTPForgotPasswordScreen} />
          <Stack.Screen name="CreateNewPassword" component={CreateNewPassword} />
          
          
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  ); 
};

export default App;