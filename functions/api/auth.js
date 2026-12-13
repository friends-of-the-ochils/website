/**
 * Decap CMS – GitHub OAuth: Step 1
 * Redirects the user to GitHub's login page.
 * Cloudflare Pages runs this at /api/auth
 *
 * A random "state" value is stored in a short-lived cookie and sent to GitHub.
 * The callback only accepts a login that comes back with the same value, so
 * another website can't start or finish a login on someone's behalf.
 *
 * Scope is public_repo (the website repo is public), so the key the CMS gets
 * can't reach anyone's private repositories.
 */
export async function onRequestGet(context) {
  const clientId = context.env.GITHUB_CLIENT_ID;
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: clientId,
    scope: 'public_repo,read:user',
    state,
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      'Set-Cookie': `foto_oauth_state=${state}; Path=/api/auth; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
      'Cache-Control': 'no-store',
    },
  });
}
