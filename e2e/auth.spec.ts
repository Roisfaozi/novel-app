import { expect, test } from '@playwright/test'

test.describe('Auth pages', () => {
  test('renders the login page', async ({ page }) => {
    await page.goto('/auth/login')

    await expect(
      page.getByRole('heading', { name: /welcome back/i }),
    ).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
    await expect(
      page.getByRole('link', { name: /create account/i }),
    ).toBeVisible()
  })

  test('renders the register page', async ({ page }) => {
    await page.goto('/auth/register')

    await expect(
      page.getByRole('heading', { name: /create your account/i }),
    ).toBeVisible()
    await expect(page.getByLabel('Display name')).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
    await expect(
      page.getByLabel('Confirm password', { exact: true }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /create account/i }),
    ).toBeVisible()
  })
})
