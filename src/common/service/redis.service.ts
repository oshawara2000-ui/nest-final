
import type { Types } from "mongoose";
import { Inject, Injectable } from "@nestjs/common";
import type { RedisArgument, RedisClientType } from "redis";
import { emailtypeenum } from "../enums/email.enum";


@Injectable()
export class redisservice {
    constructor(@Inject("Redis_client") private client:RedisClientType) { }



    keyForOtp({ email, otptype }: { email: string; otptype: emailtypeenum }) {
        return `OTP::${email}::${otptype}`
    }

    keyofNOofOtp({ email, otptype }: { email: string; otptype: emailtypeenum }) {
        return `OTP::${email}::${otptype}::No`
    }

    keyofBlockOtp({ email, otptype }: { email: string; otptype: emailtypeenum }) {
        return `OTP::${email}::${otptype}::block`
    }


    async set({ key, value, extype = "EX", exvalue=1000 }: { key: RedisArgument; value: number | RedisArgument; extype?: 'EX' | 'PX' | 'EXAT' | 'PXAT'; exvalue?: number }) {
        return await this.client.set(key, value, { expiration: { type: extype, value: Math.floor(exvalue) } })
    }


    async incr(key: string) {
        return await this.client.incr(key)
    }
    async decr(key: string) {
        return await this.client.decr(key)
    }
    async get(key: string) {
        return await this.client.get(key)
    }
    async mget(keys: string[]) {
        return await this.client.mGet(keys)
    }


    async ttl(keys: string) {
        return await this.client.ttl(keys)
    }
    async exists(keys: string) {
        return await this.client.exists(keys)
    }
    async presist(keys: string) {
        return await this.client.persist(keys)
    }
    async del(keys: string) {
        return await this.client.del(keys)
    }
    async update(key: string, value: string | number) {
        if (! await this.client.exists(key)) {
            return 0
        }
        await this.client.set(key, value)
        return 1
    }

    keyforFCM(userid: Types.ObjectId | string) {
        return `FCM::${userid}`
    }



    async add_tokens_toset({ userid, fcmtoken }: { userid: Types.ObjectId | string; fcmtoken: string }) {
        return await this.client.sAdd(this.keyforFCM(userid), fcmtoken)
    }
    async get_tokens_fromset(userid: Types.ObjectId) {
        return await this.client.sMembers(this.keyforFCM(userid))
    }

    async remove_token_fromset({
        userid,
        fcmtoken
    }: {
        userid: Types.ObjectId | string;
        fcmtoken: string;
    }) {
        return await this.client.sRem(this.keyforFCM(userid), fcmtoken);
    }
}

