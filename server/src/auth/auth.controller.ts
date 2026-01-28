import { Controller, Post, Body, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';
import { AuthService } from './auth.service';

class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  name: string;
}

class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    try {
      this.logger.log(`Register attempt: ${dto.email}`);
      this.logger.debug(`Register data: ${JSON.stringify({ email: dto.email, name: dto.name })}`);
      
      const result = await this.authService.register(dto.email, dto.password, dto.name);
      
      this.logger.log(`Register success: ${dto.email} (ID: ${result.user.id})`);
      return result;
    } catch (error) {
      this.logger.error('Register error:', error);
      this.logger.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      // Prisma 에러 처리
      if (error?.code === 'P2002') {
        this.logger.warn(`Duplicate email: ${dto.email}`);
        throw new HttpException(
          '이미 존재하는 이메일입니다.',
          HttpStatus.CONFLICT,
        );
      }
      
      throw new HttpException(
        {
          message: '회원가입에 실패했습니다. 다시 시도해주세요.',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    try {
      this.logger.log(`===== Login Controller 시작 =====`);
      this.logger.log(`받은 DTO: ${JSON.stringify(dto)}`);
      this.logger.log(`dto.email: ${dto?.email}`);
      this.logger.log(`dto.password: ${dto?.password ? '***' : 'undefined'}`);
      this.logger.log(`Login attempt: ${dto?.email}`);
      
      if (!dto?.email || !dto?.password) {
        this.logger.error(`❌ 필수 필드 누락: email=${dto?.email}, password=${dto?.password ? '있음' : '없음'}`);
        throw new HttpException(
          '이메일과 비밀번호를 입력해주세요.',
          HttpStatus.BAD_REQUEST,
        );
      }
      
      const result = await this.authService.login(dto.email, dto.password);
      
      this.logger.log(`Login success: ${dto.email}`);
      return result;
    } catch (error) {
      this.logger.error('Login error:', error);
      this.logger.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      this.logger.error('Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        {
          message: '로그인에 실패했습니다. 다시 시도해주세요.',
          error: error instanceof Error ? error.message : 'Unknown error',
          details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.stack : undefined) : undefined,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

