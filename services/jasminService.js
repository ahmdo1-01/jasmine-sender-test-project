const axios = require("axios");

exports.sendOtpSms = async (phoneNumber, otpCode) => {
    const response = await axios.post(`${process.env.JASMIN_API_URL}/send`, {
        params: {
            username: process.env.JASMIN_USER,
            password: process.env.JASMIN_PASS,
            to: phoneNumber, 
            from: process.env.JASMIN_SENDER_ID,
            content: `Your verification code is ${otpCode}. Valid for 5 minutes.`,
            dlr: 'yes',
            'dlr-level': 2, // Suited for OTP codes
            'dlr-url': `${process.env.PUBLIC_SERVER_URL}/otp/dlr-webhook`
        },

        timeout: 5000 
    })

    const rawText = response.data.toString().trim();

    if (!rawText.startsWith('Success')) {
        throw new Error(`Jasmin rejected SMS: ${rawText}`);
    }

    // Extract the UUID inside quotes so we can track Delivery Reports later
    const match = rawText.match(/"([^"]+)"/);
    const messageId = match ? match[1] : null;

    return { messageId, rawText };
}

exports.sendStraightSms = async (phoneNumber, smsMessage) => {
    const response = await axios.post(`${process.env.JASMIN_API_URL}/send`, {
        params: {
            username: process.env.JASMIN_USER,
            password: process.env.JASMIN_PASS,
            to: phoneNumber, 
            from: process.env.JASMIN_SENDER_ID,
            content: smsMessage,
        },

        timeout: 5000 
    })

    return response.data
}