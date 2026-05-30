import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import config from '@config/index';

let io: Server;

export function initSocketIO(server: HttpServer): Server {
  io = new Server(server, {
    cors: {
      origin: config.cors.allowedOrigins,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token as string, config.jwt.accessToken.secret) as any;
      (socket as any).userId = decoded.userId;
      (socket as any).userRole = decoded.role || 'employee';
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId;
    socket.join(`user:${userId}`);

    socket.on('subscribe:project', (projectId: string) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('unsubscribe:project', (projectId: string) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('disconnect', () => {});
  });

  return io;
}

export function getIO(): Server {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

export function emitToUser(userId: string, event: string, data: any): void {
  io.to(`user:${userId}`).emit(event, data);
}

export function emitToProject(projectId: string, event: string, data: any): void {
  io.to(`project:${projectId}`).emit(event, data);
}

export function emitToAll(event: string, data: any): void {
  io.emit(event, data);
}
