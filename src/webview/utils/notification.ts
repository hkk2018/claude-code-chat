/**
 * Notification System for Claude Code Chat
 * Provides audio alerts and visual notifications
 */

import { vscodeApi } from './vscode-api';

// Audio notification types
export enum SoundType {
    PERMISSION_REQUEST = 'permission',
    TASK_COMPLETE = 'complete',
    ERROR = 'error',
    MESSAGE = 'message'
}

// Sound file URLs (can be base64 encoded data URLs or file paths)
const SOUNDS: Record<SoundType, string> = {
    [SoundType.PERMISSION_REQUEST]: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE...', // Placeholder
    [SoundType.TASK_COMPLETE]: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE...',
    [SoundType.ERROR]: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE...',
    [SoundType.MESSAGE]: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE...'
};

// Notification settings
interface NotificationSettings {
    soundEnabled: boolean;
    soundVolume: number;
    badgeEnabled: boolean;
    systemNotificationEnabled: boolean;
}

class NotificationManager {
    private settings: NotificationSettings;
    private audioContext?: AudioContext;
    private audioCache: Map<SoundType, AudioBuffer> = new Map();

    constructor() {
        this.settings = this.loadSettings();
        this.initAudioContext();
    }

    private loadSettings(): NotificationSettings {
        const stored = vscodeApi.getState()?.notificationSettings;
        return stored || {
            soundEnabled: true,
            soundVolume: 0.5,
            badgeEnabled: true,
            systemNotificationEnabled: true
        };
    }

    private initAudioContext() {
        if (typeof window !== 'undefined' && window.AudioContext) {
            this.audioContext = new AudioContext();
        }
    }

    /**
     * Play a notification sound
     */
    public async playSound(type: SoundType): Promise<void> {
        if (!this.settings.soundEnabled || !this.audioContext) {
            return;
        }

        try {
            // Check cache first
            let buffer = this.audioCache.get(type);

            if (!buffer) {
                // Load and decode audio
                const response = await fetch(SOUNDS[type]);
                const arrayBuffer = await response.arrayBuffer();
                buffer = await this.audioContext.decodeAudioData(arrayBuffer);
                this.audioCache.set(type, buffer);
            }

            // Create and play audio
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();

            source.buffer = buffer;
            gainNode.gain.value = this.settings.soundVolume;

            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            source.start(0);
        } catch (error) {
            console.error('Failed to play sound:', error);
        }
    }

    /**
     * Show app badge notification
     */
    public showBadge(count?: number): void {
        if (!this.settings.badgeEnabled) {
            return;
        }

        // Send message to extension to update badge
        vscodeApi.postMessage({
            type: 'updateBadge',
            data: { count }
        });
    }

    /**
     * Clear app badge
     */
    public clearBadge(): void {
        vscodeApi.postMessage({
            type: 'clearBadge'
        });
    }

    /**
     * Show system notification
     */
    public showSystemNotification(title: string, message: string, type: 'info' | 'warning' | 'error' = 'info'): void {
        if (!this.settings.systemNotificationEnabled) {
            return;
        }

        vscodeApi.postMessage({
            type: 'showNotification',
            data: { title, message, notificationType: type }
        });
    }

    /**
     * Show permission request notification with sound and badge
     */
    public notifyPermissionRequest(toolName: string): void {
        this.playSound(SoundType.PERMISSION_REQUEST);
        this.showBadge(1);
        this.showSystemNotification(
            'Permission Required',
            `Claude Code needs permission to use ${toolName}`,
            'warning'
        );
    }

    /**
     * Show task completion notification
     */
    public notifyTaskComplete(taskName?: string): void {
        this.playSound(SoundType.TASK_COMPLETE);
        this.clearBadge();
        this.showSystemNotification(
            'Task Complete',
            taskName ? `${taskName} has finished` : 'Task has been completed',
            'info'
        );
    }

    /**
     * Show error notification
     */
    public notifyError(error: string): void {
        this.playSound(SoundType.ERROR);
        this.showBadge(1);
        this.showSystemNotification(
            'Error',
            error,
            'error'
        );
    }

    /**
     * Update notification settings
     */
    public updateSettings(settings: Partial<NotificationSettings>): void {
        this.settings = { ...this.settings, ...settings };
        vscodeApi.setState({
            ...vscodeApi.getState(),
            notificationSettings: this.settings
        });
    }

    /**
     * Test notification system
     */
    public async testNotifications(): Promise<void> {
        console.log('Testing notification system...');

        // Test sounds
        await this.playSound(SoundType.PERMISSION_REQUEST);
        await new Promise(resolve => setTimeout(resolve, 1000));

        await this.playSound(SoundType.TASK_COMPLETE);
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Test badge
        this.showBadge(3);
        await new Promise(resolve => setTimeout(resolve, 2000));
        this.clearBadge();

        // Test system notification
        this.showSystemNotification('Test', 'Notification system is working!', 'info');
    }
}

// Export singleton instance
export const notificationManager = new NotificationManager();