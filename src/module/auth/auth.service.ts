import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { emailtypeenum } from 'src/common/enums/email.enum';
import { mailservice } from 'src/common/service/email.service';
import { generateOTP } from 'src/common/service/otp.service';
import { redisservice } from 'src/common/service/redis.service';
import { securityservice } from 'src/common/service/security.service';
import { tokenservice } from 'src/common/service/token.service';
import { IHuser, User } from 'src/models/user.model';
import { userrepo } from 'src/repo/user.repo';

import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { ProviderEnum } from 'src/common/enums/user.enums';
import { notificationservice } from 'src/common/service/notification.service';
import { logindto, signupdto } from './dto/authentication.dto';

@Injectable() //one copy
export class authservice {
  constructor(
    @InjectModel(User.name) private _usermodel: Model<IHuser>,
    private _redisservice: redisservice,
    private _mailservice:mailservice,
    private _tokenservice:tokenservice,
    private _userrepo:userrepo,
    private _securityservice:securityservice,
    private _notificationservice:notificationservice,
    private _configservice:ConfigService
    
  ) {}

  

    public async signup(bodydata:signupdto){
        const { email } = bodydata

        const checkemail = await this._userrepo.findone({ filter: { email: email } })

        if (checkemail) {
            throw new ConflictException("user already exist")
        }



        const [user] = await this._userrepo.create({ data: [bodydata] })



        const otp = generateOTP()


        await this._mailservice.sendemail({ to: bodydata.email, subject: emailtypeenum.confirmEmail, html: `<h1>your otp is ${otp} <h1>` })

        await this._redisservice.set({
            key: this._redisservice.keyForOtp({ email: bodydata.email, otptype: emailtypeenum.confirmEmail }),
            value: await this._securityservice.hashing({ data: otp }),

            exvalue: 120 * 3
        })

        const noofotp = await this._redisservice.set({
            key: this._redisservice.keyofNOofOtp({ email: bodydata.email, otptype: emailtypeenum.confirmEmail }),
            value: 1,

            exvalue: 60 * 20
        })




        return user!
    }

    public async login(bodydata:logindto) {

        const { email, password } = bodydata

        const user = await this._userrepo.findone({ filter: { email: email } })
        if (!user) {
            throw new ConflictException("email not exist")
        }

        if (!user.confirmEmail) {
            throw new ConflictException("you need to confirm your email first")
        }

        const checkonpassword = await this._securityservice.comparing({ userpassword: password, hashedpassword: user.password })

        if (!checkonpassword) {
            throw new NotFoundException("invalid data")
        }

        if (bodydata.fcm) {
            await this._redisservice.add_tokens_toset({ userid: user._id, fcmtoken: bodydata.fcm })

            const tokens = await this._redisservice.get_tokens_fromset(user._id)


            await this._notificationservice.sendnotifications({
                tokens:tokens,
                data:{title:"user logged in",body:`user logged in at ${new Date()}`}
            })
       


        }


        const decryptphone = this._securityservice.decryption({ data: user.phone })
        user.phone = decryptphone


        const result = this._tokenservice.generateaccessandrefreshtokens(user)

        return result
    }




    async verifyemail(bodydata) {

        const { email, otp } = bodydata

        const user = await this._userrepo.findone({ filter: { email, confirmEmail: false } })

        if (!user) {
            throw new Error("User not found or email verified")
        }

        const isexistotp = await this._redisservice.get(this._redisservice.keyForOtp({ email: bodydata.email, otptype: emailtypeenum.confirmEmail }))

        if (!isexistotp) {
            throw new ConflictException("otp not exist")
        }

        const matchotp = await this._securityservice.comparing({ userpassword: otp, hashedpassword: isexistotp })


        if (!matchotp) {
            throw new ConflictException("invalid otp")
        }

        user.confirmEmail = true
        await user.save()
    }

    async resendotp_for_confirmemail(email: string) {
        await this._mailservice.sendemailotp({ email: email, typeofemail: emailtypeenum.confirmEmail, subject: "conirm email 222" })
    }


    async resendotp_for_forgetpassword(email: string) {

        await this._mailservice.sendemailotp({ email: email, typeofemail: emailtypeenum.forgetpassword, subject: "conirm forget password otp 222" })
    }


    async send_forget_password_otp(email: string) {


        const user = await this._userrepo.findone({ filter: { email } })

        if (!user) {
            return
        }

        if (!user.confirmEmail) {
            throw new ConflictException("please confirm your email first")
        }

        await this._mailservice.sendemailotp({ email: email, typeofemail: emailtypeenum.forgetpassword, subject: "forget password otp" })
    }
    async verify_forget_password_otp(databody) {
        const { email, otp } = databody
        console.log(this._redisservice.keyForOtp({ email: email, otptype: emailtypeenum.forgetpassword }));

        const storedotp = await this._redisservice.get(this._redisservice.keyForOtp({ email: email, otptype: emailtypeenum.forgetpassword }))
        console.log(storedotp);

        if (!storedotp) {
            throw new ConflictException("otp not exist")
        }

        const matchotp = await this._securityservice.comparing({ userpassword: otp, hashedpassword: storedotp })


        if (!matchotp) {
            throw new ConflictException("invalid otp")
        }
    }


    async set_new_password(databody) {
        const { email, otp, password } = databody

        await this.verify_forget_password_otp({ email, otp })

        await this._userrepo.updateone({ filter: { email }, update: { password: await this._securityservice.hashing({ data: password }) } })
    }


    async verifygoogletoken(idToken: string) {

        const client = new OAuth2Client();

        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: this._configservice.get<string>("CLIENT_ID")
        });
        const payload = ticket.getPayload();

        return payload
    }

    async loginwithgmail(idToken: string): Promise<{
        access_token: string;
        refresh_token: string;
    }> {

        const payload = await this.verifygoogletoken(idToken)

        if (!payload!.email_verified) {
            throw new BadRequestException("email must be verified")
        }

        const user = await this._userrepo.findone({ filter: { email: payload!.email as string, provider: ProviderEnum.google } })

        if (!user) {
            return this.signupwithgmail(idToken)
        }

        const result = this._tokenservice.generateaccessandrefreshtokens(user as IHuser)
        return result
    }




    async signupwithgmail(bodydata: any): Promise<{

        access_token: string;
        refresh_token: string;
    }> {

        const { idToken } = bodydata
        const payloadgoogletoken = await this.verifygoogletoken(idToken)

        if (!payloadgoogletoken!.email_verified) {
            throw new BadRequestException("email must be verified")
        }

        const user = await this._userrepo.findone({ filter: { email: payloadgoogletoken!.email as string } })

        if (user) {
            if (user.provider == ProviderEnum.system) {
                throw new BadRequestException("account already exists,login with your password")
            }
            const result = await this.loginwithgmail(idToken)

            return result

        }
        if (!payloadgoogletoken) {
            throw new BadRequestException("eroooor")
        }
        const [newuser] = await this._userrepo.create({
            data: {
                email: payloadgoogletoken.email,
                username: payloadgoogletoken.name,
                profilepicture: payloadgoogletoken.picture,
                provider: ProviderEnum.google,
                confirmEmail: true
            }
        })

        const result = this._tokenservice.generateaccessandrefreshtokens(newuser!)
        return result

    }

}
