const jasminService = require("../services/jasminService")
const db = require('../config/db');

exports.handleIncomingMo = async (req, res) => {
    try {
        const data = {...req.query, ...req.body} // Jasmin can send both GET/POST requests
        const { from, to, content } = data

        // from -> phone number
        // to -> ...
        // content -> user message
        const keyword = content.trim().toLowerCase()
        const responseText = ""

        if (keyword == "sub") {
            await db.query(
                `INSERT INTO subscribers (phone_number, status)
                VALUES (?, ?)
                ON DUPLICATE KEY UPDATE status = 'active'
                `, 
                [from, 'active']
            )
            responseText = "Subscription active"
        } else if (keyword == "unsub") {
            await db.query(
                `UPDATE subscribers SET status = ? where phone_number = ?`, 
                ['inactive', from]
            )
            responseText = "Subscription unactive"
        }

        await jasminService.sendStraightSms(from, responseText)
    } catch (err) {
        console.log(`Error handling incoming mo: ${err.message}`)
        res.status(500).send("Error handling incoming mo")
    }
}