// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:20Z | Version: 1
// Better Auth's endpoints at /api/auth/* (src/modules/identity/auth.ts). Payload's REST API keeps
// the rest of /api/*; this more specific route takes precedence for /api/auth.
import { toNextJsHandler } from 'better-auth/next-js'

import { getAuth } from '../../../../../modules/identity/auth'

const handler = toNextJsHandler((request: Request) => getAuth().handler(request))

export const { GET, POST } = handler
