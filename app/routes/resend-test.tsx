import { createRoute } from "honox/factory";
import SendEmail from "@/islands/send-email";

export default createRoute(async (c) => {
	return c.render(
		<div class="py-8 text-center">
			<title>Resend Test</title>
			<SendEmail />
		</div>,
	);
});
