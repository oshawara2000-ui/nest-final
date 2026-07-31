import { Request } from "express";
import { IHuser } from "src/models/user.model";
import {JwtPayload} from "jsonwebtoken"


export interface IREQUEST extends Request {
    user:IHuser
    tokenpayload:JwtPayload
}