import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { authmodule } from './module/auth/auth.module';
import { UserController } from './user/user.controller';

import { UserModule } from './user/user.module';
import { OrdersModule } from './orders/orders.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { JwtModule } from '@nestjs/jwt';

import { notificationservice } from './common/service/notification.service';
import path from 'path';
import { sharedmodule } from './module/shared.module';

@Module({
  imports: [
    sharedmodule,
    authmodule,
    UserModule,
    OrdersModule,
    ConfigModule.forRoot({
      envFilePath: ['.env.dev', '.env.prod'],
      isGlobal:true
    }),
  //      FirebaseModule.forRoot({
  //     googleApplicationCredential: path.join(
  //   process.cwd(),
  //   'social-media-2afa1-firebase-adminsdk-fbsvc-236278bdf9.json',
  // ),
      
  //   }),
    JwtModule.register({global:true}),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('DB_URL'),
        onConnectionCreate: (connection: Connection) => {
          connection.on('connected', () => console.log('DB connected'));
          // connection.on('open', () => console.log('DB open'));
          connection.on('disconnected', () => console.log('DB disconnected'));
          connection.on('reconnected', () => console.log('DB reconnected'));
          connection.on('disconnecting', () => console.log('DB disconnecting'));

          return connection;
        },
      }),
      
      inject: [ConfigService],
    }),
  ],
  exports: [],
  controllers: [AppController, UserController],
  providers: [AppService],
})
export class AppModule {}
