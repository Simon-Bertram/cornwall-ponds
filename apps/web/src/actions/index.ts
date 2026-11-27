import { ActionError, defineAction } from "astro:actions"
import { z } from "astro/zod"
import { env } from "cloudflare:workers"

import {
	TURNSTILE_RESPONSE_FIELD,
	TURNSTILE_TOKEN_HEADER,
} from "@cornwall-ponds/turnstile"

import { resolvePublicServerUrl } from "@/lib/public-server-url"

const contactInput = z.object({
	firstName: z.string().trim().min(1).max(100),
	lastName: z.string().trim().min(1).max(100),
	email: z.string().trim().email().max(320),
	phone: z.string().trim().min(1).max(50),
	service: z.string().trim().min(1).max(200),
	budget: z.string().trim().min(1).max(100),
	postcode: z.string().trim().min(1).max(20),
	message: z.string().trim().min(1).max(5000),
	[TURNSTILE_RESPONSE_FIELD]: z.string().max(2048).optional(),
})

async function postContactEnquiry(options: {
	payload: Omit<z.infer<typeof contactInput>, typeof TURNSTILE_RESPONSE_FIELD>
	token?: string
	clientIp?: string
}): Promise<Response> {
	const headers = new Headers({
		"Content-Type": "application/json",
	})
	if (options.token) {
		headers.set(TURNSTILE_TOKEN_HEADER, options.token)
	}
	if (options.clientIp) {
		headers.set("x-forwarded-for", options.clientIp)
	}

	const body = JSON.stringify(options.payload)
	const api = env.API

	if (api && typeof api.fetch === "function") {
		return api.fetch(
			new Request("https://api-worker/api/contact", {
				method: "POST",
				headers,
				body,
			}),
		)
	}

	const base = resolvePublicServerUrl().replace(/\/$/, "")
	if (!base) {
		throw new ActionError({
			code: "INTERNAL_SERVER_ERROR",
			message: "Contact API URL is not configured",
		})
	}

	return fetch(`${base}/api/contact`, {
		method: "POST",
		headers,
		body,
	})
}

export const server = {
	submitContact: defineAction({
		accept: "form",
		input: contactInput,
		handler: async (input, context) => {
			const token = input[TURNSTILE_RESPONSE_FIELD]?.trim() || undefined
			const {
				[TURNSTILE_RESPONSE_FIELD]: _tokenField,
				...payload
			} = input

			let response: Response
			try {
				response = await postContactEnquiry({
					payload,
					token,
					clientIp: context.clientAddress || undefined,
				})
			} catch (error) {
				if (error instanceof ActionError) {
					throw error
				}
				console.error("Contact action request failed:", error)
				throw new ActionError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Could not send your enquiry. Please try again.",
				})
			}

			if (!response.ok) {
				const data = (await response.json().catch(() => null)) as {
					error?: string
				} | null
				const message =
					data?.error ?? "Could not send your enquiry. Please try again."
				const code =
					response.status === 403
						? "FORBIDDEN"
						: response.status === 400
							? "BAD_REQUEST"
							: "INTERNAL_SERVER_ERROR"
				throw new ActionError({ code, message })
			}

			return { ok: true as const }
		},
	}),
}
