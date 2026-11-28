import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateGenreDto } from "./dto/create-genre.dto";
import { UpdateGenreDto } from "./dto/update-genre.dto";

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  private slugify(value: string): string {
    return value.trim().toLowerCase().replace(/\s+/g, "-");
  }

  private handleUniqueError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ConflictException("A genre with this name or slug already exists");
    }
    throw error;
  }

  async create(dto: CreateGenreDto) {
    try {
      return await this.prisma.genre.create({
        data: {
          name: dto.name,
          slug: dto.slug ?? this.slugify(dto.name),
        },
      });
    } catch (error) {
      this.handleUniqueError(error);
    }
  }

  findAll() {
    return this.prisma.genre.findMany({ orderBy: { name: "asc" } });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id } });
    if (!genre) {
      throw new NotFoundException(`Genre ${id} not found`);
    }
    return genre;
  }

  async update(id: number, dto: UpdateGenreDto) {
    await this.findOne(id);
    try {
      return await this.prisma.genre.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      this.handleUniqueError(error);
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    const bookCount = await this.prisma.book.count({ where: { genreId: id } });
    if (bookCount > 0) {
      throw new ConflictException(
        `Cannot delete genre ${id}: it still has ${bookCount} book(s)`,
      );
    }

    return this.prisma.genre.delete({ where: { id } });
  }
}