declare module 'next/headers' {
  export interface ReadonlyRequestCookies {
    getAll(): Array<{ name: string; value: string }>;
    set(name: string, value: string, options?: any): void;
    get(name: string): { name: string; value: string } | undefined;
  }
  export function cookies(): Promise<ReadonlyRequestCookies>;
}

declare module 'next/server' {
  export class NextRequest {
    headers: Headers;
    cookies: {
      getAll(): Array<{ name: string; value: string }>;
      set(name: string, value: string): void;
    };
  }
  export class NextResponse {
    headers: Headers;
    cookies: {
      set(name: string, value: string, options?: any): void;
    };
    static next(init?: { request?: { headers?: Headers } }): NextResponse;
  }
}
