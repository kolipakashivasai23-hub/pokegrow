import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Nunito_400Regular, Nunito_700Bold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { useEffect, useState, useRef } from 'react';
import { View, Text, StatusBar, Modal, Platform, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';

import HomeScreen from './screens/HomeScreen';
import GoalsScreen from './screens/GoalsScreen';
import PokedexScreen from './screens/PokedexScreen';
import JournalScreen from './screens/JournalScreen';
import SidequestScreen from './screens/SidequestScreen';
import ProfileScreen from './screens/ProfileScreen';
import EvolutionScreen from './screens/EvolutionScreen';
import LegendaryUnlockScreen from './screens/LegendaryUnlockScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SplashScreen from './components/SplashScreen';
import WeeklyReport from './components/WeeklyReport';
import CompletionToast from './components/CompletionToast';
import BadgeToast from './components/BadgeToast';
import ErrorBoundary from './components/ErrorBoundary';

import { useStore } from './store/useStore';
import { syncGoalsFromSupabase, syncPokemonFromSupabase } from './lib/supabase';
import { setupAllNotifications } from './lib/notifications';

const Tab = createBottomTabNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({ 
    Nunito_400Regular, 
    Nunito_700Bold, 
    Nunito_900Black,
    PressStart2P_400Regular
  });
  
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWeeklyReport, setShowWeeklyReport] = useState(false);

  const notificationListener = useRef();
  const responseListener = useRef();
  const appState = useRef(AppState.currentState);
  const navigationRef = useRef();

  const pendingEvolution = useStore((state) => state.pendingEvolution);
  const pendingLegendaryUnlock = useStore((state) => state.pendingLegendaryUnlock);

  useEffect(() => {
    useStore.getState().resetDailyGoals();
    
    // Supabase cloud sync
    syncGoalsFromSupabase(useStore.getState().setGoals);
    syncPokemonFromSupabase(useStore.getState().pokemonRoster);
    
    // Initialize Local/Push Notifications
    async function initNotifications() {
      if (Platform.OS !== 'web') {
        const stats = useStore.getState().appStats;
        await setupAllNotifications(stats, 'Blue', "Smell ya later!");
      }
    }
    initNotifications();

    // Listen for incoming notifications while app is open
    if (Platform.OS !== 'web') {
      notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification received:', notification);
      });

      // Handle notification taps — navigate to correct screen
      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        const screen = response.notification.request.content.data?.screen;
        if (screen && navigationRef.current) {
          navigationRef.current.navigate(screen);
        }
      });
    }

    // Re-schedule notifications and refresh goals when app comes back to foreground
    const appStateSubscription = AppState.addEventListener('change', async (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        useStore.getState().resetDailyGoals();
        syncGoalsFromSupabase(useStore.getState().setGoals);
        if (Platform.OS !== 'web') {
          const stats = useStore.getState().appStats;
          await setupAllNotifications(stats, 'Blue', "Smell ya later!");
        }
      }
      appState.current = nextAppState;
    });

    // Check Onboarding
    async function checkOnboarding() {
      const complete = await AsyncStorage.getItem('onboarding_complete');
      if (complete !== 'true') {
        setShowOnboarding(true);
      }
    }
    checkOnboarding();

    // Check Weekly Report Sunday Alert
    async function checkWeeklyReport() {
      const today = new Date();
      const isSunday = today.getDay() === 0;
      if (isSunday) {
        const lastShown = await AsyncStorage.getItem('last_report_shown_date');
        const todayStr = today.toISOString().split('T')[0];
        if (lastShown !== todayStr) {
          setShowWeeklyReport(true);
        }
      }
    }
    checkWeeklyReport();

    return () => {
      if (Platform.OS !== 'web') {
        if (notificationListener.current) {
          Notifications.removeNotificationSubscription(notificationListener.current);
        }
        if (responseListener.current) {
          Notifications.removeNotificationSubscription(responseListener.current);
        }
      }
      appStateSubscription.remove();
    };
  }, []);

  const handleCloseReport = async () => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await AsyncStorage.setItem('last_report_shown_date', todayStr);
    } catch (e) {}
    setShowWeeklyReport(false);
  };

  const renderContent = () => {
    if (!fontsLoaded) {
      return (
        <View style={{ flex: 1, backgroundColor: '#050508', justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#e5b73b', fontSize: 14, fontFamily: 'Nunito_700Bold' }}>Loading PokéGrow...</Text>
        </View>
      );
    }

    if (showSplash) {
      return <SplashScreen onFinish={() => setShowSplash(false)} />;
    }

    if (showOnboarding) {
      return <OnboardingScreen onFinish={() => setShowOnboarding(false)} />;
    }

    return (
      <>
        <NavigationContainer ref={navigationRef}>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarStyle: { backgroundColor: '#0c0c14', borderTopColor: 'rgba(255, 255, 255, 0.04)', height: 70, paddingBottom: 10 },
              tabBarActiveTintColor: '#e5b73b',
              tabBarInactiveTintColor: '#6b7280',
              tabBarLabelStyle: { fontSize: 10, fontFamily: 'Nunito_700Bold' },
            }}>
            <Tab.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ 
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={focused ? 'home' : 'home-outline'} size={size - 2} color={color} />
                ) 
              }} 
            />
            <Tab.Screen 
              name="Goals" 
              component={GoalsScreen} 
              options={{ 
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={focused ? 'checkmark-circle' : 'checkmark-circle-outline'} size={size - 2} color={color} />
                ) 
              }} 
            />
            <Tab.Screen 
              name="Pokédex" 
              component={PokedexScreen} 
              options={{ 
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={focused ? 'book' : 'book-outline'} size={size - 2} color={color} />
                ) 
              }} 
            />
            <Tab.Screen 
              name="Quests" 
              component={SidequestScreen} 
              options={{ 
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={focused ? 'game-controller' : 'game-controller-outline'} size={size - 2} color={color} />
                ) 
              }} 
            />
            <Tab.Screen 
              name="Journal" 
              component={JournalScreen} 
              options={{ 
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={focused ? 'journal' : 'journal-outline'} size={size - 2} color={color} />
                ) 
              }} 
            />
            <Tab.Screen 
              name="Profile" 
              component={ProfileScreen} 
              options={{ 
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={focused ? 'person' : 'person-outline'} size={size - 2} color={color} />
                ) 
              }} 
            />
          </Tab.Navigator>
        </NavigationContainer>

        {/* Completion Sliding Toast Overlay */}
        <CompletionToast />

        {/* Badge Unlock Celebration Toast */}
        <BadgeToast />

        {/* Weekly analytical Sunday Report modal */}
        <WeeklyReport visible={showWeeklyReport} onClose={handleCloseReport} />

        {/* Evolution Animation Modal */}
        {pendingEvolution ? (
          Platform.OS === 'web' ? (
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }}>
              <EvolutionScreen pendingEvolution={pendingEvolution} />
            </View>
          ) : (
            <Modal visible transparent animationType="fade">
              <EvolutionScreen pendingEvolution={pendingEvolution} />
            </Modal>
          )
        ) : null}

        {/* Legendary Unlock Modal */}
        {pendingLegendaryUnlock ? (
          Platform.OS === 'web' ? (
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}>
              <LegendaryUnlockScreen pendingLegendaryUnlock={pendingLegendaryUnlock} />
            </View>
          ) : (
            <Modal visible transparent animationType="fade">
              <LegendaryUnlockScreen pendingLegendaryUnlock={pendingLegendaryUnlock} />
            </Modal>
          )
        ) : null}
      </>
    );
  };

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StatusBar barStyle="light-content" backgroundColor="#050508" />
        {renderContent()}
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
