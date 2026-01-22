import { expect, test } from "@playwright/test";
import MailosaurClient from "mailosaur";

test.describe("Resend Email Test", () => {
	test("OTPメール受信テスト", async ({ page }) => {
		const MAILOSAUR_API_KEY = process.env.MAILOSAUR_API_KEY;
		const MAILOSAUR_SERVER_ID = process.env.MAILOSAUR_SERVER_ID;

		if (!MAILOSAUR_API_KEY || !MAILOSAUR_SERVER_ID) {
			throw new Error(
				"MAILOSAUR_API_KEY and MAILOSAUR_SERVER_ID must be set in environment variables",
			);
		}

		const mailosaur = new MailosaurClient(MAILOSAUR_API_KEY);

		const testEmail = `e2e-test@${MAILOSAUR_SERVER_ID}.mailosaur.net`;

		await page.goto("/resend-test");

		const emailInput = page.locator("#email-input");
		const sendButton = page.locator("#send-email-button");

		await emailInput.fill(testEmail);
		await sendButton.click();

		const resultMessage = page.locator("#result-message");

		await expect(resultMessage).toBeVisible({ timeout: 5000 });
		await expect(resultMessage).toHaveText("Email sent successfully");
		await expect(resultMessage).toHaveClass(/bg-green-100/);

		const email = await mailosaur.messages.get(
			MAILOSAUR_SERVER_ID,
			{
				sentTo: testEmail,
			},
			{
				timeout: 30000,
			},
		);

		expect(email).toBeDefined();
		expect(email.subject).toBe("Hello from Resend!");
		expect(email.from?.[0]?.email).toBeDefined();
		expect(email.to?.[0]?.email).toBe(testEmail);

		const htmlBody = email.html?.body;
		expect(htmlBody).toBeDefined();

		const otpMatch = htmlBody?.match(/\b(\d{6})\b/);
		const otp = otpMatch?.[1];

		expect(otp).toBeDefined();
		expect(otp).toMatch(/^\d{6}$/);

		expect(otp).toBe("123456");

		if (!email.id) throw new Error("Email ID is undefined");
		await mailosaur.messages.del(email.id);
	});
});
