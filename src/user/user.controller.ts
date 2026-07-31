import { Controller, Get, Req } from '@nestjs/common';
import { Auth } from 'src/common/decorator/auth.decorator';
import { User } from 'src/common/decorator/user.decorator';
import type { IREQUEST } from 'src/common/interface/request.interface';
import type { IHuser } from 'src/models/user.model';

@Controller('user')
export class UserController {
@Auth({})
  @Get()
  getprofile(@User() user: IHuser) {
    return { message: 'done', user: user };
  }
}
