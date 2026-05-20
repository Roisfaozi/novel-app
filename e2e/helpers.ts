import {
  expect,
  request,
  type APIRequestContext,
  type Page,
} from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT_ENV_PATH = resolve(process.cwd(), '.env')
const API_BASE_URL = (
  process.env.API_BASE_URL || 'http://127.0.0.1:3001'
).replace(/\/$/, '')

export const TEST_PASSWORD = 'TestPassword123!'
export const AUTHOR_ACCOUNT = {
  email: 'e2e-author@novelhive.local',
  name: 'E2E Author',
}
export const READER_ACCOUNT = {
  email: 'e2e-reader@novelhive.local',
  name: 'E2E Reader',
}
export const ADMIN_ACCOUNT = {
  email: 'e2e-admin@novelhive.local',
  name: 'E2E Admin',
}

export const STORY_FIXTURE = {
  authorSlug: 'kaia-morrow',
  penName: 'Kaia Morrow',
  storySlug: 'the-city-beneath-glass',
  storyTitle: 'The City Beneath Glass',
  storyDescription:
    'When a mapmaker inherits a city that vanishes at dawn, she must bargain with the river spirit keeping its walls alive.',
  publicChapterSlug: 'the-gate-at-dusk',
  publicChapterTitle: 'The Gate at Dusk',
  lockedChapterSlug: 'a-bargain-under-water',
  lockedChapterTitle: 'A Bargain Under Water',
  lockedChapterContent:
    'The river god named its price in a voice like drowned bells, and Liora understood that memory was the first wall the city would ask her to surrender.',
}

export function loadRootEnv() {
  if (!existsSync(ROOT_ENV_PATH)) {
    return
  }

  const raw = readFileSync(ROOT_ENV_PATH, 'utf8')

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()

    if (!trimmed || trimmed.startsWith('#')) {
      continue
    }

    const separatorIndex = trimmed.indexOf('=')

    if (separatorIndex === -1) {
      continue
    }

    const key = trimmed.slice(0, separatorIndex).trim()
    const value = trimmed.slice(separatorIndex + 1).trim()

    if (!key || process.env[key] !== undefined) {
      continue
    }

    process.env[key] = value
  }
}

export async function registerThroughUi(
  page: Page,
  account: { email: string; name: string },
  password = TEST_PASSWORD,
) {
  await page.goto('/auth/register')
  await page.locator('#register-name').fill(account.name)
  await page.locator('#register-email').fill(account.email)
  await page.locator('#register-password').fill(password)
  await page.locator('#register-confirm-password').fill(password)
  await page.getByRole('button', { name: 'Create Account' }).click()
}

export async function loginThroughUi(
  page: Page,
  account: { email: string },
  password = TEST_PASSWORD,
) {
  await page.goto('/auth/login')
  await page.locator('#login-email').fill(account.email)
  await page.locator('#login-password').fill(password)
  await page.getByRole('button', { name: 'Sign In' }).click()
}

export async function logoutThroughUi(page: Page) {
  await page.getByRole('button', { name: 'Log Out' }).click()
  await expect(page).toHaveURL('/')
}

export async function createAuthorProfile(page: Page) {
  await page.goto('/dashboard/onboarding')
  await page.getByLabel('Pen name').fill(STORY_FIXTURE.penName)
  await page.getByLabel('Public slug').fill(STORY_FIXTURE.authorSlug)
  await page.getByLabel('Country code').fill('ID')
  await page
    .getByLabel('Bio')
    .fill(
      'Writes lush fantasy with sharp political stakes and water-bound bargains.',
    )
  await page.getByRole('button', { name: 'Save author profile' }).click()

  try {
    await expect(page).toHaveURL('/dashboard/stories', { timeout: 10_000 })
  } catch (error) {
    const formError = page.locator('p.text-error').first()

    if (await formError.isVisible().catch(() => false)) {
      const message =
        (await formError.textContent())?.trim() || 'Unknown onboarding error.'
      throw new Error(`Author onboarding failed: ${message}`)
    }

    throw error
  }
}

