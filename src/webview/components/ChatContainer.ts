import { html } from 'lit';
import { ChatMessage, Message } from './ChatMessage';

// Mock data for demonstration
const mockMessages: Message[] = [
    {
        id: '1',
        type: 'user',
        content: 'Hello Claude! Can you help me understand this code?',
        timestamp: new Date().toISOString(),
        status: 'sent'
    },
    {
        id: '2',
        type: 'assistant',
        content: 'Of course! I\'d be happy to help you understand the code. Please share the code snippet you\'d like me to explain.',
        timestamp: new Date().toISOString(),
        status: 'sent'
    }
];

export const ChatContainer = () => {
    // In production, messages would come from state management
    const messages = getMessages();

    return html`
        <div class="chat-container" id="chatContainer">
            <div class="messages" id="messages">
                ${messages.length === 0 ? html`
                    <div class="empty-state">
                        <h3>Welcome to Claude Code Chat!</h3>
                        <p>Start a conversation by typing a message below.</p>
                    </div>
                ` : messages.map(msg => ChatMessage(msg))}
            </div>
        </div>
    `;
};

// This would be replaced with actual state management
function getMessages(): Message[] {
    // For now, return mock messages
    return mockMessages;
}