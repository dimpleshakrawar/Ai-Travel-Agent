import assert from 'node:assert/strict'
import test from 'node:test'
import { createDatabaseClient } from '../dist/database/client.js'

test('database client requires a connection URL', () => {
  const original = process.env.DATABASE_URL
  delete process.env.DATABASE_URL
  try {
    assert.throws(() => createDatabaseClient(), /DATABASE_URL is required/)
  } finally {
    if (original === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = original
  }
})

test('database client can be created without opening a connection', async () => {
  const original = process.env.DATABASE_URL
  process.env.DATABASE_URL = 'postgresql://localhost:5432/travelmate'
  try {
    const client = createDatabaseClient()
    await client.$disconnect()
  } finally {
    if (original === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = original
  }
})
