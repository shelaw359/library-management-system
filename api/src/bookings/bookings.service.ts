import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus, Prisma, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

// "2026-12-01" to a Date at midnight UTC, rejecting dates like 2026-02-31
function parseDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException("date is not a valid calendar date");
  }
  return date;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    // "HH:MM" strings with leading zeros compare correctly as text
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException("endTime must be after startTime");
    }

    const date = parseDate(dto.date);
    const today = new Date().toISOString().slice(0, 10);
    if (dto.date < today) {
      throw new BadRequestException("date cannot be in the past");
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space ${dto.spaceId} not found`);
    }

    try {
      // The check and the save succeed or fail together. Serializable makes the
      // database reject one of two people who book the same slot at the same moment.
      return await this.prisma.$transaction(
        async (tx) => {
          const conflict = await tx.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              date,
              status: BookingStatus.CONFIRMED,
              // existing starts before the new one ends...
              startTime: { lt: dto.endTime },
              // ...and existing ends after the new one starts
              endTime: { gt: dto.startTime },
            },
          });

          if (conflict) {
            throw new ConflictException("This space is already booked for that time");
          }

          return tx.booking.create({
            data: {
              userId,
              spaceId: dto.spaceId,
              date,
              startTime: dto.startTime,
              endTime: dto.endTime,
            },
            include: { space: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        throw new ConflictException(
          "Someone else is booking this space right now. Please try again.",
        );
      }
      throw error;
    }
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: "desc" }, { startTime: "desc" }],
    });
  }

  // Used by the admin routes in the next step
  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, email: true } },
      },
      orderBy: [{ date: "desc" }, { startTime: "desc" }],
    });
  }

  async cancel(id: number, user: { id: number; role: Role }) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Booking ${id} not found`);
    }

    // Owners can cancel their own bookings, librarians can cancel any
    if (booking.userId !== user.id && user.role !== Role.LIBRARIAN) {
      throw new ForbiddenException("You can only cancel your own bookings");
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException("This booking is already cancelled");
    }

    // A cancelled booking no longer blocks the slot, because the conflict
    // check only looks at CONFIRMED bookings
    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { space: true },
    });
  }
}