import {
  TOKEN_KEY_ADMIN_ACCESS,
  TOKEN_KEY_ADMIN_REFRESH,
  TOKEN_KEY_USER_ACCESS,
  TOKEN_KEY_USER_REFRESH,
} from '../../config/config.service.js';
import { RoleEnum } from '../enums/user.enums.js';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { randomUUID } from 'crypto';

import { Injectable } from '@nestjs/common';
import { IHuser } from 'src/models/user.model.js';
import { tokentypeenum } from '../enums/token.enum.js';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class tokenservice {
  private TOKEN_KEY_USER_REFRESH: string;
  private TOKEN_KEY_USER_ACCESS: string;
  private TOKEN_KEY_ADMIN_REFRESH: string;
  private TOKEN_KEY_ADMIN_ACCESS: string;

  constructor(
    private _configservice: ConfigService,
    private _jwtservice: JwtService,
  ) {
    this.TOKEN_KEY_USER_REFRESH = _configservice.get(
      'TOKEN_KEY_USER_REFRESH',
    ) as string;
    this.TOKEN_KEY_USER_ACCESS = _configservice.get(
      'TOKEN_KEY_USER_ACCESS',
    ) as string;
    this.TOKEN_KEY_ADMIN_REFRESH = _configservice.get(
      'TOKEN_KEY_ADMIN_REFRESH',
    ) as string;
    this.TOKEN_KEY_ADMIN_ACCESS = _configservice.get(
      'TOKEN_KEY_ADMIN_ACCESS',
    ) as string;
  }

  getthesignature(role = RoleEnum.user) {
    let access_signature = '';
    let refresh_signature = '';
    switch (role) {
      case RoleEnum.user:
        return {
          access_signature: this.TOKEN_KEY_USER_ACCESS,
          refresh_signature: this.TOKEN_KEY_USER_REFRESH,
        };

      case RoleEnum.admin:
        return {
          access_signature: this.TOKEN_KEY_ADMIN_ACCESS,
          refresh_signature: this.TOKEN_KEY_ADMIN_REFRESH,
        };

      default:
        throw new Error(`Invalid role: ${role}`);
    }
  }

  generatetoken({
    payload = {},
    signature,
    options = {},
  }: {
    payload?: object;
    signature: string;
    options?: SignOptions;
  }) {
    if (!signature) {
      throw new Error('JWT signature missing');
    }
    const token = this._jwtservice.sign(payload, {secret:signature,...options});
    return token;
  }

  decodetoken(token: string) {
    return this._jwtservice.decode(token);
  }

  verifytoken({ token, signature }: { token: string; signature: string }) {
    return this._jwtservice.verify(token, {secret:signature});
  }

  generateaccessandrefreshtokens(user: IHuser) {
    const { access_signature, refresh_signature } = this.getthesignature(
      user.role,
    );
    const tokenid = randomUUID();
    const access_token = this.generatetoken({
      signature: access_signature,

      options: {
        subject: user._id.toString(),
        expiresIn: 60 * 150,
        audience: [String(user.role), tokentypeenum.access],
        jwtid: tokenid,
      },
    });

    const refresh_token = this.generatetoken({
      signature: refresh_signature,
      options: {
        subject: user._id.toString(),
        expiresIn: '1y',
        audience: [String(user.role), tokentypeenum.refresh],
        jwtid: tokenid,
      },
    });

    const result = { access_token, refresh_token };
    return result;
  }
}
