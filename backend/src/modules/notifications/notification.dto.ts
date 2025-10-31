import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsObject,
} from "class-validator";

export class CreateNotificationDto {
  @IsString()
  userId: string;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsEnum(["info", "success", "warning", "error"])
  type?: "info" | "success" | "warning" | "error";

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class MarkAsReadDto {
  @IsString()
  notificationId: string;
}

export class NotificationResponseDto {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  category: string | null;
  metadata: Record<string, any> | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
