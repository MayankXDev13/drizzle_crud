import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
// import { asyncHandler } from "../utils/asyncHandler";
import { Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { users } from "../models";

const createUser = async (req: Request, res: Response) => {
  try {
    const { name, age, email } = req.body;

    if (!name || !email) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Name and email are required"));
    }

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existing.length > 0) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Email already in use"));
    }

    const newUser = await db
      .insert(users)
      .values({
        name,
        age,
        email,
      })
      .returning();

    if (!newUser || newUser.length === 0) {
      return res
        .status(500)
        .json(new ApiResponse(500, null, "Failed to create user"));
    }

    return res
      .status(201)
      .json(new ApiResponse(201, newUser, "User created successfully"));
  } catch (error: any) {
    if (error instanceof ApiError) {
      return res
        .status(error.statusCode)
        .json(new ApiResponse(error.statusCode, null, error.message));
    }
  }
};

const getAllUsers = async (req: Request, res: Response) => {
  try {
    const usersList = await db
      .select({
        id: users.id,
        name: users.name,
        age: users.age,
        email: users.email,
      })
      .from(users);
    return res
      .status(200)
      .json(new ApiResponse(200, usersList, "Users retrieved successfully"));
  } catch (error) {
    if (error instanceof ApiError) {
      return res
        .status(error.statusCode)
        .json(new ApiResponse(error.statusCode, null, error.message));
    }
  }
};

const getUserById = async (req: Request, res: Response) => {
  const userId = parseInt(req.params.id, 10);

  try {
    if (Number.isNaN(userId)) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Valid User ID is required"));
    }

    const user = await db.select().from(users).where(eq(users.id, userId));

    if (user.length === 0) {
      return res.status(404).json(new ApiResponse(404, null, "User not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, user[0], "User retrieved successfully"));
  } catch (error) {
    console.error("Error retrieving user:", error);

    if (error instanceof ApiError) {
      return res
        .status(error.statusCode)
        .json(new ApiResponse(error.statusCode, null, error.message));
    }

    return res
      .status(500)
      .json(new ApiResponse(500, null, "Internal Server Error"));
  }
};

const updateUser = async (req: Request, res: Response) => {
  const userId = parseInt(req.params.id, 10);

  try {
    if (Number.isNaN(userId)) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Valid User ID is required"));
    }

    const { name, age, email } = req.body;

    if (!name && !age && !email) {
      return res
        .status(400)
        .json(
          new ApiResponse(400, null, "At least one field is required to update")
        );
    }

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (existingUser.length === 0) {
      return res.status(404).json(new ApiResponse(404, null, "User not found"));
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        name: name ?? existingUser[0].name,
        age: age ?? existingUser[0].age,
        email: email ?? existingUser[0].email,
      })
      .where(eq(users.id, userId))
      .returning();

    return res
      .status(200)
      .json(new ApiResponse(200, updatedUser, "User updated successfully"));
  } catch (error: any) {
    if (error instanceof ApiError) {
      return res
        .status(error.statusCode)
        .json(new ApiResponse(error.statusCode, null, error.message));
    }

    return res
      .status(500)
      .json(new ApiResponse(500, null, "Internal Server Error"));
  }
};

const deleteUser = async (req: Request, res: Response) => {
  const userId = parseInt(req.params.id, 10);
  try {
    if (Number.isNaN(userId)) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Valid User ID is required"));
    }

    const deleteUser = await db
      .delete(users)
      .where(eq(users.id, userId))
      .returning();

    if (!deleteUser) {
      return res
        .status(404)
        .json(new ApiResponse(404, null, "User deleted is not successfully"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, deleteUser, "User deleted successfully"));
  } catch (error) {
    if (error instanceof ApiError) {
      return res
        .status(error.statusCode)
        .json(new ApiResponse(error.statusCode, null, error.message));
    }

    return res
      .status(500)
      .json(new ApiResponse(500, null, "Internal Server Error"));
  }
};

export { createUser, getAllUsers, getUserById, updateUser, deleteUser };
