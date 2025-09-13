# 權限管理系統整合指南

## 問題概述

目前 Claude Code Chat 擴展存在權限管理系統衝突問題：

- **Claude Code Chat 擴展**：使用自己的 `permissions.json` 系統
- **Cursor**：使用 `.claude/settings.local.json` 系統
- 兩套系統獨立運作，沒有同步機制，導致權限衝突

## 當前架構分析

### 1. Claude Code Chat 權限系統

**位置**：`{VS Code 存儲路徑}/permission-requests/permissions.json`

**管理方式**：
- 通過 MCP (Model Context Protocol) 服務器
- 文件：`mcp-permissions.ts` 和 `mcp-permissions.js`
- 環境變量：`CLAUDE_PERMISSIONS_PATH`

**權限格式**：
```json
{
  "alwaysAllow": {
    "Bash": true,
    "read_file": ["*.md", "*.txt"],
    "write": false
  }
}
```

### 2. Cursor 權限系統

**位置**：`.claude/settings.local.json`

**權限格式**：
```json
{
  "permissions": {
    "allow": [
      "Bash(npm run compile:*)",
      "Bash(grep:*)",
      "Bash(sed:*)",
      "Bash(rg:*)",
      "Bash(npx tsc:*)"
    ],
    "deny": []
  },
  "enableAllProjectMcpServers": false
}
```

## 推薦解決方案

### 方案 1：統一權限管理（推薦）

修改 Claude Code Chat 擴展，讓它優先讀取 Cursor 的權限設定。

**優點**：
- 符合 SSOT (Single Source of Truth) 原則
- 以 Cursor 的權限設定為主要來源
- 避免維護兩套權限系統的複雜性

## 實現步驟

### 步驟 1：修改 MCP 權限服務器

**文件**：`claude-code-chat-permissions-mcp/mcp-permissions.ts`

**修改 `loadWorkspacePermissions()` 函數**：

```typescript
function loadWorkspacePermissions(): WorkspacePermissions {
  // 1. 首先嘗試讀取 Cursor 的權限設定
  const cursorPermissionsPath = path.join(process.cwd(), '.claude', 'settings.local.json');
  
  if (fs.existsSync(cursorPermissionsPath)) {
    try {
      const cursorContent = fs.readFileSync(cursorPermissionsPath, 'utf8');
      const cursorSettings = JSON.parse(cursorContent);
      
      if (cursorSettings.permissions) {
        // 轉換 Cursor 格式到 Claude Code Chat 格式
        const convertedPermissions = convertCursorPermissions(cursorSettings.permissions);
        console.log('Using Cursor permissions from .claude/settings.local.json');
        return convertedPermissions;
      }
    } catch (error) {
      console.error(`Error loading Cursor permissions: ${error}`);
    }
  }
  
  // 2. 如果沒有 Cursor 設定，使用原有的 permissions.json
  const permissionsPath = getWorkspacePermissionsPath();
  if (!permissionsPath || !fs.existsSync(permissionsPath)) {
    return { alwaysAllow: {} };
  }

  try {
    const content = fs.readFileSync(permissionsPath, 'utf8');
    console.log('Using Claude Code Chat permissions from permissions.json');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error loading workspace permissions: ${error}`);
    return { alwaysAllow: {} };
  }
}
```

### 步驟 2：添加權限格式轉換函數

**在 `mcp-permissions.ts` 中添加**：

```typescript
function convertCursorPermissions(cursorPermissions: any): WorkspacePermissions {
  const alwaysAllow: { [toolName: string]: boolean | string[] } = {};
  
  // 處理 allow 列表
  if (cursorPermissions.allow && Array.isArray(cursorPermissions.allow)) {
    cursorPermissions.allow.forEach((permission: string) => {
      // 解析格式：ToolName(command:pattern)
      const match = permission.match(/^(\w+)\((.*)\)$/);
      if (match) {
        const toolName = match[1];
        const commandPattern = match[2];
        
        if (commandPattern === '*') {
          alwaysAllow[toolName] = true;
        } else if (commandPattern.includes('*')) {
          // 處理模式匹配
          const patterns = commandPattern.split(',').map(p => p.trim());
          alwaysAllow[toolName] = patterns;
        } else {
          // 具體命令
          alwaysAllow[toolName] = [commandPattern];
        }
      } else {
        // 簡單工具名稱
        alwaysAllow[permission] = true;
      }
    });
  }
  
  // 處理 deny 列表（目前 Cursor 格式不支援，但預留擴展性）
  if (cursorPermissions.deny && Array.isArray(cursorPermissions.deny)) {
    // 可以根據需要實現 deny 邏輯
    console.log('Deny permissions detected but not yet implemented');
  }
  
  return { alwaysAllow };
}
```

### 步驟 3：更新權限檢查邏輯

**修改 `isAlwaysAllowed()` 函數**：

```typescript
function isAlwaysAllowed(toolName: string, input: any): boolean {
  const permissions = loadWorkspacePermissions();
  const toolPermission = permissions.alwaysAllow[toolName];

  if (!toolPermission) return false;

  // 如果它為 true，總是允許
  if (toolPermission === true) return true;

  // 如果是陣列，檢查特定命令（主要用於 Bash）
  if (Array.isArray(toolPermission)) {
    if (toolName === 'Bash' && input.command) {
      const command = input.command.trim();
      return toolPermission.some(allowedCmd => {
        // 支援精確匹配或模式匹配
        if (allowedCmd.includes('*')) {
          // 處理像 "npm i *" 這樣的模式，匹配 "npm i" 和 "npm i something"
          const baseCommand = allowedCmd.replace(' *', '');
          if (command === baseCommand) {
            return true; // 基礎命令的精確匹配
          }
          // 帶參數命令的模式匹配
          const pattern = allowedCmd.replace(/\*/g, '.*');
          return new RegExp(`^${pattern}$`).test(command);
        }
        return command.startsWith(allowedCmd);
      });
    }
    
    // 處理其他工具的參數匹配
    if (input && typeof input === 'object') {
      return toolPermission.some(pattern => {
        // 根據工具類型實現不同的匹配邏輯
        return matchToolInput(input, pattern);
      });
    }
  }

  return false;
}

