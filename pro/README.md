# Phone Verification API

A Node.js + Express API for phone number verification using Twilio, MongoDB for persistence, JWT for authorization, and AWS Lambda/API Gateway deployment.

## Features

- Request SMS verification codes for a phone number
- Verify codes within a 2-minute expiration window
- Issue JWT tokens after successful verification
- Store users and verification state in MongoDB
- Deployable to AWS Lambda + API Gateway via SAM
- Minimal frontend web page for demo

## Setup

### 1. Install dependencies:

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file at the project root:

```ini
PORT=3000
MONGO_URI=mongodb://localhost:27017/phone_verification
JWT_SECRET=your_secret_key_here
TWILIO_ACCOUNT_SID=YOUR_TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN=YOUR_TWILIO_AUTH_TOKEN
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxx
```

### 3. Twilio Verify Service Setup (for real SMS)

**Option A: Use Twilio Verify Service (Recommended)**

1. Create a Twilio account: https://www.twilio.com/console
2. Navigate to **Verify → Services**
3. Create a new service
4. Copy the **Service SID** and set it in `TWILIO_VERIFY_SERVICE_SID`
5. Twilio Verify works with trial accounts and handles code generation/expiration automatically

**Option B: Development Mode (No SMS)**

- Leave `TWILIO_VERIFY_SERVICE_SID` empty
- Codes will be logged to console and returned in API responses
- Perfect for local development and testing

### 4. Start the server:

```bash
npm run dev
```

Open the frontend at `http://localhost:3000`.

## AWS Deployment

Use AWS SAM to deploy:

```bash
sam build
sam deploy --guided
```

Make sure your AWS credentials are configured and the environment variables are set in deployment.

## API Endpoints

- `POST /api/auth/request-code`
- `POST /api/auth/verify-code`
- `GET /api/auth/me` (requires `Authorization: Bearer <token>`)
- `POST /api/auth/resend-code`
- `GET /api/docs` - Swagger UI documentation

## Notes

- **Three SMS Modes:**
  1. **Twilio Verify Service** (Production): When `TWILIO_VERIFY_SERVICE_SID` is set, SMS is sent via Twilio Verify. Works with trial accounts.
  2. **Development Mode** (Console Fallback): When Verify Service is not configured, codes are logged to console and returned in API responses.
  3. **Why regular SMS didn't work**: Twilio trial accounts cannot send SMS to arbitrary numbers. Twilio Verify Service is purpose-built for OTP/verification use cases and works with trial accounts.

- Verification codes have a 2-minute expiration window
- After successful verification, `verified` is set to `true` on the user object
- JWT tokens are issued after successful verification and valid for 1 hour
- The project is modular and structured for production-readiness
