import { otpMail, resetPassword } from "./emailTemplates.js";
import { transporter } from "./mail.js";

// export function sendEmail(to: string, subject: string, html: string) {
//     transporter
//         .sendMail({
//             from: "LokMeet",
//             to,
//             subject,
//             html,
//         })
//         .catch((err) => console.error("Mail Delivery Failed:", err));
// }

export function sendOtpMail(
    otp: number,
    to: string,
    firstName: string,
    lastName: string,
) {
    transporter
        .sendMail({
            from: "LokMeet",
            to,
            subject: "OTP Mail",
            html: otpMail
                .replace("{{OTP_CODE}}", String(otp))
                .replace("{{VALIDITY_MINUTES}}", "10")
                .replace("{{UserName}}", `${firstName} ${lastName}`),
        })
        .catch((err) => console.error("Mail Delivery Failed:", err));
}

export function sendResetPasswordMail(
    to: string,
    firstName: string,
    lastName: string,
    link: string,
) {
    transporter
        .sendMail({
            from: "LokMeet",
            to,
            subject: "Reset Password",
            html: resetPassword
                .replace("{{user_name}}", `${firstName} ${lastName}`)
                .replace("{{reset_link}}", link),
        })
        .catch((err) => console.error("Mail Delivery Failed:", err));
}
