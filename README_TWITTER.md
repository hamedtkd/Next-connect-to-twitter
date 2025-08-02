# راهنمای اتصال به توییتر

برای اینکه بتوانید کاربران را به اکانت توییتر متصل کنید و توییت ارسال نمایید، باید از OAuth 2.0 توییتر استفاده کنید.

## مراحل راه‌اندازی
1. یک اپلیکیشن در Twitter Developer Portal بسازید.
2. مقادیر زیر را دریافت کنید:
   - Client ID
   - Client Secret
   - Callback URL (مثلاً: `http://localhost:3000/api/auth/callback/twitter`)
3. این مقادیر را در فایل `.env.local` قرار دهید:

```
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
NEXTAUTH_URL=http://localhost:3000
```

در ادامه این تنظیمات را در کد استفاده خواهیم کرد.
