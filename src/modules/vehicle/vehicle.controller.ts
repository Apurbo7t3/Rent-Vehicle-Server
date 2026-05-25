import { Request, Response } from "express";
import { vehicleServices } from "./vehicle.service";

const createVehicle = async (req: Request, res: Response) => {
  try {
    const result = await vehicleServices.createVehicle(req.body);
    if (result) {
      res.status(201).json({
        success: true,
        message: "Vehicle created successfully",
        data: {
          id: result.id,
          vehicle_name: result.vehicle_name,
          type: result.type,
          registration_number: result.registration_number,
          daily_rent_price: result.daily_rent_price,
          availability_status: result.availability_status,
        },
      });
    }
  } catch (error: any) {
    res.status(500).json({
      sucess: false,
      message: "some error occured",
      error: error.message,
    });
  }
};

const getAllVehicles = async (req: Request, res: Response) => {
  try {
    const result = await vehicleServices.getAllVehicles();

    const hasVehicles = result && result.length > 0;

    res.status(200).json({
      success: true,
      message: hasVehicles
        ? "Vehicles retrieved successfully"
        : "No vehicles found",
      data: result || [],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching vehicles",
      error: error.message,
    });
  }
};

const getVehicleById = async (req: Request, res: Response) => {
  try {
    const id = req.params.vehicleId;
    const result = await vehicleServices.getVehicleById(id as string);

    const hasVehicle = result && result.length > 0;

    res.status(200).json({
      success: true,
      message: hasVehicle
        ? "Vehicle retrieved successfully"
        : "No vehicle found",
      data: result[0] || {},
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching vehicles",
      error: error.message,
    });
  }
};

const updateVehicle = async (req: Request, res: Response) => {
  try {
    const id = req.params.vehicleId;
    const result = await vehicleServices.updateVehicle(id as string, req.body);

    const hasVehicle = result && result.length > 0;

    res.status(200).json({
      success: true,
      message: hasVehicle ? "Vehicle updated successfully" : "No vehicle found",
      data: result[0] || {},
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "An error occurred while updating vehicles",
      error: error.message,
    });
  }
};

const deleteVehicle = async (req: Request, res: Response) => {
  try {
    const id = req.params.vehicleId;
    const result = await vehicleServices.deleteVehicle(id as string);
    if (result) {
      res.status(200).json({
        success: true,
        message: "Vehicle deleted successfully",
      });
    } else {
      res
        .status(404)
        .json({ success: false, message: "No such Vehicle found" });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "An error occurred while deleting vehicles",
      error: error.message,
    });
  }
};

export const vehicleControllers = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
