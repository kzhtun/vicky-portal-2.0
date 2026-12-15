import config from '@payload-config'
import { getPayload } from 'payload'

/** The shared Payload instance (Local API). Remember: pass `user` + `overrideAccess: false` when acting for a user. */
export const getPayloadClient = () => getPayload({ config })
