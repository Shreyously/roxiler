import { IsString, Length, Matches } from 'class-validator';

export class UpdatePasswordDto {
  @IsString()
  currentPassword!: string;

  @IsString()
  @Length(8, 16)
  @Matches(/[A-Z]/, { message: 'Password must include at least one uppercase letter' })
  @Matches(/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/`~+=]/, {
    message: 'Password must include at least one special character',
  })
  newPassword!: string;
}
