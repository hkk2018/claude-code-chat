/**
 * VS Code Extension side notification handler
 * Handles badge updates and system notifications
 */

import * as vscode from 'vscode';
import * as path from 'path';

export class NotificationHandler {
    private statusBarItem: vscode.StatusBarItem;
    private badgeCount: number = 0;

    constructor() {
        // Create status bar item for badge display
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
    }

    /**
     * Update badge count on app icon (Windows taskbar / macOS dock)
     */
    public updateBadge(count?: number): void {
        this.badgeCount = count || 0;

        if (this.badgeCount > 0) {
            // Update status bar with badge count
            this.statusBarItem.text = `Claude Code (${this.badgeCount})`;
            this.statusBarItem.tooltip = `${this.badgeCount} notification(s) pending`;
            this.statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
            this.statusBarItem.show();

            // Try to update app icon badge (platform specific)
            this.updateAppIconBadge(this.badgeCount);

            // Flash the window to get attention (Windows)
            this.flashWindow();
        } else {
            this.clearBadge();
        }
    }

    /**
     * Clear badge from app icon
     */
    public clearBadge(): void {
        this.badgeCount = 0;
        this.statusBarItem.hide();
        this.updateAppIconBadge(0);
    }

    /**
     * Show system notification
     */
    public async showSystemNotification(
        title: string,
        message: string,
        type: 'info' | 'warning' | 'error' = 'info'
    ): Promise<void> {
        const action = 'Open Claude Code';

        let response: string | undefined;

        switch (type) {
            case 'error':
                response = await vscode.window.showErrorMessage(
                    `${title}: ${message}`,
                    action
                );
                break;
            case 'warning':
                response = await vscode.window.showWarningMessage(
                    `${title}: ${message}`,
                    action
                );
                break;
            default:
                response = await vscode.window.showInformationMessage(
                    `${title}: ${message}`,
                    action
                );
        }

        if (response === action) {
            // Focus on Claude Code panel
            vscode.commands.executeCommand('claude-code-chat.openChat');
        }
    }

    /**
     * Platform-specific app icon badge update
     */
    private updateAppIconBadge(count: number): void {
        // This would require native Node.js modules for each platform
        // For now, we'll use VS Code's built-in mechanisms

        if (process.platform === 'darwin') {
            // macOS: Would use node-mac-app-badge or electron APIs
            this.updateMacOSBadge(count);
        } else if (process.platform === 'win32') {
            // Windows: Would use node-windows or electron APIs
            this.updateWindowsBadge(count);
        } else if (process.platform === 'linux') {
            // Linux: Would use Unity API or desktop notifications
            this.updateLinuxBadge(count);
        }
    }

    /**
     * macOS specific badge update
     */
    private updateMacOSBadge(count: number): void {
        // In a full implementation, this would use:
        // - Electron's app.dock.setBadge() if running in Electron
        // - Or native Node.js bindings to macOS APIs

        // For VS Code extension, we're limited to what VS Code provides
        // The status bar item serves as our visual indicator
        console.log(`Would update macOS dock badge to: ${count}`);
    }

    /**
     * Windows specific badge update
     */
    private updateWindowsBadge(count: number): void {
        // In a full implementation, this would use:
        // - Electron's app.setBadgeCount() for Windows 10+
        // - Or Windows native APIs via Node.js bindings

        // For VS Code extension context
        console.log(`Would update Windows taskbar badge to: ${count}`);
    }

    /**
     * Linux specific badge update
     */
    private updateLinuxBadge(count: number): void {
        // In a full implementation, this would use:
        // - Unity Launcher API for Ubuntu
        // - Desktop Entry specification for other distros

        console.log(`Would update Linux badge to: ${count}`);
    }

    /**
     * Flash window to get user attention (Windows specific)
     */
    private flashWindow(): void {
        if (process.platform === 'win32') {
            // In a full implementation, this would use Windows API
            // to flash the taskbar button
            console.log('Would flash Windows taskbar');

            // As a fallback, we can focus and unfocus the window
            vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup');
        }
    }

    /**
     * Bounce dock icon (macOS specific)
     */
    private bounceDockIcon(): void {
        if (process.platform === 'darwin') {
            // In a full implementation, this would use:
            // NSApplication's requestUserAttention
            console.log('Would bounce macOS dock icon');
        }
    }

    /**
     * Handle permission request notification
     */
    public notifyPermissionRequest(toolName: string): void {
        this.updateBadge(1);
        this.showSystemNotification(
            'Permission Required',
            `Claude Code needs permission to use ${toolName}. Click to review.`,
            'warning'
        );

        // Platform specific attention getters
        if (process.platform === 'darwin') {
            this.bounceDockIcon();
        } else if (process.platform === 'win32') {
            this.flashWindow();
        }
    }

    /**
     * Dispose resources
     */
    public dispose(): void {
        this.statusBarItem.dispose();
    }
}

// Usage example in extension.ts:
/*
const notificationHandler = new NotificationHandler();

// In message handler:
case 'updateBadge':
    notificationHandler.updateBadge(message.data.count);
    break;
case 'clearBadge':
    notificationHandler.clearBadge();
    break;
case 'showNotification':
    notificationHandler.showSystemNotification(
        message.data.title,
        message.data.message,
        message.data.notificationType
    );
    break;
*/