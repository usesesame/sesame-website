export const sampleFilters = ['All items', 'Favourites', 'Personal', 'Work'] as const
export type SampleFilter = typeof sampleFilters[number]

export const sampleLogins = [
  { name: 'Figma', icon: '/sample/figma.svg', site: 'figma.com', username: 'alex@studio.test', folder: 'Work', favourite: true, note: 'Design files and project notes.' },
  { name: 'Google', icon: '/sample/google.svg', site: 'google.com', username: 'alex@home.test', folder: 'Personal', favourite: true, note: 'Personal calendar and photos.' },
  { name: 'Harbor Bank', site: 'harbor.example', username: 'alex@home.test', folder: 'Personal', favourite: false, note: 'Household account.' },
  { name: 'GitHub', site: 'github.com', username: 'alex-example', folder: 'Personal', favourite: true, note: 'Personal repositories.' },
  { name: 'Figma', icon: '/sample/figma.svg', site: 'figma.com', username: 'alex@home.test', folder: 'Personal', favourite: false, note: 'Sketches and personal projects.' },
  { name: 'Google', icon: '/sample/google.svg', site: 'google.com', username: 'alex@studio.test', folder: 'Work', favourite: false, note: 'Team schedules.' },
]

export type SampleLogin = typeof sampleLogins[number]

export function matchingLogins(logins: SampleLogin[], query: string, filter: SampleFilter) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return logins.filter(login => {
    if (filter === 'Favourites' && !login.favourite) return false
    if ((filter === 'Work' || filter === 'Personal') && login.folder !== filter) return false
    const text = [login.name, login.site, login.username, login.folder].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
}
