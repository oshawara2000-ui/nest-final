import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { serverport } from './config/config.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
 
 const port=serverport

 

 
 
  await app.listen(port,()=>{
    console.log(`app is listening on port ${port}`);
    
  });
}
bootstrap();
