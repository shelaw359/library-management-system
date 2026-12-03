import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from "@nestjs/common";
import { BorrowStatus, Role } from "@prisma/client";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { BookingsService } from "../bookings/bookings.service";
import { BorrowRequestsService } from "../borrow-requests/borrow-requests.service";
import { UpdateBorrowRequestDto } from "../borrow-requests/dto/update-borrow-request.dto";

// One set of decorators on the class protects every route inside it:
// a valid token (JwtAuthGuard) AND the LIBRARIAN role (RolesGuard)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LIBRARIAN)
@Controller("admin")
export class AdminController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
    private readonly bookingsService: BookingsService,
  ) {}

  // GET /admin/borrow-requests or /admin/borrow-requests?status=REQUESTED
  @Get("borrow-requests")
  listBorrowRequests(
    @Query("status", new ParseEnumPipe(BorrowStatus, { optional: true }))
    status?: BorrowStatus,
  ) {
    return this.borrowRequestsService.findAll(status);
  }

  // Approve, reject (CANCELLED), mark borrowed or returned. The status rules,
  // the due date and the fine calculation all live in the service.
  @Patch("borrow-requests/:id")
  updateBorrowRequest(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  @Get("bookings")
  listBookings() {
    return this.bookingsService.findAll();
  }
}