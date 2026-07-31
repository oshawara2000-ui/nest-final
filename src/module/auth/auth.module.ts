import { MiddlewareConsumer, Module, NestMiddleware, NestModule } from '@nestjs/common';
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
import { authcontroller } from './auth.controller';
import { authservice } from './auth.service';
import { sharedmodule } from '../shared.module';
import { LoggerMiddleware } from 'src/common/middleware/logger.middleware';

@Module({
  imports: [usermodel],
  controllers: [authcontroller],
  providers: [authservice, mailservice, securityservice],

})
export class authmodule implements NestModule{

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes("auth")
  }
}
