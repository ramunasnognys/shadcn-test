# Installation Guide for OpenRouter Search MCP Server

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- npm (usually comes with Node.js)
- An OpenRouter API key (get one at [openrouter.ai](https://openrouter.ai/))
- VS Code with the ROO CODE extension installed

## Steps to Install

1. **Navigate to the project directory**:
   ```bash
   cd /Users/ramunasnognys/Developer/openrouter-search-mcp
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Build the TypeScript code**:
   ```bash
   npm run build
   ```

4. **Configure your OpenRouter API key**:
   
   There are two ways to configure your API key:
   
   **Option 1**: Update the `.roo/mcp.json` file directly:
   ```json
   {
     "mcpServers": {
       "openrouter-search": {
         "command": "node",
         "args": [
           "/Users/ramunasnognys/Developer/openrouter-search-mcp/build/index.js"
         ],
         "env": {
           "OPENROUTER_API_KEY": "YOUR_OPENROUTER_API_KEY_HERE"
         },
         "disabled": false,
         "alwaysAllow": ["web_search"]
       }
     }
   }
   ```
   
   **Option 2**: Use the VS Code settings (recommended for security):
   
   VS Code will prompt you for the API key when starting the MCP server. The key will be stored securely in VS Code's credential store.

## Verifying the Installation

1. Open the project in VS Code
2. Ensure the ROO CODE extension is activated
3. Open the ROO CODE panel and navigate to the MCP settings (click the gear icon)
4. Verify that the "openrouter-search" server is listed and enabled
5. Try using the server by asking ROO CODE something like "Can you search for the latest news about AI?"

## Troubleshooting

- **Server not found**: Make sure the paths in your configuration files are correct for your system
- **Authentication errors**: Check that your OpenRouter API key is valid
- **Build errors**: Make sure you have the correct Node.js version and all dependencies are installed

For more help, see the [README.md](README.md) file.
