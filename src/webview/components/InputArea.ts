import { html } from 'lit';
import { sendMessage } from '../utils/vscode-api';

export const InputArea = () => {
    return html`
        <div class="input-container" id="inputContainer">
            <div class="input-modes">
                <div class="mode-toggle">
                    <span @click=${togglePlanMode}>Plan First</span>
                    <div
                        class="mode-switch"
                        id="planModeSwitch"
                        @click=${togglePlanMode}
                    ></div>
                </div>
                <div class="mode-toggle">
                    <span id="thinkingModeLabel" @click=${toggleThinkingMode}>
                        Thinking Mode
                    </span>
                    <div
                        class="mode-switch"
                        id="thinkingModeSwitch"
                        @click=${toggleThinkingMode}
                    ></div>
                </div>
            </div>
            <div class="textarea-container">
                <div class="textarea-wrapper">
                    <textarea
                        class="input-field"
                        id="messageInput"
                        placeholder="Type your message to Claude Code..."
                        rows="1"
                        @keydown=${handleKeyDown}
                    ></textarea>
                    <div class="input-controls">
                        <div class="left-controls">
                            <button
                                class="model-selector"
                                id="modelSelector"
                                @click=${showModelSelector}
                                title="Select model"
                            >
                                <span id="selectedModel">Opus</span>
                                <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
                                    <path d="M1 2.5l3 3 3-3"></path>
                                </svg>
                            </button>
                            <button
                                class="tools-btn"
                                @click=${showMCPModal}
                                title="Configure MCP servers"
                            >
                                MCP
                                <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
                                    <path d="M1 2.5l3 3 3-3"></path>
                                </svg>
                            </button>
                        </div>
                        <div class="right-controls">
                            <button
                                class="slash-btn"
                                @click=${showSlashCommandsModal}
                                title="Slash commands"
                            >
                                /
                            </button>
                            <button
                                class="at-btn"
                                @click=${showFilePicker}
                                title="Reference files"
                            >
                                @
                            </button>
                            <button
                                class="image-btn"
                                id="imageBtn"
                                @click=${selectImage}
                                title="Attach images"
                            >
                                📎
                            </button>
                            <button
                                class="send-btn"
                                id="sendBtn"
                                @click=${handleSend}
                                title="Send message"
                            >
                                ➤
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
}

function handleSend() {
    const input = document.getElementById('messageInput') as HTMLTextAreaElement;
    if (input && input.value.trim()) {
        sendMessage(input.value);
        input.value = '';
    }
}

function togglePlanMode() {
    const switch_el = document.getElementById('planModeSwitch');
    if (switch_el) {
        switch_el.classList.toggle('active');
    }
}

function toggleThinkingMode() {
    const switch_el = document.getElementById('thinkingModeSwitch');
    if (switch_el) {
        switch_el.classList.toggle('active');
    }
}

function showModelSelector() {
    console.log('Show model selector');
    // TODO: Implement model selector modal
}

function showMCPModal() {
    const modal = document.querySelector('#mcpModal');
    if (modal) {
        modal.classList.add('show');
    }
}

function showSlashCommandsModal() {
    console.log('Show slash commands');
    // TODO: Implement slash commands modal
}

function showFilePicker() {
    console.log('Show file picker');
    // TODO: Implement file picker modal
}

function selectImage() {
    console.log('Select image');
    // TODO: Implement image selection
}