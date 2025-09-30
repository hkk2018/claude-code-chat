import { html } from 'lit';
import { Header } from './Header';
import { ChatContainer } from './ChatContainer';
import { InputArea } from './InputArea';
import { SettingsModal } from './SettingsModal';
import { MCPModal } from './MCPModal';

// Main App component
export const App = () => {
    return html`
        <div class="app-container">
            ${Header()}
            ${ChatContainer()}
            ${InputArea()}
            ${SettingsModal()}
            ${MCPModal()}
        </div>
    `;
};