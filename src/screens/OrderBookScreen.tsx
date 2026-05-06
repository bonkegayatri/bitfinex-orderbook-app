import React, { useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { connectOrderBook, disconnectOrderBook } from '../api/websocket';
import { useDispatch } from 'react-redux';
import { setOrderBook, setPrecision } from '../redux/slices/orderBookSlice';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import OrderRow from '../components/OrderRow';
import { setMode } from '../redux/slices/orderBookSlice';

const OrderBookScreen = () => {
  const dispatch = useDispatch();
  const { bids, asks, mode, precision } = useSelector(
    (state: RootState) => state.orderBook,
  );

  const bidsRef = useRef<any[]>([]);
  const asksRef = useRef<any[]>([]);
  const updateTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  let data = [];
  //show 20 items
  if (mode === 'bids') {
    data = bids.slice(0, 14);
  } else if (mode === 'asks') {
    data = asks.slice(0, 14);
  } else {
    data = [...asks.slice(0, 7).reverse(), ...bids.slice(0, 7)];
  }

  const bidsData = data.filter(i => i.amount > 0);
  const asksData = data.filter(i => i.amount < 0);

  console.log('MODE:', mode, 'DATA LENGTH:', data.length);

  useEffect(() => {
    connectOrderBook((data: any) => {
      if (data.event) return;
      if (data[1] === 'hb') return;

      const process = (item: any) => {
        const [price, count, amount] = item;

        const list = amount > 0 ? bidsRef.current : asksRef.current;

        // REMOVE if count = 0
        if (count === 0) {
          const index = list.findIndex(i => i.price === price);
          if (index !== -1) list.splice(index, 1);
          return;
        }

        const index = list.findIndex(i => i.price === price);

        if (index !== -1) {
          list[index] = { price, count, amount }; // update
        } else {
          list.push({ price, count, amount }); // add
        }
      };

      // snapshot
      if (Array.isArray(data[1][0])) {
        bidsRef.current = [];
        asksRef.current = [];

        data[1].forEach(process);
      } else {
        process(data[1]);
      }

      bidsRef.current.sort((a, b) => b.price - a.price);
      asksRef.current.sort((a, b) => a.price - b.price);

      if (!updateTimeout.current) {
        updateTimeout.current = setTimeout(() => {
          dispatch(
            setOrderBook({
              bids: [...bidsRef.current],
              asks: [...asksRef.current],
            }),
          );

          updateTimeout.current = null;
        }, 500);
      }
    });

    return () => {
      if (updateTimeout.current) {
        clearTimeout(updateTimeout.current);
      }
      disconnectOrderBook();
    };
  }, [precision]);

  const maxAmount = Math.max(...data.map(i => Math.abs(i.amount)), 1);

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      return <OrderRow item={item} maxAmount={maxAmount} />;
    },
    [maxAmount],
  );

  const keyExtractor = useCallback((item: any, index: number) => {
    return item.price.toString() + index;
  }, []);

  // spread calculation for showing in UI of bid and ask prices
  const highestBid = bids.length ? bids[0].price : 0;
  const lowestAsk = asks.length ? asks[0].price : 0;

  const spread = lowestAsk - highestBid;

  return (
    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>Order Book (BTC/USD)</Text>

      {/* Toggle */}
      {/* <View style={styles.toggleContainer}>
        {['dual', 'bids', 'asks'].map(m => (
          <Text
            key={m}
            onPress={() => dispatch(setMode(m))}
            style={[styles.toggleButton, mode === m && styles.activeToggle]}
          >
            {m.toUpperCase()}
          </Text>
        ))}
      </View> */}

      <View style={styles.segmentContainer}>
        {['dual', 'bids', 'asks'].map(m => {
          const active = mode === m;

          return (
            <TouchableOpacity
              key={m}
              onPress={() => dispatch(setMode(m))}
              style={[styles.segmentButton, active && styles.segmentActive]}
            >
              <Text
                style={[styles.segmentText, active && styles.segmentTextActive]}
              >
                {m.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        {['P0', 'P1', 'P2', 'P3'].map(p => (
          <Text
            key={p}
            onPress={() => dispatch(setPrecision(p))}
            style={{
              marginRight: 8,
              padding: 6,
              backgroundColor: precision === p ? '#1f6feb' : '#30363d',
              color: '#fff',
              borderRadius: 5,
            }}
          >
            {p}
          </Text>
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerText}>PRICE</Text>
          <Text style={styles.subheaderText}>BTC</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerText, { textAlign: 'right' }]}>
            AMOUNT
          </Text>
          <Text style={[styles.subheaderText, { textAlign: 'right' }]}>
            USD
          </Text>
        </View>
      </View>

      {mode === 'bids' && (
        <>
          <Text style={styles.spread}> {spread.toFixed(2)}</Text>

          <FlatList
            data={bidsData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
          />
        </>
      )}

      {mode === 'asks' && (
        <>
          <FlatList
            data={asksData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
          />

          <Text style={styles.spread}>{spread.toFixed(2)}</Text>
        </>
      )}

      {mode === 'dual' && (
        <>
          <FlatList
            data={asksData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
          />

          <Text style={styles.spread}>{spread.toFixed(2)}</Text>

          <FlatList
            data={bidsData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1117',
    padding: 16,
    marginTop: 40,
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#c9d1d9',
    marginBottom: 16,
  },

  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },

  toggleButton: {
    marginRight: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#30363d',
    color: '#c9d1d9',
    borderRadius: 6,
    overflow: 'hidden',
  },

  activeToggle: {
    backgroundColor: '#1f6feb',
    color: '#ffffff',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 10,
  },

  headerText: {
    color: '#8b949e',
    fontSize: 16,
    fontWeight: 'bold',
  },

  subheaderText: {
    color: '#8b949e',
    fontSize: 16,
  },

  spread: {
    paddingVertical: 8,
    color: '#e8eef4',
    fontWeight: 'bold',
    fontSize: 18,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#0d1117',
    borderRadius: 10,
    padding: 3,
    alignSelf: 'center',
    marginBottom: 12,
  },

  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },

  segmentActive: {
    backgroundColor: '#21262d',
  },

  segmentText: {
    color: '#8b949e',
    fontSize: 14,
    fontWeight: 'bold',
  },

  segmentTextActive: {
    color: '#ffffff',
  },
});

export default OrderBookScreen;
