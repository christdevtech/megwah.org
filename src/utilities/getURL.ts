import canUseDOM from './canUseDOM'

export const getServerSideURL = () => {
  // Read process.env dynamically via bracket notation so Next.js doesn't inline the Docker build-time ARG
  const runtimeEnv = typeof process !== 'undefined' ? process.env : undefined
  const url =
    runtimeEnv?.['SERVER_URL'] ||
    runtimeEnv?.['NEXT_PUBLIC_SERVER_URL'] ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000')

  return url.replace(/\/$/, '')
}

export const getClientSideURL = () => {
  if (canUseDOM) {
    const protocol = window.location.protocol
    const domain = window.location.hostname
    const port = window.location.port

    return `${protocol}//${domain}${port ? `:${port}` : ''}`
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }

  return process.env.NEXT_PUBLIC_SERVER_URL || ''
}
