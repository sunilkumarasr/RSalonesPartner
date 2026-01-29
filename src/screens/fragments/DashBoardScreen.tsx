import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import colors from '../../styles/colors';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Animated, PanResponder } from 'react-native';
import { BASE_URL } from '../../api/api';
import { OrderItem } from '../../models/OrderItem';
import Snackbar from 'react-native-snackbar';

type Props = {
  navigation: any;
};

const DashBoardScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState<string | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [BusListingId, setBusListingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingList, setBookingList] = useState([]);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [showAcceptPopup, setShowAcceptPopup] = useState(false);
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [selectedCancelReason, setSelectedCancelReason] = useState<
    string | null
  >(null);

  //name
  const getUserName = useCallback(async () => {
    const savedName = await StorageService.getItem(StorageKeys.UserName);
    setName(savedName);
  }, []);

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
        `${BASE_URL}/partner-orders/?confirmation_status=Pending&business_listing_id=${BusListingId}&order_date&time_slot&payment_status=`,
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
          source={require('../../assets/images/applogo.png')}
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
                marginEnd: 15,
              }}
            >
              {' '}
              Confirm{' '}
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
      </View>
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

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useFocusEffect(
    useCallback(() => {
      getUserName();
      getBusListingId();
      getUserToken();
      fetchBookings();
    }, [getUserName, getBusListingId, getUserToken, fetchBookings]),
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
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 15,
          backgroundColor: colors.bgcolor,
          padding: 10,
          borderRadius: 10,
          marginHorizontal: 15,
          marginTop: 10,
        }}
      >
        <Image
          source={require('../../assets/images/userProfile.png')}
          style={{
            height: 45,
            width: 45,
          }}
        />

        <View style={{ flex: 1, marginStart: 10 }}>
          <Text style={{ fontSize: 13, color: colors.gray }}>{name + ','}</Text>
          <Text style={styles.TotalAmount}>₹10000</Text>
        </View>

        {/* notifications */}
        {/* <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 25,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Image
              source={require('../../assets/images/notifications.png')}
              style={{
                height: 25,
                width: 25,
                tintColor: colors.black,
              }}
            />
          </View> */}

        <TouchableOpacity
          onPress={() => navigation.navigate('MyEearningsScreen')}
        >
          <Image
            source={require('../../assets/images/filter.png')}
            style={{
              height: 20,
              width: 20,
              tintColor: colors.black,
            }}
          />
        </TouchableOpacity>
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
    </View>
  );
};

export default DashBoardScreen;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    padding: 5,
  },
  TotalAmount: {
    fontSize: 17,
    fontWeight: '500',
    color: colors.black,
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
