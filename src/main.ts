import { hydrate, mount } from 'svelte'
import Site from './Site.svelte'
import { loadReleaseNotes } from './lib/release-notes'
import { routeForPath } from './lib/routes'
import '../design/tokens.css'
import './dark-tokens.css'
import './site.css'

const target = document.getElementById('app')!
const props = { initialPath: window.location.pathname }
if (routeForPath(window.location.pathname.replace(/\/+$/, '') || '/').key === 'releases') await loadReleaseNotes().catch(() => {})
if (target.hasChildNodes()) hydrate(Site, { target, props })
else mount(Site, { target, props })
