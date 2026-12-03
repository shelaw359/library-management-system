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
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { BorrowRequestsService } from "./borrow-requests.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";

// JwtStrategy.validate() puts this on req.user
interface AuthedRequest {
  user: { id: number; email: string; role: Role };
}

// Every route needs a valid token. Routes with @Roles() also need that role.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("borrow-requests")
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  // The user id comes from the verified token, never from the request body
  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(req.user.id, dto);
  }

  @Get("mine")
  findMine(@Req() req: AuthedRequest) {
    return this.borrowRequestsService.findMine(req.user.id);
  }

  @Roles(Role.LIBRARIAN)
  @Patch(":id")
  updateStatus(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}