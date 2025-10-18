import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as nodemailer from 'nodemailer';
import { BackblazeService } from '../backblaze/backblaze.service';
import { RekognitionService } from '../rekognition/rekognition.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    private b2: BackblazeService,
    private rek: RekognitionService,
  ) {}

  private async createTransporter() {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 587),
      secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }

  async create(dto: CreateUserDto) {
    const exists = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new BadRequestException('Email já cadastrado');

    const user = new User();
    user.name = dto.name;
    user.email = dto.email;
    if (dto.password) {
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(dto.password, salt);
    }
    user.emailConfirmationToken = randomBytes(20).toString('hex');
    const saved = await this.usersRepo.save(user);
    this.sendConfirmationEmail(saved).catch(err => console.error(err));
    return { id: saved.id, email: saved.email, name: saved.name };
  }

  async sendConfirmationEmail(user: User) {
    const transporter = await this.createTransporter();
    const confirmationUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/confirm-email?token=${user.emailConfirmationToken}`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Confirme seu e-mail',
      html: `Olá ${user.name}, clique <a href="${confirmationUrl}">aqui</a> para confirmar seu e-mail.`,
    });
  }

  async confirmEmail(token: string) {
    const user = await this.usersRepo.findOne({ where: { emailConfirmationToken: token } });
    if (!user) throw new NotFoundException('Token inválido');
    user.emailConfirmed = true;
    user.emailConfirmationToken = null;
    await this.usersRepo.save(user);
    return { message: 'E-mail confirmado' };
  }

  async uploadFaceTemplate(userId: string, buffer: Buffer, originalName: string, mime?: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const b2Resp = await this.b2.uploadBuffer(buffer, originalName, mime || '');
    user.faceFileId = b2Resp.fileId;
    user.faceFileName = b2Resp.fileName;

    if (process.env.USE_AWS_REKOGNITION === 'true') {
      try {
        const faceId = await this.rek.indexFace(buffer, user.id);
        user.rekognitionFaceId = faceId;
      } catch (err) {
        console.error('Erro indexando Rekognition:', err);
      }
    }

    await this.usersRepo.save(user);
    return { message: 'Biometria registrada', fileName: b2Resp.fileName };
  }

  async getFaceInfo(userId: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return { fileId: user.faceFileId, fileName: user.faceFileName, rekognitionFaceId: user.rekognitionFaceId };
  }

  // helper to find user by email (used by auth)
  async findByEmail(email: string) {
    return this.usersRepo.findOne({ where: { email } });
  }
}
