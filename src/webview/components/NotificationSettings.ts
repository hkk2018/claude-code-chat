import { html } from 'lit';
import { notificationManager } from '../utils/notification';

export const NotificationSettings = () => {
    return html`
        <div class="notification-settings">
            <h4>Notification Preferences</h4>

            <div class="settings-group">
                <label class="setting-item">
                    <input
                        type="checkbox"
                        id="sound-enabled"
                        checked
                        @change=${handleSoundToggle}
                    />
                    <span>Enable sound notifications</span>
                </label>

                <div class="volume-control" id="volumeControl">
                    <label for="sound-volume">Volume:</label>
                    <input
                        type="range"
                        id="sound-volume"
                        min="0"
                        max="100"
                        value="50"
                        @input=${handleVolumeChange}
                    />
                    <span id="volumeValue">50%</span>
                </div>
            </div>

            <div class="settings-group">
                <label class="setting-item">
                    <input
                        type="checkbox"
                        id="badge-enabled"
                        checked
                        @change=${handleBadgeToggle}
                    />
                    <span>Show app icon badges</span>
                </label>
                <small>Shows notification count on taskbar/dock icon</small>
            </div>

            <div class="settings-group">
                <label class="setting-item">
                    <input
                        type="checkbox"
                        id="system-notification-enabled"
                        checked
                        @change=${handleSystemNotificationToggle}
                    />
                    <span>Show system notifications</span>
                </label>
                <small>VS Code toast notifications</small>
            </div>

            <div class="settings-group">
                <h5>Notification Triggers</h5>
                <label class="setting-item">
                    <input
                        type="checkbox"
                        id="notify-permission"
                        checked
                        @change=${handleTriggerChange}
                    />
                    <span>Permission requests</span>
                </label>
                <label class="setting-item">
                    <input
                        type="checkbox"
                        id="notify-task-complete"
                        checked
                        @change=${handleTriggerChange}
                    />
                    <span>Task completion</span>
                </label>
                <label class="setting-item">
                    <input
                        type="checkbox"
                        id="notify-errors"
                        checked
                        @change=${handleTriggerChange}
                    />
                    <span>Errors and warnings</span>
                </label>
            </div>

            <div class="settings-group">
                <button
                    class="btn outlined"
                    @click=${testNotifications}
                >
                    Test Notifications
                </button>
            </div>
        </div>

        <style>
            .notification-settings {
                padding: 16px 0;
            }

            .notification-settings h4 {
                margin: 0 0 16px 0;
                font-size: 14px;
                font-weight: 600;
            }

            .notification-settings h5 {
                margin: 12px 0 8px 0;
                font-size: 12px;
                font-weight: 600;
                color: var(--vscode-descriptionForeground);
            }

            .settings-group {
                margin-bottom: 16px;
            }

            .setting-item {
                display: flex;
                align-items: center;
                margin-bottom: 8px;
                cursor: pointer;
            }

            .setting-item input[type="checkbox"] {
                margin-right: 8px;
            }

            .volume-control {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-left: 24px;
                margin-top: 8px;
            }

            .volume-control input[type="range"] {
                flex: 1;
                max-width: 200px;
            }

            .notification-settings small {
                display: block;
                margin-left: 24px;
                margin-top: 4px;
                font-size: 11px;
                color: var(--vscode-descriptionForeground);
            }
        </style>
    `;
};

function handleSoundToggle(e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    notificationManager.updateSettings({ soundEnabled: checked });

    // Show/hide volume control
    const volumeControl = document.getElementById('volumeControl');
    if (volumeControl) {
        volumeControl.style.display = checked ? 'flex' : 'none';
    }
}

function handleVolumeChange(e: Event) {
    const volume = parseInt((e.target as HTMLInputElement).value) / 100;
    notificationManager.updateSettings({ soundVolume: volume });

    // Update volume display
    const volumeValue = document.getElementById('volumeValue');
    if (volumeValue) {
        volumeValue.textContent = `${Math.round(volume * 100)}%`;
    }
}

function handleBadgeToggle(e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    notificationManager.updateSettings({ badgeEnabled: checked });
}

function handleSystemNotificationToggle(e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    notificationManager.updateSettings({ systemNotificationEnabled: checked });
}

function handleTriggerChange(e: Event) {
    // This would update specific trigger settings
    const target = e.target as HTMLInputElement;
    const trigger = target.id.replace('notify-', '');
    const checked = target.checked;

    console.log(`Trigger ${trigger} set to ${checked}`);
    // Update trigger settings in notification manager
}

function testNotifications() {
    notificationManager.testNotifications();
}