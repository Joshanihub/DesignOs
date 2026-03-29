import type { FullConfig } from '@playwright/test'

async function globalSetup(_config: FullConfig) {
  process.env.E2E_BASE_URL ??= 'http://localhost:3000'
}

export default globalSetup
