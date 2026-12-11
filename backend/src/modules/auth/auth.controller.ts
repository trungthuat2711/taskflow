import {
  Body,
  Controller,
  Post,
  UseGuards,
  Request,
  Req,
  Get,
  Res,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  UseFilters,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { ApiTags, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import {
  GoogleAuthGuard,
  GoogleCallbackGuard,
} from './guards/google-auth.guard';
import { GoogleAuthService } from './google-auth.service';
import { Response } from 'express';
import { AuthCookieService } from './auth-cookie.service';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from './auth.constants';
import { GoogleCallbackExceptionFilter } from './filters/google-callback-exception.filter';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleAuthService: GoogleAuthService,
    private readonly authCookieService: AuthCookieService,
  ) {}

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('verify-email')
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto);
  }

  @UseGuards(ThrottlerGuard)
  @Post('resend-verification')
  resendVerification(@Body() dto: ResendVerificationDto) {
    return this.authService.resendVerificationCode(dto);
  }

  @UseGuards(ThrottlerGuard)
  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @ApiBody({ type: LoginDto })
  @UseGuards(ThrottlerGuard, LocalAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Request() req, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.authService.login(req.user);
    this.authCookieService.setAuthCookies(res, tokens);
    return this.authService.getProfile(req.user.id);
  }

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleLogin() {
  }

  @Get('google/callback')
  @UseFilters(GoogleCallbackExceptionFilter)
  @UseGuards(GoogleCallbackGuard)
  async googleCallback(@Req() req, @Res() res: Response) {
    const user = await this.googleAuthService.findOrCreateUser(req.user);
    const tokens = await this.authService.login(user);
    this.authCookieService.setAuthCookies(res, tokens);
    res.redirect(this.googleAuthService.frontendUrl('/dashboard'));
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('refresh')
  async refresh(@Req() req, @Res({ passthrough: true }) res: Response) {
    try {
      const tokens = await this.authService.refreshTokens(
        req.cookies?.[REFRESH_COOKIE_NAME],
      );
      if (tokens) {
        this.authCookieService.setAuthCookies(res, tokens);
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        this.authCookieService.clearAuthCookies(res);
      }
      throw error;
    }
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  async logout(@Req() req, @Res({ passthrough: true }) res: Response) {
    const authHeader: string | undefined = req.headers.authorization;
    const bearer = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : undefined;

    await this.authService.logout(
      bearer ?? req.cookies?.[ACCESS_COOKIE_NAME],
      req.cookies?.[REFRESH_COOKIE_NAME],
    );
    this.authCookieService.clearAuthCookies(res);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Req() req) {
    return this.authService.getProfile(req.user.userId);
  }
}
