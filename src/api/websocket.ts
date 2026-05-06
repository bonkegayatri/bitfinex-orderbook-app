let socket: WebSocket | null = null;

let reconnectTimeout: any = null;

export const connectOrderBook = (callback: any, precision = 'P0') => {
  if (socket && socket.readyState === 1) return;

  socket = new WebSocket('wss://api-pub.bitfinex.com/ws/2');

  socket.onopen = () => {
    console.log('Connected');

    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          event: 'subscribe',
          channel: 'book',
          symbol: 'tBTCUSD',
          prec: precision,
          freq: 'F0',
          len: 25,
        }),
      );
    }
  };

  socket.onmessage = event => {
    const data = JSON.parse(event.data);
    callback(data);
  };

  socket.onerror = error => {
    console.log('WS Error:', error);
  };

  socket.onclose = () => {
    console.log('Disconnected. Reconnecting in ...');

    // controlled reconnect
    reconnectTimeout = setTimeout(() => {
      connectOrderBook(callback, precision);
    }, 2000);
  };
};

export const disconnectOrderBook = () => {
  if (socket) {
    socket.close();
    socket = null;
  }

  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
  }
};
