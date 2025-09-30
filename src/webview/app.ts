import { html, render } from 'lit';
import { App } from './components/App';
import { vscodeApi } from './utils/vscode-api';
import mainStyles from './styles/main.css';

// Initialize styles
const styleElement = document.getElementById('app-styles');
if (styleElement) {
    styleElement.textContent = mainStyles;
}

// Initialize the application
const appContainer = document.getElementById('app');
if (appContainer) {
    render(App(), appContainer);
}

// Listen for messages from the extension
window.addEventListener('message', (event) => {
    const message = event.data;
    console.log('Received message:', message);

    // Handle different message types
    switch (message.type) {
        case 'response':
            handleResponse(message);
            break;
        case 'sessionInfo':
            updateSessionInfo(message);
            break;
        // Add more message handlers as needed
    }
});

function handleResponse(message: any) {
    // Update UI with response
    const appContainer = document.getElementById('app');
    if (appContainer) {
        // Re-render with new data
        render(App(), appContainer);
    }
}

function updateSessionInfo(message: any) {
    // Update session information
    console.log('Session info:', message.data);
}

// Export for use in components
export { vscodeApi };