# 大肥鱼开源榜 (Dafeiyu OSS Rank)

> **在大造轮子时代，按领域统计出观众心目中最好的开源项目。**

🌐 **在线互动榜单（GitHub Pages）**：https://guohuiyuan.github.io/dafeiyu-oss-rank/

本仓库归档视频栏目 **《大肥鱼开源榜》** 全部历史期数的完整排名数据（JSON / CSV）、双维算分明细、B 站单项目专题视频索引、开源遗珠名单与评论区补漏记录。

## 已发布期数

| 期数 | 主题 | B 站正片 | 主榜数量 | 开源遗珠 | 冠军项目 | 数据下载 |
|:---:|---|---|---:|---:|---|---|
| **#02** | 支持 B 站音源的开源音乐神器总榜 | [BV1ELkozmE2S](https://www.bilibili.com/video/BV1ELkozmE2S) | 23 款 | 6 款 | **NeriPlayer 音理**（1,744,474 分） | [ep02.json](data/ep02.json) · [ep02.csv](data/ep02.csv) |
| **#01** | Snipaste 开源截图替代品总榜 | [BV18Mk9zREqx](https://www.bilibili.com/video/BV18Mk9zREqx) | 17 款 | 13 款 | **ShareX**（735,333 分） | [ep01.json](data/ep01.json) · [ep01.csv](data/ep01.csv) |

## 公开双维计分公式

```text
综合总分 = GitHub 开源分 + B 站互动分

GitHub 开源分 = round((Star × 10 + Fork × 25) × 修正G)
  其中 修正G = min(1.0, (30,000 + Star) / (2 × Star))

B 站互动分 = round(播放 × 修正A + 赞×10 + 币×20 + 藏×20 + 评×30 + 享×20 + 弹×10)
  其中 修正A = min(1.0, (100,000 + 播放) / (2 × 播放))
```

- **单项目专题视频原则**：B 站维度仅采信该项目的单项目专题介绍视频，排除多软件合集盘点；暂无专题视频的高质量开源项目统一收录进「开源遗珠（不计分）」。
- **纠偏与自荐**：如果你发现某个赛道有漏掉的优秀开源项目或更高分的单项目 B 站视频，欢迎提 Issue 或 PR 补充！

## 目录结构

```text
.
├── index.html          # 零构建静态交互官网（GitHub Pages 直接部署）
├── styles.css          # 大肥鱼开源榜视觉样式
├── app.js              # 期数切换、搜索筛选、多维排序、算分明细展开
├── data/
│   ├── episodes.json   # 期数索引（新增第三期只需追加一条配置）
│   ├── ep01.json / csv # 第一期最新全量数据（17 强主榜 + 13 款开源遗珠）
│   └── ep02.json / csv # 第二期完整数据
└── assets/
    ├── covers/         # 各期 16:9 封面
    ├── icons/          # 各期项目图标
    └── mascot/         # 看板娘「大肥鱼」头像
```

## 致谢

- 看板娘「大肥鱼」动作素材：[hunmer/aboutme-pets](https://github.com/hunmer/aboutme-pets)
- 榜单形态与修正倍率设计致敬经典栏目：《周刊哔哩哔哩排行榜》

## 开源协议

本项目基于 **[GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)** 开源。
