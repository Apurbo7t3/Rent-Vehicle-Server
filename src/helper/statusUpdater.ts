import { pool } from "../config/db";

const statusUpdater = async () => {
  try {
    await pool.query(
      `UPDATE bookings SET status='returned' WHERE status='active' AND rent_end_date < CURRENT_DATE;`,
    );
    await pool.query(
      `UPDATE vehicles SET availability_status='available' 
      WHERE id IN(
      SELECT vehicle_id FROM bookings WHERE status='returned'
      ) AND availability_status='booked';`,
    );
  } catch (error) {
    throw error;
  }
};

export default statusUpdater;
