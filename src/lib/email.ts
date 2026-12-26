const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email'
const DEFAULT_SENDER_EMAIL = 'taekwondoubg@gmail.com'
const DEFAULT_SENDER_NAME = 'UKM Taekwondo UBG'

export function isEmailConfigured() {
  return Boolean(process.env.BREVO_API_KEY)
}

export async function sendPasswordResetOtpEmail(to: string, code: string, lang: 'id' | 'en' = 'id') {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) throw new Error('BREVO_API_KEY belum diatur')

  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || DEFAULT_SENDER_EMAIL
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || DEFAULT_SENDER_NAME
  const en = lang === 'en'

  const response = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject: en
        ? 'Admin Password Reset OTP Code - UKM Taekwondo UBG'
        : 'Kode OTP Reset Password Admin - UKM Taekwondo UBG',
      textContent: en
        ? [
            'Hello,',
            '',
            `Admin password reset OTP code for UKM Taekwondo UBG: ${code}`,
            '',
            'This code is valid for 10 minutes and can only be used once.',
            'If you did not request a password reset, ignore this email.',
          ].join('\n')
        : [
            'Halo,',
            '',
            `Kode OTP reset password admin UKM Taekwondo UBG: ${code}`,
            '',
            'Kode ini berlaku 10 menit dan hanya bisa dipakai sekali.',
            'Jika Anda tidak meminta reset password, abaikan email ini.',
          ].join('\n'),
      htmlContent: en
        ? `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#0C1638;">
          <h2 style="color:#101F63;margin:0 0 12px;">Admin Password Reset</h2>
          <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">UKM Taekwondo Universitas Bumigora received a request to reset the admin password. Enter the following OTP code on the forgot password page:</p>
          <div style="font-size:30px;font-weight:700;letter-spacing:8px;color:#101F63;background:#E9EDFA;border-radius:12px;padding:16px 20px;text-align:center;margin:16px 0;">${code}</div>
          <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">The code is valid for <strong>10 minutes</strong> and can only be used once.</p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#5A6380;">If you did not request it, ignore this email and your admin password will not change.</p>
        </div>
      `
        : `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#0C1638;">
          <h2 style="color:#101F63;margin:0 0 12px;">Reset Password Admin</h2>
          <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">UKM Taekwondo Universitas Bumigora menerima permintaan reset password admin. Masukkan kode OTP berikut di halaman lupa password:</p>
          <div style="font-size:30px;font-weight:700;letter-spacing:8px;color:#101F63;background:#E9EDFA;border-radius:12px;padding:16px 20px;text-align:center;margin:16px 0;">${code}</div>
          <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">Kode berlaku <strong>10 menit</strong> dan hanya bisa dipakai sekali.</p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#5A6380;">Jika Anda tidak memintanya, abaikan email ini dan password admin Anda tidak akan berubah.</p>
        </div>
      `,
    }),
    signal: AbortSignal.timeout(10000),
  })

  if (!response.ok) {
    throw new Error(`Brevo mengembalikan status ${response.status}`)
  }
}
