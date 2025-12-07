import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { TripsModule } from './modules/trips.module';
import { IngestionModule } from './modules/ingestion.module';
import { IngestionGateway } from './interfaces/ws/ingestion.gateway';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    PrismaModule,
    TripsModule,
    IngestionModule,
  ],
  providers: [IngestionGateway],
})
export class AppModule {}


