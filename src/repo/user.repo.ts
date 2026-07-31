import type { Model, ObjectId, Types } from "mongoose";
import { User, type IHuser } from "../models/user.model.js";

import dbrepo from "./db.repo.js";

import { InjectModel } from "@nestjs/mongoose";
import { Injectable } from "@nestjs/common";


@Injectable()
export class userrepo extends dbrepo<IHuser>{
    constructor(@InjectModel(User.name) private usermodel:Model<IHuser>){
        super(usermodel)
    }

    async checkuser(id:Types.ObjectId) :Promise<boolean>{
        return await this.findone({filter:{_id:id}}) !=null
    }
}


/* mn el2akhr eluser repo hia5od mn eldb repo elmethods w yst5dmha */