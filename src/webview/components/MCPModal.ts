import { html } from 'lit';
import { loadMCPServers, updateMCPServers } from '../utils/vscode-api';

interface MCPServer {
    name: string;
    type: 'stdio' | 'http' | 'sse';
    command?: string;
    args?: string[];
    url?: string;
    env?: Record<string, string>;
}

export const MCPModal = () => {
    return html`
        <div id="mcpModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>MCP Servers</h3>
                    <button class="close-btn" @click=${hideMCPModal}>✕</button>
                </div>
                <div class="modal-body">
                    <div class="mcp-servers-list" id="mcpServersList">
                        <!-- Servers will be loaded dynamically -->
                    </div>

                    <div class="mcp-add-server">
                        <button
                            class="btn outlined"
                            @click=${showAddServerForm}
                            id="addServerBtn"
                        >
                            + Add MCP Server
                        </button>
                    </div>

                    ${PopularServers()}

                    <div class="mcp-add-form" id="addServerForm" style="display: none;">
                        ${AddServerForm()}
                    </div>
                </div>
            </div>
        </div>
    `;
};

const PopularServers = () => html`
    <div class="mcp-popular-servers" id="popularServers">
        <h4>Popular MCP Servers</h4>
        <div class="popular-servers-grid">
            <div
                class="popular-server-item"
                @click=${() => addPopularServer('sequential-thinking', {
                    type: 'stdio',
                    command: 'npx',
                    args: ['-y', '@modelcontextprotocol/server-sequential-thinking']
                })}
            >
                <div class="popular-server-icon">🔗</div>
                <div class="popular-server-info">
                    <div class="popular-server-name">Sequential Thinking</div>
                    <div class="popular-server-desc">Step-by-step reasoning capabilities</div>
                </div>
            </div>

            <div
                class="popular-server-item"
                @click=${() => addPopularServer('memory', {
                    type: 'stdio',
                    command: 'npx',
                    args: ['-y', '@modelcontextprotocol/server-memory']
                })}
            >
                <div class="popular-server-icon">🧠</div>
                <div class="popular-server-info">
                    <div class="popular-server-name">Memory</div>
                    <div class="popular-server-desc">Knowledge graph storage</div>
                </div>
            </div>

            <div
                class="popular-server-item"
                @click=${() => addPopularServer('filesystem', {
                    type: 'stdio',
                    command: 'npx',
                    args: ['-y', '@modelcontextprotocol/server-filesystem']
                })}
            >
                <div class="popular-server-icon">📁</div>
                <div class="popular-server-info">
                    <div class="popular-server-name">Filesystem</div>
                    <div class="popular-server-desc">File operations & management</div>
                </div>
            </div>
        </div>
    </div>
`;

const AddServerForm = () => html`
    <div class="form-group">
        <label for="serverName">Server Name:</label>
        <input type="text" id="serverName" placeholder="my-server" required />
    </div>
    <div class="form-group">
        <label for="serverType">Server Type:</label>
        <select id="serverType" @change=${updateServerForm}>
            <option value="http">HTTP</option>
            <option value="sse">SSE</option>
            <option value="stdio">stdio</option>
        </select>
    </div>
    <div class="form-group" id="commandGroup" style="display: none;">
        <label for="serverCommand">Command:</label>
        <input type="text" id="serverCommand" placeholder="/path/to/server" />
    </div>
    <div class="form-group" id="urlGroup">
        <label for="serverUrl">URL:</label>
        <input type="text" id="serverUrl" placeholder="https://example.com/mcp" />
    </div>
    <div class="form-group" id="argsGroup" style="display: none;">
        <label for="serverArgs">Arguments (one per line):</label>
        <textarea id="serverArgs" placeholder="--api-key\nabc123" rows="3"></textarea>
    </div>
    <div class="form-group" id="envGroup" style="display: none;">
        <label for="serverEnv">Environment Variables (KEY=value, one per line):</label>
        <textarea id="serverEnv" placeholder="API_KEY=123\nCACHE_DIR=/tmp" rows="3"></textarea>
    </div>
    <div class="form-buttons">
        <button class="btn" @click=${saveMCPServer}>Add Server</button>
        <button class="btn outlined" @click=${hideAddServerForm}>Cancel</button>
    </div>
`;

function hideMCPModal() {
    const modal = document.querySelector('#mcpModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function showAddServerForm() {
    const form = document.getElementById('addServerForm');
    const btn = document.getElementById('addServerBtn');
    if (form) {
        form.style.display = 'block';
    }
    if (btn) {
        btn.style.display = 'none';
    }
}

function hideAddServerForm() {
    const form = document.getElementById('addServerForm');
    const btn = document.getElementById('addServerBtn');
    if (form) {
        form.style.display = 'none';
    }
    if (btn) {
        btn.style.display = 'block';
    }
}

function updateServerForm() {
    const serverType = (document.getElementById('serverType') as HTMLSelectElement)?.value;
    const commandGroup = document.getElementById('commandGroup');
    const urlGroup = document.getElementById('urlGroup');
    const argsGroup = document.getElementById('argsGroup');
    const envGroup = document.getElementById('envGroup');

    if (serverType === 'stdio') {
        commandGroup?.style.setProperty('display', 'block');
        urlGroup?.style.setProperty('display', 'none');
        argsGroup?.style.setProperty('display', 'block');
        envGroup?.style.setProperty('display', 'block');
    } else {
        commandGroup?.style.setProperty('display', 'none');
        urlGroup?.style.setProperty('display', 'block');
        argsGroup?.style.setProperty('display', 'none');
        envGroup?.style.setProperty('display', 'none');
    }
}

function addPopularServer(name: string, config: any) {
    console.log('Adding popular server:', name, config);
    // TODO: Implement adding popular server
}

function saveMCPServer() {
    const name = (document.getElementById('serverName') as HTMLInputElement)?.value;
    const type = (document.getElementById('serverType') as HTMLSelectElement)?.value;
    const command = (document.getElementById('serverCommand') as HTMLInputElement)?.value;
    const url = (document.getElementById('serverUrl') as HTMLInputElement)?.value;
    const args = (document.getElementById('serverArgs') as HTMLTextAreaElement)?.value;
    const env = (document.getElementById('serverEnv') as HTMLTextAreaElement)?.value;

    const server: MCPServer = {
        name,
        type: type as 'stdio' | 'http' | 'sse',
    };

    if (type === 'stdio') {
        server.command = command;
        server.args = args ? args.split('\n').filter(a => a.trim()) : [];
        if (env) {
            server.env = {};
            env.split('\n').forEach(line => {
                const [key, value] = line.split('=');
                if (key && value) {
                    server.env![key.trim()] = value.trim();
                }
            });
        }
    } else {
        server.url = url;
    }

    console.log('Saving MCP server:', server);
    // TODO: Send to extension to save
    hideAddServerForm();
}