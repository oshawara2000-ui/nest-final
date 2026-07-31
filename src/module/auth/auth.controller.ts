import {
  Body,
  Controller,
  Post
} from '@nestjs/common';
import { authservice } from './auth.service';
import { confirmEmaildto, resendconfirmemaildto, signupdto } from './dto/authentication.dto';



@Controller('auth')
export class authcontroller {
  constructor(private _authservice: authservice) {}

  @Post('signup')
  async signup(@Body() body: signupdto) {
    const result = await this._authservice.signup(body);
    return { body, result };
  }
  @Post('login')
  async login(@Body() body: signupdto) {
    const result = await this._authservice.login(body);
    return { body, result };
  }
  @Post('confirm-mail')
  async confirmmail(@Body() body: confirmEmaildto) {
    const result = await this._authservice.verifyemail(body);
    return { body, result };
  }
  @Post('resend-confirmmail-otp')
  async ResendConfirmMailOtp(@Body() body: resendconfirmemaildto) {
    const result = await this._authservice.resendotp_for_confirmemail(body.email);
    return { body, result };
  }
  @Post('signupwithgmail')
  async signupwithgmail(@Body() body: resendconfirmemaildto) {
    const result = await this._authservice.signupwithgmail(body);
    return { body, result };
  }
}
