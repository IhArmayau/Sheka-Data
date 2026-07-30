import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import WalletScreen from './src/screens/WalletScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AccountSettingsScreen from './src/screens/AccountSettingsScreen';
import SecurityScreen from './src/screens/SecurityScreen';
import PurchaseScreen from './src/screens/PurchaseScreen';
import AirtimeScreen from './src/screens/AirtimeScreen';
import CableScreen from './src/screens/CableScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ServicesScreen from './src/screens/ServicesScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';

// Service Screen Imports
import ElectricityScreen from './src/screens/ElectricityScreen';
import ExamPinsScreen from './src/screens/ExamPinsScreen';
import ReferralsScreen from './src/screens/ReferralsScreen';
import SupportScreen from './src/screens/SupportScreen';

// Verification Menu, Dynamic Form & Slip Preview Screen Imports
import VerificationMenuScreen from './src/screens/VerificationMenuScreen';
import VerificationFormScreen from './src/screens/VerificationFormScreen';
import SlipPreviewScreen from './src/screens/SlipPreviewScreen';

// PIN Screen Imports
import PinVerificationScreen from './src/screens/PinVerificationScreen';
import CreatePinScreen from './src/screens/CreatePinScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function HomeStack({ userId }: { userId: string }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, cardStyle: { backgroundColor: '#F8FAFC' } }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} initialParams={{ userId }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} initialParams={{ userId }} />
      <Stack.Screen name="Services" component={ServicesScreen} />
      <Stack.Screen name="AccountSettings" component={AccountSettingsScreen} initialParams={{ userId }} />
      <Stack.Screen name="Security" component={SecurityScreen} initialParams={{ userId }} />
      <Stack.Screen name="Purchase" component={PurchaseScreen} initialParams={{ userId }} />
      <Stack.Screen name="Airtime" component={AirtimeScreen} initialParams={{ userId }} />
      <Stack.Screen name="Cable" component={CableScreen} initialParams={{ userId }} />

      {/* Registered Service Screens */}
      <Stack.Screen name="Electricity" component={ElectricityScreen} initialParams={{ userId }} />
      <Stack.Screen name="ExamPins" component={ExamPinsScreen} initialParams={{ userId }} />
      <Stack.Screen name="Referrals" component={ReferralsScreen} initialParams={{ userId }} />
      <Stack.Screen name="Support" component={SupportScreen} initialParams={{ userId }} />

      {/* Verification Menu, Dynamic Form & Slip Preview Screens */}
      <Stack.Screen name="VerificationMenu" component={VerificationMenuScreen} initialParams={{ userId }} />
      <Stack.Screen name="VerificationForm" component={VerificationFormScreen} initialParams={{ userId }} />
      <Stack.Screen name="SlipPreview" component={SlipPreviewScreen} />

      {/* PIN Screens */}
      <Stack.Screen name="PinVerification" component={PinVerificationScreen} />
      <Stack.Screen name="CreatePin" component={CreatePinScreen} />
    </Stack.Navigator>
  );
}

function TabNavigator({ userId, onLogout }: { userId: string, onLogout: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'apps';
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'History') iconName = focused ? 'list' : 'list-outline';
          else if (route.name === 'Wallet') iconName = focused ? 'wallet' : 'wallet-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0D9488',
        tabBarInactiveTintColor: '#94A3B8',
        headerShown: false,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
          elevation: 10,
        },
      })}
    >
      <Tab.Screen name="Home">
        {() => <HomeStack userId={userId} />}
      </Tab.Screen>
      <Tab.Screen name="History">
        {(props) => <HistoryScreen {...props} route={{ ...props.route, params: { userId } }} />}
      </Tab.Screen>
      <Tab.Screen name="Wallet">
        {(props) => <WalletScreen {...props} route={{ ...props.route, params: { userId } }} />}
      </Tab.Screen>
      <Tab.Screen name="Profile">
        {(props) => <ProfileScreen {...props} onLogout={onLogout} route={{ ...props.route, params: { userId } }} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'Login' | 'App'>('Login');
  const [userId, setUserId] = useState('');

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {currentScreen === 'Login' ? (
            <>
              <Stack.Screen name="Login">
                {(props) => (
                  <LoginScreen
                    {...props}
                    onLoginSuccess={(id: string) => {
                      setUserId(id);
                      setCurrentScreen('App');
                    }}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="Signup" component={SignupScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            </>
          ) : (
            <Stack.Screen name="App">
              {() => <TabNavigator userId={userId} onLogout={() => setCurrentScreen('Login')} />}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
