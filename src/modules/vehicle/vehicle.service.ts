import { pool } from "../../config/db";
import statusUpdater from "../../helper/statusUpdater";

const createVehicle = async (payload: Record<string, any>) => {
  try {
    const result = await pool.query(
      `
        INSERT INTO vehicles (vehicle_name,type,registration_number,daily_rent_price,availability_status) VALUES ($1,$2,$3,$4,$5) RETURNING *
        `,
      [
        payload.vehicle_name,
        payload.type,
        payload.registration_number,
        payload.daily_rent_price,
        payload.availability_status,
      ],
    );
    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

const getAllVehicles = async () => {
  try {
    await statusUpdater();
    const result = await pool.query(`
      SELECT * FROM vehicles`);
    return result.rows;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

const getVehicleById = async (id: string) => {
  try {
    await statusUpdater();
    const result = await pool.query(`SELECT * FROM vehicles WHERE id=$1`, [id]);
    return result.rows;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

const updateVehicle = async (
  vehicleId: string,
  payload: Record<string, any>,
) => {
  try {
    const keys = Object.keys(payload);
    if (keys.length === 0) {
      throw new Error("No request boby found");
    }
    const parameters = keys
      .map((key, index) => `${key} = $${index + 1}`)
      .join(", ");
    const values = keys.map((k) => payload[k]);
    values.push(vehicleId);
    const result = await pool.query(
      `UPDATE vehicles SET ${parameters} WHERE id=$${values.length} RETURNING *`,
      values,
    );
    return result.rows;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

const deleteVehicle = async (id: string) => {
  try {
    const activeVehicle = await pool.query(
      `
    SELECT * FROM bookings WHERE vehicle_id=$1 AND status='active'`,
      [id],
    );
    if (activeVehicle.rows.length > 0) {
      throw new Error("Cannot delete vehicle: It has active bookings");
    }
    const result = await pool.query(`DELETE FROM vehicles WHERE id = $1`, [id]);

    return result.rowCount! > 0 ? true : false;
  } catch (error: any) {
    throw error;
  }
};

export const vehicleServices = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
