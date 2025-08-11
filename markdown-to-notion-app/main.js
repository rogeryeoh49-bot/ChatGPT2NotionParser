const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// 创建主窗口
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  // 加载HTML文件
  mainWindow.loadFile('index.html');

  // 窗口准备好后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 窗口关闭时的处理
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 开发模式下打开开发者工具
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

// 应用准备就绪
app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

// 所有窗口关闭时退出应用（macOS除外）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 处理文件选择
ipcMain.handle('select-markdown-files', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择Markdown文件',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Markdown Files', extensions: ['md', 'markdown'] },
        { name: 'Text Files', extensions: ['txt'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });

    if (!result.canceled && result.filePaths.length > 0) {
      // 读取文件内容
      const files = [];
      for (const filePath of result.filePaths) {
        try {
          const content = fs.readFileSync(filePath, 'utf8');
          const fileName = path.basename(filePath);
          files.push({
            name: fileName,
            path: filePath,
            content: content
          });
        } catch (error) {
          console.error(`读取文件失败: ${filePath}`, error);
        }
      }
      return { success: true, files };
    }
    
    return { success: false, files: [] };
  } catch (error) {
    console.error('文件选择失败:', error);
    return { success: false, error: error.message };
  }
});

// 处理文件夹选择
ipcMain.handle('select-markdown-folder', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择包含Markdown文件的文件夹',
      properties: ['openDirectory']
    });

    if (!result.canceled && result.filePaths.length > 0) {
      const folderPath = result.filePaths[0];
      const files = [];
      
      // 递归遍历文件夹
      function traverseDirectory(dirPath) {
        const items = fs.readdirSync(dirPath);
        
        for (const item of items) {
          const itemPath = path.join(dirPath, item);
          const stat = fs.statSync(itemPath);
          
          if (stat.isDirectory()) {
            // 递归遍历子文件夹
            traverseDirectory(itemPath);
          } else if (stat.isFile()) {
            // 检查是否为Markdown文件
            const ext = path.extname(item).toLowerCase();
            if (['.md', '.markdown', '.txt'].includes(ext)) {
              try {
                const content = fs.readFileSync(itemPath, 'utf8');
                const fileName = path.basename(itemPath);
                const relativePath = path.relative(folderPath, itemPath);
                files.push({
                  name: fileName,
                  path: itemPath,
                  relativePath: relativePath,
                  content: content
                });
              } catch (error) {
                console.error(`读取文件失败: ${itemPath}`, error);
              }
            }
          }
        }
      }
      
      traverseDirectory(folderPath);
      return { success: true, files, folderPath };
    }
    
    return { success: false, files: [] };
  } catch (error) {
    console.error('文件夹选择失败:', error);
    return { success: false, error: error.message };
  }
});

// 处理错误对话框
ipcMain.handle('show-error-dialog', async (event, title, content) => {
  await dialog.showErrorBox(title, content);
});

// 处理信息对话框
ipcMain.handle('show-info-dialog', async (event, title, content) => {
  await dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: title,
    message: content,
    buttons: ['确定']
  });
});

// 处理成功对话框
ipcMain.handle('show-success-dialog', async (event, title, content) => {
  await dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: title,
    message: content,
    buttons: ['确定']
  });
});