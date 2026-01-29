import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import colors from '../../styles/colors';
import { BASE_URL } from '../../api/api';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Animated, PanResponder } from 'react-native';
import { OrderItem } from '../../models/OrderItem';
import Snackbar from 'react-native-snackbar';

const TABS = ['pending', 'confirmed', 'started', 'completed', 'cancelled'];

type Props = {
  navigation: any;
};

const MyAppointmentsScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState<string | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [BusListingId, setBusListingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('pending');
  const [bookingList, setBookingList] = useState([]);

  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [showAcceptPopup, setShowAcceptPopup] = useState(false);
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [selectedCancelReason, setSelectedCancelReason] = useState<
    string | null
  >(null);
  const [showStartServicePopup, setStartServicePopup] = useState(false);
  const [showCompletedPopup, setCompletedPopup] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '']);
  const inputRefs = useRef<TextInput[]>([]);

  //name
  const getUserName = useCallback(async () => {
    const savedName = await StorageService.getItem(StorageKeys.UserName);
    setName(savedName);
  }, []);

  //BusListingId
  const getBusListingId = useCallback(async () => {
    const savedBusListingId = await StorageService.getItem(
      StorageKeys.BusListingId,
    );
    setBusListingId(savedBusListingId);
  }, []);

  //token
  const getUserToken = useCallback(async () => {
    const saved = await StorageService.getItem(StorageKeys.UserTokenAccess);
    setUserToken(saved);
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!userToken) return;

    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/partner-orders/?confirmation_status=${selectedTab.toLowerCase()}&business_listing_id=${BusListingId}&order_date&time_slot&payment_status=`,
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
  }, [userToken, BusListingId,  selectedTab]);

  const filteredData = bookingList;

  //list Design
  const renderCard = ({ item }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() =>
        navigation.navigate('OrderDetailsScreen', {
          orderId: item.order_id, // passing data
          orderData: item, // optional: send whole object
        })
      }
    >
      <View
        style={[styles.statusLabel, getStatusColor(item.confirmation_status)]}
      >
        <Text style={styles.statusText}>
          {item.confirmation_status?.toUpperCase()}
        </Text>
      </View>
      <View style={styles.topRow}>
        <Image
          source={require('../../assets/images/applogo.png')}
          style={styles.logo}
        />

        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.appointmentId}># {item.order_id}</Text>
          <Text style={styles.title}>{item.business_name}</Text>
        </View>
      </View>
      <View style={styles.infoRow}>
        <Image
          source={require('../../assets/images/dateic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>{item.order_date}</Text>
      </View>
      <View style={styles.infoRow}>
        <Image
          source={require('../../assets/images/timeic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>{item.time_slot}</Text>
      </View>
      <View style={styles.infoRow}>
        <Image
          source={require('../../assets/images/serviceic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>Amount: ₹{item.order_amount}</Text>
      </View>

      {/* PENDING */}
      {item.confirmation_status === 'pending' && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
            marginTop: 10,
          }}
        >
          {/* AcceptPopup */}
          <TouchableOpacity
            onPress={() => {
              setSelectedItem(item); // store the clicked item
              setShowAcceptPopup(true);
            }}
          >
            <Text
              style={{
                color: colors.black,
                fontWeight: '600',
                backgroundColor: colors.primaryLight,
                padding: 8,
                borderRadius: 10,
                marginEnd: 20,
              }}
            >
              Confirm
            </Text>
          </TouchableOpacity>

          {/* Canceled Popup */}
          <TouchableOpacity
            onPress={() => {
              setSelectedItem(item); // store the clicked item
              setShowCancelPopup(true);
            }}
          >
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
      )}

      {/* CONFIRMED */}
      {item.confirmation_status === 'confirmed' && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
            marginTop: 10,
          }}
        >
          {/* Start Service Popup */}
          <TouchableOpacity
            onPress={() => {
              setSelectedItem(item); // store the clicked item
              setStartServicePopup(true);
            }}
          >
            <Text
              style={{
                color: colors.black,
                fontWeight: '600',
                backgroundColor: colors.secondary,
                padding: 8,
                borderRadius: 10,
              }}
            >
              Service Start
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* STARTED */}
      {item.confirmation_status === 'started' && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
            marginTop: 10,
          }}
        >
          {/* Completed Popup */}
          <TouchableOpacity
            onPress={() => {
              setSelectedItem(item); // store the clicked item
              setCompletedPopup(true);
            }}
          >
            <Text
              style={{
                color: colors.white,
                fontWeight: '600',
                backgroundColor: colors.green,
                padding: 8,
                borderRadius: 10,
              }}
            >
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  //Order status change
  const updateOrder = async (
    orderId: number,
    businessId: number,
    statusNew: string,
  ): Promise<any> => {
    try {
      const response = await fetch(
        `${BASE_URL}/business/${businessId}/orders/${orderId}/update-confirmation/`,
        {
          method: 'PATCH', // ← most likely fix
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify({ confirmation_status: statusNew }),
        },
      );

      if (!response.ok) {
        console.error('HTTP Error:', response.status);
        return null;
      }

      const data = await response.json();

      fetchBookings();

      Snackbar.show({
        text: 'Status updated successfully!',
        duration: Snackbar.LENGTH_SHORT,
        backgroundColor: colors.green,
      });

      return data;
    } catch (error) {
      console.error('Network Error:', error);
      return null;
    }
  };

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

  //start service Enter OTP
  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text.slice(-1); // take only last digit
    setOtp(newOtp);

    // Focus next input if digit entered
    if (text && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }

    // If last input filled, optionally trigger submit here
  };
  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedTab, fetchBookings]);

  useFocusEffect(
    useCallback(() => {
      getUserName();
      getUserToken();
      getBusListingId();
      fetchBookings();
    }, [getUserName, getUserToken, getBusListingId, fetchBookings]),
  );

  if (loading) {
    return (
      <View style={styles.serviceCenter}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      {/* Top Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setSelectedTab(tab)}
            style={[
              styles.tabButton,
              selectedTab === tab && styles.activeTabButton,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Card List */}
      <FlatList
        data={filteredData}
        renderItem={renderCard}
        keyExtractor={item => item.id}
        contentContainerStyle={{
          paddingBottom: 30,
          marginTop: 0, // ⬅️ From 15 to 0
          paddingTop: 10,
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No bookings found</Text>
        }
      />

      {/* Pending */}
      {/* accept popup */}
      <Modal visible={showAcceptPopup} transparent animationType="slide">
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
            <Text style={{ alignSelf: 'center' }}>
              Are you sure want accept?
            </Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 20,
              }}
            >
              <TouchableOpacity
                style={[
                  {
                    backgroundColor: colors.green,
                    paddingVertical: 12,
                    borderRadius: 8,
                  },
                  { flex: 1, marginRight: 10 },
                ]}
                onPress={async () => {
                  if (!selectedItem) return;

                  // api run
                  const result = await updateOrder(
                    selectedItem.id,
                    selectedItem.business_listing_id,
                    'confirmed',
                  );
                  if (result) {
                    console.log('Order confirmed:', result);
                    setShowAcceptPopup(false);
                    setSelectedItem(null); // clear selection
                  } else {
                    console.log('Failed to confirm order');
                  }
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center' }}>Yes</Text>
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
                  setShowAcceptPopup(false);
                }}
              >
                <Text
                  style={{
                    color: 'red',
                    fontWeight: '600',
                    textAlign: 'center',
                  }}
                >
                  No
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* cancel popup */}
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
                onPress={async () => {
                  if (!selectedCancelReason) {
                    Alert.alert(
                      'Select Reason',
                      'Please select a cancellation reason before continuing.',
                    );
                    return;
                  }

                  // api run
                  if (!selectedItem) return;
                  const result = await updateOrder(
                    selectedItem.id,
                    selectedItem.business_listing_id,
                    'cancelled',
                  );
                  if (result) {
                    console.log('Order Cancelled:', result);
                    setShowCancelPopup(false);
                    setSelectedItem(null); // clear selection
                  } else {
                    console.log('Failed to Cancelled');
                  }
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center' }}>OK</Text>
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

      {/* Confirmed */}
      {/* Service Started popup */}
      <Modal visible={showStartServicePopup} transparent animationType="slide">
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
            <Text
              style={{
                alignSelf: 'center',
                fontSize: 18,
                fontWeight: '500',
                marginBottom: 5,
              }}
            >
              Enter OTP
            </Text>

            {/* OTP Input Boxes */}
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  style={styles.otpInput}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={text => handleChange(text, index)}
                  onKeyPress={e => handleKeyPress(e, index)}
                  ref={ref => {
                    if (ref) inputRefs.current[index] = ref;
                  }}
                />
              ))}
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 20,
              }}
            >
              <TouchableOpacity
                style={[styles.okBtn, { flex: 1, marginRight: 10 }]}
                onPress={async () => {
                  const enteredOtp = otp.join('').trim();

                  if (!enteredOtp) {
                    Snackbar.show({
                      text: 'Please enter the OTP.',
                      duration: Snackbar.LENGTH_SHORT,
                      backgroundColor: colors.red,
                    });
                    return;
                  }

                  if (enteredOtp.length < 4) {
                    Snackbar.show({
                      text: 'Incomplete OTP Please enter all 4 digits.',
                      duration: Snackbar.LENGTH_SHORT,
                      backgroundColor: colors.red,
                    });
                    return;
                  }

                  if (!selectedItem) return;
                  if (enteredOtp !== selectedItem.customer_otp) {
                    Snackbar.show({
                      text: 'Wrong OTP',
                      duration: Snackbar.LENGTH_SHORT,
                      backgroundColor: colors.red,
                    });
                    return;
                  }

                  // api run
                  if (!selectedItem) return;
                  if (enteredOtp === selectedItem.customer_otp) {
                    const result = await updateOrder(
                      selectedItem.id,
                      selectedItem.business_listing_id,
                      'started',
                    );
                    if (result) {
                      console.log('Order:', result);
                      setStartServicePopup(false);
                      setSelectedItem(null); // clear selection
                    } else {
                      console.log('Failed to Cancelled');
                    }
                  }
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center' }}>OK</Text>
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
                  setStartServicePopup(false);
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

      {/* Confirmed */}
      {/* Service Started popup */}
      <Modal visible={showCompletedPopup} transparent animationType="slide">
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
            <Text
              style={{
                alignSelf: 'center',
                fontSize: 18,
                fontWeight: '500',
                marginBottom: 5,
              }}
            >
              Are you sure want to complete ?
            </Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 20,
              }}
            >
              <TouchableOpacity
                style={[styles.okBtn, { flex: 1, marginRight: 10 }]}
                onPress={async () => {
                  // api run
                  if (!selectedItem) return;
                  const result = await updateOrder(
                    selectedItem.id,
                    selectedItem.business_listing_id,
                    'completed',
                  );
                  if (result) {
                    console.log('Order:', result);
                    setCompletedPopup(false);
                    setSelectedItem(null); // clear selection
                  } else {
                    console.log('Failed to Cancelled');
                  }
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center' }}>Yes</Text>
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
                  setCompletedPopup(false);
                }}
              >
                <Text
                  style={{
                    color: 'red',
                    fontWeight: '600',
                    textAlign: 'center',
                  }}
                >
                  No
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

// Helper: Status label background color
const getStatusColor = status => {
  switch (status?.toLowerCase()) {
    case 'pending':
      return { backgroundColor: colors.primaryLight };
    case 'confirmed':
      return { backgroundColor: '#e6f3ff' };
    case 'started':
      return { backgroundColor: colors.lightgreen };
    case 'completed':
      return { backgroundColor: '#dfffe1' };
    case 'cancelled':
      return { backgroundColor: colors.gridsidecolor };
    default:
      return { backgroundColor: '#eee' };
  }
};

export default MyAppointmentsScreen;

const styles = StyleSheet.create({
  topHeader: {
    paddingHorizontal: 15,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topProfile: {
    height: 35,
    width: 35,
  },
  topNameView: {
    flex: 1,
    marginTop: 10,
    marginStart: 10,
    marginBottom: 10,
  },
  cardContainer: {
    margin: 10,
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  serviceCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'red',
    borderRadius: 10,
    minWidth: 18,
    paddingHorizontal: 4,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#333',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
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
  subtitle: {
    fontSize: 12,
    color: '#888',
  },
  imgcard: {
    height: 20,
    width: 20,
    marginRight: 10,
    tintColor: colors.primary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
  },
  infoText: {
    fontSize: 13,
    color: '#333',
  },
  linkText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  tabButton: {
    paddingVertical: 10,
  },
  activeTabButton: {
    borderBottomWidth: 3,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 12,
    color: '#777',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: colors.white,
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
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
  otpContainer: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
  },
});
