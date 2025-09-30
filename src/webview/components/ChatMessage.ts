import { html } from 'lit';

export interface Message {
    id: string;
    type: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    status?: 'sending' | 'sent' | 'error';
}

export const ChatMessage = (message: Message) => {
    return html`
        <div class="message ${message.type}" data-id="${message.id}">
            <div class="message-header">
                <span class="message-sender">
                    ${message.type === 'user' ? '👤 You' : '🤖 Claude'}
                </span>
                <span class="message-time">
                    ${formatTime(message.timestamp)}
                </span>
                ${message.status === 'sending' ? html`
                    <span class="message-status">Sending...</span>
                ` : ''}
            </div>
            <div class="message-content">
                ${formatContent(message.content)}
            </div>
            <div class="message-actions">
                <button
                    class="btn-icon"
                    @click=${() => copyMessage(message.content)}
                    title="Copy"
                >
                    📋
                </button>
            </div>
        </div>
    `;
};

function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatContent(content: string) {
    // Handle markdown, code blocks, etc.
    // For now, just return the content as-is
    // In production, you'd want to use a markdown parser
    return html`${content}`;
}

function copyMessage(content: string) {
    navigator.clipboard.writeText(content).then(() => {
        console.log('Message copied to clipboard');
    });
}