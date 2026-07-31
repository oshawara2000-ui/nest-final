import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import CryptoJS from 'crypto-js';
import bcrypt from 'bcrypt';

@Injectable()
export class securityservice {
  constructor(private configservice: ConfigService) {}

  encryption({
    value,
    key = this.configservice.get<string>('ENCRYPTION_KEY'),
  }: {
    value: string;
    key?: string;
  }) {
    return CryptoJS.AES.encrypt(value, key!).toString();
  }
  decryption({
    data,
    key = this.configservice.get<string>('ENCRYPTION_KEY'),
  }: {
    data: string;
    key?: string;
  }) {
    const bytes = CryptoJS.AES.decrypt(data, key!);
    const originalphone = bytes.toString(CryptoJS.enc.Utf8);
    return originalphone;
  }

  async hashing({
    data,
    rounds = Number(this.configservice.get<string>('SALT_ROUNDS')),
  }: {
    data: string;
    rounds?: number;
  }) {
    return await bcrypt.hash(data, rounds);
  }

  async comparing({
    userpassword,
    hashedpassword,
  }: {
    userpassword: string;
    hashedpassword: string;
  }) {
    return await bcrypt.compare(userpassword, hashedpassword);
  }
}
