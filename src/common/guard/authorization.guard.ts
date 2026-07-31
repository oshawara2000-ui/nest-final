import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ConflictException,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { tokenservice } from '../service/token.service';
import { tokentypeenum } from '../enums/token.enum';
import { redisservice } from '../service/redis.service';
import { userrepo } from 'src/repo/user.repo';
import { IREQUEST } from '../interface/request.interface';
import { Reflector } from '@nestjs/core';
import { IHuser } from 'src/models/user.model';
import { RoleEnum } from '../enums/user.enums';

@Injectable()
export class authorization_guard implements CanActivate {
  constructor(

    private _reflector: Reflector,

  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    let req!: IREQUEST;
    let user!: IHuser;
    const contexttype = context.getType();

    switch (contexttype) {
      case 'http':
        req = context.switchToHttp().getRequest();
        user = req.user;
        break;

      default:
        break;
    }

    const roles: RoleEnum[] = this._reflector.getAllAndOverride('role', [
      context.getHandler(),
      context.getClass(),
    ]);

    return roles.includes(user.role);
  }
}