export async function createFixtureStory(page: Page) {
  await page.goto('/dashboard/stories/new')
  await page.locator('#story-title').fill(STORY_FIXTURE.storyTitle)
  await page.locator('#story-slug').fill(STORY_FIXTURE.storySlug)
  await page.locator('#story-subtitle').fill('A drowned capital bargain')
  await page.locator('#primary-genre').selectOption({ label: 'Fantasy' })
  await page.locator('#story-language').fill('en')
  await page.locator('#maturity-rating').selectOption('teen')
  await page.locator('#story-status').selectOption('ongoing')
  await page.locator('#story-description').fill(STORY_FIXTURE.storyDescription)
  await page.locator('#story-tags').fill('river magic, found legacy, slow burn')
  await page.locator('#copyright-notice').fill('© 2026 Kaia Morrow')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page).toHaveURL(/\/dashboard\/stories\/[^/]+\/chapters$/)
  return extractStoryIdFromUrl(page.url())
}

export async function createPublicChapter(page: Page) {
  await page.getByRole('link', { name: 'New chapter' }).click()
  await expect(page).toHaveURL(/\/chapters\/new$/)
  await page.getByLabel('Chapter title').fill(STORY_FIXTURE.publicChapterTitle)
  await page.getByLabel('Chapter number').fill('1')
  await page.getByLabel('Slug').fill(STORY_FIXTURE.publicChapterSlug)
  await page
    .getByLabel('Summary')
    .fill('Liora crosses into the impossible city she has inherited.')
  await fillEditor(
    page,
    'Liora arrived after dusk, carrying a paper map that insisted the station ended in weeds. Instead, she found a gate of mirrored iron and a porter who greeted her as if she had only stepped out for tea.',
  )
  await page.getByRole('button', { name: 'Create chapter' }).click()
  await expect(page).toHaveURL(/\/chapters\/[^/]+\/edit$/)
  const chapterId = extractChapterIdFromUrl(page.url())
  await page.getByRole('button', { name: 'Publish now' }).click()
  await expect(
    page
      .locator('div')
      .filter({ hasText: /^Public$/ })
      .first(),
  ).toBeVisible()
  return chapterId
}

export async function createLockedScheduledChapter(page: Page) {
  await page.goto(page.url().replace(/\/[^/]+\/edit$/, ''))
  await page.getByRole('link', { name: 'New chapter' }).click()
  await page.getByLabel('Chapter title').fill(STORY_FIXTURE.lockedChapterTitle)
  await page.getByLabel('Chapter number').fill('3')
  await page.getByLabel('Slug').fill(STORY_FIXTURE.lockedChapterSlug)
  await page.getByLabel('Access tier').selectOption('author_pass')
  await page
    .getByLabel('Summary')
    .fill(
      'An early-access chapter where the river god finally names its price.',
    )
  await fillEditor(page, STORY_FIXTURE.lockedChapterContent)
  await page.getByRole('button', { name: 'Create chapter' }).click()
  await expect(page).toHaveURL(/\/chapters\/[^/]+\/edit$/)
  const chapterId = extractChapterIdFromUrl(page.url())
  await page.getByRole('link', { name: 'Open schedule' }).click()
  await expect(page).toHaveURL(/\/schedule$/)

  const now = new Date()
  const earlyAccessAt = new Date(now.getTime() - 10 * 60 * 1000)
  const publicAt = new Date(now.getTime() + 24 * 60 * 60 * 1000)

  await page
    .getByLabel('Early access at')
    .fill(formatDateTimeLocal(earlyAccessAt))
  await page.getByLabel('Public at').fill(formatDateTimeLocal(publicAt))
  await page.getByRole('button', { name: 'Publish schedule' }).click()
  await expect(page).toHaveURL(/\/chapters$/)
  return chapterId
}

