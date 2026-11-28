import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateGenreDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  // Optional: if omitted, the slug is generated from the name
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  slug?: string;
}