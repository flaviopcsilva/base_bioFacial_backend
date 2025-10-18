import { Controller, Post, Body, UseInterceptors, UploadedFile, Param, Get } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiConsumes, ApiTags, ApiBody } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Post(':id/face')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  async uploadFace(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    if (!file) return { message: 'Nenhum arquivo enviado' };
    return this.usersService.uploadFaceTemplate(id, file.buffer, file.originalname, file.mimetype);
  }

  @Get(':id/face')
  async getFace(@Param('id') id: string) {
    return this.usersService.getFaceInfo(id);
  }
}
