# Security Assessment: apple-mcp

## Evaluation Overview
- **Repository URL**: https://github.com/Dhravya/apple-mcp.git
- **Evaluation Date**: April 4, 2025
- **Evaluator**: Claude AI
- **Repository Owner**: Dhravya
- **Evaluation Methods**: GitHub repository analysis, code review, web search for community feedback, MCP directory research
- **Executive Summary**: Apple-mcp is a Model Context Protocol (MCP) server that integrates Apple native applications with AI assistants. It allows AI tools like Claude to interact with macOS apps such as Notes, Messages, Contacts, Mail, Calendar, and Maps. The server uses AppleScript to interact with native applications, making it macOS-specific. Overall, the server has good code quality but presents some privacy risks as it requires deep access to personal information. It's appropriate for personal use on trusted systems where the benefits of AI integration with native Apple apps outweigh the potential privacy concerns.

## GitHub Repository Assessment
The apple-mcp repository was created on February 19, 2025, making it a relatively new project (approximately 1.5 months old at the time of evaluation). The repository has frequent commits, showing active development and maintenance.

Key repository statistics:
- **Created**: February 19, 2025
- **Last Updated**: April 4, 2025
- **Last Pushed**: April 2, 2025
- **License**: MIT License

The repository has contributions from multiple developers, not just the owner (Dhravya), indicating a collaborative development process:
- Dhravya Shah (main contributor)
- Jason Liu (jxnl) - contributed the "create note" functionality and Apple Maps integration
- Harsh-oo7 - contributed the Calendar tool functionality

