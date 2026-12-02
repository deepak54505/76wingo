import 'dotenv/config';
import express from 'express';
import http from 'http';
import cookieParser from 'cookie-parser';
import { Server as SocketIOServer } from 'socket.io';
import configViewEngine from './src/config/configEngine';
import routes from './src/routes/web';
import cronJobContronler from './src/controllers/cronJobContronler';
import socketIoController from './src/controllers/socketIoController';

if (!process.env.JWT_ACCESS_TOKEN) {
  process.env.JWT_ACCESS_TOKEN = 'wingo_club_default_jwt_secret';
}

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);
const io = new SocketIOServer(server);

const port = Number(process.env.PORT) || 3000;

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Setup viewEngine (serves ./src/public and ./src/views)
configViewEngine(app);

// Init Web Routes
routes.initWebRouter(app);

// Cron games (Wingo, 5D, K3)
cronJobContronler.cronJobGame1p(io);

// Socket.io admin/game stream
socketIoController.sendMessageAdmin(io);

app.all('*', (req, res) => {
  return res.status(404).render('404.ejs');
});

server.listen(port, '0.0.0.0', () => {
  console.log('Connected success port: ' + port);
});
