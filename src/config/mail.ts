import { env } from '../config/env.js'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: env.GMAIL_ACCOUNT,
        pass: env.GMAIL_ACCOUNT_PASS_KEY
    }
})

export { transporter }
