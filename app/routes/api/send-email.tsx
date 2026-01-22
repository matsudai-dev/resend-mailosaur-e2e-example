import { type Env, Hono } from "hono";
import { Resend } from "resend";

export const route = new Hono<Env>().post("/", async (c) => {
	const body = await c.req.json<{ to: string }>();

	try {
		const resend = new Resend(c.env.RESEND_API_KEY);

		await resend.emails.send({
			from: c.env.RESEND_EMAIL_FROM,
			to: body.to,
			subject: "Hello from Resend!",
			html: `
				<h1>Welcome to Resend!</h1>
				<p>code: 123456</p>
			`,
		});

		return c.text("OK", 200);
	} catch (error) {
		console.error("Failed to send email:", error);
		return c.text("Internal Server Error", 500);
	}
});

export default route;
