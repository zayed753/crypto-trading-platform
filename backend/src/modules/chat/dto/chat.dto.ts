import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConversationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subject?: string;
}

export class SendMessageDto {
  @ApiProperty({ example: 'Hello, I need help with my account' })
  @IsString()
  content: string;
}

export class AssignConversationDto {
  @ApiProperty({ description: 'Employee ID to assign to' })
  @IsString()
  employee_id: string;
}

export class UpdateConversationStatusDto {
  @ApiProperty({ enum: ['open', 'closed', 'pending'] })
  @IsEnum(['open', 'closed', 'pending'])
  status: 'open' | 'closed' | 'pending';
}
