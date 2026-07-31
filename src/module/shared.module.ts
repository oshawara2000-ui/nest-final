import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createClient } from 'redis';
import { mailservice } from 'src/common/service/email.service';
import { notificationservice } from 'src/common/service/notification.service';
import { redisservice } from 'src/common/service/redis.service';
import { securityservice } from 'src/common/service/security.service';
import { tokenservice } from 'src/common/service/token.service';
import usermodel from 'src/models/user.model';
import { userrepo } from 'src/repo/user.repo';
import { authcontroller } from './auth/auth.controller';
import { authservice } from './auth/auth.service';
import { securitymodule } from 'src/common/service/security/security.module';

@Global()
@Module({
  imports: [usermodel,securitymodule],

  providers: [

    {
      provide: 'Redis_client',
      useFactory: async (configService: ConfigService) => {
        const client = createClient({
          url: configService.get('REDIS_URL'),
        });

        client.on('error', (err) => {
          console.log('redis error');
          console.log(err);
        });

        await client.connect();
        console.log('redis connected');

        return client;
      },
      inject: [ConfigService],
    },
    redisservice,
    tokenservice,
    JwtService,
    ConfigService,
    securityservice,
notificationservice,
    userrepo,
  ],
  exports: [redisservice, tokenservice,userrepo,JwtService,notificationservice],
})
export class sharedmodule {}
