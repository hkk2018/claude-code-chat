import { html } from 'lit';
import { updateSettings } from '../utils/vscode-api';

export const SettingsModal = () => {
    return html`
        <div id="settingsModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Claude Code Chat Settings</h3>
                    <button class="close-btn" @click=${hideSettingsModal}>✕</button>
                </div>
                <div class="modal-body">
                    <h4>WSL Configuration</h4>
                    <p style="font-size: 12px; color: var(--vscode-descriptionForeground);">
                        WSL integration allows you to run Claude Code from within Windows Subsystem for Linux.
                    </p>

                    <div class="settings-group">
                        <label>
                            <input
                                type="checkbox"
                                id="wsl-enabled"
                                @change=${handleSettingsChange}
                            />
                            Enable WSL Integration
                        </label>

                        <div id="wslOptions" style="margin-left: 24px; margin-top: 12px;">
                            <div class="form-group">
                                <label for="wsl-distro">WSL Distribution</label>
                                <input
                                    type="text"
                                    id="wsl-distro"
                                    placeholder="Ubuntu"
                                    @change=${handleSettingsChange}
                                />
                            </div>

                            <div class="form-group">
                                <label for="wsl-node-path">Node.js Path in WSL</label>
                                <input
                                    type="text"
                                    id="wsl-node-path"
                                    placeholder="/usr/bin/node"
                                    @change=${handleSettingsChange}
                                />
                                <small>Find your node installation path in WSL by running: <code>which node</code></small>
                            </div>

                            <div class="form-group">
                                <label for="wsl-claude-path">Claude Path in WSL</label>
                                <input
                                    type="text"
                                    id="wsl-claude-path"
                                    placeholder="/usr/local/bin/claude"
                                    @change=${handleSettingsChange}
                                />
                                <small>Find your claude installation path in WSL by running: <code>which claude</code></small>
                            </div>
                        </div>
                    </div>

                    <h4>Thinking Mode</h4>
                    <div class="form-group">
                        <label for="thinking-intensity">Thinking Intensity</label>
                        <select id="thinking-intensity" @change=${handleSettingsChange}>
                            <option value="think">Think</option>
                            <option value="think-hard">Think Hard</option>
                            <option value="think-harder">Think Harder</option>
                            <option value="ultrathink">Ultra Think</option>
                        </select>
                        <small>Higher levels provide more detailed reasoning but consume more tokens.</small>
                    </div>

                    <h4>Permissions</h4>
                    <div class="settings-group">
                        <label class="danger-setting">
                            <input
                                type="checkbox"
                                id="yolo-mode"
                                @change=${handleSettingsChange}
                            />
                            Enable YOLO Mode
                        </label>
                        <small class="warning-text">
                            ⚠️ Skip all permission checks. Use with caution as Claude can execute any command without asking.
                        </small>
                    </div>
                </div>
            </div>
        </div>
    `;
};

function hideSettingsModal() {
    const modal = document.querySelector('#settingsModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function handleSettingsChange() {
    const settings = {
        'wsl.enabled': (document.getElementById('wsl-enabled') as HTMLInputElement)?.checked,
        'wsl.distro': (document.getElementById('wsl-distro') as HTMLInputElement)?.value,
        'wsl.nodePath': (document.getElementById('wsl-node-path') as HTMLInputElement)?.value,
        'wsl.claudePath': (document.getElementById('wsl-claude-path') as HTMLInputElement)?.value,
        'thinking.intensity': (document.getElementById('thinking-intensity') as HTMLSelectElement)?.value,
        'permissions.yoloMode': (document.getElementById('yolo-mode') as HTMLInputElement)?.checked,
    };

    updateSettings(settings);
}