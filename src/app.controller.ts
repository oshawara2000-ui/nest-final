import { Body, Controller, Get, Param, Req } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('/home/:id')
  getHello(@Body() body: any, @Param() req: any): string {
    // console.log({ body, id: req });

    return this.appService.getHello();
  }
}
