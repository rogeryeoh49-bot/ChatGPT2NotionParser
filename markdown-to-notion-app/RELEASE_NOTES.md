# Release v1.1.0 - Markdown to Notion with Text Paste Feature

## 🎉 主要更新

### ✨ 新增功能

**文本粘贴模式**
- 📝 支持直接粘贴Markdown文本内容到应用中
- 🔄 双模式切换：文件导入模式 ↔ 文本粘贴模式
- 📊 实时字符计数显示，帮助用户了解内容长度
- 🧹 一键清空文本功能，方便重新输入
- ✅ 智能输入验证，确保内容格式正确

**界面优化**
- 🎨 现代化的双模式切换界面设计
- 📱 响应式布局，适配不同屏幕尺寸
- 🔍 内容预览和验证提示
- 💡 用户友好的操作指引和提示信息

**技术改进**
- 🏗️ 优化代码架构，提升模块复用性
- 🚀 改进导入性能和错误处理机制
- 📚 完善项目文档和用户安装指南
- 🔧 添加完整的.gitignore配置

## 📦 下载安装

### 系统要求
- macOS 10.14 或更高版本
- 有效的Notion Integration Token
- 目标Notion页面的访问权限

### 安装包选择

根据您的Mac型号选择合适的版本：

- **Intel Mac (x64)**: `Markdown-to-Notion-1.1.0.dmg` (97MB)
- **Apple Silicon (M1/M2/M3)**: `Markdown-to-Notion-1.1.0-arm64.dmg` (96MB)

### 安装步骤

1. 下载对应架构的DMG文件
2. 双击DMG文件打开
3. 将应用拖拽到Applications文件夹
4. 首次启动时，右键点击应用选择"打开"
5. 按照INSTALLATION.md中的说明配置Notion集成

## 🚀 使用方法

### 模式一：文件导入
1. 点击"选择文件"按钮
2. 选择一个或多个Markdown文件
3. 点击"开始导入"按钮

### 模式二：文本粘贴
1. 点击"文本粘贴"标签切换模式
2. 在文本框中粘贴或输入Markdown内容
3. 查看字符计数确认内容长度
4. 点击"开始导入"按钮

## 🔧 配置说明

详细的首次使用配置步骤请参考项目中的 `INSTALLATION.md` 文件，包括：
- 获取Notion Integration Token
- 获取Notion Page ID
- 添加集成到Notion页面
- 应用配置和使用

## 📋 支持的Markdown语法

- 标题 (H1-H6)
- 段落和换行
- **粗体** 和 *斜体*
- 有序列表和无序列表
- 链接和图片
- 代码块和行内代码
- 引用块
- 分割线
- 表格
- 数学公式 (KaTeX)

## 🐛 问题反馈

如遇到问题，请在 [GitHub Issues](https://github.com/sheldon123z/ChatGPT2NotionParser/issues) 中反馈，或参考项目中的常见问题解答。

## 📝 更新日志

### v1.1.0 (2024-12-19)
- ✨ 新增文本粘贴模式
- 🎨 优化用户界面设计
- 🔧 改进代码架构
- 📚 完善项目文档
- 🐛 修复已知问题

### v1.0.0
- 🎉 初始版本发布
- 📁 支持Markdown文件导入
- 🔗 Notion API集成
- 📖 基础文档

---

**项目地址**: https://github.com/sheldon123z/ChatGPT2NotionParser  
**标签**: v1.1.0  
**提交**: e1c221d