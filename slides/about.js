import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getAboutUs, getClubHistory } from '../config/apis';

// Fallback static data in case API fails
const fallbackAboutText = `Established in 1863 as the "Games Club", the Peshawar Services Club (PSC) has undergone various transformations, from being the HQ for the Vale Hunt Club in 1870 to "Peshawar Club" in 1899. Since 1947, its name changed multiple times until settling on "Peshawar Services Club" in 2011.

Spanning acres of land, PSC offers its members a place for socializing, various amenities, including indoor and outdoor sports facilities, dining areas, and elegant accommodations.`;

const fallbackHistoryItems = [

  {
    id: 4,
    image: require('../assets/img4.jpeg'),
    description: 'Peshawar Services Club (2023)',
    isLocal: true,
  },
];

const About = ({ navigation }) => {
  const [aboutText, setAboutText] = useState('');
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setError(null);

      // Fetch both About Us and History data in parallel
      const [aboutResponse, historyResponse] = await Promise.all([
        getAboutUs().catch(err => {
          console.log('About Us API error:', err);
          return null;
        }),
        getClubHistory().catch(err => {
          console.log('Club History API error:', err);
          return null;
        }),
      ]);

      // Set About Us text
      if (aboutResponse && aboutResponse.clubInfo) {
        setAboutText(aboutResponse.clubInfo);
      } else {
        setAboutText(fallbackAboutText);
      }

      // Set History items
      if (historyResponse && Array.isArray(historyResponse) && historyResponse.length > 0) {
        setHistoryItems(historyResponse.map(item => ({
          ...item,
          isLocal: false,
        })));
      } else {
        setHistoryItems(fallbackHistoryItems);
      }
    } catch (err) {
      console.error('Error fetching about data:', err);
      setError(err.message || 'Failed to load content');
      // Use fallback data on error
      setAboutText(fallbackAboutText);
      setHistoryItems(fallbackHistoryItems);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Render loading state
  if (loading) {
    return (
      <>
        <StatusBar backgroundColor="#fffaf2" barStyle="dark-content" />
        <View style={styles.container}>
          {/* Notch Header */}
          <ImageBackground
            source={require('../assets/notch.jpg')}
            style={styles.notch}
            imageStyle={styles.notchImage}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Icon name="arrow-back" size={28} color="#000" />
            </TouchableOpacity>
            <Text style={styles.headerText}>About PSC</Text>
          </ImageBackground>

          {/* Loading Spinner */}
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#A3834C" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar backgroundColor="#fffaf2" barStyle="dark-content" />
      <View style={styles.container}>
        {/* Notch Header */}
        <ImageBackground
          source={require('../assets/notch.jpg')}
          style={styles.notch}
          imageStyle={styles.notchImage}
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={28} color="#000" />
          </TouchableOpacity>

          {/* Title */}
          <Text style={styles.headerText}>About PSC</Text>
        </ImageBackground>

        {/* Scrollable Content */}
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#A3834C']}
                tintColor="#A3834C"
              />
            }
          >
            {/* Error Banner (if any) */}
            {error && (
              <View style={styles.errorBanner}>
                <Icon name="info-outline" size={16} color="#856404" />
                <Text style={styles.errorText}>
                  Showing offline content. Pull to refresh.
                </Text>
              </View>
            )}

            {/* About PSC Card */}
            <View style={styles.card}>
              <Text style={styles.contentText}>{aboutText}</Text>
            </View>

            {/* Divider */}
            <View style={styles.lineContainer}>
              <View style={styles.line} />
              <Text style={styles.lineText}>Down the Memory Lane</Text>
              <View style={styles.line} />
            </View>

            {/* Image Cards - Dynamic from API or fallback */}
            {historyItems.map((item, index) => (
              <View style={styles.imageCard} key={item.id || index}>
                <Image
                  source={item.isLocal ? item.image : { uri: item.image }}
                  style={styles.memoryImage}
                  resizeMode="cover"
                />
                <Text style={styles.imageCaption}>{item.description}</Text>
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  /* Fixed height notch header */
  notch: {
    height: 120, // 🔒 Fixed height (doesn't grow/shrink)
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 60, // space for arrow and title
    borderBottomEndRadius: 30,
    borderBottomStartRadius: 30,
    overflow: 'hidden',
  },
  notchImage: {
    resizeMode: 'cover',
  },

  /* Perfect horizontal alignment for arrow and title */
  backButton: {
    position: 'absolute',
    left: 20,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },

  headerText: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#000',
  },

  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  lineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#A3834C',
  },
  lineText: {
    marginHorizontal: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A3834C',
  },
  card: {
    backgroundColor: '#f1e3dcff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  contentText: {
    fontSize: 16,
    color: '#000000',
    lineHeight: 24,
    textAlign: 'justify',
    marginBottom: 12,
  },
  lineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#A3834C',
  },
  lineText: {
    marginHorizontal: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A3834C',
  },
  imageCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  memoryImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 8,
  },
  imageCaption: {
    fontSize: 15,
    color: '#A3834C',
    textAlign: 'center',
    fontWeight: '600',
    paddingHorizontal: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#A3834C',
    fontWeight: '500',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  errorText: {
    marginLeft: 8,
    fontSize: 13,
    color: '#856404',
  },
});

export default About;
