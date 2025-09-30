import { html } from 'lit';
import { newSession } from '../utils/vscode-api';

export const Header = () => {
    return html`
        <div class="header">
            <div style="display: flex; align-items: center;">
                <h2>Claude Code Chat</h2>
            </div>
            <div style="display: flex; gap: 8px; align-items: center;">
                <div id="sessionStatus" class="session-status" style="display: none;">
                    No session
                </div>
                <button
                    class="btn outlined"
                    id="settingsBtn"
                    @click=${() => toggleSettings()}
                    title="Settings"
                >
                    ⚙️
                </button>
                <button
                    class="btn outlined"
                    id="historyBtn"
                    @click=${() => toggleConversationHistory()}
                >
                    📚 History
                </button>
                <button
                    class="btn primary"
                    id="newSessionBtn"
                    @click=${() => newSession()}
                >
                    New Chat
                </button>
            </div>
        </div>
    `;
};

function toggleSettings() {
    const modal = document.querySelector('#settingsModal');
    if (modal) {
        modal.classList.toggle('show');
    }
}

function toggleConversationHistory() {
    const history = document.querySelector('#conversationHistory');
    if (history) {
        const display = history.style.display;
        history.style.display = display === 'none' ? 'block' : 'none';
    }
}