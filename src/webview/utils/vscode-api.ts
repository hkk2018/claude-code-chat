// VS Code API utilities

// Declare the VS Code API type
declare const acquireVsCodeApi: () => {
    postMessage: (message: any) => void;
    getState: () => any;
    setState: (state: any) => void;
};

// Get the VS Code API
export const vscodeApi = typeof acquireVsCodeApi !== 'undefined'
    ? acquireVsCodeApi()
    : {
        // Mock for development
        postMessage: (message: any) => console.log('Mock postMessage:', message),
        getState: () => ({}),
        setState: (state: any) => console.log('Mock setState:', state),
    };

// Helper functions
export function postMessage(type: string, data?: any) {
    vscodeApi.postMessage({ type, data });
}

export function sendMessage(message: string) {
    postMessage('sendMessage', { message });
}

export function loadConversation(filename: string) {
    postMessage('loadConversation', { filename });
}

export function newSession() {
    postMessage('newSession');
}

export function stopGeneration() {
    postMessage('stop');
}

export function toggleSettings() {
    postMessage('toggleSettings');
}

export function updateSettings(settings: any) {
    postMessage('updateSettings', settings);
}

export function openFile(filePath: string) {
    postMessage('openFile', { filePath });
}

export function createImageFile(imageData: string, imageType: string) {
    postMessage('createImageFile', { imageData, imageType });
}

export function permissionResponse(id: string, approved: boolean, alwaysAllow?: boolean) {
    postMessage('permissionResponse', { id, approved, alwaysAllow });
}

export function getPermissions() {
    postMessage('getPermissions');
}

export function removePermission(toolName: string, command: string | null) {
    postMessage('removePermission', { toolName, command });
}

export function addPermission(toolName: string, command: string | null) {
    postMessage('addPermission', { toolName, command });
}

export function loadMCPServers() {
    postMessage('loadMCPServers');
}

export function updateMCPServers(servers: any) {
    postMessage('updateMCPServers', { servers });
}

export function enableYoloMode() {
    postMessage('enableYoloMode');
}