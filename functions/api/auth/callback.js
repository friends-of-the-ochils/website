/**
 * Decap CMS – GitHub OAuth: Step 2
 * GitHub redirects here after login. We exchange the code for a token
 * and post it back to the CMS window.
 * Cloudflare Pages runs this at /api/auth/callback
 *
 * Security:
 *   - The "state" value must match the cookie set in step 1.
 *   - The token is only posted to a CMS window on one of our own sites
 *     (ALLOWED_ORIGINS below), never to any other page that opened this one.
 */

// Sites allowed to receive the login key. Preview builds of the Pages project
// live under website-88b.pages.dev, which only our project can use.
const ALLOWED_ORIGINS = [
  'https://www.friendsoftheochils.org.uk',
  'https://friendsoftheochils.org.uk',
];
const ALLOWED_ORIGIN_PATTERN = '^https://([a-z0-9-]+\\.)?website-88b\\.pages\\.dev$';

const page = (body, status = 200) => new Response(body, {
  status,
  headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    // Clear the one-time state cookie
    'Set-Cookie': 'foto_oauth_state=; Path=/api/auth; Max-Age=0; HttpOnly; Secure; SameSite=Lax',
  },
});
const failure = (message) => page(
  `<!DOCTYPE html><html><head><title>Login failed</title></head><body><p>${message}</p></body></html>`, 400);

function getCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return '';
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const { searchParams } = new URL(request.url);
  const code  = searchParams.get('code');
  const state = searchParams.get('state');

  if (!code) return failure('Missing code. Please close this window and try logging in again.');

  const expected = getCookie(request, 'foto_oauth_state');
  if (!state || !expected || state !== expected) {
    return failure('This login link has expired or did not start on this site. Please close this window and try logging in again.');
  }

  // Exchange code for access token
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Accept':       'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
  });
  const tokenData = await tokenRes.json();

  if (tokenData.error || !tokenData.access_token) {
    return failure('GitHub did not accept the login. Please close this window and try again.');
  }

  // The message Decap expects, built as JSON so nothing in it can break out of the script.
  const message = 'authorization:github:success:' +
    JSON.stringify({ token: tokenData.access_token, provider: 'github' });

  const html = `<!DOCTYPE html>
<html>
<head><title>Authorising…</title></head>
<body>
<p>Authorising, please wait…</p>
<script>
  (function() {
    var allowed = ${JSON.stringify(ALLOWED_ORIGINS)};
    var allowedPattern = new RegExp(${JSON.stringify(ALLOWED_ORIGIN_PATTERN)});
    var message = ${JSON.stringify(message).replace(/</g, '\\u003c')};
    function isAllowed(origin) {
      return allowed.indexOf(origin) !== -1 || allowedPattern.test(origin);
    }
    function receiveMessage(e) {
      if (e.source !== window.opener || !isAllowed(e.origin)) return;
      window.removeEventListener('message', receiveMessage, false);
      window.opener.postMessage(message, e.origin);
    }
    if (!window.opener) {
      document.body.textContent = 'Please start the login from the website\\'s /admin page.';
      return;
    }
    window.addEventListener('message', receiveMessage, false);
    // Tells the CMS window we're ready; carries no key.
    window.opener.postMessage('authorizing:github', '*');
  })();
</script>
</body>
</html>`;

  return page(html);
}
