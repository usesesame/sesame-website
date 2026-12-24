export type OperatorValues = {
  name?: string
  code?: string
  address?: string
  legalEmail?: string
}

export type Operator = Required<OperatorValues>

const variables: Record<keyof Operator, string> = {
  name: 'VITE_SESAME_OPERATOR_NAME',
  code: 'VITE_SESAME_OPERATOR_CODE',
  address: 'VITE_SESAME_OPERATOR_ADDRESS',
  legalEmail: 'VITE_SESAME_LEGAL_EMAIL',
}

export const operatorPlaceholders: Operator = {
  name: '[operator name]',
  code: '[company code]',
  address: '[registered address]',
  legalEmail: 'legal@operator.invalid',
}

const reservedSuffixes = ['localhost', 'invalid', 'test', 'example']
const loopbackAddress = /^(127(\.\d{1,3}){3}|\[::1\])$/
const bareEmail = /^[a-z0-9._+-]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i

function isReserved(hostname: string): boolean {
  const name = hostname.toLowerCase()
  return reservedSuffixes.some((suffix) => name === suffix || name.endsWith(`.${suffix}`))
}

export function isPublicOrigin(origin: string): boolean {
  const { protocol, hostname } = new URL(origin)
  return protocol === 'https:' && !isReserved(hostname) && !loopbackAddress.test(hostname)
}

function isFilled(key: keyof Operator, value: string): boolean {
  if (!value || /[\r\n[\]]/.test(value)) return false
  if (key !== 'legalEmail') return true
  return bareEmail.test(value) && !isReserved(value.slice(value.indexOf('@') + 1))
}

export function operatorFor(siteOrigin: string, values: OperatorValues): Operator {
  const operator = { ...operatorPlaceholders }
  const missing: string[] = []
  for (const key of Object.keys(variables) as Array<keyof Operator>) {
    const value = values[key]?.trim() ?? ''
    if (isFilled(key, value)) operator[key] = value
    else missing.push(variables[key])
  }
  if (missing.length && isPublicOrigin(siteOrigin)) {
    throw new Error(`A public website must name its operator. Set ${missing.join(', ')}.`)
  }
  return operator
}
