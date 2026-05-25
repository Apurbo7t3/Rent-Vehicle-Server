import express, { Request, Response } from "express";
import initDB from "./config/db";
import { authRoutes } from "./modules/auth/auth.routes";
import { vehicleRoutes } from "./modules/vehicle/vehicle.routes";
import { userRoutes } from "./modules/user/user.routes";
import { bookingRoutes } from "./modules/booking/booking.routes";
const app = express();
initDB();

app.use(express.json());
app.get("/", (req, res) => {
  res.send(req.user);
});

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/vehicles", vehicleRoutes);

app.use("/api/v1/users", userRoutes);

app.use("/api/v1/bookings", bookingRoutes);
app.use((req: Request, res: Response) => {
  res.status(404).json({
    sucess: false,
    message: "No such url exists",
    error: `'${req.path} doest not exists'`,
  });
});
export default app;
