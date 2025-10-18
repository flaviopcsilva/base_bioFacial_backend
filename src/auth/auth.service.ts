import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { RekognitionService } from '../rekognition/rekognition.service';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService, private rek: RekognitionService) {}

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Credenciais inválidas');
    const match = await bcrypt.compare(password, user.passwordHash || '');
    if (!match) throw new UnauthorizedException('Credenciais inválidas');
    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return { token, user: { id: user.id, name: user.name, email: user.email } };
  }

  async faceLogin(buffer: Buffer) {
    if (process.env.USE_AWS_REKOGNITION !== 'true') throw new UnauthorizedException('Rekognition não configurado');
    const match = await this.rek.searchFace(buffer, 85);
    if (!match) throw new UnauthorizedException('Nenhuma face encontrada');
    const user = await this.usersService.findByEmail(match.externalImageId) || await (this.usersService as any).usersRepo?.findOne({ where: { id: match.externalImageId }});
    // try by externalImageId as id
    const found = user || (await (this.usersService as any).usersRepo?.findOne({ where: { id: match.externalImageId }}));
    if (!found) throw new UnauthorizedException('Usuário não encontrado');
    const token = this.jwtService.sign({ sub: found.id, email: found.email });
    return { token, user: { id: found.id, name: found.name, email: found.email }, similarity: match.similarity };
  }
}
