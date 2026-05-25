import { Request, Response } from "express";
import { bookingServices } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Missing request body data",
      });
    }
    const bookingData = {
      customer_id: req.body.customer_id as number,
      vehicle_id: req.body.vehicle_id as number,
      rent_start_date: req.body.rent_start_date as string,
      rent_end_date: req.body.rent_end_date as string,
    };

    const result = await bookingServices.createBooking(bookingData);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (error: any) {
    const isClientError =
      error.message.includes("not found") ||
      error.message.includes("booked") ||
      error.message.includes("date");

    res.status(isClientError ? 400 : 500).json({
      success: false,
      message: error.message || "An error occurred while creating the booking",
    });
  }
};

const getAllBookings = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Missing user authentication context",
      });
    }

    const bookings = await bookingServices.getAllBookings({
      id: Number(user.id),
      role: user.role,
    });

    const responseMessage =
      user.role === "admin"
        ? "Bookings retrieved successfully"
        : "Your bookings retrieved successfully";

    res.status(200).json({
      success: true,
      message: responseMessage,
      data: bookings,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "An error occurred while retrieving bookings",
      error: error.message,
    });
  }
};

const updateBookings = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { status } = req.body;
    const id = req.params.bookingId;

    if (!status || !["cancelled", "returned"].includes(status)) {
      res.status(400).json({
        success: false,
        message:
          "Invalid status value provided. Must be 'cancelled' or 'returned'",
      });
    }

    const result = await bookingServices.updateBooking(
      Number(id),
      status,
      user,
    );

    const responseMessage =
      status === "cancelled"
        ? "Booking cancelled successfully"
        : "Booking marked as returned. Vehicle is now available";

    res.status(200).json({
      success: true,
      message: responseMessage,
      data: result,
    });
  } catch (error: any) {
    const isClientError =
      error.message.includes("Unauthorized") ||
      error.message.includes("Customer") ||
      error.message.includes("Admin") ||
      error.message.includes("already") ||
      error.message.includes("found") ||
      error.message.includes("date");
    res.status(isClientError ? 400 : 500).json({
      success: false,
      message: "An error occurred while updating the bookings status",
      error: error.message,
    });
  }
};

export const bookingControllers = {
  createBooking,
  getAllBookings,
  updateBookings,
};
