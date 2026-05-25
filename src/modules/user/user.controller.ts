import { Request, Response } from "express";
import { userServices } from "./user.service";

const getAllUsers = async (req: Request, res: Response) => {
  try {
    const result = await userServices.getAllUsers();
    const hasUsers = result && result.length > 0;

    res.status(200).json({
      success: true,
      message: hasUsers ? "Users retrieved successfully" : "No users found",
      data: result || [],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error occured while fetching users",
      error: error.message,
    });
  }
};

const updateUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.userId as string;
    const result = await userServices.updateUser(id, req.body, req.user);
    const hasUsers = result && result.length > 0;
    if (hasUsers) {
      delete result[0].password;
    }
    res.status(200).json({
      success: true,
      message: hasUsers ? "Users updated successfully" : "No users found",
      data: hasUsers ? result[0] : {},
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error occured while fetching users",
      error: error.message,
    });
  }
};

const deleteUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.userId as string;
    const result = await userServices.deleteUser(id);

    res.status(200).json({
      success: result === 1 ? true : false,
      message:
        result === 1
          ? "User deleted successfully"
          : result === -1
            ? "No users found"
            : "active booking available",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error occured while deleting users",
      error: error.message,
    });
  }
};

export const userControllers = {
  getAllUsers,
  updateUser,
  deleteUser,
};
