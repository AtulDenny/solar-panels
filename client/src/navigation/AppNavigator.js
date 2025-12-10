import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import InstallationListScreen from '../screens/installation/InstallationListScreen';
import AddInstallationScreen from '../screens/installation/AddInstallationScreen';
import InstallationDetailScreen from '../screens/installation/InstallationDetailScreen';
import VerificationScreen from '../screens/verification/VerificationScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';

// Components
import HeaderButton from '../components/common/HeaderButton';

// Utils
import { colors } from '../theme';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.primary,
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <Stack.Screen 
      name="Login" 
      component={LoginScreen} 
      options={{ headerShown: false }}
    />
    <Stack.Screen 
      name="Register" 
      component={RegisterScreen} 
      options={{ title: 'Create Account' }}
    />
    <Stack.Screen 
      name="ForgotPassword" 
      component={ForgotPasswordScreen} 
      options={{ title: 'Reset Password' }}
    />
  </Stack.Navigator>
);

const DashboardStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="Dashboard" 
      component={DashboardScreen} 
      options={{ 
        title: 'Solar Verification',
        headerRight: () => (
          <HeaderButton 
            iconName="notifications-outline" 
            onPress={() => console.log('Notifications pressed')} 
          />
        ),
      }}
    />
  </Stack.Navigator>
);

const InstallationStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="InstallationList" 
      component={InstallationListScreen} 
      options={{ title: 'My Installations' }} 
    />
    <Stack.Screen 
      name="AddInstallation" 
      component={AddInstallationScreen} 
      options={{ title: 'Add Installation' }} 
    />
    <Stack.Screen 
      name="InstallationDetail" 
      component={InstallationDetailScreen} 
      options={({ route }) => ({ title: route.params?.title || 'Installation' })} 
    />
  </Stack.Navigator>
);

const VerificationStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="VerificationHome" 
      component={VerificationScreen} 
      options={{ title: 'Verification' }} 
    />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="Profile" 
      component={ProfileScreen} 
      options={{ title: 'My Profile' }} 
    />
    <Stack.Screen 
      name="Settings" 
      component={SettingsScreen} 
      options={{ title: 'Settings' }} 
    />
  </Stack.Navigator>
);

const AppTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        if (route.name === 'DashboardTab') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'InstallationsTab') {
          iconName = focused ? 'solar-panel' : 'solar-panel-outline';
        } else if (route.name === 'VerificationTab') {
          iconName = focused ? 'camera' : 'camera-outline';
        } else if (route.name === 'ProfileTab') {
          iconName = focused ? 'person' : 'person-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textSecondary,
      tabBarStyle: {
        paddingTop: 8,
        paddingBottom: 8,
        height: 60,
      },
      tabBarLabelStyle: {
        fontSize: 12,
        marginBottom: 4,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen 
      name="DashboardTab" 
      component={DashboardStack} 
      options={{ title: 'Home' }} 
    />
    <Tab.Screen 
      name="InstallationsTab" 
      component={InstallationStack} 
      options={{ title: 'Installations' }} 
    />
    <Tab.Screen 
      name="VerificationTab" 
      component={VerificationStack} 
      options={{ title: 'Verify' }} 
    />
    <Tab.Screen 
      name="ProfileTab" 
      component={ProfileStack} 
      options={{ title: 'Profile' }} 
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  // In a real app, you would check the user's authentication status here
  const isAuthenticated = false; // Replace with actual auth state

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="AppTabs" component={AppTabs} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
