import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { BackblazeService } from '../backblaze/backblaze.service';
import { RekognitionService } from '../rekognition/rekognition.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService, BackblazeService, RekognitionService],
  exports: [UsersService],
})
export class UsersModule {}
