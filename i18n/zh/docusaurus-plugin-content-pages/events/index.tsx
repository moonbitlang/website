/*
 * Copyright 2026 International Digital Economy Academy
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import Layout from '@theme/Layout'
import styles from './styles.module.css'
import Link from '@docusaurus/Link'

type Activity = {
  label: string
  title: string
  img: string
  href: string
  action: string
  description?: string
}

const groups: { title: string; items: Activity[] }[] = [
  {
    title: '近期活动',
    items: [
      {
        label: '北京 · 2026 年 12 月 27 日 14:00–16:30',
        title: '当 AI 开始编程，软件世界将如何改变？',
        img: '/img/events/beijing-2026-12.png',
        href: 'https://moonbitlang.github.io/Hackathon2026/events/beijing-2026-12-27/',
        action: '查看议程与免费报名',
        description:
          '北京海淀 · 中科院软件所。五场分享，从 MoonBit 1.0 到 RISC-V 原生 AI 系统软件栈。'
      }
    ]
  },
  {
    title: '长期赛事',
    items: [
      {
        label: '线上 · 个人或最多 3 人组队',
        title: 'MoonBit 开源黑客松',
        img: '/img/events/hackathon-2026-12.jpg',
        href: 'https://moonbitlang.github.io/Hackathon2026/',
        action: '查看赛制、奖励与报名',
        description:
          '十二月赛初审通过可获价值 300 元的 MoonBit365 Token，项目验收通过后可获 500 元现金。'
      }
    ]
  },
  {
    title: '往期 Meetup',
    items: [
      {
        label: '成都 · 2025 年',
        title: 'MoonBit Meetup 成都站',
        img: '/img/events/meetup8.png',
        href: 'https://mp.weixin.qq.com/s/libPOjb8pgFaNlMGEORt4Q',
        action: '查看活动'
      },
      {
        label: '2025 年 · 第一期',
        title: 'AI 时代下的编程软件',
        img: '/img/events/meetup7.png',
        href: 'https://mp.weixin.qq.com/s/vDvsqxNAUzkijsPg26RIHA',
        action: '查看活动'
      },
      {
        label: '2024 年 · 年终 Meetup',
        title: 'MoonBit 2024 年度回顾与未来展望',
        img: '/img/events/meetup6.jpg',
        href: 'https://mp.weixin.qq.com/s/wR8rZIoyEihnilHmxYDgCw',
        action: '查看活动'
      },
      {
        label: '上海 · 11 月 3 日',
        title: '第五期 MoonBit Meetup',
        img: '/img/events/meetup5.png',
        href: 'https://mp.weixin.qq.com/s/yaI45jtaE7O9Z7t_46kg5A',
        action: '查看活动'
      },
      {
        label: '新加坡 · 12 月 22–23 日',
        title: 'MoonBit 海外 Meetup',
        img: '/img/events/meetup-haiwai1-1.png',
        href: 'https://mp.weixin.qq.com/s/bMiko2UcIAHPe2RGJypxMw',
        action: '查看活动'
      },
      {
        label: '深圳 · 9 月 1 日',
        title: '第四期 MoonBit Meetup',
        img: '/img/events/meetup4.png',
        href: 'https://mp.weixin.qq.com/s/gu0m2xyKiTDsJHNe6e3SvQ',
        action: '查看活动'
      },
      {
        label: '北京 · 6 月 29 日',
        title: '第三期 MoonBit Meetup',
        img: '/img/events/meetup3.png',
        href: 'https://mp.weixin.qq.com/s/bO4zE8jPzYNpeN1eaYMexA',
        action: '查看活动'
      },
      {
        label: '深圳 · 技术交流',
        title: '探索国产基础软件新发展',
        img: '/img/events/meetup1.png',
        href: 'https://mp.weixin.qq.com/s/eSsu2ZoAfE6yiwPGRTGMRw',
        action: '查看活动'
      },
      {
        label: '深圳 · 技术交流',
        title: 'AI 时代下的新编程',
        img: '/img/events/meetup2.png',
        href: 'https://mp.weixin.qq.com/s/Q8129AQo0z_en-EEZWMUxA',
        action: '查看活动'
      }
    ]
  },
  {
    title: '往期编程比赛',
    items: [
      {
        label: '2024 年 · 线上竞赛',
        title: 'MoonBit 线上编程竞技赛',
        img: '/img/events/oj-contest1.png',
        href: '/2024-oj-contest',
        action: '查看赛制'
      },
      {
        label: '2024 年 · 组队练习',
        title: 'MoonBit 好友共练计划',
        img: '/img/events/oj-contest2.png',
        href: '/2024-oj-contest#好友共练计划',
        action: '查看赛制'
      },
      {
        label: '2024 年 · 选拔赛',
        title: 'MoonBit OJ 编程竞赛选拔赛',
        img: '/img/events/oj-contest3.png',
        href: '/2024-oj-contest#oj-%E7%BA%BF%E4%B8%8A%E7%BC%96%E7%A8%8B%E7%AB%9E%E8%B5%9B%E9%80%89%E6%8B%94%E8%B5%9B',
        action: '查看赛制'
      }
    ]
  },
  {
    title: '社区活动与资源',
    items: [
      {
        label: '社区福利',
        title: 'MoonBit 积分商城',
        img: '/img/events/credit-store.png',
        href: '/credit-store',
        action: '进入商城'
      },
      {
        label: '线上讲座',
        title: '从平衡搜索树到 HAMT，用 MoonBit 高效实现',
        img: '/img/events/lecture1.png',
        href: 'https://mp.weixin.qq.com/s/iF9lipkwBWHo2YSVsr0k8Q',
        action: '查看讲座'
      },
      {
        label: '校园活动',
        title: 'MoonBit 校园大使',
        img: '/img/events/campus1.png',
        href: 'https://mp.weixin.qq.com/s/reHus5MWgEqyuMesR6xPqA',
        action: '查看计划'
      }
    ]
  }
]

export default function Page() {
  return (
    <Layout
      title='MoonBit 开发者活动'
      description='查看 MoonBit 北京 AI 编程沙龙议程、线上开源黑客松报名与奖励，以及历届开发者活动。'
    >
      <main className={styles.main}>
        <h1 className='sr-only'>MoonBit 开发者活动</h1>
        {groups.map((group) => (
          <section key={group.title}>
            <h2>{group.title}</h2>
            <div className={styles.cards}>
              {group.items.map((item) => (
                <Link key={item.href} href={item.href} className={styles.card}>
                  <img src={item.img} alt='' />
                  <div>
                    <strong>{item.label}</strong>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                    <span>{item.action} →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </Layout>
  )
}
