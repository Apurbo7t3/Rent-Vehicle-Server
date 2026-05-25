import { Request, Response } from "express";
import { authServices } from "./auth.service";

const signUp = async (req: Request, res: Response) => {
  try {
    if (!req.body.password || req.body.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be atleast 6 characters long",
        error: "User creation error",
      });
    }
    const result = await authServices.signUp(req.body);
    const user = result.rows[0];
    if (user) {
      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "invalid input",
        data: {},
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Some error occured. Try again",
      error: error.message,
    });
  }
};

const signIn = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await authServices.signIn(email, password);
    if (result) {
      const userInfo = {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        phone: result.user.phone,
        role: result.user.role,
      };
      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          token: result.token,
          user: userInfo,
        },
      });
      req.user = userInfo;
    } else {
      res.status(400).json({
        success: false,
        message: "invalid input",
        data: {},
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Some error occured. Try again",
      error: error.message,
    });
  }
};

export const authControllers = {
  signUp,
  signIn,
};
