import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { BookingsService } from "./bookings.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

// JwtStrategy.validate() puts this on req.user
interface AuthedRequest {
  user: { id: number; email: string; role: Role };
}

// Every booking route needs a logged-in user
@UseGuards(JwtAuthGuard)
@Controller("bookings")
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // The user id comes from the verified token, never from the request body
  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(req.user.id, dto);
  }

  @Get("mine")
  findMine(@Req() req: AuthedRequest) {
    return this.bookingsService.findMine(req.user.id);
  }

  @Patch(":id/cancel")
  cancel(@Req() req: AuthedRequest, @Param("id", ParseIntPipe) id: number) {
    return this.bookingsService.cancel(id, req.user);
  }
}