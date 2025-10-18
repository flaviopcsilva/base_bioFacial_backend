import { Controller, Post, Body, UseInterceptors, UploadedFile, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Post('face-login')
  @UseInterceptors(FileInterceptor('file'))
  async faceLogin(@UploadedFile() file: Express.Multer.File) {
    if (!file) return { message: 'Nenhum arquivo enviado' };
    return this.authService.faceLogin(file.buffer);
  }

  // example protected route
  @UseGuards(AuthGuard('jwt'))
  @Post('me')
  me(@Request() req: any) {
    return { user: req.user };
  }
}
