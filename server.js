require("dotenv").config()

const express = require("express")
const otpRoutes = require("./routes/otpRoutes")
const smsRoutes = require("./routes/smsRoutes")

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use("/otp", otpRoutes)
app.use("/sms", smsRoutes)

// Not needed but good to haves:
app.use((_, res) => {
    res.status(404).json({error: "Endpoint not found"})
})

app.listen(process.env.PORT, () => {
    console.log(`Jasmine-Sender running on ${process.env.PORT}`)
})