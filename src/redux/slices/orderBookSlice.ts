import { createSlice } from '@reduxjs/toolkit';
import { Order } from '../../types/order';

type Mode = 'dual' | 'bids' | 'asks';

type Precision = 'P0' | 'P1' | 'P2' | 'P3';

type State = {
  bids: Order[];
  asks: Order[];
  mode: Mode;
  precision: Precision;
};

const initialState: State = {
  bids: [],
  asks: [],
  mode: 'dual', // default
  precision: 'P0', // default
};

const orderBookSlice = createSlice({
  name: 'orderBook',
  initialState,
  reducers: {
    setOrderBook: (state, action) => {
      state.bids = action.payload.bids;
      state.asks = action.payload.asks;
    },
    setMode: (state, action) => {
      state.mode = action.payload;
    },
    setPrecision: (state, action) => {
      state.precision = action.payload;
    },
  },
});

export const { setOrderBook, setMode, setPrecision } = orderBookSlice.actions;
export default orderBookSlice.reducer;
