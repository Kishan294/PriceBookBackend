// backend/src/auth/auth.controller.ts
import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('install')
  install(@Res() res: Response) {
    // Redirect user to HubSpot OAuth screen
    const url = this.authService.getAuthUrl();
    res.redirect(url);
  }

  @Get('callback')
  async callback(@Query('code') code: string, @Res() res: Response) {
    // HubSpot redirects here with a code
    if (!code) {
      return res.status(400).send('No code provided');
    }

    const tokens = await this.authService.exchangeTokenForCode(code);
    // In production, redirect to a "Success" page in your UI or HubSpot
    return res.json({ success: true, portalId: tokens.hub_id });
  }
}
