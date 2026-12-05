// Minimal typing for the Worker bindings in wrangler.jsonc (only what the app uses).
declare module "cloudflare:workers" {
  interface D1Result<T> {
    results: T[];
  }
  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
    first<T = Record<string, unknown>>(): Promise<T | null>;
    run(): Promise<unknown>;
  }
  export const env: {
    DB: { prepare(query: string): D1PreparedStatement };
  };
}
