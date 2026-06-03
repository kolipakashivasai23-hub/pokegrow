import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function registerForNotifications() {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (window.Notification.permission === 'default') {
        await window.Notification.requestPermission();
      }
    }
    return;
  }
  if (!Device.isDevice) return;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;
}

export async function scheduleMorningReminder(hour = 8, minute = 0) {
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Morning Reminder at ${hour}:${minute}`);
    return;
  }
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔥 Your team needs you, Trainer!',
        body: 'Check your goals and keep your streak alive.',
        sound: true,
      },
      trigger: { hour, minute, repeats: true },
    });
  } catch (e) {
    console.warn('scheduleMorningReminder failed:', e);
  }
}

export async function scheduleEveningReminder(hour = 21, minute = 0) {
  if (Platform.OS === 'web') {
    console.log(`[Web Notification] Scheduled Evening Reminder at ${hour}:${minute}`);
    return;
  }
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🌙 End of day check-in',
        body: 'Write in your journal and complete any remaining goals.',
        sound: true,
      },
      trigger: { hour, minute, repeats: true },
    });
  } catch (e) {
    console.warn('scheduleEveningReminder failed:', e);
  }
}

function showWebNotification(title, body) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
    if (window.Notification.permission === 'granted') {
      new window.Notification(title, { body });
    } else {
      console.log(`[Web Notification (No Permission)] ${title} - ${body}`);
    }
  }
}

export async function sendStreakWarning(streakCount) {
  if (Platform.OS === 'web') {
    showWebNotification('⚠️ Streak in danger!', `Your ${streakCount} day streak will break at midnight. Complete a goal now!`);
    return;
  }
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚠️ Streak in danger!',
        body: `Your ${streakCount} day streak will break at midnight. Complete a goal now!`,
        sound: true,
      },
      trigger: { seconds: 1 },
    });
  } catch (e) {
    console.warn('sendStreakWarning failed:', e);
  }
}

export async function sendEvolutionReady(pokemonName) {
  if (Platform.OS === 'web') {
    showWebNotification('✨ Evolution ready!', `${pokemonName} is about to evolve! Complete one more goal.`);
    return;
  }
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '✨ Evolution ready!',
        body: `${pokemonName} is about to evolve! Complete one more goal.`,
        sound: true,
      },
      trigger: { seconds: 1 },
    });
  } catch (e) {
    console.warn('sendEvolutionReady failed:', e);
  }
}

export async function sendSidequestUnlocked(questName) {
  if (Platform.OS === 'web') {
    showWebNotification('⚔️ New Sidequest available!', `${questName} is now available. Complete it for bonus XP!`);
    return;
  }
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚔️ New Sidequest available!',
        body: `${questName} is now available. Complete it for bonus XP!`,
        sound: true,
      },
      trigger: { seconds: 1 },
    });
  } catch (e) {
    console.warn('sendSidequestUnlocked failed:', e);
  }
}
