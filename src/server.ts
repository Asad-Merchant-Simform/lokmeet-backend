// import fs from 'fs'

// const tmpPath = '../tmp'

// if(!fs.existsSync(tmpPath)) {
//     fs.mkdirSync(tmpPath, { recursive: true })
// }

// import { env } from './config/env.js'
// import { transporter } from './utils/mail.js'
// import { otpMail } from './utils/emailTemplates.js'
// import nodemailer from 'nodemailer'

// try {
//     const info = await transporter.sendMail({
//         from: "sample",
//         to: "merchantasad2003@gmail.com",
//         subject: "OTP varification",
//         html: otpMail.replace("{{UserName}}", "Test User").replace("{{OTP_CODE}}", "123456").replace("{{VALIDITY_MINUTES}}", "15")
//     })
//     console.log("Message sent: %s", info.messageId);
//   // Preview URL is only available when using an Ethereal test account
//     console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
// } catch (error) {
//     console.error("Error while sending mail:", error);
// }

import express from 'express'
import { upload } from './utils/multer.js'
import { asyncHandler } from './utils/asyncHandler.js'
import type { Request, Response, NextFunction } from 'express'
import { uploadImage } from './utils/cloudinary.js'
import { generateJWTtoken, verifyUserToken, verifyAdminToken } from './utils/jwt.js'


const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

async function uploadFile(req: Request, res: Response, next: NextFunction) {
    console.log(req.file?.path)
    if(req.file?.path)
        uploadImage(req.file?.path)
    res.status(200).json({success: true})
}   

async function tokenGenerate(req: Request, res: Response, next: NextFunction) {
    const token = generateJWTtoken({ email: 'sample@gmail.com', role: 'USER' })
    res.status(200).json({ token: token })
}

// app.post('/', upload.single('image'), asyncHandler(uploadFile))

app.get('/', asyncHandler(tokenGenerate))
app.get('/verify-user', verifyUserToken, (req: Request, res: Response) => {
    res.status(200).json({messgage: "Valid user token"})
})
app.get('/verify-admin', verifyAdminToken, (req: Request, res: Response) => {
    res.status(200).json({messgage: "Valid admin token"})
})


app.listen(3000, () => {
    console.log('server started');
})
