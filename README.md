# Markdown to Notion 导入工具

主要解决chatgpt这种复制到notion的时候公式不渲染的问题，能够复制粘贴也能够批量导入。

我就纳了闷了，这么简单的东西就没人做，官方也不整，那就自己动手丰衣足食了。

## 功能特性

- 🚀 **一键导入**: 选择Markdown文件或直接粘贴文本，输入页面ID，即可自动导入
- 📁 **批量处理**: 支持同时选择多个Markdown文件进行批量导入
- 📝 **文本粘贴**: 支持直接粘贴Markdown文本内容，无需创建文件
- 🎨 **现代界面**: 美观的用户界面，操作简单直观
- 🔄 **实时进度**: 显示导入进度和详细结果
- 💾 **设置保存**: 自动保存Token和页面ID，无需重复输入
- 🛡️ **错误处理**: 完善的错误提示和处理机制
- 🔢 **字符计数**: 粘贴模式下实时显示字符数量

## 系统要求

- macOS 10.14 或更高版本
- Node.js 16.0 或更高版本

## 安装步骤

### 1. 安装 Node.js

如果您还没有安装Node.js，请访问 [Node.js官网](https://nodejs.org/) 下载并安装最新的LTS版本。

### 2. 安装项目依赖

在终端中进入项目目录，运行以下命令：

```bash
git clone https://github.com/rogeryeoh49-bot/ChatGPT2NotionParser.git
cd ChatGPT2NotionParser/markdown-to-notion-app
npm ci
```

### 3. 运行应用

开发模式运行：

```bash
npm run dev
```

正常模式运行：

```bash
npm start
```

## 应用打包

### 开发环境打包

如果您想创建可分发的应用程序：

```bash
# 安装打包依赖
npm install

# 构建应用（生成 .dmg 文件）
npm run build
```

打包后的应用将在 `dist` 目录中，包含：

- `Markdown to Notion-1.0.0.dmg` - Mac安装包
- `Markdown to Notion-1.0.0-mac.zip` - 压缩包版本

### 生产环境打包

对于生产环境，建议使用以下命令：

```bash
# 清理之前的构建
rm -rf dist/

# 安装依赖
npm ci

# 构建生产版本
npm run dist
```

### Mac平台特定说明

#### 支持的架构

- **Intel Mac (x64)**: 支持所有Intel处理器的Mac
- **Apple Silicon (arm64)**: 支持M1/M2/M3芯片的Mac
- **通用应用**: 自动包含两种架构，适配所有Mac设备

#### 安装方式

1. **DMG安装包**（推荐）:

   - 双击 `.dmg` 文件
   - 将应用拖拽到 Applications 文件夹
   - 首次运行时可能需要在"系统偏好设置 > 安全性与隐私"中允许运行
2. **ZIP压缩包**:

   - 解压 `.zip` 文件
   - 将 `.app` 文件移动到 Applications 文件夹

#### 代码签名和公证

如果需要分发给其他用户，建议进行代码签名：

```bash
# 设置开发者证书（需要Apple Developer账号）
export CSC_LINK="path/to/certificate.p12"
export CSC_KEY_PASSWORD="certificate_password"

# 构建并签名
npm run build
```

#### 自定义打包配置

可以在 `package.json` 中修改打包配置：

```json
{
  "build": {
    "appId": "com.yourcompany.markdown-to-notion",
    "productName": "Markdown to Notion",
    "mac": {
      "category": "public.app-category.productivity",
      "icon": "assets/icon.icns",
      "target": [
        {
          "target": "dmg",
          "arch": ["x64", "arm64"]
        }
      ]
    }
  }
}
```

## 使用说明

### 1. 获取 Notion Integration Token

1. 访问 [Notion Integrations](https://www.notion.so/my-integrations)
2. 点击 "+ New integration"
3. 填写集成名称（如："Markdown Importer"）
4. 选择关联的工作区
5. 点击 "Submit" 创建集成
6. 复制生成的 "Internal Integration Token"

### 2. 获取 Notion Page ID

1. 在Notion中打开目标页面
2. 点击页面右上角的 "Share" 按钮
3. 点击 "Copy link"
4. 可以直接粘贴完整页面链接，也可以输入32位十六进制页面ID或带连字符的UUID。链接的查询参数不属于页面ID。

   例如：`https://notion.so/My-Page-0123456789abcdef0123456789abcdef`

   页面ID就是：`0123456789abcdef0123456789abcdef`

### 3. 添加集成到页面

**重要**: 必须将创建的Integration添加到目标页面，否则无法导入。

1. 在目标Notion页面中，点击右上角的 "..." 菜单
2. 选择 "Add connections"
3. 搜索并选择您创建的Integration
4. 点击 "Confirm"

### 4. 使用应用导入

#### 方式一：文件导入

1. 启动应用
2. 输入Notion Integration Token
3. 输入目标页面的Page ID
4. 确保"文件导入"标签页处于选中状态
5. 点击 "选择Markdown文件" 按钮选择要导入的文件
6. 点击 "开始导入" 按钮
7. 等待导入完成，查看结果

#### 方式二：文本粘贴

1. 启动应用
2. 输入Notion Integration Token
3. 输入目标页面的Page ID
4. 点击"粘贴文本"标签页
5. 在文本区域中粘贴或输入Markdown内容
6. 查看右下角的字符计数（建议不超过5000字符）
7. 点击 "开始导入" 按钮
8. 等待导入完成，查看结果

#### 功能提示

- **字符计数**: 粘贴模式下会实时显示字符数，超过5000字符时显示为红色
- **清空按钮**: 可以一键清空文本区域的所有内容
- **模式切换**: 可以随时在文件导入和文本粘贴之间切换
- **内容预览**: 输入内容后可以使用预览功能查看渲染效果

## 支持的Markdown语法

- ✅ 标题（H1–H3 原样导入，H4–H6 映射为 Notion H3）
- ✅ 段落
- ✅ 有序列表和无序列表
- ✅ 代码块
- ✅ 引用块
- ✅ 分割线
- ✅ 基本文本格式

## 数学公式导入示例

行内公式使用 `$...$`，会导入为 Notion 的行内 equation：

```markdown
质能关系是 $E=mc^2$。
```

独立公式使用 `$$...$$`，并单独占一个段落：

```markdown
$$
\frac{-b \pm \sqrt{b^2-4ac}}{2a}
$$
```

预期结果：第一例的公式显示在文字中；第二例成为独立的 Notion equation 块，页面中不保留美元定界符。可用 [公式示例文件](markdown-to-notion-app/math-sample.md) 检查导入效果。

当前转换器使用简单的定界符匹配；`\(...\)`、`\[...\]`、嵌套格式及包含美元符号的普通文本不保证正确处理。复杂公式是否能显示还取决于 Notion 支持的公式语法。预览和实际导入使用不同的转换路径，请以目标页面中的结果为准。

Token 和页面ID目前保存在 Electron 的本地 `localStorage` 中，并非系统钥匙串；共享电脑上不要保存个人 Token。

## 常见问题

### Q: 提示 "页面不存在或Integration没有访问权限"

A: 请确保：

1. 页面ID正确
2. Integration Token有效
3. 已将Integration添加到目标页面（参见使用说明第3步）

### Q: 导入的内容格式不正确

A: 请检查：

1. Markdown文件格式是否标准
2. 文件编码是否为UTF-8
3. 是否包含Notion不支持的特殊语法

### Q: 应用无法启动

A: 请确保：

1. Node.js版本 >= 16.0
2. 已正确安装所有依赖 (`npm install`)
3. 没有其他应用占用相同端口

## 技术架构

- **前端框架**: Electron + HTML/CSS/JavaScript
- **Notion API**: @notionhq/client
- **Markdown解析**: marked
- **构建工具**: electron-builder

## 开发说明

### 项目结构

```
markdown-to-notion-app/
├── main.js          # Electron主进程
├── renderer.js      # 渲染进程（前端逻辑）
├── index.html       # 主界面
├── styles.css       # 样式文件
├── package.json     # 项目配置
└── README.md        # 说明文档
```

### 开发模式

```bash
npm run dev
```

这将启动应用并打开开发者工具，方便调试。

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request来改进这个项目！

## 更新日志

### v1.1.0

- ✨ 新增文本粘贴功能，支持直接粘贴Markdown内容
- ✨ 添加双模式切换界面（文件导入/文本粘贴）
- ✨ 实时字符计数显示，超限提醒
- ✨ 一键清空文本功能
- 🔧 优化输入验证逻辑，根据模式动态检查
- 📚 完善README文档，添加详细打包说明

### v1.0.0

- 初始版本发布
- 支持基本Markdown语法导入
- 现代化用户界面
- 批量文件处理
- 进度显示和错误处理
