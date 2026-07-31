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

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private _tokenservice: tokenservice,
    private _reflector: Reflector,
    private _userrepo: userrepo,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    let authorization: string | undefined;
    let req!: IREQUEST;
    const contexttype = context.getType();

    switch (contexttype) {
      case 'http':
        req = context.switchToHttp().getRequest();
        authorization = req.headers.authorization;
        break;

      default:
        break;
    }

    const [bearer, token] = authorization!.split(' ');
    if (bearer != 'Bearer') {
      throw new ConflictException('must be bearer');
    }

    if (!token) {
      throw new ConflictException('Token missing');
    }

    const decode_token = this._tokenservice.decodetoken(token);

    const aud = decode_token.aud;

    if (!aud) throw new Error('aud missing');
    const [UserRole, TokenType] = Array.isArray(aud) ? aud : [aud];

    const tokentype = this._reflector.getAllAndOverride('tokentype', [
      context.getHandler(),// for api 
      context.getClass(),// for controller
    ]);
    if (TokenType != tokentype) {
        throw new ConflictException("invalid token type")
    }

    const { access_signature, refresh_signature } =
      this._tokenservice.getthesignature(Number(UserRole));

    const signature =
        tokentype == tokentypeenum.access ? access_signature : refresh_signature

    const verifedtoken = this._tokenservice.verifytoken({
      token: token,
      signature
    });

    const user = await this._userrepo.findbyid({
      id: { _id: decode_token.sub },
    });
    if (!user) {
      throw new ConflictException('User not found');
    }

    // const decryptphone = CryptoJS.AES.decrypt(user.phone, ENCRYPTION_KEY);
    // const originalphone = decryptphone.toString(CryptoJS.enc.Utf8);
    // user.phone = originalphone

    if (!user) {
      throw new ConflictException('account not found');
    }
    if (user.changecredittime > new Date(verifedtoken.iat! * 1000)) {
      throw new ConflictException('please login again');
    }

    req.user = user;
    req.tokenpayload = verifedtoken;

    return true;
  }
}
