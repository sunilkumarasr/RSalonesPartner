import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  Modal,
  Platform,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import colors from '../styles/colors';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Animated, PanResponder } from 'react-native';
import { BASE_URL } from '../api/api';

type Props = { navigation: any };

const MyEearningsScreen: React.FC<Props> = ({ navigation }) => {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [BusListingId, setBusListingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingList, setBookingList] = useState([]);
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [selectedCancelReason, setSelectedCancelReason] = useState<
    string | null
  >(null);
  const [activeTab, setActiveTab] = useState('Today');
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  //token
  const getUserToken = useCallback(async () => {
    const saved = await StorageService.getItem(StorageKeys.UserTokenAccess);
    setUserToken(saved);
  }, []);

  //BusListingId
  const getBusListingId = useCallback(async () => {
    const savedBusListingId = await StorageService.getItem(
      StorageKeys.BusListingId,
    );
    setBusListingId(savedBusListingId);
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!userToken) return;

    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/partner-orders/?confirmation_status=&business_listing_id=${BusListingId}&order_date&time_slot&payment_status=`,
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );

      setBookingList(res.data || []);
    } catch (err) {
      console.log('Booking fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, [userToken, BusListingId]);

  const filteredData = bookingList;

  const cardDesign = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() =>
        navigation.navigate('OrderDetailsScreen', {
          orderId: item.order_id, // passing data
          orderData: item, // optional: send whole object
        })
      }
    >
      <View style={styles.topRow}>
        <Image
          source={require('../assets/images/applogo.png')}
          style={styles.logo}
        />

        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.appointmentId}># {item.order_id}</Text>
          <Text style={styles.title}>{item.business_name}</Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: colors.lightgreen,
          padding: 5,
          marginBottom: 5,
          borderRadius: 10,
          alignSelf: 'flex-start',
          borderWidth: 1,
          borderColor: colors.green,
        }}
      >
        <Text
          style={{
            color: colors.black,
            fontWeight: '400',
            textTransform: 'uppercase',
          }}
        >
          {item.payment_status}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Image
          source={require('../assets/images/dateic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>{item.order_date}</Text>
      </View>

      <View style={styles.infoRow}>
        <Image
          source={require('../assets/images/timeic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>{item.time_slot}</Text>
      </View>

      <View style={styles.infoRow}>
        <Image
          source={require('../assets/images/serviceic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>Amount: ₹{item.order_amount}</Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <Text style={{ color: colors.blue }}> Pending </Text>

        <View
          style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end' }}
        >
          <Text
            style={{
              color: colors.black,
              fontWeight: '600',
              backgroundColor: colors.primaryLight,
              padding: 8,
              borderRadius: 10,
              marginEnd: 15,
            }}
          >
            {' '}
            Confirm{' '}
          </Text>

          <TouchableOpacity onPress={() => setShowCancelPopup(true)}>
            {' '}
            <Text
              style={{
                color: colors.white,
                fontWeight: '600',
                backgroundColor: colors.red,
                padding: 8,
                borderRadius: 10,
              }}
            >
              {' '}
              Cancel{' '}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  //cancel reasons
  const cancelReasons = [
    'Customer did not arrive',
    'Customer requested to cancel',
    'Customer arrived late (beyond grace time)',
    'Service professional unavailable',
    'Slot not available / Overbooking',
    'Equipment or product unavailable',
    'Staff emergency',
    'Technical issue at salon',
    'Other',
  ];
  const translateY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5; // activate on vertical drag
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 150) {
          // drag enough → close modal
          setShowCancelPopup(false);
        } else {
          // snap back
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useFocusEffect(
    useCallback(() => {
      getUserToken();
      getBusListingId();
      fetchBookings();
    }, [getUserToken, getBusListingId, fetchBookings]),
  );

  if (loading) {
    return (
      <View style={styles.serviceCenter}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
    setShowDatePicker(false);
    setShowMonthPicker(false);
    setShowYearPicker(false);

    if (tab === 'Today') setSelectedDay(new Date());
    else if (tab === 'Day') setShowDatePicker(true);
    else if (tab === 'Month') setShowMonthPicker(true);
    else if (tab === 'Year') setShowYearPicker(true);
  };

  const displayDate = () => {
    if (activeTab === 'Today' || activeTab === 'Day')
      return selectedDay.toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    if (activeTab === 'Month')
      return `${months[selectedMonth]} ${selectedYear}`;
    if (activeTab === 'Year') return selectedYear.toString();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      {/* Back button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={require('../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
          />
        </View>
      </TouchableOpacity>

      <View style={styles.container}>
        {/* Tabs */}
        <View style={styles.topTabs}>
          {['Today', 'Day', 'Month', 'Year'].map((t, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => handleTabPress(t)}
              style={[styles.tab, activeTab === t && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === t && styles.activeTabText,
                ]}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Date Display */}
        <View style={styles.dateRow}>
          <Text style={styles.dateText}>{displayDate()}</Text>
          <Text style={styles.calendar}>📅</Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 15,
            backgroundColor: colors.bgcolor,
            padding: 10,
            borderRadius: 10,
            marginHorizontal: 15,
          }}
        >
          <Text style={styles.TotalAmount}>TotalAmount: ₹10000</Text>
        </View>

        {/* Day Picker */}
        {showDatePicker && (
          <DateTimePicker
            value={selectedDay}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, date) => {
              if (Platform.OS === 'android') {
                setShowDatePicker(false); // close picker after selection or cancel
                if (event.type === 'set' && date) {
                  // only update if user selects a date
                  setSelectedDay(date);
                }
              } else {
                if (date) setSelectedDay(date); // iOS keeps picker open
              }
            }}
          />
        )}

        {/* cancel */}
        <Modal visible={showCancelPopup} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <Animated.View
              style={[
                styles.modalContainer,
                {
                  transform: [{ translateY }],
                },
              ]}
              {...panResponder.panHandlers}
            >
              <Text style={styles.modalTitle}>Select Cancellation Reason</Text>

              {cancelReasons.map(reason => (
                <TouchableOpacity
                  key={reason}
                  onPress={() => setSelectedCancelReason(reason)}
                >
                  <Text
                    style={{
                      padding: 12,
                      backgroundColor:
                        selectedCancelReason === reason ? '#eee' : '#fff',
                    }}
                  >
                    {reason}
                  </Text>
                </TouchableOpacity>
              ))}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: 20,
                }}
              >
                <TouchableOpacity
                  style={[styles.okBtn, { flex: 1, marginRight: 10 }]}
                  onPress={() => {
                    if (!selectedCancelReason) {
                      Alert.alert(
                        'Select Reason',
                        'Please select a cancellation reason before continuing.',
                      );
                      return;
                    }
                    setShowCancelPopup(false);
                  }}
                >
                  <Text style={{ color: 'white', textAlign: 'center' }}>
                    OK
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.cancelBtn,
                    {
                      flex: 1,
                      marginLeft: 10,
                      borderWidth: 1,
                      borderColor: 'red',
                    },
                  ]}
                  onPress={() => {
                    setSelectedCancelReason(null);
                    setShowCancelPopup(false);
                  }}
                >
                  <Text
                    style={{
                      color: 'red',
                      fontWeight: '600',
                      textAlign: 'center',
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </Modal>

        {/* Month Picker */}
        <Modal visible={showMonthPicker} transparent animationType="slide">
          <View style={styles.modalBackground}>
            <View style={styles.modalContent}>
              <Picker
                selectedValue={selectedMonth}
                onValueChange={monthIndex => setSelectedMonth(monthIndex)}
              >
                {months.map((m, i) => (
                  <Picker.Item key={i} label={m} value={i} />
                ))}
              </Picker>
              <TouchableOpacity
                onPress={() => setShowMonthPicker(false)}
                style={styles.doneBtn}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Year Picker */}
        <Modal visible={showYearPicker} transparent animationType="slide">
          <View style={styles.modalBackground}>
            <View style={styles.modalContent}>
              <Picker
                selectedValue={selectedYear}
                onValueChange={year => setSelectedYear(year)}
              >
                {years.map(y => (
                  <Picker.Item key={y} label={`${y}`} value={y} />
                ))}
              </Picker>
              <TouchableOpacity
                onPress={() => setShowYearPicker(false)}
                style={styles.doneBtn}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* Card List */}
          <FlatList
            data={filteredData}
            renderItem={cardDesign}
            keyExtractor={item => item.id}
            contentContainerStyle={{}}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No bookings found</Text>
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default MyEearningsScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.white },
  container: {
    backgroundColor: colors.white,
    paddingTop: 10,
    alignItems: 'center',
  },
  TotalAmount: {
    fontSize: 17,
    fontWeight: '500',
    color: colors.black,
  },
  topTabs: { flexDirection: 'row', marginBottom: 30 },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#555',
    marginHorizontal: 6,
  },
  activeTab: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { color: colors.black },
  activeTabText: { color: colors.white, fontWeight: '600' },

  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  arrow: { color: colors.black, fontSize: 26, marginHorizontal: 10 },
  dateText: { color: colors.black, fontSize: 18, marginHorizontal: 8 },
  calendar: { color: colors.primary, fontSize: 22, marginLeft: 20 },

  modalBackground: {
    flex: 1,
    backgroundColor: '#00000055',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    paddingBottom: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  doneBtn: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
  },
  card: {
    backgroundColor: colors.white,
    padding: 5,
  },
  cardContainer: {
    margin: 5,
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  logo: {
    height: 60,
    width: 60,
    borderRadius: 8,
    backgroundColor: '#e6f0ff',
  },
  appointmentId: {
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  imgcard: {
    height: 20,
    width: 20,
    marginRight: 10,
    tintColor: colors.primary,
  },
  infoText: {
    fontSize: 13,
    color: '#333',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  },
  statText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  serviceCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
  },
  monthText: {
    fontSize: 13,
    color: '#999',
  },
  monthSelected: {
    color: colors.primary,
    fontWeight: 'bold',
    paddingBottom: 5,
    borderBottomWidth: 2,
    borderColor: colors.primary,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  okBtn: {
    backgroundColor: 'red',
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelBtn: {
    paddingVertical: 12,
    borderRadius: 8,
  },
});
