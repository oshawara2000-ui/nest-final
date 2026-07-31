import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf
} from 'class-validator';
import { ismatched } from 'src/common/validation/custom.validation';

export class logindto {
  @IsEmail({})
  email!: string;

  @IsStrongPassword({ minLength: 3, minUppercase: 2 })
  password!: string;

  @IsString()
    @IsOptional()
  fcm!:string
}

export class signupdto extends logindto {
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username!: string;

  @ValidateIf((obj) => {
    return obj.password;
  })
  @ismatched(['password'])
  confirmpassword!: string;

  @Transform((obj) => {
    const { value } = obj;
    if (value == 'false' || value == 0) {
      return false;
    }
    if (value == 'true' || value == 1) {
      return true;
    }
  })
  flag!: boolean;

  @IsEnum(['male', 'female'], { message: 'GENDER MUST BE male or female' })
  gender!: string;

  @IsOptional()
  @IsPhoneNumber()
  phone!: string;



}

export class resendconfirmemaildto {
  @IsEmail({})
  email!: string;

}

export class confirmEmaildto extends resendconfirmemaildto{

@Matches(/\d{6}/)
otp!:String
}
