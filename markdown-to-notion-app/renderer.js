const { ipcRenderer } = require('electron');
const { Client } = require('@notionhq/client');
const { HttpsProxyAgent } = require('https-proxy-agent');
const { marked } = require('marked');
const { markedHighlight } = require('marked-highlight');
const { gfmHeadingId } = require('marked-gfm-heading-id');
const katex = require('katex');

// 配置marked以支持增强语法
marked.use({
    gfm: true,
    breaks: true,
    tables: true,
    pedantic: false,
    sanitize: false,
    smartypants: false
});

// 添加语法高亮支持
marked.use(markedHighlight({
    highlight(code, lang) {
        return code; // 简单返回代码，Notion会处理语法高亮
    }
}));

// 添加GFM标题ID支持
marked.use(gfmHeadingId());

// DOM元素
const notionTokenInput = document.getElementById('notion-token');
const pageIdInput = document.getElementById('page-id');
const proxyEnabledInput = document.getElementById('proxy-enabled');
const proxyHostInput = document.getElementById('proxy-host');
const proxyPortInput = document.getElementById('proxy-port');
const proxyConfigDiv = document.getElementById('proxy-config');
const selectFilesBtn = document.getElementById('select-files-btn');
const selectFolderBtn = document.getElementById('select-folder-btn');
const selectedFilesDiv = document.getElementById('selected-files');
const importBtn = document.getElementById('import-btn');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const resultSection = document.getElementById('result-section');
const resultContent = document.getElementById('result-content');

// 预览相关元素
const previewSection = document.getElementById('preview-section');
const previewFileSelect = document.getElementById('preview-file-select');
const togglePreviewBtn = document.getElementById('toggle-preview-btn');
const markdownPreview = document.getElementById('markdown-preview');
const notionPreview = document.getElementById('notion-preview');

// 历史记录相关元素
const historySection = document.getElementById('history-section');
const toggleHistoryBtn = document.getElementById('toggle-history-btn');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const historyContent = document.getElementById('history-content');

// 输入方式相关元素
const fileTab = document.getElementById('file-tab');
const pasteTab = document.getElementById('paste-tab');
const fileMode = document.getElementById('file-mode');
const pasteMode = document.getElementById('paste-mode');
const markdownInput = document.getElementById('markdown-input');
const charCount = document.getElementById('char-count');
const clearTextBtn = document.getElementById('clear-text-btn');

// 应用状态
let selectedFiles = [];
let notion = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadSavedSettings();
    setupEventListeners();
});

// 设置事件监听器
function setupEventListeners() {
    // 输入验证和保存设置
    notionTokenInput.addEventListener('input', () => {
        saveSettings();
        validateInputs();
    });
    
    pageIdInput.addEventListener('input', () => {
        saveSettings();
        validateInputs();
        showPageIdPreview();
    });
    
    // 代理配置
    proxyEnabledInput.addEventListener('change', () => {
        toggleProxyConfig();
        saveSettings();
    });
    
    proxyHostInput.addEventListener('input', saveSettings);
    proxyPortInput.addEventListener('input', saveSettings);
    
    // 文件选择
    selectFilesBtn.addEventListener('click', selectFiles);
    selectFolderBtn.addEventListener('click', selectFolder);
    
    // 导入按钮
    importBtn.addEventListener('click', startImport);
    
    // 预览功能
    previewFileSelect.addEventListener('change', updatePreview);
    togglePreviewBtn.addEventListener('click', togglePreview);
    
    // 历史记录功能
    toggleHistoryBtn.addEventListener('click', toggleHistory);
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    // 输入方式切换
    fileTab.addEventListener('click', () => switchInputMode('file'));
    pasteTab.addEventListener('click', () => switchInputMode('paste'));
    
    // 文本区域功能
    markdownInput.addEventListener('input', updateCharCount);
    markdownInput.addEventListener('input', validateInputs);
    clearTextBtn.addEventListener('click', clearMarkdownText);
    
    // 初始化历史记录显示
    loadImportHistory();
    
    // 初始化字符计数
    updateCharCount();
}

// 切换代理配置显示
function toggleProxyConfig() {
    if (proxyEnabledInput.checked) {
        proxyConfigDiv.style.display = 'block';
    } else {
        proxyConfigDiv.style.display = 'none';
    }
}

