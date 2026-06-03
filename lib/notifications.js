import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// This controls how notifications appear when app is open
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// Helper to show mock notifications on Web
function showWebNotification(title, body) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
    if (window.Notification.permission === 'granted') {
      new window.Notification(title, { body });
    } else {
      console.log(`[Web Notification (No Permission)] ${title} - ${body}`);
    }
  }
}

// Request all permissions needed
export async function registerForNotifications() {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (window.Notification.permission === 'default') {
        await window.Notification.requestPermission();
      }
    }
    return true;
  }

  if (!Device.isDevice) {
    console.log('Notifications only work on real device');
    return false;
  }

  // Check existing permission
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Request if not granted
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permission denied');
    return false;
  }

  // Android specific channel setup
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'PokéGrow Notifications',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#ffcb05',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: false,
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('streak', {
      name: 'Streak Warnings',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 500, 200, 500],
      lightColor: '#ff6b35',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('evolution', {
      name: 'Evolution Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 300, 100, 300, 100, 300],
      lightColor: '#ffcb05',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('sidequest', {
      name: 'Sidequest Updates',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#c084fc',
      sound: 'default',
    });
  }

  return true;
}

// Cancel all scheduled notifications before rescheduling
export async function cancelAllNotifications() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Schedule morning notification — fires every day at set hour
export async function scheduleMorningReminder(hour = 8, minute = 0) {
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Morning Reminder at ${hour}:${minute}`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔥 Your team needs you, Trainer!',
      body: 'Check your goals and keep your streak alive.',
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.HIGH,
      channelId: 'default',
      data: { screen: 'Home', type: 'morning' },
    },
    trigger: {
      hour,
      minute,
      repeats: true,
      channelId: 'default',
    },
  });
}

// Schedule evening notification
export async function scheduleEveningReminder(hour = 21, minute = 0) {
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Evening Reminder at ${hour}:${minute}`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌙 Evening check-in, Trainer',
      body: 'Write in your journal and complete remaining goals.',
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.HIGH,
      channelId: 'default',
      data: { screen: 'Journal', type: 'evening' },
    },
    trigger: {
      hour,
      minute,
      repeats: true,
      channelId: 'default',
    },
  });
}

// Schedule midday check-in
export async function scheduleMiddayReminder(hour = 13, minute = 0) {
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Midday Reminder at ${hour}:${minute}`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚡ Midday check-in!',
      body: 'How many goals have you completed so far today?',
      sound: 'default',
      channelId: 'default',
      data: { screen: 'Goals', type: 'midday' },
    },
    trigger: {
      hour,
      minute,
      repeats: true,
      channelId: 'default',
    },
  });
}

// Streak warning — fires same day at 10 PM if streak is active
export async function scheduleStreakWarning(currentStreak) {
  if (currentStreak === 0) return;
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Streak Warning for streak: ${currentStreak}`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `⚠️ Streak in danger! ${currentStreak} days at risk`,
      body: 'Complete at least one goal before midnight to keep your streak alive!',
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
      channelId: 'streak',
      data: { screen: 'Goals', type: 'streak_warning' },
    },
    trigger: {
      hour: 22,
      minute: 0,
      repeats: true,
      channelId: 'streak',
    },
  });
}

// Evolution ready notification — fires immediately
export async function sendEvolutionReadyNotification(pokemonName) {
  if (Platform.OS === 'web') {
    showWebNotification('✨ Evolution ready!', `${pokemonName} is almost ready to evolve! Complete one more goal now.`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '✨ Evolution incoming!',
      body: `${pokemonName} is almost ready to evolve! Complete one more goal now.`,
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.HIGH,
      channelId: 'evolution',
      data: { screen: 'Home', type: 'evolution_ready' },
    },
    trigger: null,
  });
}

// Keep backward compatibility for old import names
export async function sendEvolutionReady(pokemonName) {
  await sendEvolutionReadyNotification(pokemonName);
}

// Keep backward compatibility for immediate streak warnings
export async function sendStreakWarning(currentStreak) {
  if (Platform.OS === 'web') {
    showWebNotification('⚠️ Streak in danger!', `Your ${currentStreak} day streak will break at midnight. Complete a goal now!`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚠️ Streak in danger!',
      body: `Your ${currentStreak} day streak will break at midnight. Complete a goal now!`,
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
      channelId: 'streak',
      data: { screen: 'Goals', type: 'streak_warning' },
    },
    trigger: null,
  });
}

