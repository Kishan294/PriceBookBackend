import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HubspotTokenDocument = HubspotToken & Document;

@Schema()
export class HubspotToken {
  @Prop({ required: true, unique: true, index: true })
  portalId: number;

  @Prop({ required: true })
  accessToken: string;

  @Prop({ required: true })
  refreshToken: string;

  @Prop({ default: Date.now() })
  updatedAt: Date;

  @Prop({ required: true })
  expiresAt: Date; // NEW: Tracks when this token becomes invalid
}

export const HubspotTokenSchema = SchemaFactory.createForClass(HubspotToken);
