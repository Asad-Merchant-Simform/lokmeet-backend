import { transporter } from "../config/mail.js";

export function sendEmail(to: string, subject: string, html: string) {
    transporter
        .sendMail({
            from: "LokMeet",
            to,
            subject,
            html,
        })
        .catch((err) => console.error("Mail Delivery Failed:", err));
}
