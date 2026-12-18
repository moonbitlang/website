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

import { useEffect, useState } from 'react'
import Layout from '@theme/Layout'
import styles from './styles.module.css'
import Link from '@docusaurus/Link'

type Activity = {
  year?: number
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
        label: '12 月 27 日（周日）14:00–16:30',
        title: '当 AI 开始编程，软件世界将如何改变？',
        img: '/img/events/cards/beijing-2026-12.webp',
        href: 'https://moonbitlang.github.io/Hackathon2026/events/beijing-2026-12-27/',
        action: '查看议程与免费报名',
        description:
          '北京海淀 · 中科院软件所。五场分享，聊聊 AI 如何改变编程语言与开发工具。'
      }
    ]
  },
  {
    title: '长期赛事',
    items: [
      {
        label: '线上 · 个人或最多 3 人组队',
        title: 'MoonBit 开源黑客松',
        img: '/img/events/cards/hackathon.webp',
        href: 'https://moonbitlang.github.io/Hackathon2026/',
        action: '查看赛制、奖励与报名',
        description:
          '季度、半年度、年度评选各获一次一等奖，累计奖金 72,000 元。团队奖金由成员均分。'
      }
    ]
  },
  {
    title: 'Meetup',
    items: [
      {
        year: 2025,
        label: '成都 · 2025 年',
        title: 'MoonBit Meetup 成都站',
        img: '/img/events/cards/meetup8.webp',
        href: 'https://mp.weixin.qq.com/s/libPOjb8pgFaNlMGEORt4Q',
        action: '查看活动'
      },
      {
        year: 2025,
        label: '2025 年 · 第一期',
        title: 'AI 时代下的基础软件',
        img: '/img/events/cards/meetup7.webp',
        href: 'https://mp.weixin.qq.com/s/vDvsqxNAUzkijsPg26RIHA',
        action: '查看活动'
      },
      {
        year: 2025,
        label: '深圳 · 2025 年 1 月 12 日',
        title: 'MoonBit 2024 年度回顾与未来展望',
        img: '/img/events/cards/meetup6.webp',
        href: 'https://mp.weixin.qq.com/s/wR8rZIoyEihnilHmxYDgCw',
        action: '查看活动'
      },
      {
        year: 2024,
        label: '上海 · 2024 年 11 月 3 日',
        title: 'AI 大模型开创的新编程时代',
        img: '/img/events/cards/meetup5.webp',
        href: 'https://mp.weixin.qq.com/s/yaI45jtaE7O9Z7t_46kg5A',
        action: '查看活动'
      },
      {
        year: 2024,
        label: '新加坡 · 2024 年 12 月 22 日',
        title: '开发者工具创新 · Innovation in DevTools',
        img: '/img/events/cards/meetup-haiwai1-1.webp',
        href: 'https://mp.weixin.qq.com/s/bMiko2UcIAHPe2RGJypxMw',
        action: '查看活动'
      },
      {
        year: 2024,
        label: '深圳 · 2024 年 9 月 1 日',
        title: 'AI 大模型开创的新编程时代',
        img: '/img/events/cards/meetup4.webp',
        href: 'https://mp.weixin.qq.com/s/gu0m2xyKiTDsJHNe6e3SvQ',
        action: '查看活动'
      },
      {
        year: 2024,
        label: '北京 · 2024 年 6 月 29 日',
        title: 'AI 时代编程语言的前沿发展与期待',
        img: '/img/events/cards/meetup3.webp',
        href: 'https://mp.weixin.qq.com/s/bO4zE8jPzYNpeN1eaYMexA',
        action: '查看活动'
      },
      {
        label: '深圳 · 首场 Meetup',
        title: '探索国产基础软件新发展',
        img: '/img/events/cards/meetup1.webp',
        href: 'https://mp.weixin.qq.com/s/eSsu2ZoAfE6yiwPGRTGMRw',
        action: '查看活动'
      },
      {
        year: 2024,
        label: '深圳 · 2024 年 4 月 27 日',
        title: 'AI 时代下的新编程',
        img: '/img/events/cards/meetup2.webp',
        href: 'https://mp.weixin.qq.com/s/Q8129AQo0z_en-EEZWMUxA',
        action: '查看活动'
      }
    ]
  },
  {
    title: '编程比赛',
    items: [
      {
        year: 2024,
        label: '2024 年 · 线上竞赛',
        title: 'MoonBit 线上编程竞技赛',
        img: '/img/events/cards/oj-contest1.webp',
        href: '/2024-oj-contest',
        action: '查看赛制'
      },
      {
        year: 2024,
        label: '2024 年 · 组队练习',
        title: 'MoonBit 好友共练计划',
        img: '/img/events/cards/oj-contest2.webp',
        href: '/2024-oj-contest#好友共练计划',
        action: '查看赛制'
      },
      {
        year: 2024,
        label: '2024 年 · 选拔赛',
        title: 'MoonBit OJ 编程竞赛选拔赛',
        img: '/img/events/cards/oj-contest3.webp',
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
        img: '/img/events/cards/credit-store.webp',
        href: '/credit-store',
        action: '进入商城'
      },
      {
        label: '线上讲座',
        title: '从平衡搜索树到 HAMT，用 MoonBit 高效实现',
        img: '/img/events/cards/lecture1.webp',
        href: 'https://mp.weixin.qq.com/s/iF9lipkwBWHo2YSVsr0k8Q',
        action: '查看讲座'
      },
      {
        label: '校园活动',
        title: 'MoonBit 校园大使',
        img: '/img/events/cards/campus1.webp',
        href: 'https://mp.weixin.qq.com/s/reHus5MWgEqyuMesR6xPqA',
        action: '查看计划'
      }
    ]
  }
]

