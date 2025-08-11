# Mac应用打包和分发指南

本指南详细说明如何将Markdown to Notion应用打包为可在Mac上运行的独立应用程序。

## 快速开始

### 基本打包流程

```bash
# 1. 确保依赖已安装
npm install

# 2. 构建应用
npm run build

# 3. 查看生成的文件
ls -la dist/
```

生成的文件：
- `Markdown to Notion-1.1.0.dmg` - Mac安装包（推荐）
- `Markdown to Notion-1.1.0-mac.zip` - 压缩包版本
- `mac/` - 未打包的应用目录

## 详细打包选项

### 开发环境打包

适用于开发测试和个人使用：

```bash
# 开发模式构建（包含调试信息）
npm run build
```

### 生产环境打包

适用于正式分发：

```bash
# 清理之前的构建
rm -rf dist/ node_modules/

# 重新安装依赖（生产模式）
npm ci

# 生产构建
npm run dist
```

### 自定义构建选项

可以通过环境变量自定义构建：

```bash
# 只构建当前架构
npm run build -- --mac --x64

# 只构建ARM64（Apple Silicon）
npm run build -- --mac --arm64

# 构建通用应用（包含两种架构）
npm run build -- --mac --universal
```

## 架构支持

### Intel Mac (x64)
- 支持所有Intel处理器的Mac设备
- 兼容性最广，但文件较大

### Apple Silicon (arm64)
- 支持M1/M2/M3芯片的Mac设备
- 性能更好，功耗更低
- 文件较小

### 通用应用 (Universal)
- 包含x64和arm64两种架构
- 自动适配所有Mac设备
- 文件最大，但兼容性最好

## 安装和分发

### DMG安装包（推荐）

**优点：**
- 用户体验最佳
- 支持拖拽安装
- 可以自定义安装界面
- 自动处理权限

**使用方法：**
1. 双击`.dmg`文件
2. 将应用图标拖拽到Applications文件夹
3. 弹出DMG镜像
4. 从Applications文件夹启动应用

### ZIP压缩包

**优点：**
- 文件较小
- 下载速度快
- 适合网络分发

**使用方法：**
1. 解压`.zip`文件
2. 将`.app`文件移动到Applications文件夹
3. 从Applications文件夹启动应用

## 代码签名和公证

### 为什么需要代码签名？

- **安全性**: 确保应用未被篡改
- **信任度**: 用户可以验证开发者身份
- **系统兼容**: 避免macOS安全警告
- **分发要求**: App Store和企业分发的必要条件

### 开发者证书设置

1. **获取Apple Developer账号**
   - 访问 [Apple Developer](https://developer.apple.com/)
   - 注册并支付年费（$99/年）

2. **创建证书**
   - 在Keychain Access中生成证书请求
   - 在Developer Portal创建"Developer ID Application"证书
   - 下载并安装证书

3. **配置构建环境**
   ```bash
   # 方式1：使用证书文件
   export CSC_LINK="/path/to/certificate.p12"
   export CSC_KEY_PASSWORD="your_certificate_password"
   
   # 方式2：使用Keychain中的证书
   export CSC_NAME="Developer ID Application: Your Name (TEAM_ID)"
   ```

### 公证流程

公证是Apple的额外安全验证：

```bash
# 设置公证凭据
export APPLE_ID="your@email.com"
export APPLE_ID_PASSWORD="app-specific-password"
export APPLE_TEAM_ID="YOUR_TEAM_ID"

# 构建并自动公证
npm run build
```

## 故障排除

### 常见问题

#### 1. "应用已损坏"错误

**原因**: 应用未签名或签名无效

**解决方案**:
```bash
# 临时解决（用户端）
sudo xattr -rd com.apple.quarantine "/Applications/Markdown to Notion.app"

# 根本解决（开发端）
# 进行代码签名
```

#### 2. "无法验证开发者"错误

**原因**: 应用未公证

**解决方案**:
- 用户：系统偏好设置 > 安全性与隐私 > 仍要打开
- 开发者：进行应用公证

#### 3. 构建失败

**检查清单**:
- [ ] Node.js版本 >= 16.0
- [ ] 所有依赖已安装 (`npm install`)
- [ ] 磁盘空间充足
- [ ] 网络连接正常
- [ ] 没有其他Electron应用在运行

#### 4. 应用无法启动

**调试步骤**:
```bash
# 从终端启动查看错误信息
"/Applications/Markdown to Notion.app/Contents/MacOS/Markdown to Notion"

# 查看系统日志
console.app
```

### 性能优化

#### 减小应用体积

1. **排除不必要文件**
   ```json
   // package.json
   "build": {
     "files": [
       "**/*",
       "!node_modules/*/{test,__tests__,tests}/**/*",
       "!node_modules/*.d.ts",
       "!node_modules/.bin",
       "!**/*.{iml,o,hprof,orig,pyc,pyo,rbc,swp,csproj,sln,xproj}"
     ]
   }
   ```

2. **使用生产依赖**
   ```bash
   npm ci --only=production
   ```

3. **启用压缩**
   ```json
   "build": {
     "compression": "maximum"
   }
   ```

#### 启动速度优化

1. **预加载关键模块**
2. **延迟加载非关键功能**
3. **优化Electron配置**

## 自动化构建

### GitHub Actions示例

创建`.github/workflows/build.yml`：

```yaml
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: macos-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build application
      run: npm run build
      env:
        CSC_LINK: ${{ secrets.CSC_LINK }}
        CSC_KEY_PASSWORD: ${{ secrets.CSC_KEY_PASSWORD }}
        APPLE_ID: ${{ secrets.APPLE_ID }}
        APPLE_ID_PASSWORD: ${{ secrets.APPLE_ID_PASSWORD }}
        APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
    
    - name: Upload artifacts
      uses: actions/upload-artifact@v3
      with:
        name: macos-build
        path: dist/*.dmg
```

### 本地自动化脚本

创建`scripts/build.sh`：

```bash
#!/bin/bash

set -e

echo "🧹 清理之前的构建..."
rm -rf dist/

echo "📦 安装依赖..."
npm ci

echo "🔨 构建应用..."
npm run build

echo "✅ 构建完成！"
echo "📁 输出目录: $(pwd)/dist/"
ls -la dist/

echo "🚀 应用已准备就绪！"
```

使用方法：
```bash
chmod +x scripts/build.sh
./scripts/build.sh
```

## 最佳实践

### 版本管理

1. **语义化版本**: 使用`major.minor.patch`格式
2. **自动版本更新**: 使用`npm version`命令
3. **标签管理**: 为每个发布版本创建Git标签

### 测试流程

1. **本地测试**: 在开发机器上测试所有功能
2. **不同架构测试**: 在Intel和Apple Silicon Mac上测试
3. **全新安装测试**: 在干净的系统上测试安装过程
4. **权限测试**: 测试应用权限和安全功能

### 分发策略

1. **内部测试**: 先在团队内部分发测试版本
2. **Beta测试**: 向有限用户群体分发Beta版本
3. **正式发布**: 通过官方渠道发布稳定版本
4. **更新机制**: 考虑实现自动更新功能

---

## 总结

通过本指南，您应该能够：

- ✅ 成功打包Mac应用
- ✅ 理解不同分发方式的优缺点
- ✅ 配置代码签名和公证
- ✅ 解决常见的打包和分发问题
- ✅ 优化应用性能和体积
- ✅ 建立自动化构建流程

如果遇到问题，请参考故障排除部分或查阅相关文档。