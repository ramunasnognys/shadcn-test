#!/bin/bash

# Setup script for OpenRouter Search MCP Server

echo "Setting up OpenRouter Search MCP Server..."

# Install dependencies
npm install

# Build the TypeScript code
npm run build

echo ""
echo "Setup complete! Now you need to:"
echo "1. Get an API key from OpenRouter: https://openrouter.ai/"
echo "2. Update the .roo/mcp.json file with your API key"
echo "3. Open this project in VS Code with the ROO CODE extension installed"
echo ""
echo "To manually start the server, run:"
echo "npm run start"
echo ""
echo "In ROO CODE, you can now use the 'web_search' tool with your queries."
