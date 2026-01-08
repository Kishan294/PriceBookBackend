import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import {
  HubspotToken,
  HubspotTokenDocument,
} from '../database/schemas/hubspot-token.schema';
import axios from 'axios';

@Injectable()
export class AuthService {
  constructor(
    private configService: ConfigService,
    @InjectModel('HubspotToken')
    private hubspotTokenModel: Model<HubspotTokenDocument>,
  ) {}

  getAuthUrl() {
    const clientId = this.configService.get('HUBSPOT_CLIENT_ID');
    const scopes = this.configService.get('HUBSPOT_APP_SCOPES');
    const redirectUri = this.configService.get('HUBSPOT_REDIRECT_URI');
    return `https://app.hubspot.com/oauth/authorize?client_id=${clientId}&scope=${scopes}&redirect_uri=${redirectUri}`;
  }

  async exchangeTokenForCode(code: string) {
    const clientId = this.configService.get('HUBSPOT_CLIENT_ID');
    const clientSecret = this.configService.get('HUBSPOT_CLIENT_SECRET');
    const redirectUri = this.configService.get('HUBSPOT_REDIRECT_URI');

    const tokenUrl = 'https://api.hubapi.com/oauth/v1/token';
    const params = new URLSearchParams();
    params.append('grant_type', 'authorization_code');
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);
    params.append('redirect_uri', redirectUri);
    params.append('code', code);

    try {
      console.log('Exchanging code for token...');
      const response = await axios.post(tokenUrl, params);
      const tokens = response.data;

      // Calculate expiry time (HubSpot tokens usually expire in 30 mins)
      // Buffer by 5 minutes to be safe
      const expiresAt = new Date(Date.now() + (tokens.expires_in - 300) * 1000);

      const result = await this.hubspotTokenModel.findOneAndUpdate(
        { portalId: tokens.hub_id },
        {
          portalId: tokens.hub_id,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          updatedAt: new Date(),
          expiresAt: expiresAt, // Save expiry
        },
        { upsert: true, new: true },
      );

      console.log('Saved to DB successfully.');
      return tokens;
    } catch (error) {
      console.error('Error in exchangeTokenForCode:', error);
      throw error;
    }
  }

  /**
   * Get valid access token.
   * If expired, use refresh_token to get a new one.
   */
  async getAccessToken(portalId: string): Promise<string> {
    const portalIdNum = Number(portalId);
    const record = await this.hubspotTokenModel.findOne({
      portalId: portalIdNum,
    });

    if (!record) {
      throw new Error(`No tokens found for portal ${portalIdNum}`);
    }

    const now = new Date();

    // CHECK: Is token expired?
    if (now >= record.expiresAt) {
      console.log(`Token expired for ${portalIdNum}. Refreshing...`);

      // REFRESH LOGIC
      try {
        const clientId = this.configService.get('HUBSPOT_CLIENT_ID');
        const clientSecret = this.configService.get('HUBSPOT_CLIENT_SECRET');

        const params = new URLSearchParams();
        params.append('grant_type', 'refresh_token');
        params.append('client_id', clientId);
        params.append('client_secret', clientSecret);
        params.append('refresh_token', record.refreshToken);

        const response = await axios.post(
          'https://api.hubapi.com/oauth/v1/token',
          params,
        );
        const newTokens = response.data;

        // Calculate new expiry
        const newExpiresAt = new Date(
          Date.now() + (newTokens.expires_in - 300) * 1000,
        );

        // UPDATE DATABASE: Replace old access/refresh tokens with new ones
        await this.hubspotTokenModel.updateOne(
          { portalId: portalIdNum },
          {
            accessToken: newTokens.access_token,
            refreshToken: newTokens.refresh_token,
            updatedAt: new Date(),
            expiresAt: newExpiresAt,
          },
        );

        console.log(`Token refreshed for ${portalIdNum}.`);
        return newTokens.access_token;
      } catch (error) {
        console.error(`Failed to refresh token for ${portalIdNum}:`, error);
        // If refresh fails (e.g., user revoked access), delete the record to force re-auth
        await this.hubspotTokenModel.deleteOne({ portalId: portalIdNum });
        throw new Error('Session expired. Please re-authenticate.');
      }
    }

    // Token is still valid
    return record.accessToken;
  }
}
