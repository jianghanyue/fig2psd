// 使用示例
import Fig2PsdConverter from '../dist/index.js';

async function example() {
  try {
    const converter = new Fig2PsdConverter();
    
    // 转换 JSON 格式的 Fig 文件
    await converter.convert('examples/sample.fig', 'examples/from-json.psd');
    console.log('JSON 格式转换完成');
    
    // 转换自定义格式的 Fig 文件
    await converter.convert('examples/sample-custom.fig', 'examples/from-custom.psd');
    console.log('自定义格式转换完成');
    
  } catch (error) {
    console.error('转换失败:', error);
  }
}

example(); 