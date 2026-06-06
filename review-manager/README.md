# AI Review Management System

A tool to monitor and respond to Google Business Profile reviews automatically using AI.

## Features
- **Review Monitoring**: Integration point for Google Business Profile API to fetch new reviews.
- **Sentiment Analysis**: Uses GPT-4o-mini to categorize reviews (Positive, Negative, Neutral).
- **Auto-Drafting**: Generates professional, brand-aligned responses.
- **Approval Flow**: Flags negative reviews for owner review before posting.
- **Auto-Posting**: Automatically posts responses to positive reviews.

## Setup
1. Navigate to the `review-manager` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

## Usage
Run the review manager script:
```bash
node review-bot.js "Professional, empathetic, and solution-oriented"
```

## Architecture
1. **Fetch**: The system polls the Google Business Profile API for new reviews.
2. **Analyze**: OpenAI GPT-4o-mini analyzes the tone and sentiment.
3. **Response**: 
   - If **Positive**: The AI drafts and posts a response immediately.
   - If **Negative**: The AI drafts a response but puts it in a "Pending Approval" state and alerts the owner.
4. **Post**: Approved responses are sent back to Google via API.
