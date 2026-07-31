import { Module } from "@nestjs/common";
import { securityservice } from "../security.service";
import { ConfigModule } from "@nestjs/config";




@Module({
imports:[ConfigModule],
    exports:[securityservice],
    providers:[securityservice,ConfigModule]
})
export class securitymodule{}