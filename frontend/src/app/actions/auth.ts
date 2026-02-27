"use server";

import { cookies } from "next/headers";
import { fetchFromAPI } from "@/../lib/api"; // Up from src/app/actions

export async function login(state: any, formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
        return { error: "Email and password are required" };
    }

    try {
        // FastAPI OAuth2PasswordRequestForm expects username and password
        const body = new URLSearchParams();
        body.append("username", email);
        body.append("password", password);

        const response = await fetchFromAPI("/auth/login", {
            method: "POST",
            body: body.toString(),
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            isFormData: true,
        });

        if (response.access_token) {
            const cookieStore = await cookies();
            cookieStore.set("access_token", response.access_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 15 * 60, // 15 minutes as per backend
            });

            cookieStore.set("refresh_token", response.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 7 * 24 * 60 * 60, // 7 days as per backend
            });

            return { success: true };
        }

        return { error: "Invalid credentials" };
    } catch (err: any) {
        return { error: err.message || "Login failed" };
    }
}

export async function register(state: any, formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
        return { error: "Email and password are required" };
    }

    try {
        const payload = { email, password };
        await fetchFromAPI("/auth/register", {
            method: "POST",
            body: JSON.stringify(payload),
        });

        // Auto-login after format
        return await login(state, formData);
    } catch (err: any) {
        return { error: err.message || "Registration failed" };
    }
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete("access_token");
    cookieStore.delete("refresh_token");
}

export async function getCurrentUser() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) {
        return null;
    }

    try {
        // Attempt standard fetch using token
        const user = await fetchFromAPI("/users/me", {
            method: "GET",
            token,
        });
        return user;
    } catch (err) {
        // Typically on 401 this will throw.
        // Real implementation would attempt token refresh here via POST /auth/refresh
        return null;
    }
}

export async function getLatestAssessment() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) {
        return null;
    }

    try {
        const assessment = await fetchFromAPI("/assessment/latest", {
            method: "GET",
            token,
        });
        return assessment;
    } catch (err) {
        return null; // Might be 404 if they have no assessment yet
    }
}

export async function updateUserProfile(fullName: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) throw new Error("Not authenticated");

    return await fetchFromAPI("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ full_name: fullName }),
        token,
    });
}

export async function getAssessmentHistory() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) return [];

    try {
        return await fetchFromAPI("/assessment/history", {
            method: "GET",
            token,
        });
    } catch (err) {
        console.error("Error fetching history:", err);
        return [];
    }
}

export async function getBillingStatus() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) return null;

    try {
        return await fetchFromAPI("/billing/status", {
            method: "GET",
            token,
        });
    } catch (err) {
        return null;
    }
}

export async function getBillingHistory() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) return [];

    try {
        return await fetchFromAPI("/billing/history", {
            method: "GET",
            token,
        });
    } catch (err) {
        return [];
    }
}

export async function createCheckoutSession(priceId: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) throw new Error("Not authenticated");

    const headerList = await (await import('next/headers')).headers();
    const origin = headerList.get('origin') || 'http://localhost:3000';

    return await fetchFromAPI("/billing/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
            price_id: priceId,
            success_url: `${origin}/dashboard?success=true`,
            cancel_url: `${origin}/dashboard?canceled=true`,
        }),
        token,
    });
}

export async function submitAssessment(answers: { question_id: number, answer_value: number }[]) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    const endpoint = token ? "/assessment/" : "/assessment/public";

    return await fetchFromAPI(endpoint, {
        method: "POST",
        body: JSON.stringify({ answers }),
        token,
    });
}

export async function getAssessmentReport(assessmentId: number) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    if (!token) return { error: "Not authenticated" };

    try {
        return await fetchFromAPI(`/assessment/${assessmentId}/report`, {
            method: "GET",
            token,
        });
    } catch (err) {
        return { error: "Failed to fetch report" };
    }
}
