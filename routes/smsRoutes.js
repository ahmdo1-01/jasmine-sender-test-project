const express = require("express")
const smsController = require("../controllers/otpController")

const router = express.Router()
router.all("/mo-webhook", smsController.handleIncomingMo)

module.exports = router 