const [upcoming, recurring, ...archive] = groups
const years = Array.from(
  new Set(
    archive.flatMap((group) =>
      group.items.flatMap((item) => (item.year ? [item.year] : []))
    )
  )
).sort((a, b) => b - a)

function Card({ item, status }: { item: Activity; status?: string }) {
  const featured = status === '免费报名' || status === '长期举办'
  return (
    <Link href={item.href} className={styles.card}>
      <div className={styles.art}>
        <img src={item.img} alt='' loading={featured ? 'eager' : 'lazy'} />
        {item.img.endsWith('/hackathon.webp') && (
          <b>
            MoonBit
            <br />
            开源黑客松
          </b>
        )}
      </div>
      <div>
        {status && (
          <span className={styles.badge} data-status={status}>
            {status}
          </span>
        )}
        <strong>{item.label}</strong>
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}
        <span className={styles.action}>
          {status === '已结束' ? '查看活动' : item.action} →
        </span>
      </div>
    </Link>
  )
}

export default function Page() {
  const [year, setYear] = useState('')
  const [category, setCategory] = useState('')
  const [ended, setEnded] = useState(false)
  useEffect(() => {
    const update = () =>
      setEnded(Date.now() >= Date.parse('2026-12-27T16:30:00+08:00'))
    update()
    const timer = window.setInterval(update, 60000)
    return () => window.clearInterval(timer)
  }, [])
  const visible = archive
    .filter((group) => !category || category === group.title)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !year || String(item.year) === year)
    }))
    .filter((group) => group.items.length)
  return (
    <Layout
      title='MoonBit 开发者活动'
      description='查看 MoonBit 北京 AI 编程沙龙议程、线上开源黑客松报名与奖励，以及历届开发者活动。'
    >
      <main className={styles.main}>
        <h1>MoonBit 开发者活动</h1>
        <p>参加线下技术沙龙、线上开源黑客松，或回顾社区往期活动。</p>
        <div className={styles.featured}>
          <section>
            <h2>{ended ? '近期回顾' : upcoming.title}</h2>
            <Card
              item={upcoming.items[0]}
              status={ended ? '已结束' : '免费报名'}
            />
          </section>
          <section>
            <h2>{recurring.title}</h2>
            <Card item={recurring.items[0]} status='长期举办' />
          </section>
        </div>
        <div className={styles.filters}>
          <h2>往期活动与资源</h2>
          <div>
            <select
              aria-label='活动类型'
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value=''>全部类型</option>
              {archive.map((g) => (
                <option key={g.title}>{g.title}</option>
              ))}
            </select>
            <select
              aria-label='活动年份'
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value=''>全部年份</option>
              {years.map((y) => (
                <option value={y} key={y}>
                  {y} 年
                </option>
              ))}
            </select>
          </div>
        </div>
        {!visible.length && (
          <p role='status'>
            没有符合条件的活动。
            <button
              type='button'
              onClick={() => {
                setCategory('')
                setYear('')
              }}
            >
              清除筛选
            </button>
          </p>
        )}
        {visible.map((group) => (
          <section key={group.title} className={styles.archive}>
            <h2>{group.title}</h2>
            <div className={styles.cards}>
              {group.items.map((item) => (
                <Card
                  key={item.href}
                  item={item}
                  status={
                    group.title === '社区活动与资源' ? undefined : '已结束'
                  }
                />
              ))}
            </div>
          </section>
        ))}
      </main>
    </Layout>
  )
}
