import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BorrowStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { calculateFine } from "./fine-calculator";

const LOAN_DAYS = 14;
const FINE_PER_DAY = 10;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

// A patron may not hold two live requests for the same book
const ACTIVE_STATUSES: BorrowStatus[] = [
  BorrowStatus.REQUESTED,
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
  BorrowStatus.OVERDUE,
];

// Which status may follow which
const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  [BorrowStatus.REQUESTED]: [BorrowStatus.APPROVED, BorrowStatus.CANCELLED],
  [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.CANCELLED],
  [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED, BorrowStatus.OVERDUE],
  [BorrowStatus.OVERDUE]: [BorrowStatus.RETURNED],
  [BorrowStatus.RETURNED]: [],
  [BorrowStatus.CANCELLED]: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) {
      throw new NotFoundException(`Book ${dto.bookId} not found`);
    }
    if (book.availableCopies < 1) {
      throw new ConflictException("No copies of this book are available");
    }

    const existing = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId: book.id, status: { in: ACTIVE_STATUSES } },
    });
    if (existing) {
      throw new ConflictException("You already have an active request for this book");
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        // Snapshot: history must not change if the catalog entry changes later
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: "desc" },
    });
  }

  // Used by the admin routes in a later step
  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : {},
      include: { user: { select: { id: true, email: true } } },
      orderBy: { requestDate: "desc" },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }
    return request;
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.findOne(id);
    const next = dto.status;

    if (!ALLOWED_TRANSITIONS[request.status].includes(next)) {
      throw new ConflictException(
        `Cannot change a ${request.status} request to ${next}`,
      );
    }

    const now = new Date();
    const data: Prisma.BorrowRequestUpdateManyMutationInput = { status: next };
    let copyChange = 0; // -1 takes a copy off the shelf, +1 puts one back

    if (next === BorrowStatus.BORROWED) {
      if (request.bookId === null) {
        throw new BadRequestException("This book no longer exists in the catalog");
      }
      data.dueDate = new Date(now.getTime() + LOAN_DAYS * MS_PER_DAY);
      copyChange = -1;
    }

    if (next === BorrowStatus.RETURNED) {
      data.returnDate = now;
      // Always recomputed here from the stored due date, never taken from the client
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, now, FINE_PER_DAY)
        : 0;
      copyChange = 1;
    }

    // Everything below succeeds together or not at all
    return this.prisma.$transaction(async (tx) => {
      // Only update if the status is still what we read, so two librarians
      // acting at the same moment cannot both apply the same change
      const claimed = await tx.borrowRequest.updateMany({
        where: { id, status: request.status },
        data,
      });
      if (claimed.count === 0) {
        throw new ConflictException(
          "This request was just changed by someone else. Reload and try again.",
        );
      }

      if (copyChange !== 0 && request.bookId !== null) {
        if (copyChange < 0) {
          const reserved = await tx.book.updateMany({
            where: { id: request.bookId, availableCopies: { gt: 0 } },
            data: { availableCopies: { decrement: 1 } },
          });
          if (reserved.count === 0) {
            // Throwing inside the transaction undoes the status change too
            throw new ConflictException("No copies available to lend");
          }
        } else {
          await tx.book.update({
            where: { id: request.bookId },
            data: { availableCopies: { increment: 1 } },
          });
        }
      }

      return tx.borrowRequest.findUniqueOrThrow({ where: { id } });
    });
  }
}