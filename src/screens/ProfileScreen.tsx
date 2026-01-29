import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
} from 'react-native';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import { BASE_URL, ENDPOINTS } from '../api/api';
import colors from '../styles/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

interface UserData {
  id: number;
  full_name: string;
  email: string;
  phone_number: string;
}

interface BusinessListing {
  id: number;
  title: string;
  mobile_no: string;
  whatsapp_no: string;
  gender: string;
  email_id: string;
  approval_status: string;
}

interface ClientData {
  user_data: UserData;
  business_listings: BusinessListing[];
  city: string;
  state: string;
  age: string;
  address_line1: string;
  address_line2: string;
}
const ProfileScreen = ({ navigation }: any) => {
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);

  // Get token from storage
  const getUserToken = useCallback(async () => {
    const saved = await StorageService.getItem(StorageKeys.UserTokenAccess);
    setUserToken(saved);
  }, []);

  // Fetch client data once token is available
  const fetchClientData = useCallback(async () => {
    if (!userToken) return;

    try {
      const res = await fetch(`${BASE_URL}/${ENDPOINTS.GET_PROFILE}/`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${userToken}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      setClientData(data);
    } catch (err) {
      console.error(err);
    }
  }, [userToken]);

  useEffect(() => {
    getUserToken();
  }, [getUserToken]);

  useEffect(() => {
    fetchClientData();
  }, [fetchClientData]);

  if (!clientData) return <Text>Loading...</Text>;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 👇 Show the status bar */}
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      {/* 👇 Header below the status bar */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginStart: 15, marginBottom: 5, marginTop: 15 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={require('../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
          />
          <Text
            style={{
              color: colors.txtHeader,
              fontSize: 18,
              marginLeft: 8,
            }}
          >
            Profile
          </Text>
        </View>
      </TouchableOpacity>

      <ScrollView style={styles.container}>
        <Text style={styles.header}>User Details</Text>
        <View
          style={{
            backgroundColor: colors.bgcolor,
            borderRadius: 10,
            padding: 10,
          }}
        >
          <Text style={{ marginBottom: 5, fontSize: 17, color: colors.black }}>
            Name: {clientData.user_data.full_name}
          </Text>
          <Text style={{ marginBottom: 5, fontSize: 17, color: colors.black }}>
            Email: {clientData.user_data.email}
          </Text>
          <Text style={{ marginBottom: 5, fontSize: 17, color: colors.black }}>
            Phone: {clientData.user_data.phone_number}
          </Text>
          <Text style={{ marginBottom: 5, fontSize: 17, color: colors.black }}>
            Age: {clientData.age}
          </Text>
        </View>

        <Text style={[styles.header, { marginTop: 20 }]}>Business Details</Text>
        {clientData.business_listings.map(listing => (
          <View key={listing.id} style={styles.listing}>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              Name: {listing.title}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              Mobile: {listing.mobile_no}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              WhatsApp: {listing.whatsapp_no}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              Email: {listing.email_id}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              Gender: {listing.gender}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              City: {clientData.city}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              State: {clientData.state}
            </Text>
            <Text
              style={{ marginBottom: 5, fontSize: 17, color: colors.black }}
            >
              Address: {clientData.address_line1}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: 'while' },
  header: { fontSize: 20, fontWeight: '400', marginBottom: 5 },
  listing: {
    marginBottom: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 15,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
});

export default ProfileScreen;