export async function createAuthedApiContext(page: Page) {
  const cookies = await page.context().cookies()
  const cookieHeader = cookies
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ')

  return request.newContext({
    baseURL: API_BASE_URL,
    storageState: await page.context().storageState(),
    extraHTTPHeaders: cookieHeader
      ? {
          cookie: cookieHeader,
        }
      : undefined,
  })
}

export async function createAnonymousApiContext() {
  return request.newContext({
    baseURL: API_BASE_URL,
  })
}

export async function fetchJson(
  api: APIRequestContext,
  path: string,
  init?: Parameters<APIRequestContext['fetch']>[1],
) {
  const response = await api.fetch(path, init)
  let body: unknown = null

  try {
    body = await response.json()
  } catch {
    body = null
  }

  return { body, response }
}

export async function resetE2eState() {
  loadRootEnv()
  const { prisma } = await import('../packages/database/src/client.ts')

  const story = await prisma.story.findFirst({
    where: {
      slug: STORY_FIXTURE.storySlug,
      author: { slug: STORY_FIXTURE.authorSlug },
    },
    select: {
      id: true,
      chapters: { select: { id: true } },
    },
  })

  if (story) {
    const chapterIds = story.chapters.map((chapter) => chapter.id)

    await prisma.readingProgress.deleteMany({ where: { storyId: story.id } })
    await prisma.libraryItem.deleteMany({ where: { storyId: story.id } })
    await prisma.storyFollow.deleteMany({ where: { storyId: story.id } })
    await prisma.storyGenre.deleteMany({ where: { storyId: story.id } })
    await prisma.storyTag.deleteMany({ where: { storyId: story.id } })
    await prisma.storyMetricDaily.deleteMany({ where: { storyId: story.id } })
    await prisma.storyFeedScore.deleteMany({ where: { storyId: story.id } })

    if (chapterIds.length > 0) {
      await prisma.chapterMetricDaily.deleteMany({
        where: { chapterId: { in: chapterIds } },
      })
      await prisma.chapter.deleteMany({ where: { id: { in: chapterIds } } })
    }

    await prisma.story.delete({ where: { id: story.id } })
  }

  const author = await prisma.authorProfile.findUnique({
    where: { slug: STORY_FIXTURE.authorSlug },
    select: { id: true, userId: true },
  })

  if (author) {
    await prisma.authorFollow.deleteMany({ where: { authorId: author.id } })
    await prisma.authorSubscriberGrant.deleteMany({
      where: { authorId: author.id },
    })
    await prisma.authorSubscription.deleteMany({
      where: { authorId: author.id },
    })
    await prisma.authorPassPlan.deleteMany({ where: { authorId: author.id } })
    await prisma.authorProfile.delete({ where: { id: author.id } })
  }

  const testUsers = await prisma.user.findMany({
    where: {
      email: {
        in: [AUTHOR_ACCOUNT.email, READER_ACCOUNT.email, ADMIN_ACCOUNT.email],
      },
    },
    select: { id: true },
  })

  const testUserIds = testUsers.map((user) => user.id)

  if (testUserIds.length > 0) {
    await prisma.contentReport.deleteMany({
      where: { reporterUserId: { in: testUserIds } },
    })
    await prisma.moderationAction.deleteMany({
      where: { moderatorUserId: { in: testUserIds } },
    })
    await prisma.auditLog.deleteMany({
      where: { actorUserId: { in: testUserIds } },
    })
    await prisma.authorSubscriberGrant.deleteMany({
      where: {
        OR: [
          { readerUserId: { in: testUserIds } },
          { createdByUserId: { in: testUserIds } },
        ],
      },
    })
    await prisma.authorSubscription.deleteMany({
      where: { readerUserId: { in: testUserIds } },
    })
    await prisma.readingProgress.deleteMany({
      where: { userId: { in: testUserIds } },
    })
    await prisma.libraryItem.deleteMany({
      where: { userId: { in: testUserIds } },
    })
    await prisma.storyFollow.deleteMany({
      where: { userId: { in: testUserIds } },
    })
    await prisma.authorFollow.deleteMany({
      where: { userId: { in: testUserIds } },
    })
    await prisma.user.deleteMany({ where: { id: { in: testUserIds } } })
  }

  await prisma.$disconnect()
}

