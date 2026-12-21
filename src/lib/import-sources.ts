export const importGroups = [
  {
    name: 'Password managers',
    sources: [
      { name: 'Bitwarden', logo: 'bitwarden.ico', format: 'JSON or CSV' },
      { name: '1Password', logo: '1password.ico', format: 'CSV' },
      { name: 'LastPass', logo: 'lastpass.ico', format: 'CSV' },
      { name: 'Dashlane', logo: 'dashlane.png', format: 'CSV' },
      { name: 'KeePass', logo: 'keepass.ico', format: 'CSV' },
      { name: 'Keeper', logo: 'keepersecurity.ico', format: 'CSV' },
      { name: 'NordPass', logo: 'nordpass.png', format: 'CSV' },
      { name: 'Proton Pass', logo: 'proton.svg', format: 'CSV' },
    ],
  },
  {
    name: 'Browsers and devices',
    sources: [
      { name: 'Google Chrome', logo: 'chrome.svg', format: 'CSV' },
      { name: 'Microsoft Edge', logo: 'edge.svg', format: 'CSV' },
      { name: 'Brave', logo: 'brave.svg', format: 'CSV' },
      { name: 'Firefox', logo: 'firefox.svg', format: 'CSV' },
      { name: 'Google Password Manager', logo: 'google.png', format: 'CSV' },
      { name: 'Apple Passwords', logo: 'apple.jpg', format: 'CSV' },
    ],
  },
  {
    name: '2FA apps',
    sources: [
      { name: 'Aegis', logo: 'aegis.png', format: 'JSON' },
      { name: '2FAS', logo: '2fas.ico', format: 'JSON' },
      { name: 'otpauth links', logo: '', format: 'Text' },
    ],
  },
]
