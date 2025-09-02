import { uptime } from "process"
import {ApiError} from "../utils/ApiError"
import {ApiResponse} from "../utils/ApiResponse"
import {asyncHandler} from "../utils/asyncHandler"
import {Request, Response} from "express"


const healthcheck = asyncHandler(async (req: Request, res: Response) => {
    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                uptime: process.uptime(),
                message: "OK",
                timestamp: Date.now()
            },
            "Server is healthy"

        )
    )
})

export {
    healthcheck
    }
    