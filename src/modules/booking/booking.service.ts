import { pool } from "../../config/db";
import statusUpdater from "../../helper/statusUpdater";

const createBooking = async (payload: {
  customer_id: number;
  vehicle_id: number;
  rent_start_date: string;
  rent_end_date: string;
}) => {
  try {
    await statusUpdater();
    const existVehicle = await pool.query(
      `SELECT * FROM vehicles WHERE id=$1`,
      [payload.vehicle_id],
    );
    if (existVehicle.rows.length === 0) {
      throw new Error("Vehicle not found");
    }
    const vehicle = existVehicle.rows[0];
    if (vehicle.availability_status !== "available") {
      throw new Error("Vehicle is already booked");
    }
    const stDate = new Date(payload.rent_start_date);
    const enDate = new Date(payload.rent_end_date);
    const timeDiff = enDate.getTime() - stDate.getTime();
    const totalTime = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    if (totalTime <= 0) {
      throw new Error("Invalid booking date");
    }
    const totalPrice = totalTime * vehicle.daily_rent_price;
    const bookingResult = await pool.query(
      `
      INSERT INTO bookings (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status)
      VALUES ($1, $2, $3, $4, $5, 'active')
      RETURNING *
      `,
      [
        payload.customer_id,
        payload.vehicle_id,
        payload.rent_start_date,
        payload.rent_end_date,
        totalPrice,
      ],
    );
    await pool.query(
      `UPDATE vehicles SET availability_status = 'booked' WHERE id = $1`,
      [payload.vehicle_id],
    );
    const result = bookingResult.rows[0];

    return {
      ...result,
      vehicle: {
        vehicle_name: vehicle.vehicle_name,
        daily_rent_price: vehicle.daily_rent_price,
      },
    };
  } catch (error) {
    throw error;
  }
};

const getAllBookings = async (user: any) => {
  try {
    await statusUpdater();
    if (user.role === "admin") {
      const result = await pool.query(`SELECT 
          b.id, b.customer_id, b.vehicle_id, b.rent_start_date, b.rent_end_date, b.total_price, b.status,
          u.name AS customer_name, u.email AS customer_email,
          v.vehicle_name, v.registration_number
        FROM bookings b
        JOIN users u ON b.customer_id = u.id
        JOIN vehicles v ON b.vehicle_id = v.id
        ORDER BY b.id DESC`);

      const finalRes = result.rows.map((row) => ({
        id: row.id,
        customer_id: row.customer_id,
        vehicle_id: row.vehicle_id,
        rent_start_date: new Date(row.rent_start_date)
          .toISOString()
          .split("T")[0],
        rent_end_date: new Date(row.rent_end_date).toISOString().split("T")[0],
        total_price: row.total_price,
        status: row.status,
        customer: {
          name: row.customer_name,
          email: row.customer_email,
        },
        vehicle: {
          vehicle_name: row.vehicle_name,
          registration_number: row.registration_number,
        },
      }));
      return finalRes;
    } else {
      const result = await pool.query(
        `
        SELECT 
          b.id, b.vehicle_id, b.rent_start_date, b.rent_end_date, b.total_price, b.status,
          v.vehicle_name, v.registration_number, v.type
        FROM bookings b
        JOIN vehicles v ON b.vehicle_id = v.id
        WHERE b.customer_id = $1
        ORDER BY b.id DESC
      `,
        [user.id],
      );

      const finalRes = result.rows.map((row) => ({
        id: row.id,
        vehicle_id: row.vehicle_id,
        rent_start_date: new Date(row.rent_start_date)
          .toISOString()
          .split("T")[0],
        rent_end_date: new Date(row.rent_end_date).toISOString().split("T")[0],
        total_price: row.total_price,
        status: row.status,
        vehicle: {
          vehicle_name: row.vehicle_name,
          registration_number: row.registration_number,
          type: row.type,
        },
      }));
      return finalRes;
    }
  } catch (error) {
    throw error;
  }
};

const updateBooking = async (
  id: any,
  status: "cancelled" | "returned",
  user: any,
) => {
  try {
    await statusUpdater();
    const bookingRes = await pool.query(
      `SELECT *,TO_CHAR(rent_start_date,'YYYY-MM-DD') as rent_start_date_str FROM bookings WHERE id=$1`,
      [id],
    );
    if (bookingRes.rows.length !== 0) {
      const booking = bookingRes.rows[0];

      if (user.role === "customer") {
        if (Number(user.id) !== Number(booking.customer_id)) {
          throw new Error("Unauthorized to modify this booking");
        }
        if (status !== "cancelled") {
          throw new Error("Customer can only cancel their bookings");
        }
        if (booking.status !== "active") {
          throw new Error(`This booking is already ${booking.status}`);
        }
        const current_time = new Date();
        const startDate = new Date(booking.rent_start_date_str);
        if (current_time.getTime() >= startDate.getTime()) {
          throw new Error(
            "Customer can cancel their bookings only before their rent start date",
          );
        }
      } else if (user.role === "admin") {
        if (booking.status !== "active") {
          throw new Error(`This booking is already ${booking.status}`);
        }
        if (status !== "returned") {
          throw new Error("Admin can only return the bookings");
        }
      } else {
        throw new Error("Unauthorized activity: No user detected");
      }
    } else {
      throw new Error("No such booking found");
    }

    const booking = bookingRes.rows[0];

    const result = await pool.query(
      `UPDATE bookings SET status=$1 WHERE id=$2 RETURNING id,customer_id,vehicle_id ,TO_CHAR(rent_start_date,'YYYY-MM-DD') AS rent_start_date,TO_CHAR(rent_end_date,'YYYY-MM-DD') AS rent_end_date,total_price,status`,
      [status, id],
    );
    await pool.query(
      `UPDATE vehicles SET availability_status='available' WHERE id=$1`,
      [booking.vehicle_id],
    );
    const finalRes = result.rows[0];
    if (status === "cancelled") {
      return finalRes;
    } else {
      return {
        ...finalRes,
        vehicle: {
          availability_status: "available",
        },
      };
    }
  } catch (error) {
    throw error;
  }
};

export const bookingServices = {
  createBooking,
  getAllBookings,
  updateBooking,
};
