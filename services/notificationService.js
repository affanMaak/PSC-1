import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { AppState } from 'react-native';

class NotificationService {
    constructor() {
        this.isInitialized = false;
        this.messageListener = null;
        this.appStateSubscription = null;
    }

    async requestUserPermission() {
        try {
            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;

            if (enabled) {
                console.log('🔔 Notification permission granted. Status:', authStatus);
            } else {
                console.log('🔕 Notification permission denied. Status:', authStatus);
            }
            return enabled;
        } catch (error) {
            console.log('❌ Error requesting permission:', error);
            return false;
        }
    }

    async displayLocalNotification(title, body) {
        try {
            console.log('📲 Displaying local notification:', title);

            // Create a channel (required for Android)
            const channelId = await notifee.createChannel({
                id: 'default',
                name: 'Default Channel',
                importance: AndroidImportance.HIGH,
                sound: 'default',
            });

            // Display a notification
            await notifee.displayNotification({
                title: title,
                body: body,
                android: {
                    channelId,
                    smallIcon: 'ic_launcher',
                    pressAction: {
                        id: 'default',
                    },
                    sound: 'default',
                },
            });
            console.log('✅ Notification displayed successfully');
        } catch (error) {
            console.error('❌ Error displaying notification:', error);
        }
    }

    setupForegroundListener() {
        // Remove existing listener if any
        if (this.messageListener) {
            this.messageListener();
            this.messageListener = null;
        }

        // Set up new listener
        this.messageListener = messaging().onMessage(async remoteMessage => {
            console.log('📨 Foreground Message received:', JSON.stringify(remoteMessage, null, 2));
            this.displayLocalNotification(
                remoteMessage.notification?.title || 'Notification',
                remoteMessage.notification?.body || ''
            );
        });
        console.log('👂 Foreground message listener set up');
    }

    async subscribeToTopics(user) {
        try {
            console.log('🔄 Subscribing to topics for user:', user?.role);

            // Everyone subscribes to 'all' topic
            await messaging().subscribeToTopic('all');
            console.log('✅ Subscribed to topic: all');

            if (user && user.role) {
                // Subscribe to role-specific topic
                const roleTopic = user.role.toLowerCase().replace('_', '');
                await messaging().subscribeToTopic(roleTopic);
                console.log(`✅ Subscribed to topic: ${roleTopic}`);

                // If admin or super_admin, also subscribe to admins topic
                if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
                    await messaging().subscribeToTopic('admins');
                    console.log('✅ Subscribed to topic: admins');
                }
            }
        } catch (error) {
            console.error('❌ Error subscribing to topics:', error);
        }
    }

    async unsubscribeFromTopics(user) {
        try {
            await messaging().unsubscribeFromTopic('all');
            if (user && user.role) {
                const roleTopic = user.role.toLowerCase().replace('_', '');
                await messaging().unsubscribeFromTopic(roleTopic);
                if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
                    await messaging().unsubscribeFromTopic('admins');
                }
            }
            console.log('✅ Unsubscribed from all topics');
        } catch (error) {
            console.error('❌ Error unsubscribing from topics:', error);
        }
    }

    async getAndLogToken() {
        try {
            const token = await messaging().getToken();
            console.log('🔑 FCM Token:', token);
            return token;
        } catch (error) {
            console.error('❌ Error getting FCM token:', error);
            return null;
        }
    }

    async initialize(user) {
        console.log('🚀 Initializing Notification Service...');

        // Request permission
        const permissionGranted = await this.requestUserPermission();
        if (!permissionGranted) {
            console.log('⚠️ Cannot initialize notifications without permission');
            return;
        }

        // Get and log the FCM token (useful for debugging)
        await this.getAndLogToken();

        // Set up foreground listener (only once)
        if (!this.isInitialized) {
            this.setupForegroundListener();
            this.isInitialized = true;
        }

        // Subscribe to topics
        if (user) {
            await this.subscribeToTopics(user);
        }

        // Set up AppState listener (only once)
        if (!this.appStateSubscription) {
            this.appStateSubscription = AppState.addEventListener('change', nextAppState => {
                if (nextAppState === 'active' && user) {
                    console.log('📱 App became active, re-subscribing to topics...');
                    this.subscribeToTopics(user);
                }
            });
        }

        console.log('✅ Notification Service initialized successfully');
    }
}

export const notificationService = new NotificationService();
