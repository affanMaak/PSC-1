// screens/RulesScreen.js
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { contentService } from '../../config/apis';
import { useAuth } from '../auth/contexts/AuthContext';
import HtmlRenderer from './HtmlRenderer';

const RulesScreen = ({ navigation }) => {
    const { user, isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [rules, setRules] = useState({});
    [activeTab, setActiveTab] = useState('ROOM');

    const ruleTypes = [
        { key: 'CLUB', label: 'Club Rules', icon: 'account-group' },
        { key: 'ROOM', label: 'Room Rules', icon: 'bed' },
        { key: 'HALL', label: 'Hall Rules', icon: 'home-group' },
        { key: 'LAWN', label: 'Lawn Rules', icon: 'grass' },
        { key: 'PHOTOSHOOT', label: 'Photoshoot', icon: 'camera' },
    ];

    useEffect(() => {
        if (isAuthenticated) {
            fetchAllRules();
        }
    }, [isAuthenticated]);

    const fetchAllRules = async () => {
        try {
            setLoading(true);
            setError(null);

            const allRules = await contentService.getAllRules();
            setRules(allRules);
        } catch (err) {
            console.error('Error fetching rules:', err);
            setError('Failed to load rules. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAllRules();
        setRefreshing(false);
    };

    const renderTabButton = (type) => (
        <TouchableOpacity
            key={type.key}
            style={[
                styles.tabButton,
                activeTab === type.key && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab(type.key)}
        >
            <Icon
                name={type.icon}
                size={20}
                color={activeTab === type.key ? '#fff' : '#b48a64'}
            />
            <Text style={[
                styles.tabText,
                activeTab === type.key && styles.activeTabText,
            ]}>
                {type.label}
            </Text>
        </TouchableOpacity>
    );

    const renderContent = () => {
        if (loading) {
            return (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#b48a64" />
                    <Text style={styles.loadingText}>Loading rules...</Text>
                </View>
            );
        }

        if (error) {
            return (
                <View style={styles.centerContainer}>
                    <Icon name="alert-circle-outline" size={50} color="#ff6b6b" />
                    <Text style={styles.errorTitle}>Error Loading Rules</Text>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={fetchAllRules}
                    >
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        const currentRules = rules[activeTab] || [];

        if (currentRules.length === 0) {
            return (
                <View style={styles.centerContainer}>
                    <Icon name="file-document-outline" size={50} color="#999" />
                    <Text style={styles.noRulesText}>No rules available</Text>
                    <Text style={styles.noRulesSubtext}>
                        Rules for this section will appear here
                    </Text>
                </View>
            );
        }

        return (
            <ScrollView
                style={styles.rulesContainer}
                showsVerticalScrollIndicator={false}
            >
                {currentRules.map((rule, index) => (
                    <View key={rule._id || index} style={styles.ruleCard}>
                        <HtmlRenderer htmlContent={rule.content} />

                        {rule.updatedAt && (
                            <View style={styles.ruleFooter}>
                                <Text style={styles.updatedText}>
                                    Last updated: {new Date(rule.updatedAt).toLocaleDateString()}
                                </Text>
                                {rule.updatedBy && (
                                    <Text style={styles.updatedByText}>
                                        By: {rule.updatedBy}
                                    </Text>
                                )}
                            </View>
                        )}
                    </View>
                ))}
            </ScrollView>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="arrow-left" size={24} color="#000" />
                </TouchableOpacity>

                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Club Rules & Policies</Text>
                    <Text style={styles.headerSubtitle}>
                        Updated rules and regulations
                    </Text>
                </View>

                <View style={styles.headerRight} />
            </View>

            {/* Tab Navigation */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.tabContainer}
                contentContainerStyle={styles.tabContent}
            >
                {ruleTypes.map(renderTabButton)}
            </ScrollView>

            {/* Content */}
            <View style={styles.contentContainer}>
                {renderContent()}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FEF9F3',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitleContainer: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    headerRight: {
        width: 40,
    },
    tabContainer: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    tabContent: {
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    tabButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 8,
        marginHorizontal: 5,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#b48a64',
        backgroundColor: 'transparent',
    },
    activeTabButton: {
        backgroundColor: '#b48a64',
        borderColor: '#b48a64',
    },
    tabText: {
        marginLeft: 6,
        fontSize: 14,
        color: '#b48a64',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#fff',
    },
    contentContainer: {
        flex: 1,
        padding: 15,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
    },
    loadingText: {
        marginTop: 10,
        color: '#666',
        fontSize: 16,
    },
    errorTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#d32f2f',
        marginTop: 10,
        marginBottom: 5,
    },
    errorText: {
        textAlign: 'center',
        color: '#666',
        marginBottom: 20,
        lineHeight: 20,
    },
    retryButton: {
        backgroundColor: '#b48a64',
        paddingHorizontal: 25,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    noRulesText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 8,
        fontWeight: '600',
    },
    noRulesSubtext: {
        color: '#999',
        fontSize: 14,
        textAlign: 'center',
    },
    rulesContainer: {
        flex: 1,
    },
    ruleCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    ruleFooter: {
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    updatedText: {
        fontSize: 12,
        color: '#888',
        fontStyle: 'italic',
    },
    updatedByText: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
});

export default RulesScreen;