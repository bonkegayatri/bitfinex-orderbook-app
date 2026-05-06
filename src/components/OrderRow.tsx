import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const OrderRow = ({ item, maxAmount }: any) => {
  const isBid = item.amount > 0;

  const weight = maxAmount ? Math.abs(item.amount) / maxAmount : 0;

  return (
    <View style={styles.row}>
      {/* Shodow Bar */}
      <View
        style={[
          styles.depthBar,
          {
            width: `${weight * 100}%`,
            backgroundColor: isBid
              ? 'rgba(22,199,132,0.2)'
              : 'rgba(234,57,67,0.2)',

            right: isBid ? undefined : 0,
            left: isBid ? 0 : undefined,
          },
        ]}
      />

      <Text style={[styles.price, { color: isBid ? '#16c784' : '#ea3943' }]}>
        {item.price.toFixed(2)}
      </Text>

      <Text style={styles.amount}>{Math.abs(item.amount).toFixed(4)}</Text>
    </View>
  );
};

export default React.memo(OrderRow);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'relative',
    paddingVertical: 6,
  },

  depthBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 4,
  },

  price: {
    width: '50%',
    fontSize: 16,
  },

  amount: {
    width: '50%',
    fontSize: 16,
    textAlign: 'right',
    color: '#c9d1d9',
  },
});
