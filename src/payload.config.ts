import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Applications } from './collections/Applications'
import { Memberships } from './collections/Memberships'
import { Invoices } from './collections/Invoices'
import { Settings } from './globals/Settings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    // Branding + theme (styles in src/app/(payload)/custom.scss). Light / Dark / System is Payload's
    // built-in setting (theme: 'all'), chosen per user under Account → Admin theme.
    theme: 'all',
    meta: {
      titleSuffix: ' · Vicky Deng Portal',
      description: 'Vicky Deng Portal — admin and finance backoffice',
    },
    components: {
      graphics: {
        Logo: '/admin/components/Logo#Logo',
        Icon: '/admin/components/Icon#Icon',
      },
      providers: ['/admin/components/FontProvider#FontProvider'],
    },
  },
  graphQL: { disable: true },
  collections: [Users, Applications, Memberships, Invoices, Media],
  globals: [Settings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [],
})
