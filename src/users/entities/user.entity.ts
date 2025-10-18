import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Unique } from 'typeorm';

@Entity('users')
@Unique(['email'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 150 })
  email: string;

  @Column({ nullable: true })
  passwordHash?: string;

  @Column({ nullable: true })
  faceFileId?: string;

  @Column({ nullable: true })
  faceFileName?: string;

  @Column({ nullable: true })
  faceUrl?: string;

  @Column({ nullable: true })
  rekognitionFaceId?: string;

  @Column({ default: false })
  emailConfirmed: boolean;

  @Column({ nullable: true })
  emailConfirmationToken?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
