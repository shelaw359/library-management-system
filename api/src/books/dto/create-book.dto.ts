import {
  IsInt,
  IsISBN,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsISBN()
  isbn: string;

  // Optional: defaults to 1 copy
  @IsOptional()
  @IsInt()
  @Min(1)
  totalCopies?: number;

  @IsInt()
  @Min(1)
  genreId: number;

  // Optional: generated from title and author if omitted
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  coverImage?: string;
}