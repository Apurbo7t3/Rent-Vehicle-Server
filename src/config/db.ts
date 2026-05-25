import { Pool } from "pg";
import config from ".";

export const pool = new Pool({
  connectionString: config.connection_str,
  ssl: {
    rejectUnauthorized: false,
  },
});

const initDB = async () => {
  await pool.query(`
          CREATE TABLE IF NOT EXISTS users(
                  id SERIAL PRIMARY KEY,
                  name VARCHAR(200) NOT NULL,
                  email VARCHAR(200) UNIQUE NOT NULL,
                  password VARCHAR(200) NOT NULL,
                  phone VARCHAR(20) NOT NULL,
                  role VARCHAR(200) NOT NULL DEFAULT 'customer',

                  CONSTRAINT check_email CHECK(email=LOWER(email)),
                  CONSTRAINT check_role CHECK(role IN ('admin','customer'))
      )
    `);
  await pool.query(`
          CREATE TABLE IF NOT EXISTS vehicles(
                  id SERIAL PRIMARY KEY,
                  vehicle_name VARCHAR(200) NOT NULL,
                  type VARCHAR(200) NOT NULL,
                  registration_number VARCHAR(200) UNIQUE NOT NULL,
                  daily_rent_price INT NOT NULL,
                  availability_status VARCHAR(20) NOT NULL,

                  CONSTRAINT check_price CHECK(daily_rent_price>=0),
                  CONSTRAINT check_type CHECK(type IN ('car', 'bike', 'van', 'SUV')),
                  CONSTRAINT check_availability CHECK(availability_status IN ('available', 'booked'))
      )
    `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        customer_id INT NOT NULL REFERENCES users(id),
        vehicle_id INT NOT NULL REFERENCES vehicles(id),
        rent_start_date DATE NOT NULL,
        rent_end_date DATE NOT NULL,
        total_price INT NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'active',

        CONSTRAINT check_rent_dates CHECK (rent_end_date >= rent_start_date),
        CONSTRAINT check_total_price CHECK (total_price >= 0),
        CONSTRAINT check_status CHECK (status IN ('active', 'cancelled', 'returned'))
    );
`);
};

export default initDB;
