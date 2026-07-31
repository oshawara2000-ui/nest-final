import { createTransport } from 'nodemailer';

import { ConfigService } from '@nestjs/config';
import { ConflictException, Injectable } from '@nestjs/common';
import { redisservice } from './redis.service';
import { emailtypeenum } from '../enums/email.enum';
import { generateOTP } from './otp.service';
import { securityservice } from './security.service';

@Injectable()
export class mailservice {
  private MAIL_PASS: string;
  private MAIL_USER: string;
  constructor(
    private _configservice: ConfigService,
    private _redisservice: redisservice,
    private _securityservice: securityservice,
  ) {
    this.MAIL_PASS = _configservice.get('MAIL_PASS') as string;
    this.MAIL_USER = _configservice.get('MAIL_USER') as string;
  }

  async sendemail({
    to,
    subject,
    text,
    html,
  }: {
    to: string | string[];
    subject: string;
    text?: string;
    html?: string;
  }) {
    const transporter = createTransport({
      service: 'gmail',

      auth: {
        user: this.MAIL_USER,
        pass: this.MAIL_PASS,
      },
    });
    await transporter.sendMail({
      from: `saraha app <${this.MAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
  }

  async sendemailotp({
    email,
    typeofemail,
    subject,
  }: {
    email: string;
    typeofemail: emailtypeenum;
    subject: string;
  }) {
    const pervotpexist = await this._redisservice.ttl(
      this._redisservice.keyForOtp({ email: email, otptype: typeofemail }),
    );

    if (pervotpexist > 0) {
      throw new ConflictException(
        `there is an otp existing for ${pervotpexist}`,
      );
    }

    const ifblocked = await this._redisservice.ttl(
      this._redisservice.keyofBlockOtp({ email: email, otptype: typeofemail }),
    );

    if (ifblocked > 0) {
      throw new ConflictException(`you are blocked for ${ifblocked}`);
    }

    const REQNO = await this._redisservice.get(
      this._redisservice.keyofNOofOtp({ email: email, otptype: typeofemail }),
    );

    // if (inc_no == 1) {
    //     await this._redisservice.set({
    //         key: this._redisservice.keyofNOofOtp({ email: email, otptype: emailtypeenum.confirmEmail }),
    //         value: 1,

    //         exvalue: 60 * 20
    //     })
    // }

    if (Number(REQNO) == 5) {
      await this._redisservice.set({
        key: this._redisservice.keyofBlockOtp({
          email: email,
          otptype: typeofemail,
        }),
        value: 1,

        exvalue: 120 * 5,
      });

      throw new ConflictException('you cannot request for 20min');
    }

    const otp = generateOTP();

    await this.sendemail({
      to: email,
      subject,
      html: `<h1>your otp is ${otp} <h1>`,
    });

    await this._redisservice.set({
      key: this._redisservice.keyForOtp({ email: email, otptype: typeofemail }),
      value: await  this._securityservice.hashing({ data: String(otp) }),

      exvalue: 120 * 2,
    });

    const inc_no = await this._redisservice.incr(
      this._redisservice.keyofNOofOtp({ email: email, otptype: typeofemail }),
    );
  }
}
