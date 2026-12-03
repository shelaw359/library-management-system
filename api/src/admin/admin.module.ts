import { Module } from "@nestjs/common";
import { BookingsModule } from "../bookings/bookings.module";
import { BorrowRequestsModule } from "../borrow-requests/borrow-requests.module";
import { AdminController } from "./admin.controller";

// Both imported modules export their services, so the controller can use them
@Module({
  imports: [BorrowRequestsModule, BookingsModule],
  controllers: [AdminController],
})
export class AdminModule {}