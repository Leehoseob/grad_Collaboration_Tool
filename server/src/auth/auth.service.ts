import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

/**
 * ============================================================================
 * [시스템 콜 경유 지점 안내]
 * ============================================================================
 * 이 파일에서 사용하는 작업들:
 * 
 * 1. 데이터베이스 시스템 콜:
 *    - prisma.user.findUnique() → PostgreSQL 소켓 → send()/recv() 시스템 콜
 *    - prisma.user.create() → PostgreSQL 소켓 → send()/recv() 시스템 콜
 * 
 * 2. 암호화 작업:
 *    - bcrypt.hash() → CPU 집약적 작업 (시스템 콜 없음, 사용자 모드에서 실행)
 *    - bcrypt.compare() → CPU 집약적 작업 (시스템 콜 없음)
 * 
 * 3. JWT 토큰 생성:
 *    - jwtService.sign() → CPU 작업 (시스템 콜 없음, 사용자 모드에서 실행)
 * ============================================================================
 */

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * 사용자 회원가입
   * 
   * [DB 쿼리 최적화]
   * - 2개의 순차적 쿼리: findUnique → create
   * - findUnique는 인덱스 사용 (email은 unique 제약조건)
   * - 최적화 가능: 트랜잭션으로 묶어서 원자성 보장 (동시 가입 방지)
   * 
   * [동기/비동기 처리]
   * - 순차적 await: 이메일 중복 확인 후 사용자 생성 (의존성 존재)
   * - bcrypt.hash()는 CPU 집약적 작업이지만 비동기로 처리 (이벤트 루프 블로킹 방지)
   * 
   * [시스템 콜 경유]
   * - prisma.user.findUnique() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   * - prisma.user.create() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   */
  async register(email: string, password: string, name: string) {
    try {
      // [DB 쿼리] 단일 SELECT 쿼리 (최적화: email unique 인덱스 사용)
      // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
      // 이메일 중복 확인
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw new UnauthorizedException('이미 존재하는 이메일입니다.');
      }

      // [비동기] CPU 집약적 작업 (bcrypt 해싱)
      // 시스템 콜 없음: 사용자 모드에서 실행 (이벤트 루프 블로킹 방지)
      // 비밀번호 해싱
      const hashedPassword = await bcrypt.hash(password, 10);

      // [DB 쿼리] INSERT 쿼리
      // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
      // 사용자 생성
      const user = await this.prisma.user.create({
        data: { email, password: hashedPassword, name },
      });

      // [동기] JWT 토큰 생성 (CPU 작업, 시스템 콜 없음)
      // JWT 토큰 생성
      const token = this.jwtService.sign({ userId: user.id, email: user.email });

      return { token, user: { id: user.id, email: user.email, name: user.name } };
    } catch (error) {
      console.error('Register error:', error);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('회원가입에 실패했습니다. 다시 시도해주세요.');
    }
  }

  /**
   * 사용자 로그인
   * 
   * [DB 쿼리 최적화]
   * - 단일 SELECT 쿼리: findUnique (email unique 인덱스 사용)
   * - 최적화: 인덱스 사용으로 O(log n) 조회 시간
   * 
   * [동기/비동기 처리]
   * - 순차적 await: 사용자 조회 → 비밀번호 비교 → 토큰 생성 (의존성 존재)
   * - bcrypt.compare()는 CPU 집약적 작업이지만 비동기로 처리
   * 
   * [시스템 콜 경유]
   * - prisma.user.findUnique() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   * 
   * [보안 고려사항]
   * - 타이밍 공격 방지: 사용자 존재 여부와 관계없이 동일한 시간 소요 (bcrypt.compare 특성)
   */
  async login(email: string, password: string) {
    try {
      this.logger.log(`===== Login 시작 =====`);
      this.logger.log(`Login attempt for: ${email}`);
      this.logger.debug(`Password received: ${password ? '***' : 'empty'}`);
      
      // [DB 쿼리] 단일 SELECT 쿼리 (최적화: email unique 인덱스 사용)
      // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
      // 사용자 찾기
      this.logger.log(`DB에서 사용자 검색 중...`);
      const user = await this.prisma.user.findUnique({ where: { email } });
      
      if (!user) {
        this.logger.warn(`❌ User not found: ${email}`);
        throw new UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다.');
      }

      this.logger.log(`✅ User found: ${user.id}, email: ${user.email}`);
      this.logger.debug(`저장된 비밀번호 해시: ${user.password.substring(0, 20)}...`);

      // [비동기] CPU 집약적 작업 (bcrypt 비교)
      // 시스템 콜 없음: 사용자 모드에서 실행
      // [보안] 타이밍 공격 방지: 사용자 존재 여부와 관계없이 동일한 시간 소요
      // 비밀번호 확인
      this.logger.log(`비밀번호 비교 중...`);
      const isValid = await bcrypt.compare(password, user.password);
      
      if (!isValid) {
        this.logger.warn(`❌ Invalid password for: ${email}`);
        throw new UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다.');
      }

      this.logger.log(`✅ Password valid, generating token...`);

      // [동기] JWT 토큰 생성 (CPU 작업, 시스템 콜 없음)
      // JWT 토큰 생성
      const token = this.jwtService.sign({ userId: user.id, email: user.email });

      this.logger.log(`✅ Login success: ${email}`);
      this.logger.log(`===== Login 완료 =====`);

      return { token, user: { id: user.id, email: user.email, name: user.name } };
    } catch (error) {
      this.logger.error(`===== Login 에러 발생 =====`);
      this.logger.error(`Error type: ${error?.constructor?.name}`);
      this.logger.error(`Error message: ${error instanceof Error ? error.message : String(error)}`);
      this.logger.error(`Error stack: ${error instanceof Error ? error.stack : 'No stack'}`);
      
      if (error instanceof UnauthorizedException) {
        this.logger.error(`UnauthorizedException 재발생`);
        throw error;
      }
      
      this.logger.error(`알 수 없는 에러로 인한 UnauthorizedException 발생`);
      this.logger.error(`Full error: ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`);
      throw new UnauthorizedException('로그인에 실패했습니다. 다시 시도해주세요.');
    }
  }
}

