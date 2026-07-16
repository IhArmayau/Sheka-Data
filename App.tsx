import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ServicesScreen from './src/screens/ServicesScreen';
import WalletScreen from './src/screens/WalletScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PurchaseScreen from './src/screens/PurchaseScreen';
import AirtimeScreen from './src/screens/AirtimeScreen';
import CableScreen from './src/screens/CableScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';

// New Service Screen Imports
import ElectricityScreen from './src/screens/ElectricityScreen';
import ExamPinsScreen from './src/screens/ExamPinsScreen';
import ReferralsScreen from './src/screens/ReferralsScreen';
import SupportScreen from './src/screens/SupportScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import BankInfoScreen from './src/screens/BankInfoScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function HomeStack({ userId }: { userId: string }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, cardStyle: { backgroundColor: '#F8FAFC' } }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} initialParams={{ userId }} />
      <Stack.Screen name="Services" component={ServicesScreen} />
      <Stack.Screen name="Purchase" component={PurchaseScreen} initialParams={{ userId }} />
      <Stack.Screen name="Airtime" component={AirtimeScreen} />
      <Stack.Screen name="Cable" component={CableScreen} />
      
      {/* Registered Service Screens */}
      <Stack.Screen name="Electricity" component={ElectricityScreen} />
      <Stack.Screen name="ExamPins" component={ExamPinsScreen} />
      <Stack.Screen name="Referrals" component={ReferralsScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="BankInfo" component={BankInfoScreen} />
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
