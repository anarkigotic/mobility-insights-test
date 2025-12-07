import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
@Injectable()
export class IngestionGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    console.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @OnEvent('ingestion.created')
  handleIngestionCreated(payload: any) {
    this.server.emit('ingestion:created', payload);
  }

  @OnEvent('ingestion.progress')
  handleIngestionProgress(payload: any) {
    this.server.emit('ingestion:progress', payload);
  }

  @OnEvent('ingestion.completed')
  handleIngestionCompleted(payload: any) {
    this.server.emit('ingestion:completed', payload);
  }

  @OnEvent('ingestion.failed')
  handleIngestionFailed(payload: any) {
    this.server.emit('ingestion:failed', payload);
  }
}


