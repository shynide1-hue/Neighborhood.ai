require('dotenv').config();
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Reuse the handling logic (simplified for test)
const checkAvailability = async ({ date, time }) => {
  console.log(`[TEST] Checking availability for ${date} at ${time}`);
  return { available: true };
};

const bookAppointment = async ({ date, time, service, name }) => {
  console.log(`[TEST] Booking appointment for ${name} on ${date} at ${time} for ${service}`);
  return { success: true, appointment: { date, time, service, name } };
};

const tools = [
  {
    type: 'function',
    function: {
      name: 'checkAvailability',
      description: 'Check if a specific date and time is available for booking',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string', description: 'The date in YYYY-MM-DD format' },
          time: { type: 'string', description: 'The time in HH:mm format' },
        },
        required: ['date', 'time'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'bookAppointment',
      description: 'Book a new appointment',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string', description: 'The date in YYYY-MM-DD format' },
          time: { type: 'string', description: 'The time in HH:mm format' },
          service: { type: 'string', description: 'The service to book (e.g., Haircut, Consultation)' },
          name: { type: 'string', description: 'The customer name' },
        },
        required: ['date', 'time', 'service', 'name'],
      },
    },
  },
];

async function runTest(userMessage) {
  console.log(`Testing message: "${userMessage}"`);
  
  let messages = [
    { role: 'system', content: 'You are a helpful assistant for a local business. You can check availability and book appointments. Always ask for date, time, service, and name if they are missing.' },
    { role: 'user', content: userMessage },
  ];

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      tools: tools,
    });

    const responseMessage = response.choices[0].message;
    console.log('AI Response:', responseMessage.content || '[Tool Call Requested]');

    if (responseMessage.tool_calls) {
      for (const toolCall of responseMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);
        console.log(`Function Called: ${functionName}`, functionArgs);
      }
    }
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

const message = process.argv[2] || "Can I book a haircut for next Monday at 10am? My name is Alice.";
runTest(message);
