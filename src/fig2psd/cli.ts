#!/usr/bin/env node

import Fig2PsdConverter from './index.js';
import * as path from 'path';
import * as fs from 'fs';

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('使用方法: fig2psd <输入文件.fig> <输出文件.psd>');
    console.log('');
    console.log('示例:');
    console.log('  fig2psd input.fig output.psd');
    console.log('');
    console.log('支持的 Fig 文件格式:');
    console.log('  - JSON 格式的 Fig 文件');
    console.log('  - 自定义文本格式的 Fig 文件');
    console.log('');
    console.log('转换功能:');
    console.log('  - 文本元素 -> PSD 文本图层');
    console.log('  - 图片元素 -> PSD 图片图层');
    console.log('  - 矢量元素 -> PSD 图层');
    console.log('  - 组元素 -> PSD 组图层');
    process.exit(1);
  }

  const inputFile = args[0];
  const outputFile = args[1];

  // 检查输入文件是否存在
  if (!fs.existsSync(inputFile)) {
    console.error(`错误: 输入文件不存在: ${inputFile}`);
    process.exit(1);
  }

  // 检查文件扩展名
  const inputExt = path.extname(inputFile).toLowerCase();
  const outputExt = path.extname(outputFile).toLowerCase();

  if (inputExt !== '.fig') {
    console.error(`错误: 输入文件必须是 .fig 格式: ${inputFile}`);
    process.exit(1);
  }

  if (outputExt !== '.psd') {
    console.error(`错误: 输出文件必须是 .psd 格式: ${outputFile}`);
    process.exit(1);
  }

  try {
    console.log(`开始转换: ${inputFile} -> ${outputFile}`);
    
    const converter = new Fig2PsdConverter();
    await converter.convert(inputFile, outputFile);
    
    console.log('转换完成!');
  } catch (error) {
    console.error('转换失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { main }; 