# AI Booking Chatbot MVP

This is a working MVP of an AI-powered booking chatbot designed for local small businesses.

## Features
- **Twilio Integration**: Accepts WhatsApp and SMS messages via webhooks.
- **OpenAI GPT-4o-mini**: Uses natural language processing to understand booking intents.
- **Function Calling**: Real-time interaction with booking logic (mocked in this MVP).
- **Automated Responses**: Confirms availability and bookings automatically.

## Prerequisites
- Node.js installed.
- Twilio Account (for WhatsApp/SMS).
- OpenAI API Key.

## Setup
1. Clone the repository and navigate to the `booking-chatbot` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```
4. Start the server:
   ```bash
   node index.js
   ```

## Webhook Configuration
In your Twilio Console, set the webhook for your phone number to:
`http://your-server-url/webhook`

## Local Testing
You can use `curl` to test the webhook locally:
```bash
curl -X POST http://localhost:3000/webhook \
     -d "Body=I want to book a haircut for June 12th at 3pm" \
     -d "From=+1234567890"
```

## Note on Calendar Integration
This MVP uses mock functions for `checkAvailability` and `bookAppointment`. To use a real calendar, replace the logic in these functions with calls to the Google Calendar API or Calendly API.
