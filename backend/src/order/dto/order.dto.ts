import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class TicketDto {
  @IsUUID()
  readonly film: string;

  @IsUUID()
  readonly session: string;

  @IsOptional()
  @IsDateString()
  readonly daytime?: string;

  @IsInt()
  @Min(1)
  readonly row: number;

  @IsInt()
  @Min(1)
  readonly seat: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  readonly price?: number;
}

export class CreateOrderDto {
  @IsEmail()
  readonly email: string;

  @IsString()
  @IsNotEmpty()
  readonly phone: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => TicketDto)
  readonly tickets: TicketDto[];
}

export class OrderedTicketDto extends TicketDto {
  @IsUUID()
  readonly id: string;
}
