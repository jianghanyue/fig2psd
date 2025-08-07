# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

# Fig2PSD Converter

一个将 .fig 文件转换为 .psd 文件的工具，支持矢量元素、图片、文字的转换。

## 功能特性

- ✅ **文本元素转换**: 将 Fig 文本元素转换为 PSD 文本图层
- ✅ **图片元素转换**: 将 Fig 图片元素转换为 PSD 图片图层  
- ✅ **矢量元素转换**: 将 Fig 矢量元素转换为 PSD 图层
- ✅ **组元素转换**: 将 Fig 组元素转换为 PSD 组图层
- ✅ **支持多种格式**: JSON 格式和自定义文本格式的 Fig 文件
- ✅ **保持属性**: 转换时保持位置、大小、透明度等属性

## 安装

```bash
npm install
```

## 快速开始

```bash
# 构建项目
npm run build

# 转换 Fig 文件到 PSD
npm run convert input.fig output.psd

# 运行测试
npm run test
```

## 使用方法

### 命令行工具

```bash
# 基本用法
npm run convert <输入文件.fig> <输出文件.psd>

# 示例
npm run convert examples/sample.fig examples/output.psd
```

### 编程接口

```typescript
import Fig2PsdConverter from './src/fig2psd/index.js';

const converter = new Fig2PsdConverter();
await converter.convert('input.fig', 'output.psd');
```

## 支持的 Fig 文件格式

### 1. JSON 格式

```json
{
  "version": "1.0",
  "name": "设计文件",
  "width": 800,
  "height": 600,
  "elements": [
    {
      "id": "text1",
      "name": "文本元素",
      "type": "text",
      "x": 100,
      "y": 50,
      "width": 200,
      "height": 40,
      "text": "Hello World",
      "fontSize": 24,
      "fontFamily": "Arial",
      "color": "#000000"
    }
  ]
}
```

### 2. 自定义文本格式

```
ELEMENT:text1,标题文本,text,100,50,200,40
TEXT:Hello World
ELEMENT:image1,示例图片,image,100,120,200,150
IMAGE:iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
```

## 元素类型支持

### 文本元素 (text)
- 文本内容
- 字体大小
- 字体族
- 颜色
- 位置和大小

### 图片元素 (image)
- Base64 编码的图片数据
- 图片格式 (PNG, JPEG 等)
- 位置和大小

### 矢量元素 (vector)
- SVG 路径数据
- 填充颜色
- 描边颜色和宽度
- 位置和大小

### 组元素 (group)
- 包含子元素
- 位置和大小
- 子元素继承组的位置

## 开发

### 构建项目

```bash
npm run build
```

### 运行测试

```bash
npm run test
```

### 代码检查

```bash
npm run lint
```

## 技术栈

- **TypeScript**: 类型安全的 JavaScript
- **ag-psd**: PSD 文件读写库
- **Node.js**: 运行时环境

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### v0.1.0
- 初始版本
- 支持基本的 Fig 到 PSD 转换
- 支持文本、图片、矢量、组元素转换
