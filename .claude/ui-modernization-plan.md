# UI 現代化改造計劃

## 目標
將當前的字串模板架構改造為現代化、可維護的 UI 架構

## 推薦技術棧
- **UI 組件庫**: @vscode/webview-ui-toolkit
- **模板引擎**: lit-html
- **構建工具**: esbuild (快速、簡單)
- **開發語言**: TypeScript

## 檔案結構重組
```
src/
├── webview/
│   ├── index.html           # 基礎 HTML 框架
│   ├── app.ts               # 主應用入口
│   ├── components/          # UI 組件
│   │   ├── ChatMessage.ts
│   │   ├── SettingsModal.ts
│   │   ├── MCPModal.ts
│   │   └── FilePickerModal.ts
│   ├── styles/              # 樣式檔案
│   │   ├── main.css
│   │   └── components.css
│   └── utils/               # 工具函數
│       └── vscode-api.ts
└── extension.ts             # VS Code 擴展主檔案
```

## 改造步驟

### Phase 1: 基礎設置
1. 安裝必要依賴
   ```bash
   npm install @vscode/webview-ui-toolkit lit-html esbuild
   ```

2. 設置 esbuild 構建配置

3. 創建基礎 HTML 模板檔案

### Phase 2: 組件遷移
1. **ChatMessage 組件**
   ```typescript
   import { html } from 'lit-html';

   export const ChatMessage = (message) => html`
     <vscode-panel class="message ${message.type}">
       <div class="message-header">
         ${message.sender}
       </div>
       <div class="message-content">
         ${message.content}
       </div>
     </vscode-panel>
   `;
   ```

2. **MCP Modal 組件**
   ```typescript
   import { html } from 'lit-html';

   export const MCPModal = (servers, onAdd, onRemove) => html`
     <vscode-panels>
       <vscode-panel-tab>Servers</vscode-panel-tab>
       <vscode-panel-view>
         ${servers.map(server => html`
           <div class="server-item">
             <span>${server.name}</span>
             <vscode-button @click=${() => onRemove(server)}>
               Remove
             </vscode-button>
           </div>
         `)}
       </vscode-panel-view>
     </vscode-panels>
   `;
   ```

### Phase 3: 狀態管理
使用簡單的發佈-訂閱模式：
```typescript
class Store {
  private state = {};
  private listeners = [];

  setState(update) {
    this.state = { ...this.state, ...update };
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
  }

  notify() {
    this.listeners.forEach(l => l(this.state));
  }
}
```

### Phase 4: VS Code API 整合
```typescript
// vscode-api.ts
export const vscode = acquireVsCodeApi();

export const postMessage = (type: string, data: any) => {
  vscode.postMessage({ type, data });
};

export const onMessage = (handler: (message: any) => void) => {
  window.addEventListener('message', event => {
    handler(event.data);
  });
};
```

## 優勢
1. **開發體驗提升**
   - 語法高亮和自動補全
   - 類型檢查
   - 組件化開發

2. **維護性改善**
   - 清晰的檔案結構
   - 可重用組件
   - 關注點分離

3. **效能優化**
   - 虛擬 DOM 差異更新
   - 更小的 bundle size
   - 更快的構建速度

## 預估工時
- Phase 1: 2 小時（環境設置）
- Phase 2: 4 小時（組件遷移）
- Phase 3: 2 小時（狀態管理）
- Phase 4: 2 小時（整合測試）
- 總計: 約 10 小時

## 風險評估
- 低風險：漸進式改造，保持向後兼容
- 中風險：需要學習新工具（lit-html）
- 可緩解：分階段實施，每階段測試

---
*建立日期：2025-09-29*