// 加载保存的设置
function loadSavedSettings() {
    const savedToken = localStorage.getItem('notion-token');
    const savedPageId = localStorage.getItem('page-id');
    const savedProxyEnabled = localStorage.getItem('proxy-enabled') === 'true';
    const savedProxyHost = localStorage.getItem('proxy-host') || '127.0.0.1';
    const savedProxyPort = localStorage.getItem('proxy-port') || '7890';
    
    if (savedToken) {
        notionTokenInput.value = savedToken;
    }
    
    if (savedPageId) {
        pageIdInput.value = savedPageId;
        showPageIdPreview();
    }
    
    // 加载代理设置
    proxyEnabledInput.checked = savedProxyEnabled;
    proxyHostInput.value = savedProxyHost;
    proxyPortInput.value = savedProxyPort;
    toggleProxyConfig();
    
    validateInputs();
}

// 保存设置
function saveSettings() {
    localStorage.setItem('notion-token', notionTokenInput.value);
    localStorage.setItem('page-id', pageIdInput.value);
    localStorage.setItem('proxy-enabled', proxyEnabledInput.checked);
    localStorage.setItem('proxy-host', proxyHostInput.value);
    localStorage.setItem('proxy-port', proxyPortInput.value);
}

// 从Notion URL中提取页面ID
function extractPageIdFromUrl(input) {
    const trimmed = input.trim();
    
    // 如果已经是32位的页面ID格式，直接返回
    if (/^[a-f0-9]{32}$/i.test(trimmed)) {
        return trimmed;
    }
    
    // 如果是带连字符的UUID格式，移除连字符
    if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(trimmed)) {
        return trimmed.replace(/-/g, '');
    }
    
    // 从Notion URL中提取页面ID
    const urlPatterns = [
        // 标准Notion页面URL: https://www.notion.so/workspace/title-pageId
        /notion\.so\/[^/]+\/[^-]+-([a-f0-9]{32})/i,
        // 简化URL: https://www.notion.so/pageId
        /notion\.so\/([a-f0-9]{32})/i,
        // 带查询参数的URL
        /notion\.so\/[^/]+\/[^-]+-([a-f0-9]{32})(?:\?|$)/i,
        // 其他可能的格式
        /([a-f0-9]{32})/i
    ];
    
    for (const pattern of urlPatterns) {
        const match = trimmed.match(pattern);
        if (match) {
            return match[1];
        }
    }
    
    // 如果都不匹配，返回原始输入（可能会在后续验证中失败）
    return trimmed;
}

// 验证输入
function validateInputs() {
    const hasToken = notionTokenInput.value.trim().length > 0;
    const hasPageId = pageIdInput.value.trim().length > 0;
    
    // 检查当前输入模式
    const isFileMode = fileTab.classList.contains('active');
    const isPasteMode = pasteTab.classList.contains('active');
    
    let hasContent = false;
    if (isFileMode) {
        hasContent = selectedFiles.length > 0;
    } else if (isPasteMode) {
        hasContent = markdownInput.value.trim().length > 0;
    }
    
    importBtn.disabled = !(hasToken && hasPageId && hasContent);
}

// 创建Notion客户端（支持代理）
function createNotionClient(token) {
    const clientOptions = { 
        auth: token,
        notionVersion: '2022-06-28' // 添加必需的Notion API版本号
    };
    
    // 检查是否启用代理
    if (proxyEnabledInput.checked) {
        const proxyHost = proxyHostInput.value.trim() || '127.0.0.1';
        const proxyPort = proxyPortInput.value.trim() || '7890';
        const proxyUrl = `http://${proxyHost}:${proxyPort}`;
        
        console.log('使用代理:', proxyUrl);
        
        // 创建代理代理
        const agent = new HttpsProxyAgent(proxyUrl);
        clientOptions.agent = agent;
    }
    
    return new Client(clientOptions);
}

// 渲染数学公式
function renderMath(content) {
    // 渲染行内数学公式 $...$
    content = content.replace(/\$([^$]+)\$/g, (match, formula) => {
        try {
            return katex.renderToString(formula, { displayMode: false });
        } catch (error) {
            console.warn('KaTeX渲染失败:', error);
            return match;
        }
    });
    
    // 渲染块级数学公式 $$...$$
    content = content.replace(/\$\$([^$]+)\$\$/g, (match, formula) => {
        try {
            return katex.renderToString(formula, { displayMode: true });
        } catch (error) {
            console.warn('KaTeX渲染失败:', error);
            return match;
        }
    });
    
    return content;
}

