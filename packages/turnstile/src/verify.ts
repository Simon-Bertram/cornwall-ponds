import {
	TURNSTILE_RESPONSE_FIELD,
	TURNSTILE_SITEVERIFY_URL,
	TURNSTILE_TOKEN_HEADER,
} from "./constants"

/** Cloudflare rejects tokens longer than this. */
export const TURNSTILE_MAX_TOKEN_LENGTH = 2048

export type TurnstileVerifyResult = {
	success: boolean
	errorCodes?: string[]
	action?: string
	hostname?: string
}

export function isTurnstileEnabled(secret?: string): boolean {
	return Boolean(secret?.trim())
}

export function getTurnstileTokenFromHeaders(
	headers: Headers,
): string | undefined {
	const headerToken = headers.get(TURNSTILE_TOKEN_HEADER)?.trim()
	if (headerToken) {
		return headerToken
	}
	return undefined
}

export async function getTurnstileTokenFromFormBody(
	request: Request,
): Promise<string | undefined> {
	const contentType = request.headers.get("content-type") ?? ""
	if (!contentType.includes("application/x-www-form-urlencoded")) {
		if (!contentType.includes("multipart/form-data")) {
			return undefined
		}
	}

	try {
		const formData = await request.clone().formData()
		const token = formData.get(TURNSTILE_RESPONSE_FIELD)
		return typeof token === "string" && token ? token : undefined
	} catch {
		return undefined
	}
}

/**
 * Production frontend hostnames for siteverify allowlisting.
 * Omits localhost / 127.0.0.1 so local WEB_URL never becomes a prod allowlist.
 */
export function turnstileExpectedHostnames(webUrl?: string): string[] {
	if (!webUrl?.trim()) {
		return []
	}
	try {
		const hostname = new URL(webUrl).hostname
		if (
			!hostname ||
			hostname === "localhost" ||
			hostname === "127.0.0.1"
		) {
			return []
		}
		return [hostname]
	} catch {
		return []
	}
}

export async function verifyTurnstileToken(options: {
	secret: string
	token: string
	remoteIp?: string
}): Promise<TurnstileVerifyResult> {
	const token = options.token.trim()
	if (!token || token.length > TURNSTILE_MAX_TOKEN_LENGTH) {
		return { success: false, errorCodes: ["invalid-input-response"] }
	}

	const body = new URLSearchParams({
		secret: options.secret,
		response: token,
	})
	if (options.remoteIp) {
		body.set("remoteip", options.remoteIp)
	}

	let response: Response
	try {
		response = await fetch(TURNSTILE_SITEVERIFY_URL, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body,
			signal: AbortSignal.timeout(10_000),
		})
	} catch {
		return { success: false, errorCodes: ["internal-error"] }
	}

	if (!response.ok) {
		return { success: false, errorCodes: ["internal-error"] }
	}

	const data = (await response.json()) as {
		success?: boolean
		"error-codes"?: string[]
		action?: string
		hostname?: string
	}

	return {
		success: data.success === true,
		errorCodes: data["error-codes"],
		action: typeof data.action === "string" ? data.action : undefined,
		hostname: typeof data.hostname === "string" ? data.hostname : undefined,
	}
}

export async function requireTurnstile(options: {
	secret?: string
	token: string | undefined
	remoteIp?: string
	/**
	 * When true and secret is unset, fail verification instead of succeed
	 * (production / explicit strict mode).
	 */
	enforceSecret?: boolean
	/** When set, siteverify `action` must match exactly. */
	expectedAction?: string
	/** When non-empty, siteverify `hostname` must be in this set. */
	expectedHostnames?: Iterable<string>
}): Promise<TurnstileVerifyResult> {
	if (!isTurnstileEnabled(options.secret)) {
		if (options.enforceSecret) {
			return { success: false, errorCodes: ["missing-secret"] }
		}
		return { success: true }
	}

	if (!options.token) {
		return { success: false, errorCodes: ["missing-input-response"] }
	}

	const result = await verifyTurnstileToken({
		secret: options.secret!,
		token: options.token,
		remoteIp: options.remoteIp,
	})

	if (!result.success) {
		return result
	}

	if (
		options.expectedAction &&
		result.action !== options.expectedAction
	) {
		return {
			success: false,
			errorCodes: ["action-mismatch"],
			action: result.action,
			hostname: result.hostname,
		}
	}

	const expectedHostnames = options.expectedHostnames
		? [...options.expectedHostnames]
		: []
	if (expectedHostnames.length > 0) {
		if (
			!result.hostname ||
			!expectedHostnames.includes(result.hostname)
		) {
			return {
				success: false,
				errorCodes: ["hostname-mismatch"],
				action: result.action,
				hostname: result.hostname,
			}
		}
	}

	return result
}

export type TurnstileRuntimeFlags = {
	ENVIRONMENT?: string
	/** When `true`/`1`, allow missing Turnstile secret (local dev convenience). */
	TURNSTILE_FAIL_OPEN?: string
}

/** Require Turnstile secret verification when in production and not fail-open. */
export function turnstileEnforceSecret(flags: TurnstileRuntimeFlags): boolean {
	const failOpen = flags.TURNSTILE_FAIL_OPEN?.toLowerCase()
	if (failOpen === "true" || failOpen === "1") {
		return false
	}
	const env = flags.ENVIRONMENT?.toLowerCase()
	return env === "production" || env === "prod"
}
