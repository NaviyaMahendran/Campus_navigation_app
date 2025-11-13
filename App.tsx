import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import AdminScreen from './src/screens/AdminScreen';
import AdminAuthScreen from './src/screens/AdminAuthScreen';
import PostScreen from './src/screens/PostScreen';
import EventsScreen from './src/screens/EventsScreen';
import MapScreen from './src/screens/MapScreen';
import DepartmentSearchScreen from './src/screens/DepartmentSearchScreen';
import TimetableScreen from './src/screens/TimetableScreen';
import { View, Text } from 'react-native';
import { AuthContextProvider, useAuth } from './src/context/AuthContext';

const Stack = createStackNavigator();

// Define separate navigators for authenticated and unauthenticated states
const AuthStack = createStackNavigator();
const AppStack = createStackNavigator();

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="AdminAuth" component={AdminAuthScreen} />
  </AuthStack.Navigator>
);

interface AppNavigatorProps {
  initialRouteName: string;
}

const AppNavigator: React.FC<AppNavigatorProps> = ({ initialRouteName }) => (
  <AppStack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteName}>
    <AppStack.Screen name="Home" component={HomeScreen} />
    <AppStack.Screen name="Admin" component={AdminScreen} />
    <AppStack.Screen name="Posts" component={PostScreen} />
    <AppStack.Screen name="Events" component={EventsScreen} />
    <AppStack.Screen name="Map" component={MapScreen} />
    <AppStack.Screen name="DepartmentSearch" component={DepartmentSearchScreen} />
    <AppStack.Screen name="Timetable" component={TimetableScreen} />
  </AppStack.Navigator>
);

const RootNavigator: React.FC = () => {
  const { session, userRole, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading application...</Text>
      </View>
    );
  }

  const initialAppRoute = userRole === 'admin' ? 'Admin' : 'Home';

  return (
    <NavigationContainer>
      {session ? (
        <AppNavigator initialRouteName={initialAppRoute} />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthContextProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </AuthContextProvider>
  );
}
