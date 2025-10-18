import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { UsersModule } from './users/users.module';
import { BackblazeService } from './backblaze/backblaze.service';
import { RekognitionService } from './rekognition/rekognition.service';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [TypeOrmModule.forRoot(typeOrmConfig), UsersModule, AuthModule],
  providers: [BackblazeService, RekognitionService],
})
export class AppModule {}