export async function promoteStoryToPublished() {
  loadRootEnv()
  const { prisma } = await import('../packages/database/src/client.ts')
  await prisma.story.updateMany({
    where: {
      slug: STORY_FIXTURE.storySlug,
      author: { slug: STORY_FIXTURE.authorSlug },
    },
    data: {
      publicationStatus: 'published',
    },
  })
  await prisma.$disconnect()
}

export async function elevateUserRole(email: string, role: 'admin' | 'reader') {
  loadRootEnv()
  const { prisma } = await import('../packages/database/src/client.ts')
  await prisma.userProfile.updateMany({
    where: { user: { email } },
    data: { role },
  })
  await prisma.$disconnect()
}

export async function setChapterPublicAtToPast(chapterId: string) {
  loadRootEnv()
  const { prisma } = await import('../packages/database/src/client.ts')
  await prisma.chapter.update({
    where: { id: chapterId },
    data: {
      publicAt: new Date(Date.now() - 5 * 60 * 1000),
    },
  })
  await prisma.$disconnect()
}

export async function getUserIdByEmail(email: string) {
  loadRootEnv()
  const { prisma } = await import('../packages/database/src/client.ts')
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  })
  await prisma.$disconnect()
  return user?.id ?? null
}

export async function getReaderStateCounts(readerUserId: string) {
  loadRootEnv()
  const { prisma } = await import('../packages/database/src/client.ts')
  const story = await prisma.story.findFirstOrThrow({
    where: {
      slug: STORY_FIXTURE.storySlug,
      author: { slug: STORY_FIXTURE.authorSlug },
    },
    select: { id: true },
  })
  const author = await prisma.authorProfile.findUniqueOrThrow({
    where: { slug: STORY_FIXTURE.authorSlug },
    select: { id: true },
  })

  const [libraryItems, storyFollows, authorFollows, progressEntries] =
    await Promise.all([
      prisma.libraryItem.count({
        where: { storyId: story.id, userId: readerUserId },
      }),
      prisma.storyFollow.count({
        where: { storyId: story.id, userId: readerUserId },
      }),
      prisma.authorFollow.count({
        where: { authorId: author.id, userId: readerUserId },
      }),
      prisma.readingProgress.count({
        where: { storyId: story.id, userId: readerUserId },
      }),
    ])

  await prisma.$disconnect()

  return { authorFollows, libraryItems, progressEntries, storyFollows }
}

export async function runWorkerCycle() {
  loadRootEnv()
  const { runStoryMaintenanceCycle } =
    await import('../apps/worker/src/jobs/story-jobs.ts')

  await runStoryMaintenanceCycle({
    child: () => null,
    debug: () => {},
    error: () => {},
    fatal: () => {},
    info: () => {},
    level: 'info',
    trace: () => {},
    warn: () => {},
  } as never)
}

async function fillEditor(page: Page, content: string) {
  const editor = page.locator('.chapter-editor-content')
  await editor.click()
  await editor.fill(content)
}

function extractStoryIdFromUrl(url: string) {
  const match = url.match(/\/dashboard\/stories\/([^/]+)\/chapters$/)

  if (!match?.[1]) {
    throw new Error(`Unable to extract story ID from URL: ${url}`)
  }

  return match[1]
}

function extractChapterIdFromUrl(url: string) {
  const match = url.match(/\/chapters\/([^/]+)\/edit$/)

  if (!match?.[1]) {
    throw new Error(`Unable to extract chapter ID from URL: ${url}`)
  }

  return match[1]
}

function formatDateTimeLocal(input: Date) {
  const year = input.getFullYear()
  const month = String(input.getMonth() + 1).padStart(2, '0')
  const day = String(input.getDate()).padStart(2, '0')
  const hours = String(input.getHours()).padStart(2, '0')
  const minutes = String(input.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}`
}
