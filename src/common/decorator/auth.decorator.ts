import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { RoleEnum } from "../enums/user.enums";
import { tokentypeenum } from "../enums/token.enum";
import { AuthGuard } from "../guard/authentication.guard";
import { authorization_guard } from "../guard/authorization.guard";



export function Auth({tokentype =tokentypeenum.access,role=[RoleEnum.user,RoleEnum.admin]}:{
    tokentype?:tokentypeenum,
    role?:RoleEnum[]
}){
    return applyDecorators( SetMetadata('tokentype',tokentype),
     SetMetadata('role', role),
     UseGuards(AuthGuard, authorization_guard))
}