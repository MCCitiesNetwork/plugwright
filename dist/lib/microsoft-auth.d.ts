/**
 * Builds a `minecraft-protocol` custom `auth` function for one Microsoft account, backed by
 * [cache]. Mirrors `minecraft-protocol`'s own `microsoftAuth.authenticate` (same defaults, same
 * session/error shape) but only fetches profile/certificates once per `username` per process —
 * every connection still gets a fresh access token, since that part is cheap already.
 */
export declare function microsoftAuthWithCache(username: string): (client: any, options: any) => Promise<void>;
//# sourceMappingURL=microsoft-auth.d.ts.map