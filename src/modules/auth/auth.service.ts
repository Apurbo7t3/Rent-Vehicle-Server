import { pool } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";

const signUp = async (payload: Record<string, any>) => {
  const hashedPass = await bcrypt.hash(payload.password as string, 10);
  const result = await pool.query(
    `
        INSERT INTO users (name,email,password,phone,role) VALUES ($1,$2,$3,$4,$5) RETURNING *;
        `,
    [payload.name, payload.email, hashedPass, payload.phone, payload.role],
  );
  return result;
};

const signIn = async (email: string, password: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);
  if (result.rows.length === 0) {
    return null;
  }
  const user = result.rows[0];
  const mathched = await bcrypt.compare(password, user.password);
  if (!mathched) return false;
  const token = jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    config.secret_key as string,
    {
      expiresIn: "7d",
    },
  );
  return { token, user };
};

export const authServices = {
  signUp,
  signIn,
};
