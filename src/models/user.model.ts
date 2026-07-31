
import { GenderEnum, ProviderEnum, RoleEnum } from '../common/enums/user.enums.js';

import { date, string } from 'zod';
import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { securityservice } from '../common/service/security.service.js';
import { securitymodule } from '../common/service/security/security.module.js';



export interface IUser {
    username: string;
    email: string;
    password: string;
    confirmEmail: boolean;
    gender: GenderEnum;
    provider: ProviderEnum;
    role: RoleEnum;
    phone: string;
    profilepicture: string;
    coverpictures: string[];
    changecredittime: Date;
    age: number;
    deletedAt: Date;
     friends?: Types.ObjectId[];

}

export type IHuser = HydratedDocument<IUser>




@Schema({
    timestamps: true,
    strictQuery: true
})
export class User{
 
 @Prop({
        type: String, required: true
    })
    username!:string 

@Prop({
        type: String, required: true
    })
    email!: string

@Prop({
        type: String, required: function (this:any): boolean {
            return this.provider == ProviderEnum.system
        }
    })
    password!: string


    @Prop({
        type: Boolean,
        default: false
    })
    confirmEmail!: string



  @Prop({ type: [Types.ObjectId], ref: "User" ,default:[]})
       friends!: [Types.ObjectId]

           @Prop({
        type:String ,
        enum: GenderEnum,
        default: GenderEnum.male
    })
    gender!: GenderEnum

       @Prop({
        type: String,
        enum: ProviderEnum,
        default: ProviderEnum.system
    })
    provider!: ProviderEnum


    @Prop({
        type: Number,
        enum: RoleEnum,
        default: RoleEnum.user
    })
    role!: RoleEnum


        @Prop(String)
    phone!: String

        @Prop({type:String})
    profilepicture!: String

        @Prop({
        type: [String],
        default: []
    })
    coverpictures!: [String]

        @Prop(Date)
    changecredittime!: Date

        @Prop(Number)
    age!: Number


    @Prop(Date)
    deletedAt!: Date



}
const userSchema=SchemaFactory.createForClass(User)





userSchema.pre("updateOne",{document:true,query:false}, async function () {
    console.log(this);
    
});








const usermodel = MongooseModule.forFeatureAsync([{name:User.name,useFactory(securityservice:securityservice) {
    
    userSchema.pre('save', async function () {
        if (this.isModified("password")) {
            const hashedpasswor = await securityservice.hashing({ data: this.password })
            this.password = hashedpasswor
        }//if password changed run logic if same password dont run
        
        if (this.phone && this.isModified("phone")) {
            this.phone = securityservice.encryption({ value: this.phone as string })
            
        }
        
        userSchema.pre(['findOne', "find"], async function () {
            const query = this.getQuery()
            if (query.paronid == false) {
                this.setQuery({ ...query, deletedAt: { $exists: false } })
            }//if you want to get the deleted user data ,add paronid true in findone
        });
    
    
    
    });


    return userSchema
},
imports:[securitymodule],
inject:[securityservice]
}])

export default usermodel