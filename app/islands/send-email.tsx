import { useState } from "hono/jsx";

export default function SendMail() {
	const [email, setEmail] = useState("");
	const [message, setMessage] = useState("");
	const [isError, setIsError] = useState(false);

	const handleSubmit = async (e: Event) => {
		e.preventDefault();
		setMessage("");

		const response = await fetch("/api/send-email", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ to: email }),
		});

		if (!response.ok) {
			setMessage("Failed to send email");
			setIsError(true);
			return;
		}

		setMessage("Email sent successfully");
		setIsError(false);
		setEmail("");
	};

	return (
		<form onSubmit={handleSubmit} class="flex flex-col gap-4 max-w-md mx-auto">
			<input
				id="email-input"
				type="email"
				value={email}
				onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
				placeholder="Enter recipient email"
				required
				class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
			/>
			<button
				id="send-email-button"
				type="submit"
				class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
			>
				Send Email
			</button>
			{message && (
				<div
					id="result-message"
					class={`px-4 py-2 rounded-md ${
						isError
							? "bg-red-100 text-red-700 border border-red-300"
							: "bg-green-100 text-green-700 border border-green-300"
					}`}
				>
					{message}
				</div>
			)}
		</form>
	);
}
