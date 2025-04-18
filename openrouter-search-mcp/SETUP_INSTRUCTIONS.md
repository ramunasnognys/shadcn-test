# Setup Instructions

## 1. Make the setup script executable:

```bash
chmod +x setup.sh
```

## 2. Run the setup script:

```bash
./setup.sh
```

## 3. Get an API key from OpenRouter:

Visit https://openrouter.ai/ to create an account and get an API key.

## 4. Configure your API key:

Edit the `.roo/mcp.json` file and replace `YOUR_OPENROUTER_API_KEY_HERE` with your actual OpenRouter API key.

## 5. Open in VS Code with ROO CODE:

Open this project in VS Code with the ROO CODE extension installed.

## 6. Enable MCP Server:

In ROO CODE, click on the settings icon and make sure "Enable MCP Servers" is checked.

## 7. Use the web_search tool:

Now you can use the `web_search` tool in your ROO CODE chats.

Example:
```
I need information about the latest advancements in AI. Can you search for me?
```

ROO CODE will use the `web_search` tool to perform the search through OpenRouter's API.
