# 创建GitHub Release指南

由于GitHub API权限限制，需要手动在GitHub网页上创建release。以下是详细步骤：

## 📋 准备工作

✅ 代码已推送到GitHub  
✅ 标签 v1.1.0 已创建并推送  
✅ 编译文件已生成在 `dist/` 目录  

## 🚀 创建Release步骤

### 1. 访问GitHub仓库
打开浏览器，访问：https://github.com/sheldon123z/ChatGPT2NotionParser

### 2. 进入Releases页面
- 点击右侧的 "Releases" 链接
- 或者点击 "Create a new release" 按钮

### 3. 填写Release信息

**Tag version**: `v1.1.0` (应该自动检测到)

**Release title**: `Markdown to Notion v1.1.0 - 文本粘贴功能`

**Description**: 复制以下内容

```markdown
## 🎉 新功能发布：文本粘贴模式

### ✨ 主要更新

**新增文本粘贴功能**
- 📝 支持直接粘贴Markdown文本内容
- 🔄 双模式切换：文件导入 ↔ 文本粘贴
- 📊 实时字符计数显示
- 🧹 一键清空文本功能
- ✅ 智能输入验证

**界面优化**
- 🎨 现代化的双模式切换界面
- 📱 响应式设计，适配不同屏幕尺寸
- 🔍 内容预览和验证提示
- 💡 用户友好的操作指引

**技术改进**
- 🏗️ 优化代码架构，提升模块复用性
- 🚀 改进导入性能和错误处理
- 📚 完善文档和安装指南

### 📦 下载安装

根据您的Mac型号选择合适的版本：

- **Intel Mac (x64)**: `Markdown-to-Notion-1.1.0.dmg`
- **Apple Silicon (M1/M2/M3)**: `Markdown-to-Notion-1.1.0-arm64.dmg`

### 🚀 使用方法

1. **文件导入模式**：选择本地Markdown文件批量导入
2. **文本粘贴模式**：直接粘贴Markdown文本内容

### 📋 系统要求

- macOS 10.14 或更高版本
- 有效的Notion Integration Token
- 目标Notion页面的访问权限

### 🔧 首次使用配置

详细配置步骤请参考项目中的 `INSTALLATION.md` 文件。

### 🐛 问题反馈

如遇到问题，请在 [Issues](https://github.com/sheldon123z/ChatGPT2NotionParser/issues) 中反馈。
```

### 4. 上传编译文件

在 "Attach binaries" 区域，拖拽或选择以下文件：

- `dist/Markdown to Notion-1.1.0.dmg` (Intel Mac版本)
- `dist/Markdown to Notion-1.1.0-arm64.dmg` (Apple Silicon版本)

### 5. 发布设置

- ✅ 确保 "Set as the latest release" 已勾选
- ❌ 不要勾选 "Set as a pre-release"

### 6. 发布Release

点击 "Publish release" 按钮完成发布。

## 📁 文件位置

编译好的安装包位于：
```
dist/
├── Markdown to Notion-1.1.0.dmg          # Intel Mac (97MB)
└── Markdown to Notion-1.1.0-arm64.dmg    # Apple Silicon (96MB)
```

## ✅ 完成确认

发布成功后，用户可以：
1. 在GitHub Releases页面看到新版本
2. 直接下载对应的DMG安装包
3. 查看完整的更新说明

---

**注意**: 由于应用未进行Apple代码签名，用户首次安装时需要在系统偏好设置中允许运行。详细说明请参考 `INSTALLATION.md` 文件。