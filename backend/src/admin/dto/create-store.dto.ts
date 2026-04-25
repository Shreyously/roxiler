import { IsEmail, IsString, Length, MaxLength } from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @Length(1, 120)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MaxLength(400)
  address!: string;

  @IsString()
  ownerId!: string;
}
