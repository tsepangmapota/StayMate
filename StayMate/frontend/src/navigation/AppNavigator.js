import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../design/theme';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import MapScreen from '../screens/MapScreen';
import CommunityScreen from '../screens/CommunityScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SavedPostsScreen from '../screens/SavedPostsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RoomDetailsScreen from '../screens/RoomDetailsScreen';
import ListingFormScreen from '../screens/ListingFormScreen';
import RoommateFormScreen from '../screens/RoommateFormScreen';
import ChatScreen from '../screens/ChatScreen';
import MessagesScreen from '../screens/MessagesScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LandlordListingsScreen from '../screens/landlord/LandlordListingsScreen';
import LandlordAnalyticsScreen from '../screens/landlord/LandlordAnalyticsScreen';
import LandlordMessagesScreen from '../screens/landlord/LandlordMessagesScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const tabBarStyle = {
  position: 'absolute',
  left: 14,
  right: 14,
  bottom: 12,
  height: 74,
  borderRadius: 28,
  backgroundColor: 'rgba(10,14,20,0.98)',
  borderTopWidth: 0,
  borderWidth: 1,
  borderColor: colors.line,
  paddingTop: 9,
  paddingBottom: 9,
  ...shadows.deep
};

function TabIcon({ route, tabs, color, focused }) {
  return (
    <View
      style={{
        width: focused ? 50 : 42,
        height: 42,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? colors.primaryAccent : 'transparent',
        borderWidth: 0
      }}
    >
      <MaterialCommunityIcons
        name={tabs.find((tab) => tab.name === route.name)?.icon || 'circle'}
        color={focused ? '#FFFFFF' : color}
        size={22}
      />
      {focused ? (
        <View
          style={{
            position: 'absolute',
            bottom: -8,
            width: 18,
            height: 3,
            borderRadius: 999,
            backgroundColor: colors.secondaryAccent
          }}
        />
      ) : null}
    </View>
  );
}

function StudentTabNavigator() {
  const tabs = [
    { name: 'Home', component: HomeScreen, icon: 'view-dashboard' },
    { name: 'Discover', component: SearchScreen, icon: 'compass-outline' },
    { name: 'Map', component: MapScreen, icon: 'map-marker-radius' },
    { name: 'Community', component: CommunityScreen, icon: 'forum' },
    { name: 'Favorites', component: FavoritesScreen, icon: 'heart' },
    { name: 'Profile', component: ProfileScreen, icon: 'account-circle' }
  ];

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle,
        tabBarItemStyle: { borderRadius: 24 },
        tabBarIcon: ({ color, focused }) => (
          <TabIcon route={route} tabs={tabs} color={color} focused={focused} />
        )
      })}
    >
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} component={tab.component} />
      ))}
    </Tabs.Navigator>
  );
}

function LandlordTabNavigator() {
  const tabs = [
    { name: 'Listings', component: LandlordListingsScreen, icon: 'home-city-outline' },
    { name: 'Messages', component: LandlordMessagesScreen, icon: 'message-text-outline' },
    { name: 'Analytics', component: LandlordAnalyticsScreen, icon: 'chart-line' },
    { name: 'Profile', component: ProfileScreen, icon: 'account-circle' }
  ];

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle,
        tabBarItemStyle: { borderRadius: 24 },
        tabBarIcon: ({ color, focused }) => (
          <TabIcon route={route} tabs={tabs} color={color} focused={focused} />
        )
      })}
    >
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} component={tab.component} />
      ))}
    </Tabs.Navigator>
  );
}

function MainTabNavigator() {
  const { isLandlord } = useAuth();
  return isLandlord ? <LandlordTabNavigator /> : <StudentTabNavigator />;
}

export default function AppNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primaryAccent} />
      </View>
    );
  }

  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: colors.primaryAccent,
          background: colors.background,
          card: colors.card,
          text: colors.text,
          border: colors.line,
          notification: colors.primaryAccent
        }
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} options={{ headerShown: false }} />
            <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} options={{ headerShown: false }} />
            <Stack.Screen
              name="ListingForm"
              component={ListingFormScreen}
              options={({ route }) => ({ title: route.params?.room ? 'Edit listing' : 'Add listing' })}
            />
            <Stack.Screen name="RoommateForm" component={RoommateFormScreen} options={{ title: 'Roommate profile' }} />
            <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Messages" component={MessagesScreen} options={{ title: 'Messages' }} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
            <Stack.Screen name="SavedPosts" component={SavedPostsScreen} options={{ title: 'Saved posts' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Reset password' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
