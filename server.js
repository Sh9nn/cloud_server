const { WebSocketServer } = require('ws');
const crypto = require('crypto');

const wss = new WebSocketServer({ port: 8080 });
const rooms = new Map();

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const roomId = url.searchParams.get('room');
  const role = url.searchParams.get('role');

  if (!roomId) return ws.close();

  if (!rooms.has(roomId)) rooms.set(roomId, { source: null, viewers: [] });
  const room = rooms.get(roomId);

  if (role === 'source') {
    room.source = ws;
    ws.on('message', (data) => {
      room.viewers.forEach(v => {
        if (v.readyState === 1) v.send(data.toString());
      });
    });
    ws.on('close', () => { room.source = null; });

  } else if (role === 'viewer') {
    room.viewers.push(ws);
    ws.on('close', () => {
      room.viewers = room.viewers.filter(v => v !== ws);
    });
  }
});
