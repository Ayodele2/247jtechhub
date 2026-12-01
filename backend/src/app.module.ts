
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { WalletModule } from './wallet/wallet.module';
import { PaymentsModule } from './payments/payments.module';
import { ServicesModule } from './services/services.module';
import { VtuModule } from './vtu/vtu.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    WalletModule,
    PaymentsModule,
    ServicesModule,

    ObserveModule.forRoot({
      enabled: process.env.OBSERVE_ENABLED === 'true',
      serviceId: 'backend',
    }),

    VtuModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
