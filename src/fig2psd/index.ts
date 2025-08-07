import { writePsdBuffer } from "ag-psd";
import type { Psd, Layer, PixelData, Color } from "ag-psd";
import * as fs from "fs";
import * as path from "path";
import { Jimp } from "jimp";

// Fig 文件元素类型定义
interface FigElement {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  opacity?: number;
  visible?: boolean;
  children?: FigElement[];
}

interface FigTextElement extends FigElement {
  type: "text";
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  fontWeight?: string;
  textAlign?: string;
}

interface FigImageElement extends FigElement {
  type: "image";
  imageData: string; // base64 encoded image data
  imageFormat: string;
}

interface FigVectorElement extends FigElement {
  type: "vector";
  pathData: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

interface FigGroupElement extends FigElement {
  type: "group";
  children: FigElement[];
}

// Fig 文件结构
interface FigFile {
  version: string;
  name: string;
  elements: FigElement[];
  width: number;
  height: number;
  backgroundColor?: string;
}

export class Fig2PsdConverter {
  private psd: Psd;

  constructor() {
    this.psd = {
      width: 800,
      height: 600,
      channels: 4,
      colorMode: 3, // RGB
      children: [],
    };
  }

  /**
   * 将 Fig 文件转换为 PSD 文件
   * @param figFilePath Fig 文件路径
   * @param outputPath 输出 PSD 文件路径
   */
  async convert(figFilePath: string, outputPath: string): Promise<void> {
    try {
      // 读取 Fig 文件
      const figData = await this.readFigFile(figFilePath);

      // 解析 Fig 文件内容
      const figFile = this.parseFigFile(figData);

      // 设置 PSD 画布尺寸
      this.psd.width = figFile.width;
      this.psd.height = figFile.height;

      // 转换所有元素
      await this.convertElements(figFile.elements);

      // 写入 PSD 文件
      await this.writePsdFile(outputPath);

      console.log(`转换完成: ${figFilePath} -> ${outputPath}`);
    } catch (error) {
      console.error("转换失败:", error);
      throw error;
    }
  }

