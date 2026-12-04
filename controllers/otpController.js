const jwt = require("jsonwebtoken")
const redisClient = require("../config/redis")
const jasminService = require("../services/jasminService")

const MAX_OTP_VERIFICATION_RETRY_ATTEMPTS = 3
const OTP_CODE_EXPIRY_SECONDS = 300
const OTP_VERIFICATION_ATTEMPT_EXPIRY_SECONDS = 300

function phoneNumberIntoInternationalPKFormat(phoneNumber) {
    // Convert the given phone number into the international format for PK
    // numbers.
    const cleaned = phoneNumber.replace(/[\s\-()]/g, '');
    const match = cleaned.match(/^0(3\d{9})$/);

    if (!match) {
        return null 
    }

    return `+92${match[1]}`
};

exports.sendOtp = async (req, res) => {
    try {
        const {phoneNumber} = req.body
        if (!phoneNumber) {
            return res.status(400).json({error: "Phone number does not exist"})
        }

        const formattedPhoneNumber = phoneNumberIntoInternationalPKFormat(String(phoneNumber))
        if (!formattedPhoneNumber) {
            return res.status(400).json({error: "Invalid phone number format"})
        }

        // Safe check: Ensure we don't send an OTP if one is already active for the given phone number
        const existingOtpCode = await redisClient.get(`otp:${formattedPhoneNumber}`)
        if (existingOtpCode) {
            return res.status(429).json({error: "An OTP code is already active for this phone number. Please wait before requesting a new one."})
        }

        // Generate a quick random OTP code so we can send it off using the Jasmin Sender
        // endpoint
        const randomOTPCode = Math.random() * 9000

        await redisClient.set(`otp:${formattedPhoneNumber}`, randomOTPCode, {EX: OTP_CODE_EXPIRY_SECONDS}) // Expiry: 5 minutes
        await redisClient.del(`attempts:${formattedPhoneNumber}`) 

        const {messageId} = await jasminService.sendOtpSms(formattedPhoneNumber, randomOTPCode)

        res.status(200).json({
            message: "OTP sent successfully",
            messageId
        })
    } catch (err) {
        console.err(`OTP Send fail: ${err.message}`)
        res.status(502).json({error: "OTP send fail"})
    }
}

exports.verifyOtp = async (req, res) => {
    try {
        const {phoneNumber, enteredOtpCode} = req.body

        // Ensure a given OTP code exists for the phone and is valid, so we can verify it.
        // NOTE: We don't have to validate the passed phone number since we already validate it 
        // when sending the OTP code. If the user is trying to verify an OTP code for a phone number
        // that doesn't exist, it will simply fail the verification
        const otpCode = await redisClient.get(`otp:${phoneNumber}`) 

        if (otpCode != enteredOtpCode) {
            // Expiry is the same as OTP
            const attempts = await redisClient.incr(`attempts:${phoneNumber}`, {EX: OTP_VERIFICATION_ATTEMPT_EXPIRY_SECONDS})
            if (attempts > MAX_OTP_VERIFICATION_RETRY_ATTEMPTS) {
                return res.status(429).json({error: "Too many OTP verification attempts. Try again later."})
            }
            return res.status(400).json({error: "Invalid OTP code"})
        }

        // Create a token and send it back to the user so they can use it for future requests. 
        // The token will be valid for 30 days.
        const token = jwt.sign({phone: phoneNumber}, process.env.JWT_SECRET, {expiresIn: "30d"})
        return res.status(200).json({message: "OTP verified successfully", token})
    } catch (err) {
        console.err(`OTP Verification fail: ${err.message}`)
        res.status(502).json({error: "OTP verification fail"})
    }
}