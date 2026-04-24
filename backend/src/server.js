import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import {
  assignCourier,
  completeRequest,
  createRequest,
  getActiveRequest,
  getCourierLocation,
  setCourierLocation,
  updateRequestStatus
} from './store.js';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

app.get('/health', (_, res) => {
  res.json({ ok: true });
});

app.get('/requests/active', (_, res) => {
  const activeRequest = getActiveRequest();
  if (!activeRequest) {
    return res.status(404).json({ message: 'No active request found' });
  }

  return res.json(activeRequest);
});

io.on('connection', (socket) => {
  socket.on('user:create_request', (payload) => {
    const request = createRequest(payload);

    io.emit('request:created', request);
    socket.emit('request:created_ack', request);
  });

  socket.on('courier:accept_request', ({ requestId, courierId }) => {
    const updatedRequest = assignCourier({ requestId, courierId });

    if (!updatedRequest) {
      socket.emit('request:error', { message: 'Request unavailable' });
      return;
    }

    io.emit('request:updated', updatedRequest);
  });

  socket.on('courier:location_update', ({ courierId, location }) => {
    const updatedLocation = setCourierLocation(courierId, location);
    io.emit('courier:location_updated', { courierId, location: updatedLocation });
  });

  socket.on('request:update_status', ({ status }) => {
    const updated = updateRequestStatus(status);
    if (updated) {
      io.emit('request:updated', updated);
    }
  });

  socket.on('request:complete', () => {
    const completed = completeRequest();
    if (completed) {
      io.emit('request:completed', completed);
    }
  });

  socket.on('request:get_state', ({ courierId }, cb) => {
    cb({
      request: getActiveRequest(),
      courierLocation: courierId ? getCourierLocation(courierId) : null
    });
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Pazartaxi backend running on port ${PORT}`);
});
