require('dotenv').config();
const OpenAI = require('openai');
const axios = require('axios');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Mock Review Data
const mockReviews = [
  { id: '1', reviewerName: 'Happy Customer', starRating: 'FIVE', comment: 'Great service, highly recommended!' },
  { id: '2', reviewerName: 'Grumpy User', starRating: 'ONE', comment: 'Wait time was too long.' },
];

async function fetchNewReviews() {
  console.log('Fetching new reviews from Google Business Profile...');
  // In reality, this would call the Google Business Profile API
  return mockReviews;
}

async function analyzeAndDraftResponse(review, brandVoice) {
  console.log(`Analyzing review from ${review.reviewerName}...`);
  
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: `You are a professional reputation manager. Your brand voice is: ${brandVoice}. Analyze the review sentiment and draft a response.` },
      { role: 'user', content: `Reviewer: ${review.reviewerName}\nRating: ${review.starRating}\nComment: ${review.comment}\nOutput JSON format: { "sentiment": "positive|negative|neutral", "draftResponse": "...", "requiresApproval": true|false }` }
    ],
    response_format: { type: 'json_object' }
  });

  return JSON.parse(completion.choices[0].message.content);
}

async function postResponse(reviewId, responseText) {
  console.log(`Posting response to review ${reviewId}...`);
  // In reality, this would call the Google Business Profile API
  // Method: accounts.locations.reviews.updateReply
  console.log(`Response: "${responseText}"`);
  return { success: true };
}

async function runReviewManager(brandVoice) {
  try {
    const reviews = await fetchNewReviews();
    
    for (const review of reviews) {
      const analysis = await analyzeAndDraftResponse(review, brandVoice);
      console.log(`Sentiment: ${analysis.sentiment}`);
      
      if (analysis.sentiment === 'negative' || analysis.requiresApproval) {
        console.log(`[ALERT] Negative/Critical review found from ${review.reviewerName}. Response drafted but requires approval.`);
        console.log(`Draft: ${analysis.draftResponse}`);
        // Here we could send an SMS/Email to the owner
      } else {
        console.log(`Positive review! Auto-posting response.`);
        await postResponse(review.id, analysis.draftResponse);
      }
    }
  } catch (error) {
    console.error('Review manager failed:', error);
  }
}

const brandVoice = process.argv[2] || "Friendly, helpful, and community-focused";
runReviewManager(brandVoice);
