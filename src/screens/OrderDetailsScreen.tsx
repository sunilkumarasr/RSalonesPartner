import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../styles/colors';

type Props = {
  navigation: any;
};

const OrderDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { orderId, orderData } = route.params;

  let totalAmount = 0;

  for (let i = 0; i < orderData.order_items.length; i++) {
    const item = orderData.order_items[i];
    totalAmount += (item.cost || 0) * (item.quantity || 0);
  }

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
        style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}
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
            {orderId}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.viewDesign}>
        <View
          style={{
            backgroundColor: colors.secondary,
            padding: 8,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: colors.black,
              fontWeight: '500',
              fontSize: 16,
              alignSelf: 'center',
            }}
          >
            {orderData.confirmation_status.toUpperCase()}
          </Text>
        </View>

        {/* 🔹 Main Scroll */}
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={{ marginTop: 10, fontWeight: '400', fontSize: 17 }}>
            Customer Details:
          </Text>

          <View
            style={{
              marginTop: 5,
              backgroundColor: colors.bgcolor,
              padding: 10,
              borderRadius: 10,
            }}
          >
            <Text
              style={{ fontWeight: '400', fontSize: 17, color: colors.black }}
            >
              Name: {orderData.customer_name}
            </Text>

            <Text style={{ marginTop: 5, fontSize: 14, color: colors.gray }}>
              Date: {orderData.order_date}
            </Text>
            <Text style={{ marginTop: 5, fontSize: 14, color: colors.gray }}>
              Time: {orderData.time_slot}
            </Text>
          </View>

          <Text style={{ marginTop: 15, fontWeight: '400', fontSize: 17 }}>
            Order Items:
          </Text>

          <View
            style={{
              marginTop: 5,
              backgroundColor: colors.white,
              borderColor: colors.lightgray,
              borderWidth: 0.5,
              padding: 10,
              borderRadius: 10,
            }}
          >
            {orderData.order_items.map((item, index) => (
              <View
                key={index}
                style={{
                  borderBottomWidth:
                    index !== orderData.order_items.length - 1 ? 1 : 0,
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.black,
                  }}
                >
                  {item.service_data?.service_name}
                </Text>

                {item.sub_service_data?.service_name ? (
                  <Text style={{ marginTop: 3, color: colors.gray }}>
                    {item.sub_service_data.service_name}
                  </Text>
                ) : null}

                {item.sub_sub_service_data?.service_name ? (
                  <Text style={{ marginTop: 3, color: colors.gray }}>
                    {item.sub_sub_service_data.service_name}
                  </Text>
                ) : null}

                {item.sub_sub_sub_service_data?.service_name ? (
                  <Text style={{ marginTop: 3, color: colors.gray }}>
                    {item.sub_sub_sub_service_data.service_name}
                  </Text>
                ) : null}

                <Text
                  style={{ marginTop: 5, fontSize: 14, color: colors.black }}
                >
                  Cost: ₹{item.cost}
                </Text>

                <Text style={{ fontSize: 14, color: colors.black }}>
                  Quantity: {item.quantity}
                </Text>

                <Text style={{ fontSize: 14, color: colors.black }}>
                  Total: ₹{item.total_amount}
                </Text>
              </View>
            ))}
          </View>

          {/* 🔹 Total */}
          <View
            style={{
              marginTop: 10,
              borderWidth: 1,
              borderColor: colors.bgcolor,
              backgroundColor: colors.bgcolor,
              borderRadius: 10,
              padding: 10,
            }}
          >
            <Text style={{ marginBottom: 10 }}>Payment Summary</Text>

            <View style={styles.totalRow}>
              <Text style={{ color: colors.gray }}>
                Item Total({orderData.order_items.length})
              </Text>
              <Text style={{ color: colors.gray }}>{'₹' + totalAmount}</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={{ color: colors.gray }}>GST</Text>
              <Text style={{ color: colors.gray }}>{'₹' + 18}</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={{ color: colors.gray }}>Convenience Fee</Text>
              <Text style={{ color: colors.gray }}>{'₹' + 10}</Text>
            </View>

            <View
              style={{
                backgroundColor: colors.lightgray,
                height: 1,
                marginBottom: 15,
                marginTop: 5,
              }}
            ></View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>
                {'₹' + (totalAmount + 10 + 18)}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default OrderDetailsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  viewDesign: {
    marginTop: 5,
    marginEnd: 15,
    marginStart: 15,
  },
  // 🔹 Total
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.black,
  },
});
