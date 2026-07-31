import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { Userservice } from './user.service';
import { userrepo } from 'src/repo/user.repo';
import { redisservice } from 'src/common/service/redis.service';
import { tokenservice } from 'src/common/service/token.service';
import usermodel from 'src/models/user.model';
import { authmodule } from 'src/module/auth/auth.module';
import { sharedmodule } from 'src/module/shared.module';

@Module({
    imports:[],
    controllers:[UserController],
    providers:[Userservice],
  
})
export class UserModule {}
