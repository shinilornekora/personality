# 数据格式

[English](format.md) · [Русский](format.ru.md) · **中文**

一个 JSON 文件描述一个人。实例：[`examples/demo.json`](../examples/demo.json)（人物为虚构）。供编辑器和智能体使用的 Schema：[`personality.schema.json`](personality.schema.json)。

```json
{
  "version": 1,
  "language": "zh",
  "person": { "birth": "2003-02-10", "lastRecord": "2020-07-20" },
  "source": { "pages": 120, "unclear": 38 },
  "records": [
    { "type": "visit", "date": "2007-05-14", "title": "水痘", "text": "皮肤出疹，体温最高 37.8",
      "specialist": "儿科", "systems": ["inf"], "acute": ["inf"], "source": "IMG_0142.jpg" }
  ]
}
```

必填：`version`、`person.birth` 和至少一条记录。未填写 `lastRecord` 时，使用最后一条记录的日期。

`person` 还可以包含 `sex`（`f` 或 `m`，省略时为男性）、`name` 和 `kind`：`human`、`dog`、`cat`、`rabbit`、`ferret`、`rodent`、`bird` 或 `other`。人体或动物模型以及疫苗计划由此决定。

## 记录：`records`

| 字段 | 含义 |
|---|---|
| `type` | `visit` 就诊、`diagnosis` 诊断、`lab` 化验、`imaging` 检查、`event` 事件、`vaccine` 疫苗、`allergy` 过敏、`prescription` 处方 |
| `date` | `2007-05-14`、`2007-05` 或 `2007`。不完整的日期会自动标为不确定。没有日期的记录只出现在档案中 |
| `title`、`text` | 标题（通常是诊断）和详情，至少填写一项 |
| `systems` | 所属身体系统，见下文。常规体检可留空 |
| `spots` | 身体上的标记点。不填写时，会根据文字中的中文、英文或俄文词语自动匹配 |
| `acute` | 该记录在哪些系统中属于**急性疾病**。轨迹据此计算 |
| `recovered` | 记录注明已痊愈时为 `true` |
| `newEpisode` | 距上一条记录时间很短，但属于新的疾病时为 `true` |
| `specialist` | 医生专科，不写姓名 |
| `prescriptions` | 字符串列表 |
| `lab` | 化验指标：`name`、`value`、`unit`、`min`、`max`（同一化验单上的参考范围）、`norm`（文字形式的参考值）、`uncertain` |
| `uncertain`、`dateUncertain` | 内容或日期难以辨认。该记录会以虚线框出 |
| `source` | 记录来源：文件名、页码。显示在卡片上 |
| `files` | 文件图片（jpg、png、webp、gif）：相对于 JSON 文件的路径列表。图片会写入 HTML，并在记录处打开。PDF 请逐页存为图片 |

## 系统与标记点

| 系统 | 名称 | 内置标记点 |
|---|---|---|
| `resp` | 呼吸系统 | `nose`、`throat`、`lungs` |
| `gi` | 消化系统 | `liver`（胆囊）、`stomach`、`gut`、`esoph`（食管） |
| `inf` | 感染与疫苗 | `immun` |
| `eye` | 视力 | `eyeL`、`eyeR` |
| `skin` | 过敏与皮肤 | `skin`、`allergy` |
| `bone` | 骨骼与韧带 | 锁骨 `clav`（右）和 `clavL`、`nosebone`、`spine`、`wristR` 和 `wrist`（左）、`knee`（右）和 `kneeL`、跟腱 `achR` 和 `achL` |
| `uro` | 泌尿生殖系统 | `uro` |
| `blood` | 血液与心脏 | `hema` |
| `neuro` | 神经系统 | `nerv` |
| `fem` | 女性健康 | `fem` |

没有记录的系统不会显示。可以给内置系统改名、添加自己的系统，并设置自己的标记点：

```json
"systems": [{ "id": "teeth", "name": "牙齿", "description": "牙科" }],
"spots": [{ "id": "jaw", "system": "teeth", "name": "颌骨", "anchor": [0, 0.885, 0.03], "radius": 0.04 }]
```

`anchor` 是高度为 1 的成人模型上的位置：`x` 指向观看者右侧（即身体左侧），`y` 从地面向上，`z` 朝向观看者。人体成长时，标记点会自动移动。标记点最多 32 个，其中 26 个为内置。

## 其他内容

- `growth`：测量值 `{ "date", "weightKg", "heightCm", "uncertain" }`。人体模型随身高变化。没有测量值时身高仅为示意，应用会注明。
- `milestones`：里程碑 `{ "date", "title", "system", "text" }`，即人生中的重要节点，8 至 16 个。不填写时只有出生和最后一条记录。
- `charts`：`lab` 指标的图表：`{ "system", "title", "unit", "note", "series": [{ "lab": "血红蛋白 (HGB)", "name": "" }] }`。`lab` 必须与指标名称完全一致，序列为一个或两个。
- `source.pages` 和 `source.unclear`：已转录的页数，以及仍不清楚的地方的数量。

## 语言

- `language`：记录所用的语言，`zh`、`en` 或 `ru`。如果没有浏览器语言的译文，应用会以该语言打开。
- `translations`：记录本身的译文，可选。每种语言一个词典，形式为“文件中的文字”: “译文”。没有译文的文字按原样显示，档案搜索同时支持原文和译文。

```json
"language": "ru",
"translations": {
  "en": { "Ветряная оспа": "Chickenpox", "Педиатр": "Paediatrician" },
  "zh": { "Ветряная оспа": "水痘", "Педиатр": "儿科" }
}
```

列出尚未翻译的文字（可直接填写）：`npm run strings -- data/person.json zh`。内置的系统、标记点和记录类型无需翻译。`charts` 中 `lab` 的指标名称始终使用原文。

## 轨迹如何计算

曲线显示此前 12 个月内新发的急性疾病次数。它统计的是记录，并不评价健康状况。

`acute` 中系统相同的连续记录合并为一次发病。出现以下情况时，算作新的一次：

- 距上一条记录超过 21 天（如果新记录是关于痊愈的，则为超过 35 天）；
- 上一条记录有 `recovered`，且已过去 3 天以上；
- 该记录带有 `newEpisode`。

如果一条记录同时属于两个系统的发病，该疾病只计算一次。
