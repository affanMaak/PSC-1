import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../auth/contexts/AuthContext';
import { getBaseUrl } from '../../config/apis';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SendNotificationScreen = () => {
    const navigation = useNavigation();
    const { user } = useAuth();

    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [selectedTopic, setSelectedTopic] = useState('all');
    const [loading, setLoading] = useState(false);

    const topics = [
        { id: 'all', label: 'All Users', icon: 'people', description: 'Send to everyone' },
        { id: 'member', label: 'Members Only', icon: 'person', description: 'Send to all members' },
        { id: 'admins', label: 'Admins Only', icon: 'shield', description: 'Send to admins & super admins' },
    ];

    const handleSendNotification = async () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Please enter a notification title');
            return;
        }
        if (!body.trim()) {
            Alert.alert('Error', 'Please enter a notification message');
            return;
        }

        setLoading(true);

        try {
            const token = await AsyncStorage.getItem('access_token');
            const baseUrl = getBaseUrl();

            const response = await fetch(`${baseUrl}/notification/send-push`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: title.trim(),
                    body: body.trim(),
                    topic: selectedTopic,
                }),
            });

            const result = await response.json();

            if (result.success) {
                Alert.alert(
                    'Success! 🎉',
                    `Notification sent successfully to ${topics.find(t => t.id === selectedTopic)?.label}`,
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                setTitle('');
                                setBody('');
                                setSelectedTopic('all');
                            },
                        },
                    ]
                );
            } else {
                Alert.alert('Error', result.error || 'Failed to send notification');
            }
        } catch (error) {
            console.error('Error sending notification:', error);
            Alert.alert('Error', 'Failed to send notification. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Check if user has permission
    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.notch}>
                    <ImageBackground
                        source={require('../../assets/notch.jpg')}
                        style={StyleSheet.absoluteFillObject}
                        imageStyle={styles.notchImage}
                    />
                    <View style={styles.notchContent}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Icon name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerText}>Access Denied</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </View>
                <View style={styles.accessDenied}>
                    <Icon name="lock-closed" size={64} color="#b48a64" />
                    <Text style={styles.accessDeniedText}>
                        Only Admins can access this feature
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.notch}>
                <ImageBackground
                    source={require('../../assets/notch.jpg')}
                    style={StyleSheet.absoluteFillObject}
                    imageStyle={styles.notchImage}
                />
                <View style={styles.notchContent}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Icon name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerText}>Send Notification</Text>
                    <View style={{ width: 40 }} />
                </View>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Title Input */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Notification Title</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter title..."
                        placeholderTextColor="#999"
                        value={title}
                        onChangeText={setTitle}
                        maxLength={100}
                    />
                    <Text style={styles.charCount}>{title.length}/100</Text>
                </View>

                {/* Message Input */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Message</Text>
                    <TextInput
                        style={[styles.input, styles.messageInput]}
                        placeholder="Enter your message..."
                        placeholderTextColor="#999"
                        value={body}
                        onChangeText={setBody}
                        multiline
                        numberOfLines={4}
                        maxLength={500}
                        textAlignVertical="top"
                    />
                    <Text style={styles.charCount}>{body.length}/500</Text>
                </View>

                {/* Topic Selection */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Send To</Text>
                    {topics.map((topic) => (
                        <TouchableOpacity
                            key={topic.id}
                            style={[
                                styles.topicOption,
                                selectedTopic === topic.id && styles.topicOptionSelected,
                            ]}
                            onPress={() => setSelectedTopic(topic.id)}
                        >
                            <View style={styles.topicIconContainer}>
                                <Icon
                                    name={topic.icon}
                                    size={24}
                                    color={selectedTopic === topic.id ? '#fff' : '#b48a64'}
                                />
                            </View>
                            <View style={styles.topicTextContainer}>
                                <Text
                                    style={[
                                        styles.topicLabel,
                                        selectedTopic === topic.id && styles.topicLabelSelected,
                                    ]}
                                >
                                    {topic.label}
                                </Text>
                                <Text
                                    style={[
                                        styles.topicDescription,
                                        selectedTopic === topic.id && styles.topicDescriptionSelected,
                                    ]}
                                >
                                    {topic.description}
                                </Text>
                            </View>
                            {selectedTopic === topic.id && (
                                <Icon name="checkmark-circle" size={24} color="#fff" />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Send Button */}
                <TouchableOpacity
                    style={[styles.sendButton, loading && styles.sendButtonDisabled]}
                    onPress={handleSendNotification}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <>
                            <Icon name="send" size={20} color="#fff" />
                            <Text style={styles.sendButtonText}>Send Notification</Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Info Box */}
                <View style={styles.infoBox}>
                    <Icon name="information-circle-outline" size={20} color="#666" />
                    <Text style={styles.infoText}>
                        Notifications will be delivered instantly to all users subscribed to the selected topic.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    notch: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomEndRadius: 30,
        borderBottomStartRadius: 30,
        overflow: 'hidden',
        minHeight: 120,
    },
    notchImage: {
        resizeMode: 'cover',
    },
    notchContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerText: {
        flex: 1,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#333',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    messageInput: {
        height: 120,
        textAlignVertical: 'top',
    },
    charCount: {
        textAlign: 'right',
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    topicOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: '#e0e0e0',
    },
    topicOptionSelected: {
        backgroundColor: '#b48a64',
        borderColor: '#b48a64',
    },
    topicIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#f5f0eb',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    topicTextContainer: {
        flex: 1,
    },
    topicLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    topicLabelSelected: {
        color: '#fff',
    },
    topicDescription: {
        fontSize: 13,
        color: '#666',
        marginTop: 2,
    },
    topicDescriptionSelected: {
        color: 'rgba(255,255,255,0.8)',
    },
    sendButton: {
        backgroundColor: '#b48a64',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        shadowColor: '#b48a64',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    sendButtonDisabled: {
        opacity: 0.7,
    },
    sendButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: '#e8f4fd',
        borderRadius: 12,
        padding: 15,
        marginTop: 20,
        marginBottom: 40,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: '#666',
        marginLeft: 10,
        lineHeight: 18,
    },
    accessDenied: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    accessDeniedText: {
        fontSize: 18,
        color: '#666',
        textAlign: 'center',
        marginTop: 20,
    },
});

export default SendNotificationScreen;