// Sidequest notification — fires immediately
export async function sendSidequestCompleteNotification(questName, xpEarned) {
  if (Platform.OS === 'web') {
    showWebNotification('⚔️ Sidequest Complete!', `${questName} — +${xpEarned} XP earned!`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚔️ Sidequest Complete!',
      body: `${questName} — +${xpEarned} XP earned!`,
      sound: 'default',
      channelId: 'sidequest',
      data: { screen: 'Quests', type: 'sidequest' },
    },
    trigger: null,
  });
}

// Keep backward compatibility
export async function sendSidequestUnlocked(questName) {
  if (Platform.OS === 'web') {
    showWebNotification('⚔️ New Sidequest available!', `${questName} is now available. Complete it for bonus XP!`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚔️ New Sidequest available!',
      body: `${questName} is now available. Complete it for bonus XP!`,
      sound: 'default',
      channelId: 'sidequest',
      data: { screen: 'Quests', type: 'sidequest_unlocked' },
    },
    trigger: null,
  });
}

// Rival taunt notification — fires daily at 10 AM
export async function scheduleRivalNotification(rivalName, taunt) {
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Rival Taunt from ${rivalName} at 10:00 AM`);
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${rivalName}: ${taunt}`,
      body: "Don't let your rival beat you today!",
      sound: 'default',
      channelId: 'default',
      data: { screen: 'Home', type: 'rival' },
    },
    trigger: {
      hour: 10,
      minute: 0,
      repeats: true,
      channelId: 'default',
    },
  });
}

// Weekly report notification — fires every Sunday at 8 PM
export async function scheduleWeeklyReport() {
  if (Platform.OS === 'web') {
    console.log('[Web Notification] Scheduled Weekly Report at Sunday 8:00 PM');
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📊 Your Weekly Report is ready!',
      body: 'See how your team performed this week.',
      sound: 'default',
      channelId: 'default',
      data: { screen: 'Profile', type: 'weekly_report' },
    },
    trigger: {
      weekday: 1, // Sunday trigger (in standard iOS/Android, Sunday=1)
      hour: 20,
      minute: 0,
      repeats: true,
      channelId: 'default',
    },
  });
}

// Setup ALL notifications at once — call this on app load
export async function setupAllNotifications(appStats, rivalName, rivalTaunt) {
  if (Platform.OS === 'web') return;
  
  const granted = await registerForNotifications();
  if (!granted) return;

  await cancelAllNotifications();

  let settings = {
    morning: true,
    midday: true,
    evening: true,
    streak: true,
    rival: true,
    weekly: true,
  };

  try {
    const val = await AsyncStorage.getItem('notif_settings');
    if (val) {
      settings = { ...settings, ...JSON.parse(val) };
    } else {
      // Fallback compatibility with old individual storage keys if they exist
      const morningVal = await AsyncStorage.getItem('pref:morning_reminder');
      const eveningVal = await AsyncStorage.getItem('pref:evening_reminder');
      const streakVal = await AsyncStorage.getItem('pref:streak_warnings');
      if (morningVal !== null) settings.morning = JSON.parse(morningVal);
      if (eveningVal !== null) settings.evening = JSON.parse(eveningVal);
      if (streakVal !== null) settings.streak = JSON.parse(streakVal);
    }
  } catch (e) {
    console.warn('Failed to load notification settings in setupAllNotifications:', e);
  }

  if (settings.morning) await scheduleMorningReminder(8, 0);
  if (settings.midday) await scheduleMiddayReminder(13, 0);
  if (settings.evening) await scheduleEveningReminder(21, 0);
  if (settings.streak) await scheduleStreakWarning(appStats?.current_daily_streak || 0);
  if (settings.weekly) await scheduleWeeklyReport();

  if (settings.rival && rivalName && rivalTaunt) {
    await scheduleRivalNotification(rivalName, rivalTaunt);
  }

  console.log('All notifications scheduled successfully based on preferences');
}

// Get list of all scheduled notifications for debugging
export async function getScheduledNotifications() {
  if (Platform.OS === 'web') return [];
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  console.log('Scheduled notifications:', scheduled.length);
  return scheduled;
}
