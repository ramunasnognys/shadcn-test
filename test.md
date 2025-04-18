# Google Gemini API - JavaScript Code Examples

Below are comprehensive examples of using the Google Gemini API with JavaScript.

## Basic Text Generation

```javascript
import { GoogleGenAI } from "@google/genai";

// Initialize with your API key
const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function generateTextContent() {
  try {
    // Use the Gemini 2.5 Pro model
    const model = ai.models.getModel("gemini-2.5-pro");
    
    // Generate content
    const response = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Explain quantum computing in simple terms" }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });
    
    // Log the response
    console.log(response.text());
  } catch (error) {
    console.error("Error generating content:", error);
  }
}

// Call the function
generateTextContent();
```

## Chat Conversation

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function chatConversation() {
  try {
    // Get the chat model
    const chatModel = ai.models.getModel("gemini-2.0-flash");
    
    // Start a chat session
    const chat = chatModel.startChat({
      history: [
        { role: "user", parts: [{ text: "Hello, I'm learning about artificial intelligence." }] },
        { role: "model", parts: [{ text: "That's great! I'd be happy to help you learn about AI. What specific aspects are you interested in?" }] },
      ],
      generationConfig: {
        temperature: 0.8,
      },
    });
    
    // Send a new message
    const result = await chat.sendMessage({
      role: "user", 
      parts: [{ text: "What's the difference between machine learning and deep learning?" }]
    });
    
    console.log(result.response.text());
  } catch (error) {
    console.error("Error in chat:", error);
  }
}

chatConversation();
```

## Image Understanding

```javascript
import { GoogleGenAI } from "@google/genai";
import fs from "fs";

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function analyzeImage() {
  try {
    // Get the multimodal model
    const model = ai.models.getModel("gemini-2.0-flash");
    
    // Read image file (replace with your image path)
    const imageData = fs.readFileSync("./your-image.jpg");
    
    // Convert to base64
    const imageBase64 = imageData.toString("base64");
    
    // Generate content with the image
    const response = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: "What's in this image?" },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: imageBase64
              }
            }
          ]
        }
      ],
    });
    
    console.log(response.text());
  } catch (error) {
    console.error("Error analyzing image:", error);
  }
}

analyzeImage();
```

## Structured Output (JSON)

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function generateStructuredOutput() {
  try {
    const model = ai.models.getModel("gemini-2.0-flash");
    
    const response = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { 
              text: `Extract the following information into JSON format:
              
              Name: John Smith
              Email: john.smith@example.com
              Phone: (555) 123-4567
              Address: 123 Main St, Springfield, IL
              Interests: hiking, photography, machine learning`
            }
          ]
        }
      ],
      generationConfig: {
        responseStructure: {
          type: "JSON_OBJECT",
          schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              email: { type: "string" },
              phone: { type: "string" },
              address: { type: "string" },
              interests: { 
                type: "array",
                items: { type: "string" }
              }
            },
            required: ["name", "email"]
          }
        }
      }
    });
    
    const jsonResult = JSON.parse(response.text());
    console.log(jsonResult);
  } catch (error) {
    console.error("Error generating structured output:", error);
  }
}

generateStructuredOutput();
```

## Advanced Options: Function Calling

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function functionCalling() {
  try {
    const model = ai.models.getModel("gemini-2.0-flash");
    
    // Define functions
    const functions = [
      {
        name: "get_weather",
        description: "Get the current weather in a given location",
        parameters: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description: "The city and state, e.g., San Francisco, CA"
            },
            unit: {
              type: "string",
              enum: ["celsius", "fahrenheit"],
              description: "The unit of temperature"
            }
          },
          required: ["location"]
        }
      }
    ];
    
    // Generate content with function calling
    const response = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: "What's the weather like in New York today?" }]
        }
      ],
      tools: {
        functions: functions
      }
    });
    
    // Process the response
    const responseMessage = response.text();
    console.log(responseMessage);
    
    // Check if function calling was suggested
    const functionCall = response.functionCalls?.[0];
    if (functionCall) {
      console.log("Function to call:", functionCall.name);
      console.log("Arguments:", functionCall.args);
      
      // In a real app, you'd call your actual weather API here
      // For demo, we'll mock a response
      const weatherResponse = {
        temperature: 72,
        condition: "Partly Cloudy",
        humidity: 45,
        windSpeed: 10
      };
      
      // Send function response back to Gemini
      const functionResponse = await model.generateContent({
        contents: [
          {
            role: "user",
            parts: [{ text: "What's the weather like in New York today?" }]
          },
          {
            role: "model",
            parts: [{ functionCall: functionCall }]
          },
          {
            role: "function",
            parts: [
              {
                functionResponse: {
                  name: functionCall.name,
                  response: weatherResponse
                }
              }
            ]
          }
        ]
      });
      
      console.log("Final response:", functionResponse.text());
    }
  } catch (error) {
    console.error("Error with function calling:", error);
  }
}

functionCalling();
```

## Using Streaming Responses

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function streamGeneratedContent() {
  try {
    const model = ai.models.getModel("gemini-2.0-flash");
    
    // Generate with streaming
    const streamingResponse = await model.generateContentStream({
      contents: [
        {
          role: "user",
          parts: [{ text: "Write a short story about a robot learning to paint" }]
        }
      ],
      generationConfig: {
        temperature: 1.0,
        maxOutputTokens: 4096
      }
    });
    
    // Process the streaming response
    console.log("Story begins:");
    for await (const chunk of streamingResponse.stream) {
      const chunkText = chunk.text();
      process.stdout.write(chunkText); // Print without newlines
    }
    console.log("\nStory complete!");
    
    // You can also get the full response at the end
    const response = await streamingResponse.response;
    console.log(`\nFull length: ${response.text().length} characters`);
  } catch (error) {
    console.error("Error with streaming:", error);
  }
}

streamGeneratedContent();
```

## Error Handling Best Practices

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

async function robustErrorHandling() {
  try {
    const model = ai.models.getModel("gemini-2.0-flash");
    
    const response = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: "Explain how to build a basic website" }]
        }
      ],
      // Setting very low max tokens to demonstrate error handling
      generationConfig: {
        maxOutputTokens: 10
      }
    });
    
    // Check for potential issues
    if (response.promptFeedback?.blockReason) {
      console.error("Content was blocked:", response.promptFeedback.blockReason);
      return;
    }
    
    if (response.candidates && response.candidates.length > 0) {
      if (response.candidates[0].finishReason === "MAX_TOKENS") {
        console.warn("Response was truncated due to token limit");
      }
      console.log(response.text());
    } else {
      console.error("No valid response generated");
    }
  } catch (error) {
    if (error.statusCode) {
      switch (error.statusCode) {
        case 400:
          console.error("Bad request - check your prompt and parameters");
          break;
        case 401:
          console.error("Authentication error - check your API key");
          break;
        case 429:
          console.error("Quota exceeded or rate limit reached");
          break;
        case 500:
        case 503:
          console.error("Gemini service error, retry with exponential backoff");
          break;
        default:
          console.error(`Unknown error: ${error.message}`);
      }
    } else {
      console.error("Error generating content:", error);
    }
  }
}

robustErrorHandling();
```

These examples cover most common use cases for the Gemini API with JavaScript. Remember to replace "YOUR_API_KEY" with your actual API key when using these examples.