const otpMail = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>OTP Verification</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4; padding:20px 0;">
    <tr>
        <td align="center">

        <table width="600" cellpadding="0" cellspacing="0" border="0"
            style="background:#ffffff; border-radius:8px; overflow:hidden;">

            <!-- Header -->
            <tr>
            <td align="center"
                style="background:#2563eb; color:#ffffff; padding:20px; font-size:24px; font-weight:bold;">
                LokMeet
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 30px; color:#333333;">

              <h2 style="margin-top:0;">OTP Verification</h2>

              <p>Hello {{UserName}},</p>

              <p>
                Your One-Time Password (OTP) for verification is:
              </p>

              <!-- OTP Box -->
              <div style="text-align:center; margin:30px 0;">
                <span style="
                  display:inline-block;
                  background:#f3f4f6;
                  padding:15px 30px;
                  font-size:32px;
                  letter-spacing:6px;
                  font-weight:bold;
                  color:#111827;
                  border-radius:8px;
                ">
                  {{OTP_CODE}}
                </span>
              </div>

              <p>
                This OTP is valid for
                <strong>{{VALIDITY_MINUTES}} minutes</strong>.
              </p>

              <p style="color:#dc2626;">
                Do not share this code with anyone for security reasons.
              </p>

              <p>
                If you did not request this OTP, please ignore this email.
              </p>

              <br />

              <p>
                Regards,<br />
                <strong>LokMeet</strong>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center"
              style="background:#f9fafb; color:#6b7280; padding:20px; font-size:12px;">
              © LokMeet. All rights reserved.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

const passwordResetMail = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reset Your Password</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4; padding:20px 0;">
    <tr>
        <td align="center">

        <table width="600" cellpadding="0" cellspacing="0" border="0"
            style="background:#ffffff; border-radius:8px; overflow:hidden;">

            <!-- Header -->
            <tr>
            <td align="center"
                style="background:#2563eb; color:#ffffff; padding:20px; font-size:24px; font-weight:bold;">
                LokMeet
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 30px; color:#333333;">

              <h2 style="margin-top:0;">Password Reset Request</h2>

              <p>Hello {{UserName}},</p>

              <p>
                We received a request to reset the password for your LokMeet account. 
                Use the following One-Time Password (OTP) to proceed:
              </p>

              <!-- OTP Box -->
              <div style="text-align:center; margin:30px 0;">
                <span style="
                  display:inline-block;
                  background:#f3f4f6;
                  padding:15px 30px;
                  font-size:32px;
                  letter-spacing:6px;
                  font-weight:bold;
                  color:#111827;
                  border-radius:8px;
                ">
                  {{OTP_CODE}}
                </span>
              </div>

              <p>
                This password reset code is valid for 
                <strong>{{VALIDITY_MINUTES}} minutes</strong>.
              </p>

              <p style="color:#dc2626;">
                <strong>Important:</strong> Do not share this code with anyone. LokMeet staff will never ask for this code.
              </p>

              <p>
                If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>

              <br />

              <p>
                Regards,<br />
                <strong>LokMeet Team</strong>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center"
              style="background:#f9fafb; color:#6b7280; padding:20px; font-size:12px;">
              © LokMeet. All rights reserved.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

const resetPassword = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Password Reset</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:Arial,sans-serif;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f4f4f4">
    <tr>
      <td align="center" style="padding:40px 15px;">

        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"
               style="background:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td align="center" bgcolor="#2563eb" style="padding:30px;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:bold;">
                Reset Your Password
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 30px;color:#333333;font-size:16px;line-height:24px;">

              <p style="margin:0 0 20px;">
                Hi {{user_name}},
              </p>

              <p style="margin:0 0 20px;">
                We received a request to reset your password. Click the button below to create a new one.
              </p>

              <!-- Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:30px auto;">
                <tr>
                  <td align="center" bgcolor="#2563eb" style="border-radius:6px;">
                    <a href="{{reset_link}}"
                      target="_blank"
                      style="display:inline-block;
                              padding:14px 28px;
                              font-size:16px;
                              color:#ffffff;
                              text-decoration:none;
                              font-weight:bold;
                              font-family:Arial,sans-serif;">
                      Reset Password
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 20px;">
                This password reset link will expire in
                <strong>15 minutes</strong>.
              </p>

              <p style="margin:0 0 20px;">
                If you did not request a password reset, you can safely ignore this email.
              </p>

              <p style="margin:30px 0 0;">
                Thanks,<br />
                <strong>LokMeet</strong>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center"
                bgcolor="#f9f9f9"
                style="padding:20px;font-size:12px;color:#888888;line-height:18px;">

              © LokMeet. All rights reserved.
              <br /><br />

              Need help?
              <a href="mailto:support@yourdomain.com"
                 style="color:#2563eb;text-decoration:none;">
                Contact Support
              </a>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

export { otpMail, passwordResetMail, resetPassword };
