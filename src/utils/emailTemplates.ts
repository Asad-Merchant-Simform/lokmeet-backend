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

export { otpMail, passwordResetMail };