// 解析富文本内容，支持Notion的富文本格式
function parseRichText(text) {
    if (!text || text.trim() === '') {
        return [];
    }
    
    const richTextArray = [];
    let currentIndex = 0;
    
    // 定义正则表达式匹配各种格式
    const patterns = [
        { type: 'equation', regex: /\$([^$]+)\$/g, isInline: true },
        { type: 'code', regex: /`([^`]+)`/g, isInline: true },
        { type: 'bold', regex: /\*\*([^*]+)\*\*/g, isInline: false },
        { type: 'italic', regex: /\*([^*]+)\*/g, isInline: false },
        { type: 'strikethrough', regex: /~~([^~]+)~~/g, isInline: false }
    ];
    
    // 找到所有匹配项并按位置排序
    const matches = [];
    patterns.forEach(pattern => {
        let match;
        while ((match = pattern.regex.exec(text)) !== null) {
            matches.push({
                type: pattern.type,
                start: match.index,
                end: match.index + match[0].length,
                content: match[1],
                fullMatch: match[0],
                isInline: pattern.isInline
            });
        }
    });
    
    // 按开始位置排序
    matches.sort((a, b) => a.start - b.start);
    
    // 处理重叠的匹配项（优先处理较短的匹配）
    const validMatches = [];
    for (const match of matches) {
        const hasOverlap = validMatches.some(existing => 
            (match.start < existing.end && match.end > existing.start)
        );
        if (!hasOverlap) {
            validMatches.push(match);
        }
    }
    
    validMatches.sort((a, b) => a.start - b.start);
    
    // 构建富文本数组
    for (const match of validMatches) {
        // 添加匹配前的普通文本
        if (match.start > currentIndex) {
            const plainText = text.substring(currentIndex, match.start);
            if (plainText) {
                richTextArray.push({
                    type: 'text',
                    text: { content: plainText }
                });
            }
        }
        
        // 添加格式化文本
        if (match.type === 'equation') {
            richTextArray.push({
                type: 'equation',
                equation: { expression: match.content }
            });
        } else {
            const textObject = {
                type: 'text',
                text: { content: match.content }
            };
            
            // 添加格式注释
            if (match.type === 'bold') {
                textObject.annotations = { bold: true };
            } else if (match.type === 'italic') {
                textObject.annotations = { italic: true };
            } else if (match.type === 'strikethrough') {
                textObject.annotations = { strikethrough: true };
            } else if (match.type === 'code') {
                textObject.annotations = { code: true };
            }
            
            richTextArray.push(textObject);
        }
        
        currentIndex = match.end;
    }
    
    // 添加剩余的普通文本
    if (currentIndex < text.length) {
        const remainingText = text.substring(currentIndex);
        if (remainingText) {
            richTextArray.push({
                type: 'text',
                text: { content: remainingText }
            });
        }
    }
    
    // 如果没有任何格式化内容，返回纯文本
    if (richTextArray.length === 0) {
        return [{
            type: 'text',
            text: { content: text }
        }];
    }
    
    return richTextArray;
}

// 显示页面ID预览
function showPageIdPreview() {
    const input = pageIdInput.value.trim();
    
    if (!input) {
        removePageIdPreview();
        return;
    }
    
    const extractedId = extractPageIdFromUrl(input);
    const isValid = /^[a-f0-9]{32}$/i.test(extractedId);
    
    // 创建或更新预览元素
    let previewElement = document.getElementById('page-id-preview');
    if (!previewElement) {
        previewElement = document.createElement('div');
        previewElement.id = 'page-id-preview';
        previewElement.style.cssText = `
            margin-top: 5px;
            padding: 8px;
            border-radius: 4px;
            font-size: 12px;
            font-family: monospace;
        `;
        pageIdInput.parentNode.appendChild(previewElement);
    }
    
    if (isValid) {
        previewElement.style.backgroundColor = '#d4edda';
        previewElement.style.color = '#155724';
        previewElement.style.border = '1px solid #c3e6cb';
        previewElement.innerHTML = `✅ 解析成功: <code>${extractedId}</code>`;
    } else {
        previewElement.style.backgroundColor = '#f8d7da';
        previewElement.style.color = '#721c24';
        previewElement.style.border = '1px solid #f5c6cb';
        previewElement.innerHTML = `❌ 无效的页面ID格式: <code>${extractedId}</code>`;
    }
}

// 移除页面ID预览
function removePageIdPreview() {
    const previewElement = document.getElementById('page-id-preview');
    if (previewElement) {
        previewElement.remove();
    }
}

// 输入方式切换功能
function switchInputMode(mode) {
    if (mode === 'file') {
        fileTab.classList.add('active');
        pasteTab.classList.remove('active');
        fileMode.style.display = 'block';
        pasteMode.style.display = 'none';
    } else if (mode === 'paste') {
        pasteTab.classList.add('active');
        fileTab.classList.remove('active');
        pasteMode.style.display = 'block';
        fileMode.style.display = 'none';
    }
    validateInputs();
}

// 更新字符计数
function updateCharCount() {
    const text = markdownInput.value;
    const count = text.length;
    charCount.textContent = `${count} 字符`;
    
    // 根据字符数量改变颜色
    if (count > 10000) {
        charCount.style.color = '#ef4444';
    } else if (count > 5000) {
        charCount.style.color = '#f59e0b';
    } else {
        charCount.style.color = '#6b7280';
    }
}

// 清空文本内容
function clearMarkdownText() {
    markdownInput.value = '';
    updateCharCount();
    validateInputs();
    
    // 清空预览
    if (previewSection.style.display !== 'none') {
        markdownPreview.innerHTML = '';
        notionPreview.innerHTML = '';
    }
}

// 选择文件
async function selectFiles() {
    try {
        const result = await ipcRenderer.invoke('select-markdown-files');
        
        if (result.success && result.files.length > 0) {
            selectedFiles = result.files;
            displaySelectedFiles();
            updatePreviewFileSelect();
            validateInputs();
        }
    } catch (error) {
        console.error('文件选择失败:', error);
        await ipcRenderer.invoke('show-error-dialog', '错误', '文件选择失败: ' + error.message);
    }
}

// 选择文件夹
async function selectFolder() {
    try {
        const result = await ipcRenderer.invoke('select-markdown-folder');
        
        if (result.success && result.files.length > 0) {
            selectedFiles = result.files;
            displaySelectedFiles();
            updatePreviewFileSelect();
            validateInputs();
            
            await ipcRenderer.invoke('show-info-dialog', '成功', 
                `从文件夹 "${result.folderPath}" 中找到 ${result.files.length} 个Markdown文件`);
        } else if (result.success && result.files.length === 0) {
            await ipcRenderer.invoke('show-info-dialog', '提示', '所选文件夹中没有找到Markdown文件');
        }
    } catch (error) {
        console.error('文件夹选择失败:', error);
        await ipcRenderer.invoke('show-error-dialog', '错误', '文件夹选择失败: ' + error.message);
    }
}

// 显示选中的文件
function displaySelectedFiles() {
    if (selectedFiles.length === 0) {
        selectedFilesDiv.innerHTML = '<p class="no-files">尚未选择文件</p>';
        return;
    }
    
    const filesHtml = selectedFiles.map(file => {
        const sizeKB = Math.round(file.content.length / 1024);
        const displayPath = file.relativePath || file.name;
        return `
            <div class="file-item">
                <span class="file-name" title="${file.path}">📄 ${displayPath}</span>
                <span class="file-size">${sizeKB} KB</span>
            </div>
        `;
    }).join('');
    
    selectedFilesDiv.innerHTML = filesHtml;
}

// 更新预览文件选择器
function updatePreviewFileSelect() {
    previewFileSelect.innerHTML = '<option value="">选择要预览的文件</option>';
    
    selectedFiles.forEach((file, index) => {
        const displayName = file.relativePath || file.name;
        const option = document.createElement('option');
        option.value = index;
        option.textContent = displayName;
        previewFileSelect.appendChild(option);
    });
    
    // 如果有文件，显示预览区域
    if (selectedFiles.length > 0) {
        previewSection.style.display = 'block';
    } else {
        previewSection.style.display = 'none';
    }
}

// 更新预览内容
function updatePreview() {
    const selectedIndex = previewFileSelect.value;
    
    if (selectedIndex === '' || !selectedFiles[selectedIndex]) {
        markdownPreview.textContent = '请选择要预览的文件';
        notionPreview.innerHTML = '<p class="notion-block notion-paragraph">请选择要预览的文件</p>';
        return;
    }
    
    const file = selectedFiles[selectedIndex];
    
    // 显示Markdown原文
    markdownPreview.textContent = file.content;
    
    // 生成Notion格式预览
    try {
        const tokens = marked.lexer(file.content);
        const notionBlocks = convertTokensToNotionBlocksPreview(tokens);
        
        const notionHtml = notionBlocks.map(block => {
            const blockType = block.type || 'paragraph';
            let content = block.paragraph?.rich_text?.[0]?.text?.content || 
                          block.heading_1?.rich_text?.[0]?.text?.content ||
                          block.heading_2?.rich_text?.[0]?.text?.content ||
                          block.heading_3?.rich_text?.[0]?.text?.content ||
                          block.code?.rich_text?.[0]?.text?.content ||
                          block.quote?.rich_text?.[0]?.text?.content ||
                          block.bulleted_list_item?.rich_text?.[0]?.text?.content ||
                          block.numbered_list_item?.rich_text?.[0]?.text?.content ||
                          block.to_do?.rich_text?.[0]?.text?.content ||
                          '空内容';
            
            // 渲染数学公式
            content = renderMath(content);
            
            // 处理任务列表的特殊样式
            if (blockType === 'to_do') {
                const isChecked = block.to_do?.checked ? 'checked' : '';
                return `<div class="notion-block notion-${blockType} ${isChecked}">${content}</div>`;
            }
            
            // 处理分隔线
            if (blockType === 'divider') {
                return `<div class="notion-block notion-${blockType}"><hr></div>`;
            }
            
            return `<div class="notion-block notion-${blockType}">${content}</div>`;
        }).join('');
        
        notionPreview.innerHTML = notionHtml || '<p class="notion-block notion-paragraph">无内容</p>';
    } catch (error) {
        console.error('预览生成失败:', error);
        notionPreview.innerHTML = '<p class="notion-block notion-paragraph">预览生成失败</p>';
    }
}

// 切换预览显示
function togglePreview() {
    const previewContent = previewSection.querySelector('.preview-content');
    const isHidden = previewContent.style.display === 'none';
    
    previewContent.style.display = isHidden ? 'grid' : 'none';
    togglePreviewBtn.textContent = isHidden ? '隐藏预览' : '显示预览';
}

// 预览版本的token转换函数
function convertTokensToNotionBlocksPreview(tokens) {
    const blocks = [];
    
    for (const token of tokens) {
        try {
            const block = convertTokenToNotionBlockPreview(token);
            if (block) {
                if (Array.isArray(block)) {
                    blocks.push(...block);
                } else {
                    blocks.push(block);
                }
            }
        } catch (error) {
            console.warn('转换token失败:', token, error);
            blocks.push({
                object: 'block',
                type: 'paragraph',
                paragraph: {
                    rich_text: [{
                        type: 'text',
                        text: { content: token.raw || '转换失败的内容' }
                    }]
                }
            });
        }
    }
    
    return blocks;
}

// 预览版本的单个token转换函数
function convertTokenToNotionBlockPreview(token) {
    switch (token.type) {
        case 'heading':
            const headingLevel = Math.min(token.depth, 3);
            return {
                object: 'block',
                type: `heading_${headingLevel}`,
                [`heading_${headingLevel}`]: {
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text }
                    }]
                }
            };
            
        case 'paragraph':
            return {
                object: 'block',
                type: 'paragraph',
                paragraph: {
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text }
                    }]
                }
            };
            
        case 'list':
            const listBlocks = [];
            for (const item of token.items) {
                const isTask = item.task !== undefined;
                const text = item.text.replace(/^\[[ x]\]\s*/, '');
                
                if (isTask) {
                    listBlocks.push({
                        object: 'block',
                        type: 'to_do',
                        to_do: {
                            rich_text: [{
                                type: 'text',
                                text: { content: text }
                            }],
                            checked: item.checked || false
                        }
                    });
                } else {
                    listBlocks.push({
                        object: 'block',
                        type: token.ordered ? 'numbered_list_item' : 'bulleted_list_item',
                        [token.ordered ? 'numbered_list_item' : 'bulleted_list_item']: {
                            rich_text: [{
                                type: 'text',
                                text: { content: text }
                            }]
                        }
                    });
                }
            }
            return listBlocks;
            
        case 'table':
            const tableText = convertTableToText(token);
            return {
                object: 'block',
                type: 'code',
                code: {
                    language: 'plain text',
                    rich_text: [{
                        type: 'text',
                        text: { content: tableText }
                    }]
                }
            };
            
        case 'code':
            return {
                object: 'block',
                type: 'code',
                code: {
                    language: token.lang || 'plain text',
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text }
                    }]
                }
            };
            
        case 'blockquote':
            return {
                object: 'block',
                type: 'quote',
                quote: {
                    rich_text: parseRichText(token.text)
                }
            };
            
        case 'hr':
            return {
                object: 'block',
                type: 'divider',
                divider: {}
            };
            
        case 'html':
            return {
                object: 'block',
                type: 'code',
                code: {
                    language: 'html',
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text || token.raw }
                    }]
                }
            };
            
        default:
            if (token.text || token.raw) {
                return {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: [{
                            type: 'text',
                            text: { content: token.text || token.raw }
                        }]
                    }
                }
            }
            return null;
    }
}

// 开始导入
async function startImport() {
    try {
        // 显示进度
        showProgress();
        updateProgress(0, '初始化Notion客户端...');
        
        // 初始化Notion客户端
        const token = notionTokenInput.value.trim();
        const rawPageId = pageIdInput.value.trim();
        
        // 从URL中提取页面ID
        const pageId = extractPageIdFromUrl(rawPageId);
        
        // 验证页面ID格式
        if (!/^[a-f0-9]{32}$/i.test(pageId)) {
            throw new Error(`无效的页面ID格式: ${pageId}。请输入有效的Notion页面URL或32位页面ID。`);
        }
        
        notion = createNotionClient(token);
        
        // 验证页面访问权限
        updateProgress(10, '验证页面访问权限...');
        await validatePageAccess(pageId);
        
        const results = [];
        
        // 检查当前输入模式
        const isPasteMode = pasteTab.classList.contains('active');
        
        if (isPasteMode) {
            // 粘贴模式：处理文本内容
            updateProgress(50, '处理粘贴的Markdown内容...');
            
            try {
                const markdownContent = markdownInput.value.trim();
                const result = await importMarkdownText(markdownContent, pageId);
                results.push({ file: '粘贴的内容', success: true, result });
            } catch (error) {
                console.error('导入粘贴内容失败:', error);
                results.push({ file: '粘贴的内容', success: false, error: error.message });
            }
        } else {
            // 文件模式：处理每个文件
            const totalFiles = selectedFiles.length;
            
            for (let i = 0; i < totalFiles; i++) {
                const file = selectedFiles[i];
                const progress = 20 + (i / totalFiles) * 70;
                
                updateProgress(progress, `导入文件: ${file.name}...`);
                
                try {
                    const result = await importMarkdownFile(file, pageId);
                    results.push({ file: file.name, success: true, result });
                } catch (error) {
                    console.error(`导入文件 ${file.name} 失败:`, error);
                    results.push({ file: file.name, success: false, error: error.message });
                }
            }
        }
        
        updateProgress(100, '导入完成!');
        
        // 显示结果
        setTimeout(() => {
            showResults(results);
        }, 1000);
        
    } catch (error) {
        console.error('导入过程失败:', error);
        hideProgress();
        await ipcRenderer.invoke('show-error-dialog', '导入失败', error.message);
    }
}

// 验证页面访问权限
async function validatePageAccess(pageId) {
    try {
        await notion.pages.retrieve({ page_id: pageId });
    } catch (error) {
        // 处理网络连接错误
        if (error.code === 'ECONNREFUSED' || error.message.includes('ECONNREFUSED')) {
            throw new Error('网络连接失败。请检查您的网络连接，或者可能是防火墙/代理设置阻止了对Notion API的访问。如果问题持续存在，请稍后重试。');
        } else if (error.code === 'object_not_found') {
            throw new Error('页面不存在或Integration没有访问权限。请确保已将Integration添加到目标页面，并检查页面ID是否正确。');
        } else if (error.code === 'unauthorized') {
            throw new Error('Token无效或已过期。请检查您的Notion Integration Token是否正确，并确保Token有访问目标页面的权限。');
        } else if (error.status === 401) {
            throw new Error('API令牌认证失败。请检查您的Notion API令牌是否正确，或者令牌是否已过期。');
        } else {
            throw new Error('无法访问页面: ' + error.message + '。如果是网络问题，请检查网络连接或稍后重试。');
        }
    }
}

// 导入Markdown文件
async function importMarkdownFile(file, pageId) {
    // 解析Markdown内容
    const tokens = marked.lexer(file.content);
    const blocks = await convertTokensToNotionBlocks(tokens);
    
    // 分批添加块（Notion API限制每次最多100个块）
    const batchSize = 100;
    const results = [];
    
    for (let i = 0; i < blocks.length; i += batchSize) {
        const batch = blocks.slice(i, i + batchSize);
        
        const response = await notion.blocks.children.append({
            block_id: pageId,
            children: batch
        });
        
        results.push(response);
    }
    
    return results;
}

// 导入Markdown文本内容
async function importMarkdownText(content, pageId) {
    // 解析Markdown内容
    const tokens = marked.lexer(content);
    const blocks = await convertTokensToNotionBlocks(tokens);
    
    // 分批添加块（Notion API限制每次最多100个块）
    const batchSize = 100;
    const results = [];
    
    for (let i = 0; i < blocks.length; i += batchSize) {
        const batch = blocks.slice(i, i + batchSize);
        
        const response = await notion.blocks.children.append({
            block_id: pageId,
            children: batch
        });
        
        results.push(response);
    }
    
    return results;
}

// 将Markdown tokens转换为Notion块
async function convertTokensToNotionBlocks(tokens) {
    const blocks = [];
    
    for (const token of tokens) {
        try {
            // 跳过空的段落和只包含空白字符的内容
            if (token.type === 'paragraph' && (!token.text || token.text.trim() === '')) {
                continue;
            }
            
            // 检查段落是否包含块级数学公式
            if (token.type === 'paragraph' && token.text) {
                const blockMathRegex = /^\s*\$\$([^$]+)\$\$\s*$/;
                const match = token.text.match(blockMathRegex);
                if (match) {
                    // 创建块级数学公式
                    blocks.push({
                        object: 'block',
                        type: 'equation',
                        equation: {
                            expression: match[1].trim()
                        }
                    });
                    continue;
                }
            }
            
            const block = await convertTokenToNotionBlock(token);
            if (block) {
                // 检查是否为数组（列表项）
                if (Array.isArray(block)) {
                    // 过滤掉空的列表项
                    const validBlocks = block.filter(b => {
                        if (b.type === 'paragraph' && b.paragraph && b.paragraph.rich_text) {
                            return b.paragraph.rich_text.some(rt => rt.text && rt.text.content.trim() !== '');
                        }
                        return true;
                    });
                    blocks.push(...validBlocks);
                } else {
                    // 过滤掉空的段落块
                    if (block.type === 'paragraph' && block.paragraph && block.paragraph.rich_text) {
                        const hasContent = block.paragraph.rich_text.some(rt => rt.text && rt.text.content.trim() !== '');
                        if (hasContent) {
                            blocks.push(block);
                        }
                    } else {
                        blocks.push(block);
                    }
                }
            }
        } catch (error) {
            console.warn('转换token失败:', token, error);
            // 如果转换失败，创建一个文本块
            blocks.push({
                object: 'block',
                type: 'paragraph',
                paragraph: {
                    rich_text: [{
                        type: 'text',
                        text: { content: token.raw || '转换失败的内容' }
                    }]
                }
            });
        }
    }
    
    return blocks;
}

// 将单个token转换为Notion块
async function convertTokenToNotionBlock(token) {
    switch (token.type) {
        case 'heading':
            const headingLevel = Math.min(token.depth, 3); // Notion只支持1-3级标题
            return {
                object: 'block',
                type: `heading_${headingLevel}`,
                [`heading_${headingLevel}`]: {
                    rich_text: parseRichText(token.text)
                }
            };
            
        case 'paragraph':
            return {
                object: 'block',
                type: 'paragraph',
                paragraph: {
                    rich_text: parseRichText(token.text)
                }
            };
            
        case 'list':
            // 处理列表项
            const listBlocks = [];
            for (const item of token.items) {
                // 检查是否为任务列表 - 只有明确包含 [ ] 或 [x] 格式的才是任务列表
                const taskRegex = /^\s*\[[ x]\]/i;
                const isTask = taskRegex.test(item.text);
                const text = item.text.replace(/^\s*\[[ x]\]\s*/i, ''); // 移除任务标记
                
                // 跳过空的列表项
                if (!text || text.trim() === '') {
                    continue;
                }
                
                if (isTask) {
                    listBlocks.push({
                        object: 'block',
                        type: 'to_do',
                        to_do: {
                            rich_text: parseRichText(text),
                            checked: item.checked || false
                        }
                    });
                } else {
                    listBlocks.push({
                        object: 'block',
                        type: token.ordered ? 'numbered_list_item' : 'bulleted_list_item',
                        [token.ordered ? 'numbered_list_item' : 'bulleted_list_item']: {
                            rich_text: parseRichText(text)
                        }
                    });
                }
            }
            return listBlocks;
            
        case 'table':
            // Notion不直接支持表格，转换为代码块显示
            const tableText = convertTableToText(token);
            return {
                object: 'block',
                type: 'code',
                code: {
                    language: 'plain text',
                    rich_text: [{
                        type: 'text',
                        text: { content: tableText }
                    }]
                }
            };
            
        case 'code':
            return {
                object: 'block',
                type: 'code',
                code: {
                    language: token.lang || 'plain text',
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text }
                    }]
                }
            };
            
        case 'blockquote':
            return {
                object: 'block',
                type: 'quote',
                quote: {
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text }
                    }]
                }
            };
            
        case 'hr':
            return {
                object: 'block',
                type: 'divider',
                divider: {}
            };
            
        case 'html':
            // HTML内容转换为代码块
            return {
                object: 'block',
                type: 'code',
                code: {
                    language: 'html',
                    rich_text: [{
                        type: 'text',
                        text: { content: token.text || token.raw }
                    }]
                }
            };
            
        default:
            // 对于不支持的类型，创建段落
            if (token.text || token.raw) {
                const content = token.text || token.raw;
                // 跳过空内容
                if (!content || content.trim() === '') {
                    return null;
                }
                return {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: parseRichText(content)
                    }
                };
            }
            return null;
    }
}

// 将表格转换为文本格式
function convertTableToText(tableToken) {
    let result = '';
    
    // 添加表头
    if (tableToken.header && tableToken.header.length > 0) {
        const headerRow = tableToken.header.map(cell => cell.text).join(' | ');
        result += headerRow + '\n';
        
        // 添加分隔线
        const separator = tableToken.header.map(() => '---').join(' | ');
        result += separator + '\n';
    }
    
    // 添加表格行
    if (tableToken.rows && tableToken.rows.length > 0) {
        for (const row of tableToken.rows) {
            const rowText = row.map(cell => cell.text).join(' | ');
            result += rowText + '\n';
        }
    }
    
    return result.trim();
}

// 显示进度
function showProgress() {
    progressSection.style.display = 'block';
    resultSection.style.display = 'none';
    importBtn.disabled = true;
}

// 隐藏进度
function hideProgress() {
    progressSection.style.display = 'none';
    importBtn.disabled = false;
    validateInputs();
}

// 更新进度
function updateProgress(percent, text) {
    progressFill.style.width = `${percent}%`;
    progressText.textContent = text;
}

// 显示结果
function showResults(results) {
    hideProgress();
    
    const successCount = results.filter(r => r.success).length;
    const failCount = results.length - successCount;
    
    let resultClass = 'result-success';
    let title = '✅ 导入成功!';
    
    if (failCount > 0) {
        resultClass = failCount === results.length ? 'result-error' : 'result-warning';
        title = failCount === results.length ? '❌ 导入失败' : '⚠️ 部分导入成功';
    }
    
    const detailsHtml = results.map(result => {
        const icon = result.success ? '✅' : '❌';
        const status = result.success ? '成功' : `失败: ${result.error}`;
        return `<div>${icon} ${result.file}: ${status}</div>`;
    }).join('');
    
    resultContent.className = `result-content ${resultClass}`;
    resultContent.innerHTML = `
        <div class="result-title">${title}</div>
        <div class="result-details">
            <p>成功: ${successCount} 个文件，失败: ${failCount} 个文件</p>
            <div style="margin-top: 10px;">${detailsHtml}</div>
        </div>
    `;
    
    resultSection.style.display = 'block';
    
    // 滚动到结果区域
    resultSection.scrollIntoView({ behavior: 'smooth' });
    
    // 保存导入历史
    saveImportHistory(results);
}

// 保存导入历史
function saveImportHistory(results) {
    const history = JSON.parse(localStorage.getItem('import-history') || '[]');
    
    const historyItem = {
        timestamp: new Date().toISOString(),
        results: results,
        totalFiles: results.length,
        successCount: results.filter(r => r.success).length,
        failCount: results.filter(r => !r.success).length
    };
    
    history.unshift(historyItem);
    
    // 只保留最近20条记录
    if (history.length > 20) {
        history.splice(20);
    }
    
    localStorage.setItem('import-history', JSON.stringify(history));
    loadImportHistory();
}

// 加载导入历史
function loadImportHistory() {
    const history = JSON.parse(localStorage.getItem('import-history') || '[]');
    
    if (history.length === 0) {
        historyContent.innerHTML = '<p class="no-history">暂无导入历史</p>';
        return;
    }
    
    const historyHtml = history.map((item, index) => {
        const date = new Date(item.timestamp).toLocaleString('zh-CN');
        const statusClass = item.failCount === 0 ? 'success' : 
                           item.successCount === 0 ? 'error' : 'warning';
        
        const detailsHtml = item.results.map(result => {
            const icon = result.success ? '✅' : '❌';
            const status = result.success ? '成功' : `失败: ${result.error}`;
            return `<div class="history-file">${icon} ${result.file}: ${status}</div>`;
        }).join('');
        
        return `
            <div class="history-item">
                <div class="history-header ${statusClass}">
                    <span class="history-date">${date}</span>
                    <span class="history-summary">
                        总计: ${item.totalFiles} | 成功: ${item.successCount} | 失败: ${item.failCount}
                    </span>
                </div>
                <div class="history-details">
                    ${detailsHtml}
                </div>
            </div>
        `;
    }).join('');
    
    historyContent.innerHTML = historyHtml;
}

// 切换历史记录显示
function toggleHistory() {
    const isHidden = historyContent.style.display === 'none';
    
    historyContent.style.display = isHidden ? 'block' : 'none';
    toggleHistoryBtn.textContent = isHidden ? '隐藏历史' : '显示历史';
}

// 清除历史记录
function clearHistory() {
    if (confirm('确定要清除所有导入历史吗？此操作不可撤销。')) {
        localStorage.removeItem('import-history');
        loadImportHistory();
    }
}