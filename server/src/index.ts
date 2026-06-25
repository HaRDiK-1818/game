import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { setupMatchHandlers } from './handlers/match.js';
import { setupGameHandlers } from './handlers/game.js';
import { setupPlayerHandlers } from './handlers/player.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  transports: ['websocket', 'polling'],
});

app.use(cors());
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const gameRooms = new Map<string, import('@shared/types').Match>();
const playerSockets = new Map<string, string>();

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);
  setupMatchHandlers(io, socket, gameRooms, playerSockets);
  setupGameHandlers(io, socket, gameRooms, playerSockets);
  setupPlayerHandlers(io, socket, gameRooms, playerSockets);

  socket.on('disconnect', () => {
    const matchId = playerSockets.get(socket.id);
    if (matchId) {
      const match = gameRooms.get(matchId);
      if (match) {
        match.players = match.players.filter(p => p.id !== socket.id);
        io.to(matchId).emit('match:updated', { match });
      }
      playerSockets.delete(socket.id);
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
