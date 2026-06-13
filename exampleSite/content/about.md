---
title: "about"
date: 2024-01-01
type: "about"
eyebrow: "// about"
terminalFile: "about.md"
---

## 我是谁

我是 **Rudeus Greyrat**，一个*转生者*。前世活得一团糟，这一世我打算把每件事
都认真做好 —— 包括学会这个世界所有的魔法。

这个页面既是我的自我介绍，也顺便把 Aincrad 主题支持的各种排版元素展示一遍，
方便你照着改成自己的关于页。删掉 `content/about.md` 重写就行。

> 「在你想开始的那一刻，就是最年轻的时候。」—— 这句话我一直记着。

## 我的魔法（技术栈）

- **擅长**：水系、火系、风系、土系 —— 四系全能，无咏唱
- **在学**：治愈魔法、召唤魔法
- **工具**：魔杖、魔导书、还有一颗不服输的心

常用关键词，顺便演示行内 `code` 和各种标签配色：

{{< tag text="Water" color="cyan" >}} {{< tag text="Fire" color="flame" >}} {{< tag text="Wind" color="green" >}} {{< tag text="Earth" color="gold" >}} {{< tag text="Healing" color="blue" >}} {{< tag text="Summon" color="purple" >}} {{< tag text="Detoxify" color="pink" >}} {{< tag text="Forbidden" color="red" >}}

标签还有几种变体：{{< tag text="retired" dim="true" >}} 弱化、{{< tag text="Hugo" url="https://gohugo.io/" >}} 可点击跳转。

右上角角标文字和配色都能自定义（`badge` + `badgeStyle`）：{{< tag text="Fireball" color="flame" badge="NEW" badgeStyle="green" >}} {{< tag text="Healing" color="blue" badge="WIP" badgeStyle="blue" >}} {{< tag text="Summon" color="purple" badge="HOT" badgeStyle="red" >}} {{< tag text="Detoxify" color="cyan" badge="实习" badgeStyle="orange" >}} {{< tag text="Forbidden" color="red" badge="禁" badgeStyle="purple" >}} {{< tag text="Earth" color="gold" badge="v2" badgeStyle="gold" >}} {{< tag text="Wind" color="green" badge="beta" badgeStyle="mute" >}}

## 一段咏唱示例

```python
def cast(element: str, level: int) -> str:
    spells = {"fire": "火球术", "water": "水弹术", "wind": "风刃术"}
    if element not in spells:
        return "未知属性，咏唱失败"
    return f"Lv.{level} {spells[element]} 发动！"

print(cast("fire", 99))
```

## 各类提示块

{{< callout type="note" title="备注" >}}
note 型是中性提示，适合补充说明或题外话。
{{< /callout >}}

{{< callout type="recruit" title="招募启事" >}}
recruit 型用强调虚线框，适合放招募、征集这类需要被注意到的内容。
正在寻找愿意一起闯迷宫的同伴。
{{< /callout >}}

{{< callout type="warn" title="注意" >}}
warn 型是警示色，提醒读者小心 —— 比如「禁咒有反噬，慎用」。
{{< /callout >}}

{{< callout type="contact" title="联系我" >}}
contact 型带发光强调，适合放联系方式或行动号召。给我寄信请投到冒险者公会。
{{< /callout >}}

## 我去过的地方

| 地区 | 停留 | 收获 |
| --- | --- | --- |
| 菲托亚领 | 童年 | 启蒙、第一颗火球 |
| 魔大陆 | 流浪期 | 实战、结识同伴 |
| 拉诺亚王国 | 求学 | 系统学习魔法 |

## 找到我

- 公会档案：[Rudeus Greyrat](https://example.com/rudeus)
- 飞页传讯：rudeus@example.com