function matchToolInput(input: any, pattern: string): boolean {
  // 根據不同工具實現匹配邏輯
  // 例如：read_file 工具可以匹配文件路徑模式
  if (input.target_file && pattern.includes('*')) {
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    return regex.test(input.target_file);
  }
  
  return false;
}
```

### 步驟 4：添加設定同步功能

**在 `extension.ts` 中添加**：

```typescript
// 添加命令來同步權限設定
vscode.commands.registerCommand('claude-code-chat.syncPermissions', async () => {
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  if (!workspaceRoot) {
    vscode.window.showErrorMessage('No workspace folder found');
    return;
  }
  
  const cursorSettingsPath = path.join(workspaceRoot, '.claude', 'settings.local.json');
  const permissionsPath = path.join(this._permissionRequestsPath || '', 'permissions.json');
  
  if (fs.existsSync(cursorSettingsPath)) {
    try {
      const cursorContent = fs.readFileSync(cursorSettingsPath, 'utf8');
      const cursorSettings = JSON.parse(cursorContent);
      
      if (cursorSettings.permissions) {
        // 轉換並保存到 permissions.json
        const convertedPermissions = convertCursorPermissions(cursorSettings.permissions);
        fs.writeFileSync(permissionsPath, JSON.stringify(convertedPermissions, null, 2));
        
        vscode.window.showInformationMessage('權限設定已同步');
      }
    } catch (error) {
      vscode.window.showErrorMessage(`同步權限設定失敗: ${error}`);
    }
  }
});
```

## 測試步驟

### 1. 基本功能測試

1. 確保 `.claude/settings.local.json` 存在並包含權限設定
2. 重啟 VS Code 和 Claude Code Chat 擴展
3. 嘗試執行允許的命令，確認權限檢查正常
4. 嘗試執行未允許的命令，確認被正確拒絕

### 2. 權限格式測試

測試不同的權限格式：

```json
{
  "permissions": {
    "allow": [
      "Bash(npm run compile:*)",
      "Bash(grep:*)",
      "read_file",
      "write(*.md)"
    ],
    "deny": []
  }
}
```

### 3. 回退機制測試

1. 暫時移除 `.claude/settings.local.json`
2. 確認系統回退到使用 `permissions.json`
3. 恢復 Cursor 設定，確認重新使用 Cursor 權限

## 替代方案

### 方案 2：建立同步機制

如果不想修改核心邏輯，可以建立一個同步工具：

```typescript
// 創建同步腳本
function syncPermissions() {
  const cursorPath = '.claude/settings.local.json';
  const permissionsPath = 'permission-requests/permissions.json';
  
  // 讀取 Cursor 設定
  // 轉換格式
  // 寫入 permissions.json
}
```

### 方案 3：使用 YOLO 模式

在 VS Code 設定中啟用：

```json
{
  "claudeCodeChat.permissions.yoloMode": true
}
```

這會跳過所有權限檢查。

## 注意事項

1. **向後相容性**：確保修改不會破壞現有的 `permissions.json` 功能
2. **錯誤處理**：添加適當的錯誤處理和日誌記錄
3. **性能考慮**：權限檢查應該快速，避免頻繁文件讀取
4. **文檔更新**：更新相關文檔說明新的權限管理方式

## 後續改進

1. **UI 整合**：在 VS Code 設定界面中添加權限管理選項
2. **實時同步**：監聽 `.claude/settings.local.json` 變化並自動同步
3. **權限預覽**：提供權限設定的預覽和驗證功能
4. **衝突解決**：當兩個系統設定衝突時提供解決建議

## 總結

通過實施這個解決方案，可以：

- 統一權限管理，以 Cursor 設定為主要來源
- 保持向後相容性
- 提供靈活的回退機制
- 簡化權限維護工作

這個修改將解決權限管理系統衝突問題，讓開發者能夠更好地控制 AI 工具的使用權限。
