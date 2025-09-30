import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function getWebviewContent(
    webviewView: vscode.WebviewView,
    extensionUri: vscode.Uri
): string {
    const webview = webviewView.webview;

    // Load the HTML template
    const htmlPath = path.join(extensionUri.fsPath, 'src', 'webview', 'index.html');
    let html = fs.readFileSync(htmlPath, 'utf-8');

    // Get paths to resources
    const scriptUri = webview.asWebviewUri(
        vscode.Uri.joinPath(extensionUri, 'out', 'webview', 'app.js')
    );

    const styleUri = webview.asWebviewUri(
        vscode.Uri.joinPath(extensionUri, 'src', 'webview', 'styles', 'main.css')
    );

    // Replace placeholders in HTML
    html = html.replace('./app.js', scriptUri.toString());

    // Add VS Code styles
    const vscodeStyles = `
        <style>
            :root {
                --vscode-font-family: ${getComputedStyle(document.documentElement).getPropertyValue('--vscode-font-family') || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif'};
                --vscode-editor-background: var(--vscode-editor-background);
                --vscode-editor-foreground: var(--vscode-editor-foreground);
                --vscode-panel-background: var(--vscode-panel-background);
                --vscode-panel-border: var(--vscode-panel-border);
                --vscode-button-background: var(--vscode-button-background);
                --vscode-button-foreground: var(--vscode-button-foreground);
                --vscode-button-hoverBackground: var(--vscode-button-hoverBackground);
                --vscode-input-background: var(--vscode-input-background);
                --vscode-input-foreground: var(--vscode-input-foreground);
                --vscode-input-border: var(--vscode-input-border);
                --vscode-focusBorder: var(--vscode-focusBorder);
                --vscode-foreground: var(--vscode-foreground);
                --vscode-descriptionForeground: var(--vscode-descriptionForeground);
                --vscode-errorForeground: var(--vscode-errorForeground);
            }
        </style>
    `;

    // Insert VS Code styles into the HTML
    html = html.replace('<style id="vscode-styles"></style>', `<style id="vscode-styles">${vscodeStyles}</style>`);

    // Load and insert main styles
    const mainStyles = fs.readFileSync(
        path.join(extensionUri.fsPath, 'src', 'webview', 'styles', 'main.css'),
        'utf-8'
    );
    html = html.replace('<style id="app-styles"></style>', `<style id="app-styles">${mainStyles}</style>`);

    return html;
}