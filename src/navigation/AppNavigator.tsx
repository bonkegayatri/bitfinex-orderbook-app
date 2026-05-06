import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OrderBookScreen from '../screens/OrderBookScreen';

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  OrderBookScreen: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const MyDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: '#0d1117',
      card: '#161b22',
      text: '#c9d1d9',
      border: '#30363d',
    },
  };

  return (
    <NavigationContainer theme={MyDarkTheme}>
      <Stack.Navigator initialRouteName="OrderBookScreen">
        <Stack.Screen
          name="OrderBookScreen"
          component={OrderBookScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
