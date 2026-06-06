require('dotenv').config();
const OpenAI = require('openai');
const axios = require('axios');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function generateContent(businessInfo, theme) {
  console.log('Generating caption and image prompt...');
  
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are a social media expert. Generate a high-engaging Instagram caption and a detailed image generation prompt for DALL-E 3 based on the business info and theme provided.' },
      { role: 'user', content: `Business Info: ${businessInfo}\nTheme: ${theme}\nOutput JSON format: { "caption": "...", "image_prompt": "..." }` }
    ],
    response_format: { type: 'json_object' }
  });

  const content = JSON.parse(completion.choices[0].message.content);
  return content;
}

async function generateImage(prompt) {
  console.log('Generating image with DALL-E 3...');
  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt: prompt,
    n: 1,
    size: "1024x1024",
  });

  return response.data[0].url;
}

async function postToBuffer(caption, imageUrl, profileIds) {
  console.log('Posting to Buffer...');
  const url = 'https://api.bufferapp.com/1/updates/create.json';
  
  for (const profileId of profileIds) {
    if (!profileId) continue;
    
    try {
      const response = await axios.post(url, new URLSearchParams({
        access_token: process.env.BUFFER_ACCESS_TOKEN,
        profile_ids: [profileId],
        text: caption,
        media: {
          photo: imageUrl
        }
      }));
      console.log(`Successfully scheduled post for profile ${profileId}`);
    } catch (error) {
      console.error(`Error posting to profile ${profileId}:`, error.response ? error.response.data : error.message);
    }
  }
}

async function run(businessInfo, theme) {
  try {
    const content = await generateContent(businessInfo, theme);
    console.log('Caption:', content.caption);
    
    const imageUrl = await generateImage(content.image_prompt);
    console.log('Image URL:', imageUrl);
    
    const profileIds = [
      process.env.BUFFER_INSTAGRAM_PROFILE_ID,
      process.env.BUFFER_FACEBOOK_PROFILE_ID,
      process.env.BUFFER_LINKEDIN_PROFILE_ID
    ].filter(id => id);

    if (profileIds.length > 0) {
      await postToBuffer(content.caption, imageUrl, profileIds);
    } else {
      console.log('No Buffer profile IDs found. Content generated but not posted.');
    }
    
    console.log('Pipeline complete!');
  } catch (error) {
    console.error('Pipeline failed:', error);
  }
}

const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('Usage: node pipeline.js "<business_info>" "<theme>"');
  process.exit(1);
}

run(args[0], args[1]);
