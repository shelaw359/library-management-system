import { IsInt, Matches, Min } from "class-validator";

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId: number;

  // "YYYY-MM-DD", the value of an HTML date input
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "date must be in YYYY-MM-DD format" })
  date: string;

  // "HH:MM" in 24-hour time, the value of an HTML time input
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "startTime must be in HH:MM format (24-hour)",
  })
  startTime: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "endTime must be in HH:MM format (24-hour)",
  })
  endTime: string;
}