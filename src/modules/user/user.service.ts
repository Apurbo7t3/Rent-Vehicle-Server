import { pool } from "../../config/db";

const getAllUsers = async () => {
  try {
    const result = await pool.query(
      `SELECT id,name,email,phone,role FROM users`,
    );
    return result.rows;
  } catch (error) {
    throw error;
  }
};

const updateUser = async (
  id: string,
  payload: Record<string, any>,
  user: any,
) => {
  try {
    const keys = Object.keys(payload);
    if (keys.length === 0) {
      throw new Error("No request body found");
    }
    const parameters = keys
      .map((key, index) => `${key} = $${index + 1}`)
      .join(", ");
    const values = keys.map((k) => payload[k]);
    values.push(id);

    const target = await pool.query(`SELECT * FROM users WHERE id=$1`, [id]);
    if (target.rows.length > 0) {
      const targetUser = target.rows[0];
      if (
        user.role === "admin" ||
        (Number(user.id) === Number(targetUser.id) &&
          user.email === targetUser.email)
      ) {
        const result = await pool.query(
          `UPDATE users SET ${parameters} WHERE id=$${values.length} RETURNING *`,
          values,
        );
        return result.rows;
      } else {
        throw new Error("Unauthorized to update this user profile");
      }
    } else {
      throw new Error("Unauthorized to update this user profile");
    }
  } catch (error) {
    throw error;
  }
};

const deleteUser = async (id: string) => {
  try {
    const activeBooking = await pool.query(
      `
      SELECT * FROM bookings WHERE customer_id=$1 AND status != 'active'
      `,
      [id],
    );
    const userExists = await pool.query(
      `
      SELECT * FROM users WHERE id=$1`,
      [id],
    );
    if (activeBooking.rows.length === 0 && userExists.rows.length != 0) {
      const result = await pool.query(`DELETE FROM users WHERE id=$1`, [id]);
      return 1;
    } else if (userExists.rows.length == 0) {
      return -1;
    } else {
      return 0;
    }
  } catch (error) {
    throw error;
  }
};

export const userServices = {
  getAllUsers,
  updateUser,
  deleteUser,
};
