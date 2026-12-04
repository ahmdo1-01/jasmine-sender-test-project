const express = require("express")
const rateLimit = require("express-rate-limit")
const otpController = require("../controllers/otpController")

const router = express.Router()

// OTP rate limiter middleware
const otpRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: {error: "Too many OTP requests. Try again in 15 minutes."}
})

// Implement 2 basic endpoints for sending and verifying OTP codes
router.post("/send", otpRateLimiter, otpController.sendOtp)
router.post("/verify", otpRateLimiter, otpController.verifyOtp)