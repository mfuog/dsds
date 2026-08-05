require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// In-memory session store (in production, use Redis or database)
const sessions = new Map();

// Agent class to manage AI agent state and actions
class AIAgent {
    constructor(sessionId) {
        this.sessionId = sessionId;
        this.messages = [];
        this.currentTask = null;
        this.executionHistory = [];
        this.workspace = '/workspace';
    }

    async processTask(task) {
        this.currentTask = task;
        this.messages.push({
            role: 'user',
            content: `You are an expert software engineer AI agent like Devin or OpenHands. 
Your goal is to help users build, debug, and deploy software projects.
You can:
- Write and modify code files
- Execute shell commands
- Analyze errors and fix bugs
- Create project structures
- Install dependencies
- Run tests

Current task: ${task}

Respond with a JSON object containing:
{
  "thought": "Your reasoning about what needs to be done",
  "action": "one of: write_file, read_file, execute_command, analyze, plan",
  "parameters": {
    // For write_file: { "path": "file.js", "content": "code" }
    // For read_file: { "path": "file.js" }
    // For execute_command: { "command": "ls -la" }
    // For analyze: { "target": "code or error message" }
    // For plan: { "steps": ["step1", "step2"] }
  },
  "message": "Human-readable explanation of what you're doing"
}`
        });

        try {
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: this.messages,
                temperature: 0.7,
                max_tokens: 2000
            });

            const assistantMessage = response.choices[0].message.content;
            this.messages.push({
                role: 'assistant',
                content: assistantMessage
            });

            return JSON.parse(assistantMessage);
        } catch (error) {
            console.error('Error processing task:', error);
            throw error;
        }
    }

    async executeAction(actionData) {
        const { action, parameters } = actionData;
        let result = null;

        switch (action) {
            case 'write_file':
                result = await this.writeFile(parameters.path, parameters.content);
                break;
            case 'read_file':
                result = await this.readFile(parameters.path);
                break;
            case 'execute_command':
                result = await this.executeCommand(parameters.command);
                break;
            case 'analyze':
                result = await this.analyze(parameters.target);
                break;
            case 'plan':
                result = { steps: parameters.steps };
                break;
            default:
                result = { error: 'Unknown action' };
        }

        this.executionHistory.push({
            action,
            parameters,
            result,
            timestamp: new Date().toISOString()
        });

        return result;
    }

    async writeFile(filePath, content) {
        const fs = require('fs').promises;
        const fullPath = path.join(this.workspace, filePath);
        
        try {
            await fs.mkdir(path.dirname(fullPath), { recursive: true });
            await fs.writeFile(fullPath, content, 'utf8');
            return { success: true, path: fullPath, message: `File written: ${filePath}` };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async readFile(filePath) {
        const fs = require('fs').promises;
        const fullPath = path.join(this.workspace, filePath);
        
        try {
            const content = await fs.readFile(fullPath, 'utf8');
            return { success: true, path: fullPath, content };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async executeCommand(command) {
        const { exec } = require('child_process');
        const util = require('util');
        const execPromise = util.promisify(exec);
        
        try {
            const { stdout, stderr } = await execPromise(command, {
                cwd: this.workspace,
                timeout: 30000
            });
            return { 
                success: true, 
                command, 
                stdout, 
                stderr,
                message: stderr ? `Command executed with warnings: ${command}` : `Command executed: ${command}`
            };
        } catch (error) {
            return { 
                success: false, 
                command,
                error: error.message,
                stdout: error.stdout,
                stderr: error.stderr
            };
        }
    }

    async analyze(target) {
        // Simple analysis - in production, this would use more sophisticated tools
        return {
            success: true,
            analysis: `Analyzed: ${target.substring(0, 100)}...`,
            suggestions: ['Consider error handling', 'Add input validation', 'Optimize performance']
        };
    }
}

// API Routes

// Create new session
app.post('/api/session', (req, res) => {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const agent = new AIAgent(sessionId);
    sessions.set(sessionId, agent);
    
    res.json({
        sessionId,
        message: 'New AI agent session created'
    });
});

// Process task
app.post('/api/task', async (req, res) => {
    const { sessionId, task } = req.body;
    
    if (!sessionId || !sessions.has(sessionId)) {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        const agent = sessions.get(sessionId);
        const result = await agent.processTask(task);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Execute action
app.post('/api/action', async (req, res) => {
    const { sessionId, actionData } = req.body;
    
    if (!sessionId || !sessions.has(sessionId)) {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        const agent = sessions.get(sessionId);
        const result = await agent.executeAction(actionData);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get session history
app.get('/api/session/:sessionId/history', (req, res) => {
    const { sessionId } = req.params;
    
    if (!sessions.has(sessionId)) {
        return res.status(404).json({ error: 'Session not found' });
    }

    const agent = sessions.get(sessionId);
    res.json({
        sessionId,
        messages: agent.messages,
        executionHistory: agent.executionHistory
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 AI Software Engineer Agent running on http://localhost:${PORT}`);
    console.log(`📁 Workspace: /workspace`);
    console.log(`🔑 OpenAI API Key: ${process.env.OPENAI_API_KEY ? 'Set' : 'Not Set'}`);
});
