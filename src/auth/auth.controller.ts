import {
  Body,
  Controller,
  NotFoundException,
  Post,
  Session,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from 'src/users/users.service';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.usersService.create(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Session() session: any) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.password !== loginDto.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const newAuthSession = await this.authService.createSession(user);
    session.sessionId = newAuthSession.id;
    const accessToken = this.authService.createSessionToken(newAuthSession.id);
    return { accessToken };
  }

  @Post('logout')
  async logout(@Session() session: any) {
    await this.authService.deleteSession(session.sessionId);
    session.sessionId = null;
    session.destroy();
    return { message: 'Logged out' };
  }
}
