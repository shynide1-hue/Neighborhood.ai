require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { MessagingResponse } = require('twilio').twiml;
const OpenAI = require('openai');

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Mock Calendar Data
let appointments = [
  { id: 1, date: '2026-06-10', time: '10:00', service: 'Haircut', name: 'John Doe' },
];

// Helper functions for OpenAI tools
const checkAvailability = async ({ date, time }) => {
  console.log(`Checking availability for ${date} at ${time}`);
  const isBooked = appointments.some(app => app.date === date && app.time === time);
  return { available: !isBooked };
};

const bookAppointment = async ({ date, time, service, name }) => {
  console.log(`Booking appointment for ${name} on ${date} at ${time} for ${service}`);
  const newAppointment = { id: appointments.length + 1, date, time, service, name };
  appointments.push(newAppointment);
  return { success: true, appointment: newAppointment };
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

const handleBookingIntent = async (userMessage) => {
  let messages = [
    { role: 'system', content: 'You are a helpful assistant for a local business. You can check availability and book appointments. Always ask for date, time, service, and name if they are missing.' },
    { role: 'user', content: userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: messages,
    tools: tools,
    tool_choice: 'auto',
  });

  const responseMessage = response.choices[0].message;

  if (responseMessage.tool_calls) {
    const toolCalls = responseMessage.tool_calls;
    messages.push(responseMessage);

    for (const toolCall of toolCalls) {
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments);
      let functionResponse;

      if (functionName === 'checkAvailability') {
        functionResponse = await checkAvailability(functionArgs);
      } else if (functionName === 'bookAppointment') {
        functionResponse = await bookAppointment(functionArgs);
      }

      messages.push({
        tool_call_id: toolCall.id,
        role: 'tool',
        name: functionName,
        content: JSON.stringify(functionResponse),
      });
    }

    const secondResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
    });

    return secondResponse.choices[0].message.content;
  }

  return responseMessage.content;
};

app.post('/webhook', async (req, res) => {
  const incomingMsg = req.body.Body;
  const from = req.body.From;

  console.log(`Received message from ${from}: ${incomingMsg}`);

  try {
    const aiResponse = await handleBookingIntent(incomingMsg);
    const twiml = new MessagingResponse();
    twiml.message(aiResponse);

    res.writeHead(200, { 'Content-Type': 'text/xml' });
    res.end(twiml.toString());
  } catch (error) {
    console.error('Error handling message:', error);
    const twiml = new MessagingResponse();
    twiml.message('Sorry, I encountered an error processing your request. Please try again later.');
    res.writeHead(200, { 'Content-Type': 'text/xml' });
    res.end(twiml.toString());
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