  /**
   * 读取 Fig 文件
   */
  private async readFigFile(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, "utf8", (err, data) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      });
    });
  }

  /**
   * 解析 Fig 文件内容
   */
  private parseFigFile(data: string): FigFile {
    try {
      // 这里需要根据实际的 Fig 文件格式进行解析
      // 由于 Fig 文件格式可能比较复杂，这里提供一个基础实现
      const figFile: FigFile = {
        version: "1.0",
        name: "Untitled",
        width: 800,
        height: 600,
        elements: [],
      };

      // 尝试解析 JSON 格式的 Fig 文件
      try {
        const parsed = JSON.parse(data);
        if (parsed.version && parsed.elements) {
          return parsed;
        }
      } catch {
        // 如果不是 JSON 格式，尝试其他解析方式
        this.parseCustomFigFormat(data, figFile);
      }

      return figFile;
    } catch (error) {
      throw new Error(`解析 Fig 文件失败: ${error}`);
    }
  }

  /**
   * 解析自定义 Fig 格式
   */
  private parseCustomFigFormat(data: string, figFile: FigFile): void {
    // 这里实现自定义的 Fig 文件格式解析
    // 可以根据实际的文件格式进行调整

    const lines = data.split("\n");
    let currentElement: FigElement | null = null;

    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed.startsWith("ELEMENT:")) {
        // 解析元素定义
        const elementData = trimmed.substring(8);
        const parts = elementData.split(",");

        if (parts.length >= 6) {
          currentElement = {
            id: parts[0],
            name: parts[1],
            type: parts[2],
            x: parseFloat(parts[3]),
            y: parseFloat(parts[4]),
            width: parseFloat(parts[5]),
            height: parseFloat(parts[6]),
          };

          figFile.elements.push(currentElement);
        }
      } else if (trimmed.startsWith("TEXT:") && currentElement) {
        // 解析文本元素
        const textData = trimmed.substring(5);
        const textElement = currentElement as FigTextElement;
        textElement.type = "text";
        textElement.text = textData;
        textElement.fontSize = 16;
        textElement.fontFamily = "Arial";
        textElement.color = "#000000";
      } else if (trimmed.startsWith("IMAGE:") && currentElement) {
        // 解析图片元素
        const imageData = trimmed.substring(6);
        const imageElement = currentElement as FigImageElement;
        imageElement.type = "image";
        imageElement.imageData = imageData;
        imageElement.imageFormat = "png";
      } else if (trimmed.startsWith("VECTOR:") && currentElement) {
        // 解析矢量元素
        const vectorData = trimmed.substring(7);
        const vectorElement = currentElement as FigVectorElement;
        vectorElement.type = "vector";
        vectorElement.pathData = vectorData;
        vectorElement.fillColor = "#000000";
      }
    }
  }

  /**
   * 转换所有元素
   */
  private async convertElements(elements: FigElement[]): Promise<void> {
    for (const element of elements) {
      await this.convertElement(element);
    }
  }

  /**
   * 转换单个元素
   */
  private async convertElement(element: FigElement): Promise<void> {
    switch (element.type) {
      case "text":
        await this.convertTextElement(element as FigTextElement);
        break;
      case "image":
        await this.convertImageElement(element as FigImageElement);
        break;
      case "vector":
        await this.convertVectorElement(element as FigVectorElement);
        break;
      case "group":
        await this.convertGroupElement(element as FigGroupElement);
        break;
      default:
        console.warn(`未知元素类型: ${element.type}`);
    }
  }

  /**
   * 转换文本元素
   */
  private async convertTextElement(element: FigTextElement): Promise<void> {
    const textLayer: Layer = {
      name: element.name,
      top: element.y,
      left: element.x,
      bottom: element.y + element.height,
      right: element.x + element.width,
      opacity: element.opacity || 1,
      hidden: element.visible === false,
      text: {
        text: element.text,
        style: {
          fontSize: element.fontSize,
          fillColor: this.parseColor(element.color),
        },
      },
    };

    this.psd.children!.push(textLayer);
  }

  /**
   * 从 Base64 数据创建图片数据
   */
  private async createImageDataFromBase64(
    base64: string,
    width: number,
    height: number
  ): Promise<PixelData> {
    try {
      // 移除 data:image/...;base64, 前缀
      const base64Data = base64.split(",")[1] || base64;
      const buffer = Buffer.from(base64Data, "base64");

      // 使用 Jimp 读取图片数据
      const image = await Jimp.read(buffer);

      // 获取图片的实际尺寸
      const imgWidth = image.bitmap.width;
      const imgHeight = image.bitmap.height;

      // 创建目标尺寸的像素数据
      const pixelData = new Uint8ClampedArray(width * height * 4);

      // 如果图片尺寸与目标尺寸不同，进行简单的缩放
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const targetIndex = (y * width + x) * 4;

          // 计算源图片中的对应位置
          const srcX = Math.floor((x / width) * imgWidth);
          const srcY = Math.floor((y / height) * imgHeight);
          const srcIndex = (srcY * imgWidth + srcX) * 4;

          // 复制像素数据
          pixelData[targetIndex] = image.bitmap.data[srcIndex]; // Red
          pixelData[targetIndex + 1] = image.bitmap.data[srcIndex + 1]; // Green
          pixelData[targetIndex + 2] = image.bitmap.data[srcIndex + 2]; // Blue
          pixelData[targetIndex + 3] = image.bitmap.data[srcIndex + 3]; // Alpha
        }
      }

      return {
        data: pixelData,
        width,
        height,
      };
    } catch (error) {
      console.warn("图片数据处理失败，使用默认数据:", error);

      // 返回默认的透明图片数据
      const pixelData = new Uint8ClampedArray(width * height * 4);
      for (let i = 0; i < pixelData.length; i += 4) {
        pixelData[i] = 0; // Red
        pixelData[i + 1] = 0; // Green
        pixelData[i + 2] = 0; // Blue
        pixelData[i + 3] = 0; // Alpha (透明)
      }

      return {
        data: pixelData,
        width,
        height,
      };
    }
  }

  /**
   * 转换图片元素
   */
  private async convertImageElement(element: FigImageElement): Promise<void> {
    try {
      // 使用 Jimp 处理图片数据
      const imageData = await this.createImageDataFromBase64(
        element.imageData,
        element.width,
        element.height
      );

      const imageLayer: Layer = {
        name: element.name,
        top: element.y,
        left: element.x,
        bottom: element.y + element.height,
        right: element.x + element.width,
        opacity: element.opacity || 1,
        hidden: element.visible === false,
        imageData: imageData,
      };

      this.psd.children!.push(imageLayer);
    } catch (error) {
      console.error(`转换图片元素失败: ${element.name}`, error);
    }
  }

  /**
   * 转换矢量元素
   */
  private async convertVectorElement(element: FigVectorElement): Promise<void> {
    // 注意：ag-psd 可能不直接支持矢量路径
    // 这里我们将矢量转换为图片图层
    const vectorLayer: Layer = {
      name: element.name,
      top: element.y,
      left: element.x,
      bottom: element.y + element.height,
      right: element.x + element.width,
      opacity: element.opacity || 1,
      hidden: element.visible === false,
      vectorFill: {
        type: "color",
        color: {
          r: 0,
          g: 0,
          b: 0,
        },
      },
      vectorMask: {
        disable: false,
        fillStartsWithAllPixels: false,
        invert: false,
        notLink: false,
        paths: [
          {
            fillRule: "even-odd",
            knots: [
              {
                linked: true,
                points: [0, 50, 0, 50, 0, 50],
              },
              {
                linked: true,
                points: [50, 50, 50, 50, 50, 50],
              },
              {
                linked: true,
                points: [50, 100, 50, 100, 50, 100],
              },
              {
                linked: true,
                points: [0, 100, 0, 100, 0, 100],
              },
            ],
            open: true,
          },
        ],
      },
    };

    this.psd.children!.push(vectorLayer);
  }

  /**
   * 转换组元素
   */
  private async convertGroupElement(element: FigGroupElement): Promise<void> {
    const groupLayer: Layer = {
      name: element.name,
      top: element.y,
      left: element.x,
      bottom: element.y + element.height,
      right: element.x + element.width,
      opacity: element.opacity || 1,
      hidden: element.visible === false,
      children: [],
    };

    // 转换子元素
    for (const child of element.children) {
      await this.convertElement(child);
    }

    this.psd.children!.push(groupLayer);
  }

  /**
   * 解析颜色值
   */
  private parseColor(color: string): Color {
    if (color.startsWith("#")) {
      const hex = color.substring(1);
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return { r, g, b, a: 255 };
    }
    return { r: 0, g: 0, b: 0, a: 255 };
  }

  /**
   * 写入 PSD 文件
   */
  private async writePsdFile(outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // 确保输出目录存在
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        // 使用 ag-psd 写入 PSD 文件
        const buffer = writePsdBuffer(this.psd);
        fs.writeFileSync(outputPath, buffer);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }
}

// 导出转换器类
export default Fig2PsdConverter;
