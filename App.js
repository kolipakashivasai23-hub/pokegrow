import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Nunito_400Regular, Nunito_700Bold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { useEffect, useState } from 'react';
import { View, Text, StatusBar, Modal, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from './screens/HomeScreen';
import GoalsScreen from './screens/GoalsScreen';
import PokedexScreen from './screens/PokedexScreen';
import JournalScreen from './screens/JournalScreen';
import SidequestScreen from './screens/SidequestScreen';
import ProfileScreen from './screens/ProfileScreen';
import EvolutionScreen from './screens/EvolutionScreen';
import LegendaryUnlockScreen from './screens/LegendaryUnlockScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SplashScreen from './assets/splash-screen';
import WeeklyReport from './components/WeeklyReport';
import CompletionToast from './components/CompletionToast';
import BadgeToast from './components/BadgeToast';
import ErrorBoundary from './components/ErrorBoundary';

import { useStore } from './store/useStore';
import { 
  registerForNotifications, 
  scheduleMorningReminder, 
  scheduleEveningReminder 
} from './lib/notifications';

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

  const pendingEvolution = useStore((state) => state.pendingEvolution);
  const pendingLegendaryUnlock = useStore((state) => state.pendingLegendaryUnlock);

  useEffect(() => {
    useStore.getState().resetDailyGoals();
    
    // Initialize Local/Push Notifications
    async function initNotifications() {
      await registerForNotifications();
      await scheduleMorningReminder(8, 0);
      await scheduleEveningReminder(21, 0);
    }
    initNotifications();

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
        <NavigationContainer>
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
