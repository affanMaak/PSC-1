import { AppRegistry } from 'react-native';
import 'react-native-gesture-handler';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

// Register background handler for Firebase messages
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('📨 Background message received:', remoteMessage);

    // Display notification using Notifee when app is in background
    const channelId = await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
        sound: 'default',
    });

    await notifee.displayNotification({
        title: remoteMessage.notification?.title || 'Notification',
        body: remoteMessage.notification?.body || '',
        android: {
            channelId,
            smallIcon: 'ic_launcher',
            sound: 'default',
            pressAction: {
                id: 'default',
            },
        },
    });
});

// Register Notifee background event handler
notifee.onBackgroundEvent(async ({ type, detail }) => {
    console.log('📲 Notifee background event:', type, detail);

    if (type === EventType.PRESS) {
        // User pressed the notification
        console.log('User pressed notification:', detail.notification);
    }
});

AppRegistry.registerComponent(appName, () => App);
