import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsArray,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

// Device DTO
export class DeviceDto {
  @IsString()
  deviceId: string;

  @IsString()
  deviceName: string;

  @IsOptional()
  lastUsed?: Date;

  @IsOptional()
  @IsBoolean()
  isApproved?: boolean;
}

// Base User DTO with common properties
export class BaseUserDto {
  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  phoneNumber: string;
}

// DTO for creating a new user
export class CreateUserDto extends BaseUserDto {
  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsEnum(["customer", "admin"])
  role?: "customer" | "admin";

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeviceDto)
  devices?: DeviceDto[];
}

// DTO for updating a user
export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  lastLogin?: Date;
}

// DTO for user login
export class LoginUserDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  deviceId?: string;

  @IsOptional()
  @IsString()
  deviceName?: string;
}

// DTO for user response (excludes sensitive data)
export class UserResponseDto extends BaseUserDto {
  id: string;
  role: "customer" | "admin";
  isActive: boolean;
  lastLogin?: Date;
  devices: DeviceDto[];
  createdAt: Date;
  updatedAt: Date;
}

// DTO for adding a device
export class AddDeviceDto {
  @IsString()
  deviceId: string;

  @IsString()
  deviceName: string;
}

// DTO for approving a device
export class ApproveDeviceDto {
  @IsString()
  deviceId: string;

  @IsBoolean()
  isApproved: boolean;
}
