import { Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from 'src/users/users.service';
import { InjectRepository } from '@nestjs/typeorm';
import { AuthSession } from './entities/auth-session.entity';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(AuthSession)
    private readonly sessionRepository: Repository<AuthSession>,
    private readonly jwtService: JwtService,
  ) {}

  register(registerDto: RegisterDto) {
    return this.usersService.create(registerDto);
  }

  createSession(user: User) {
    const session = this.sessionRepository.create({
      user,
      expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    });
    return this.sessionRepository.save(session);
  }

  getSession(sessionId: string) {
    return this.sessionRepository.findOne({
      where: { id: sessionId },
    });
  }

  deleteSession(sessionId: string) {
    return this.sessionRepository.delete({ id: sessionId });
  }

  createSessionToken(sessionId: string) {
    return this.jwtService.sign({ sessionId });
  }

  getSessionIdFromToken(token: string) {
    try {
      const { sessionId } = this.jwtService.verify(token);
      return sessionId;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  async verifySession(sessionId: string) {
    try {
      const session = await this.getSession(sessionId);
      if (!session) {
        return false;
      }
      if (session.expires_at < new Date()) {
        return false;
      }
      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  }
}
