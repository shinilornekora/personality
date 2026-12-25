# Personality

[English](README.md) · [Русский](README.ru.md) · **中文**

一个人的全部健康历史，尽在一个圆环之中：三维人体、九大身体系统、化验图表，以及可以从出生开始播放的人生轨迹。

![开始界面](docs/img/zh/home.jpg)

应用会生成**一个 HTML 文件**。双击即可打开，无需联网，也不会自行访问任何地址。您的数据始终在您手中。

界面支持中文、英文和俄文，可在屏幕角落切换。记录本身保留文件的原文，译文可以放在同一个数据文件中，见[数据格式](docs/format.zh.md#语言)。

> 所有图片中的人物均为虚构。

| 身体 | 轨迹 |
|---|---|
| ![身体](docs/img/zh/body.jpg) | ![轨迹](docs/img/zh/path.jpg) |

## 查看演示

需要 [Node.js](https://nodejs.org) 20 或更新版本。

```sh
npm install
npm run build
```

打开 `dist/Personality.html`。

## 借助智能体制作自己的版本

1. 下载本仓库，用 Claude Code 或其他能处理文件的智能体打开该文件夹。
2. 例如这样告诉它：

   > 请阅读 AGENTS.md。我的医疗文件在 `<路径>`。请把它们整理成 data/person.json 并生成应用。

3. 智能体会把文件转录成清晰的结构，进行检查并生成文件。请查看带虚线框的记录：其中有内容难以辨认。

请注意，云端智能体会把读取的内容发送到其开发商的服务器。请自行判断这对医疗文件是否合适。

## 手动制作

按照[数据格式](docs/format.zh.md)编写 `data/person.json`，可参考 [`examples/demo.json`](examples/demo.json)，然后运行：

```sh
npm run validate -- data/person.json
npm run build -- data/person.json
```

## 工作原理

```
文件  →  data/person.json  →  检查  →  dist/Personality.html
         清晰的格式                    一个独立文件
```

| 文件夹 | 内容 |
|---|---|
| `docs/` | 数据格式与 JSON Schema |
| `examples/` | 演示：虚构人物 |
| `src/` | 界面与三维场景 |
| `tools/` | 检查与构建 |
| `mesh/` | 从婴儿成长到成人的人体模型 |

## 避免误传

`data/` 和 `dist/` 不会被提交。生成的 HTML 包含全部历史，请不要公开，也不要发给不信任的人。展示时请使用演示版本。

## 尚未实现

- 只有一个示意性的男性人体模型。
- 圆环目前只有“健康”一个部分。它可以分成多个部分，但相应界面尚未编写。

这是个人档案，不是医疗应用：它不作诊断，也不评价健康状况。

## 许可

代码：[MIT](LICENSE)。人体模型源自 [MakeHuman](https://github.com/makehumancommunity/makehuman)（CC0），字体为 Jura 和 Fira Sans Condensed（OFL），三维使用 [three.js](https://threejs.org)（MIT）。中文使用系统自带字体。

与 Claude 共同制作。
