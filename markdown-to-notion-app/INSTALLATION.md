# Markdown to Notion - 安装指南

## 下载和安装

### 选择合适的版本

根据您的Mac型号选择对应的安装包：

- **Intel Mac用户**: 下载 `Markdown to Notion-1.1.0.dmg` (97MB)
- **Apple Silicon Mac用户** (M1/M2/M3): 下载 `Markdown to Notion-1.1.0-arm64.dmg` (96MB)

> 💡 **如何确定您的Mac型号？**
> 
> 点击屏幕左上角的苹果图标 → "关于本机" → 查看处理器信息：
> - 显示"Intel"字样 = Intel Mac
> - 显示"Apple M1/M2/M3"字样 = Apple Silicon Mac

### 安装步骤

1. **下载DMG文件**
   - 从发布页面下载对应版本的`.dmg`文件

2. **打开安装包**
   - 双击下载的`.dmg`文件
   - 等待磁盘镜像挂载

3. **安装应用**
   - 将"Markdown to Notion"图标拖拽到"Applications"文件夹
   - 等待复制完成

4. **弹出磁盘镜像**
   - 在Finder侧边栏中右键点击"Markdown to Notion"
   - 选择"推出"

5. **首次启动**
   - 打开"应用程序"文件夹
   - 双击"Markdown to Notion"应用

### 安全提示处理

由于应用未经过Apple公证，首次运行时可能会遇到安全提示：

#### 方法一：通过系统偏好设置允许
1. 尝试打开应用时，会弹出安全警告
2. 点击"取消"
3. 打开"系统偏好设置" → "安全性与隐私"
4. 在"通用"标签页底部，点击"仍要打开"
5. 在确认对话框中点击"打开"

#### 方法二：通过右键菜单打开
1. 在"应用程序"文件夹中找到"Markdown to Notion"
2. 按住Control键并点击应用图标
3. 从菜单中选择"打开"
4. 在弹出的对话框中点击"打开"

#### 方法三：通过终端命令（高级用户）
```bash
sudo xattr -rd com.apple.quarantine "/Applications/Markdown to Notion.app"
```

## 首次使用配置

### 1. 获取Notion Integration Token

1. 访问 [Notion Integrations](https://www.notion.so/my-integrations)
2. 点击"+ New integration"
3. 填写集成名称（如："Markdown Importer"）
4. 选择关联的工作区
5. 点击"Submit"创建集成
6. 复制生成的"Internal Integration Token"

### 2. 获取Notion Page ID

1. 在Notion中打开目标页面
2. 点击页面右上角的"Share"按钮
3. 点击"Copy link"
4. 从URL中提取页面ID（URL最后的32位字符）

   例如：`https://notion.so/My-Page-123abc456def789ghi012jkl345mno67`
   
   页面ID就是：`123abc456def789ghi012jkl345mno67`

### 3. 添加集成到页面

**重要**: 必须将创建的Integration添加到目标页面！

1. 在目标Notion页面中，点击右上角的"..."菜单
2. 选择"Add connections"
3. 搜索并选择您创建的Integration
4. 点击"Confirm"

## 使用方法

### 文件导入模式
1. 启动应用
2. 输入Notion Integration Token
3. 输入目标页面的Page ID
4. 确保"文件导入"标签页处于选中状态
5. 点击"选择Markdown文件"按钮
6. 选择要导入的Markdown文件
7. 点击"开始导入"按钮

### 文本粘贴模式
1. 启动应用
2. 输入Notion Integration Token
3. 输入目标页面的Page ID
4. 点击"粘贴文本"标签页
5. 在文本区域中粘贴Markdown内容
6. 点击"开始导入"按钮

## 常见问题

### Q: 应用无法启动
**A**: 请确保：
- 已正确安装到Applications文件夹
- 已按照安全提示处理步骤操作
- 系统版本为macOS 10.14或更高

### Q: 提示"页面不存在或Integration没有访问权限"
**A**: 请确保：
- 页面ID正确（32位字符）
- Integration Token有效
- 已将Integration添加到目标页面

### Q: 导入失败或内容格式不正确
**A**: 请检查：
- Markdown文件格式是否标准
- 文件编码是否为UTF-8
- 网络连接是否正常

### Q: 如何卸载应用
**A**: 
1. 打开"应用程序"文件夹
2. 找到"Markdown to Notion"应用
3. 将其拖拽到废纸篓
4. 清空废纸篓

## 技术支持

如果遇到其他问题：

1. **查看日志**: 在应用中查看详细的错误信息
2. **检查网络**: 确保能够访问Notion API
3. **重新安装**: 删除应用后重新安装
4. **联系支持**: 通过GitHub Issues报告问题

## 系统要求

- **操作系统**: macOS 10.14 (Mojave) 或更高版本
- **处理器**: Intel x64 或 Apple Silicon (M1/M2/M3)
- **内存**: 至少 4GB RAM
- **存储空间**: 至少 200MB 可用空间
- **网络**: 需要互联网连接访问Notion API

---

**享受使用 Markdown to Notion！** 🚀