Recent feature additions include:
- Apple Maps integration (#3)
- Create note functionality (#1)
- Calendar tool integration with search, open, and list operations (#21)

The project is listed on multiple MCP aggregator services, including:
- Smithery.ai: https://smithery.ai/server/@Dhravya/apple-mcp/tools
- PulseMCP: https://www.pulsemcp.com/servers/dhravya-apple-native-tools
- Glama.ai: Listed with many downloads

It's published as an npm package: @dhravya/apple-mcp.

## Server Purpose
The apple-mcp server's primary purpose is to provide a bridge between AI assistants using the Model Context Protocol and native Apple applications on macOS. It allows AI tools to:

1. **Access Contacts**: Search and retrieve contact information from the Apple Contacts app
2. **Interact with Notes**: Search, list, and create notes in the Apple Notes app
3. **Send and Read Messages**: Send, read, and schedule messages via the Apple Messages app
4. **Manage Emails**: Read, search, and send emails through the Apple Mail app
5. **Handle Reminders**: Create, list, and search reminders in the Apple Reminders app
6. **Web Search**: Perform web searches using DuckDuckGo
7. **Calendar Management**: Search, create, and open calendar events in the Apple Calendar app
8. **Maps Integration**: Search locations, save favorites, get directions, and manage guides in Apple Maps

The server requires significant system permissions since it interacts with personal data stored in native Apple applications, including contacts, messages, emails, calendar entries, and more.

## Expected Functionality
Based on the code analysis, the server is designed to work as follows:

1. It sets up a Model Context Protocol server using the `@modelcontextprotocol/sdk` package
2. It registers a set of tools that correspond to different Apple applications
3. It handles requests to use these tools by using AppleScript (`run-applescript` package and `@jxa/run`) to interact with the respective macOS applications
4. It returns results back through the MCP protocol

The server uses a "lazy loading" approach where modules are loaded on demand to improve performance and handle potential issues with accessing certain applications. If eager loading fails, it falls back to safe mode.

Key technical aspects:
- Written in TypeScript
- Uses Bun as the JavaScript runtime
- Implements error handling for various edge cases
- Supports command-line usage and can be integrated with Claude Desktop and Cursor AI

## Alternative MCP Servers
There are several similar MCP servers that provide comparable functionality:

1. **mcp-apple-notes** (Siddhant-K-code): Focuses specifically on Apple Notes interaction, allowing semantic search and RAG over Apple Notes. This server enables creating, searching, and retrieving notes through natural language. 
   - GitHub: https://github.com/Siddhant-K-code/mcp-apple-notes
   - Glama.ai: https://glama.ai/mcp/servers/@Siddhant-K-code/mcp-apple-notes

2. **apple-notes-mcp** (RafalWilinski): Another Apple Notes-specific MCP server that enables RAG (Retrieval Augmented Generation) functionality for conversations with notes.
   - GitHub: https://github.com/RafalWilinski/mcp-apple-notes

3. **apple-notes-mcp** (sirmews): A more focused MCP server for reading Apple Notes with Claude.
   - GitHub: https://github.com/sirmews/apple-notes-mcp

These alternatives focus specifically on Apple Notes integration, which makes them less intrusive in terms of system access compared to apple-mcp. They're good options for users who only need notes integration and want to minimize the access permissions granted to AI tools.

The main difference is that apple-mcp is more comprehensive, integrating multiple Apple applications rather than focusing on just one. It offers a broader range of functionality but consequently requires more extensive system access.

## Code Analysis
The code is well-structured and organized into modules for each Apple application. The main security concerns arise from the nature of the tool rather than implementation issues.

### Security Findings:

**Medium Severity:**
1. **Broad System Access**: The application uses AppleScript to interact with system applications, requiring significant permissions to access personal data including contacts, messages, emails, and calendar entries.

2. **Potential for Indirect Prompt Injection**: As highlighted in security research about MCP in general, there's a potential risk of indirect prompt injection vulnerabilities. Since the server communicates with AI models and has access to sensitive data, this could theoretically be exploited to extract information.

**Low Severity:**
1. **Module Loading Security**: The server implements a timeout mechanism to switch to "safe mode" if module loading takes too long, which helps prevent hanging but might lead to a degraded user experience.

2. **Error Handling**: While generally good, some error messages return full error objects that might expose internal implementation details. Example from notes.ts:
```typescript
return {
    success: false,
    message: `Failed to create note: ${error instanceof Error ? error.message : String(error)}`
};
```

3. **No Rate Limiting**: There does not appear to be rate limiting on operations like sending messages or emails, which could potentially be abused.

4. **Limited Input Validation**: While there is type checking for inputs, there could be more validation for various text fields to prevent unexpected behavior.

### Privacy Findings:

**High Severity:**
1. **Contact Information Access**: The server can access all contacts and their contact information.
2. **Message Access**: The server can read existing messages and send new ones.
3. **Email Access**: The server can read and send emails.
4. **Calendar Access**: The server can access calendar events and create new ones.

These permissions are inherent to the functionality of the server but represent significant privacy concerns if the server is used in untrusted environments.

## Community Feedback
The project appears to have a positive reception in the MCP community, with inclusion in multiple MCP directories and aggregators:

1. It's listed on PulseMCP with 13,922 downloads (as of the search results)
2. It's available on Smithery.ai
3. It's mentioned in Reddit discussions about MCP servers

No specific security vulnerabilities or issues were found in community discussions or vulnerability reports specifically for apple-mcp. However, the project is relatively new (created in February 2025), so it may not have undergone extensive security review by the community yet.

There are general security concerns about MCP servers noted in the broader community:
1. An article from Pillar Security discusses "The Security Risks of Model Context Protocol (MCP)" highlighting concerns about indirect prompt injection vulnerabilities.
2. A paper on arXiv titled "Model Context Protocol (MCP): Landscape, Security Threats, and Future Research Directions" examines security considerations.

These general concerns apply to all MCP servers, not just apple-mcp specifically.

## Risk Assessment

| Dimension | Score (0-100) | Justification |
|-----------|---------------|--------------|
| Security  | 70            | Generally well-written code with appropriate error handling, but requires extensive system permissions. No independent security audits were found. The use of AppleScript for system interaction is appropriate for the use case but inherently requires significant permissions. General MCP security concerns like indirect prompt injection apply. |
| Privacy   | 50            | The server requires access to highly sensitive personal information including contacts, messages, emails, and calendar entries. This data access is inherent to the functionality but presents privacy risks. |
| Reliability | 80          | The code includes fallback mechanisms like "safe mode" for module loading, and handles various error cases. The active development and multiple contributors suggest bugs are being addressed. |
| Transparency | 85         | The code is fully open source with an MIT license. The purpose and functionality are clearly documented. The repository is active with detailed commit messages. |
| Usability | 90            | The installation process is straightforward (via npm or Smithery CLI), and the functionality is well-documented. The server provides meaningful error messages and supports a wide range of operations. |
| **OVERALL RATING** | 75 | While the server presents inherent privacy risks due to the access it requires, the implementation is generally sound and appropriate for its intended use case. |

## Usability Assessment
The server is designed to be easy to install and use. The README provides clear instructions for installation through Smithery:

```bash
npx -y @smithery/cli@latest install @Dhravya/apple-mcp --client claude
```

Or for manual installation:
1. Install Bun: `brew install oven-sh/bun/bun`
2. Edit the Claude Desktop config to include the server:
```json
{
  "mcpServers": {
    "apple-mcp": {
      "command": "bunx",
      "args": ["@dhravya/apple-mcp@latest"]
    }
  }
}
```

The server is macOS-specific due to its reliance on AppleScript and JXA (JavaScript for Automation) to interact with Apple applications.

The functionality is clear and well-documented, with examples provided in the README for various operations:
- Sending messages
- Finding notes
- Creating reminders

The use of lazy loading helps ensure the server remains responsive even if some modules have issues.

### Final Verdict
Apple-mcp is a useful MCP server for integrating AI assistants with native Apple applications on macOS. It's appropriate for personal use where users are aware of and comfortable with the level of access being granted to their personal information.

The main concerns are privacy-related rather than implementation issues. Users should be aware that the server requires deep access to personal data stored in their Apple applications. For users seeking this functionality and using it on their personal devices, these privacy trade-offs may be acceptable.

For users who only need specific functionality (like Notes integration), more focused alternatives like mcp-apple-notes may provide a better balance of functionality and access requirements.

### Key Recommendations
- **Use on Personal Devices Only**: Due to the level of access required, only use this MCP server on personal devices where you're comfortable with the access level.
- **Consider Application-Specific Alternatives**: If you only need integration with a specific application (like Notes), consider more focused alternatives such as Siddhant-K-code/mcp-apple-notes that require fewer permissions.
- **Regularly Update**: Keep the server updated to benefit from security improvements and new features.
- **Be Aware of Data Access**: Understand that the AI assistant will have access to your contacts, messages, emails, calendar, etc., through this server.
- **Monitor Usage**: Pay attention to how AI assistants use this integration, especially for sending messages or emails, to ensure they're behaving as expected.
- **Stay Informed About MCP Security**: Follow developments in MCP security research, as the understanding of security risks in this area is still evolving.
