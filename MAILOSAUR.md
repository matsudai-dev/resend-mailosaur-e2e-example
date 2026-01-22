1. セットアップ

```sh
npm install mailosaur
```

2. アカウント作成とサーバー設定

    1. mailosaur.com でサインアップ
    2. ダッシュボードから Servers を作成
    3. API Key と Server ID をコピー
    4. .env.test に保存：

```
MAILOSAUR_API_KEY=your_api_key_here
MAILOSAUR_SERVER_ID=your_server_id_here
```

3. 基本的な使い方

```ts
import { test, expect } from '@playwright/test'
import MailosaurClient from 'mailosaur'

const mailosaur = new MailosaurClient(process.env.MAILOSAUR_API_KEY!)
const serverId = process.env.MAILOSAUR_SERVER_ID!

test('OTP メール受信テスト', async ({ page }) => {
  const testEmail = `test.${Date.now()}@${serverId}.mailosaur.net`

  // Step 1: OTP送信ページでメール登録
  await page.goto('/auth/request-otp')
  await page.fill('input[name="email"]', testEmail)
  await page.click('button[type="submit"]')

  // Step 2: メール受信を待機（最大10秒）
  const email = await mailosaur.messages.get(serverId, {
    sentTo: testEmail,
  })

  expect(email).toBeDefined()
  expect(email.to?.[0].email).toBe(testEmail)
  expect(email.subject).toContain('OTP')

  // Step 3: HTMLからOTPコード抽出（6桁）
  const otpMatch = email.html?.body?.match(/\b(\d{6})\b/)
  const otp = otpMatch?.[1]

  expect(otp).toBeDefined()

  // Step 4: OTP入力して検証
  await page.fill('input[name="otp"]', otp!)
  await page.click('button[type="submit"]')

  await expect(page).toHaveURL('/dashboard')
})
```

4. よく使うメソッド

```ts
// メール一覧を取得
const messages = await mailosaur.messages.list(serverId)

// 特定のメールを取得（sentToで検索）
const email = await mailosaur.messages.get(serverId, {
  sentTo: 'test@example.mailosaur.net',
})

// メールを削除
await mailosaur.messages.delete(email.id)

// サーバー内の全メールを削除
await mailosaur.messages.deleteAll(serverId)

// メールの詳細を取得
console.log(email.from?.[0].email)  // 送信者
console.log(email.to?.[0].email)    // 受信者
console.log(email.subject)           // 件名
console.log(email.html?.body)        // HTMLボディ
console.log(email.text?.body)        // テキストボディ
```

5. より高度な例：複数パターンのOTP検証

```ts
test.describe('OTP機能', () => {
  // テスト前後でメールをクリア
  test.beforeEach(async () => {
    await mailosaur.messages.deleteAll(serverId)
  })

  test('正しいOTPで認証成功', async ({ page }) => {
    const testEmail = `test.${Date.now()}@${serverId}.mailosaur.net`

    await page.goto('/auth/request-otp')
    await page.fill('input[name="email"]', testEmail)
    await page.click('button[type="submit"]')

    const email = await mailosaur.messages.get(serverId, {
      sentTo: testEmail,
    })

    const otp = email.html?.body?.match(/\b(\d{6})\b/)?.[1]!

    await page.fill('input[name="otp"]', otp)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/dashboard')
  })

  test('不正なOTPで認証失敗', async ({ page }) => {
    const testEmail = `test.${Date.now()}@${serverId}.mailosaur.net`

    await page.goto('/auth/request-otp')
    await page.fill('input[name="email"]', testEmail)
    await page.click('button[type="submit"]')

    await page.fill('input[name="otp"]', '000000')
    await page.click('button[type="submit"]')
    await expect(page.locator('[role="alert"]')).toHaveText(/無効なOTP/)
  })

  test('OTP有効期限切れで失敗', async ({ page }) => {
    const testEmail = `test.${Date.now()}@${serverId}.mailosaur.net`

    await page.goto('/auth/request-otp')
    await page.fill('input[name="email"]', testEmail)
    await page.click('button[type="submit"]')

    const email = await mailosaur.messages.get(serverId, {
      sentTo: testEmail,
    })

    const otp = email.html?.body?.match(/\b(\d{6})\b/)?.[1]!

    // 有効期限切れまで待機（テスト環境での設定に応じて）
    await page.waitForTimeout(61000)

    await page.fill('input[name="otp"]', otp)
    await page.click('button[type="submit"]')
    await expect(page.locator('[role="alert"]')).toHaveText(/期限切れ/)
  })
})
```

6. Playwright との統合設定

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
```
