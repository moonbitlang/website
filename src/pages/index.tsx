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

import { translate } from '@docusaurus/Translate'
import { PageMetadata } from '@docusaurus/theme-common'
import Layout from '@theme/Layout'
import { useEffect } from 'react'

const mountId = 'rabbita-home'
const scriptId = 'rabbita-home-script'

function RabbitaHome() {
  useEffect(() => {
    const oldScript = document.getElementById(scriptId)
    if (oldScript) {
      oldScript.remove()
    }

    const mount = document.getElementById(mountId)
    if (mount) {
      mount.innerHTML = ''
    }

    const script = document.createElement('script')
    script.id = scriptId
    script.type = 'module'
    // TODO(rabbita): replace this forced reload with App::refresh/remount to preserve state.
    script.src = `/rabbita-home/main.js?ts=${Date.now()}`
    document.body.appendChild(script)

    return () => {
      script.remove()
      const cleanupMount = document.getElementById(mountId)
      if (cleanupMount) {
        cleanupMount.innerHTML = ''
      }
    }
  }, [])

  return <div id={mountId} />
}

export default function Page() {
  const shareTitle = translate({
    id: 'home.share.title',
    message: 'MoonBit | The Language and Toolchain for Agents'
  })
  const shareDescription = translate({
    id: 'home.share.description',
    message:
      'Fast builds and readable code. Target WebAssembly, JavaScript, and native platforms with one toolchain.'
  })
  const shareImageAlt = translate({
    id: 'home.share.imageAlt',
    message: 'MoonBit logo'
  })

  return (
    <Layout>
      <PageMetadata image='img/moonbit-share.png'>
        <meta property='og:type' content='website' />
        <meta property='og:title' content={shareTitle} />
        <meta property='og:description' content={shareDescription} />
        <meta property='og:image:alt' content={shareImageAlt} />
        <meta name='twitter:card' content='summary' />
        <meta name='twitter:title' content={shareTitle} />
        <meta name='twitter:description' content={shareDescription} />
        <meta name='twitter:image:alt' content={shareImageAlt} />
      </PageMetadata>
      <main>
        <RabbitaHome />
      </main>
    </Layout>
  )
}
