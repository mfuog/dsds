# AI Software Engineer Agent

An autonomous AI software engineer agent similar to **Devin AI** and **OpenHands**. This application allows you to interact with an AI agent that can write code, execute commands, debug errors, and help you build software projects.

## 🚀 Features

- **Autonomous Coding**: AI agent can write, modify, and debug code files
- **Command Execution**: Run shell commands in a controlled workspace
- **Interactive Chat**: Natural language interface to describe tasks
- **Real-time Execution Log**: Monitor all actions performed by the agent
- **Workspace Management**: View and manage files in your project workspace
- **Session-based**: Multiple isolated sessions for different projects

## 🛠️ Capabilities

The AI agent can:
- ✓ Write & modify code files
- ✓ Execute terminal commands
- ✓ Debug errors and fix bugs
- ✓ Create project structures from scratch
- ✓ Install dependencies (npm, pip, etc.)
- ✓ Run tests and validate code
- ✓ Analyze code and provide suggestions

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenAI API Key

## 🔧 Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd /workspace
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_actual_api_key_here
   PORT=3000
   ```

   > **Get your OpenAI API Key:** Visit [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)

## 🚀 Usage

### Start the Server

```bash
npm start
```

The application will start on `http://localhost:3000`

### Using the Web Interface

1. Open your browser and navigate to `http://localhost:3000`
2. Click **"New Session"** to create a new AI agent session
3. Type your task in the chat input, for example:
   - "Create a React component for a todo list"
   - "Write a Python script to scrape a website"
   - "Create an Express.js API endpoint"
   - "Debug this error: [paste error message]"
4. The AI agent will analyze your request, plan its approach, and execute actions
5. Monitor the execution log to see what the agent is doing

### Example Tasks

```
- Create a simple calculator app in JavaScript
- Set up a Node.js Express server with REST API
- Write a Python script to analyze CSV data
- Create a responsive landing page with HTML/CSS
- Debug this TypeError: Cannot read property of undefined
- Install React and create a new component
```

## 🏗️ Project Structure

```
/workspace
├── src/
│   └── server.js          # Main server and AI agent logic
├── public/
│   └── index.html         # Web interface
├── .env                   # Environment variables (create this)
├── .env.example           # Example environment file
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## 📡 API Endpoints

### Create Session
```http
POST /api/session
Content-Type: application/json

Response: { "sessionId": "session_xxx", "message": "..." }
```

### Process Task
```http
POST /api/task
Content-Type: application/json
Body: { "sessionId": "session_xxx", "task": "Your task description" }

Response: { "thought": "...", "action": "...", "parameters": {...}, "message": "..." }
```

### Execute Action
```http
POST /api/action
Content-Type: application/json
Body: { "sessionId": "session_xxx", "actionData": { "action": "...", "parameters": {...} } }

Response: { "success": true, "result": {...} }
```

### Get Session History
```http
GET /api/session/:sessionId/history

Response: { "sessionId": "...", "messages": [...], "executionHistory": [...] }
```

## 🔐 Security Notes

- **Never commit your `.env` file** with real API keys to version control
- The agent executes commands in the `/workspace` directory - be cautious with destructive commands
- In production, implement proper authentication and authorization
- Consider using a sandboxed environment for command execution

## 🎨 Customization

### Change AI Model

Edit `src/server.js` and modify the model parameter:
```javascript
const response = await openai.chat.completions.create({
    model: 'gpt-4o',  // Change to gpt-4, gpt-4-turbo, etc.
    // ...
});
```

### Modify Workspace Directory

Change the workspace path in the AIAgent class:
```javascript
this.workspace = '/your/custom/path';
```

### Add New Actions

Extend the `executeAction` method in `src/server.js` with new action types.

## 🐛 Troubleshooting

### "OPENAI_API_KEY not set"
- Make sure you created the `.env` file with your API key
- Restart the server after updating `.env`

### "No space left on device"
- Clean up unnecessary files in the workspace
- The puppeteer download was skipped to save space

### Commands failing
- Check that the workspace directory has proper permissions
- Verify the command syntax is correct

## 📄 License

ISC

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Built with ❤️ using Node.js, Express, and OpenAI**

Similar to: [Devin AI](https://www.cognition.ai/devin) | [OpenHands](https://github.com/All-Hands-AI/OpenHands)
