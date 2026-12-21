const tokenKey = 'access_token';

let token = localStorage.getItem(tokenKey);
let unauthorizedHandler: () => void = () => {};

export class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export function hasToken(): boolean {
    return token !== null;
}

export function setToken(value: string | null) {
    token = value;
    if (value)
        localStorage.setItem(tokenKey, value);
    else
        localStorage.removeItem(tokenKey);
}

export function onUnauthorized(handler: () => void) {
    unauthorizedHandler = handler;
}

export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong';
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined)
        headers['Content-Type'] = 'application/json';
    if (token)
        headers.Authorization = `Bearer ${token}`;

    const response = await fetch('/api' + path, {method, headers, body: body === undefined ? undefined : JSON.stringify(body)}).catch(() => {
        throw new ApiError(0, 'Cannot reach the server. Check that the API is running.');
    });

    if (response.status === 401 && headers.Authorization)
        unauthorizedHandler();

    const text = await response.text();
    const data: unknown = text ? parseBody(text) : undefined;
    if (!response.ok)
        throw new ApiError(response.status, readMessage(response.status, data));
    return data as T;
}

function parseBody(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

function readMessage(status: number, data: unknown): string {
    const message = typeof data === 'object' && data !== null ? (data as { message?: unknown }).message : undefined;
    if (Array.isArray(message))
        return message.join('. ');
    if (typeof message === 'string')
        return message;
    if (status >= 500)
        return 'The server could not handle the request. Check that the API is running.';
    return `Request failed with status ${status}`;
}

export const http = {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
    patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
    delete: (path: string) => request<void>('DELETE', path),
};
