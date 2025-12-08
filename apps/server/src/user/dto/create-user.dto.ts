import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsIn,
} from 'class-validator';

export class CreateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsString()
  @IsIn(['USD', 'BDT', 'INR', 'EUR', 'GBP'], {
    message: 'Currency must be a valid ISO code (USD, BDT, INR, EUR, GBP)',
  })
  currency?: string;
}
