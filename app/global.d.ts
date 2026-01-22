import type {} from "hono";

declare module "hono" {
	interface Env {
		Bindings: {
			RESEND_API_KEY: string;
			RESEND_EMAIL_FROM: string;
		};
	}
}
