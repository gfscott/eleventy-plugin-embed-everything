const oembed = 'https://embed.bsky.app/oembed?url=';

export async function fakeFetch(url) {
	switch (url) {
		// Invalid `url` parameter
		case `${oembed}https://example.com/invalid`:
			return new Response("Expected 'url' to be bsky.app URL or AT-URI: only bsky.app URLs currently supported", { status: 400 });

		// Valid url that doesn't exist
		case `${oembed}https://bsky.app/profile/bsky.app/post/missingpost`:
			return new Response('post not found', { status: 404 });

		// Network failure: real fetch rejects with a TypeError instead of returning a response
		case `${oembed}https://bsky.app/profile/bsky.app/post/offlinepost`:
			throw new TypeError('fetch failed');

		// Valid status
		case `${oembed}https://bsky.app/profile/bsky.app/post/validpost`:
			return Response.json({ html: 'VALID_HTML' });
	}

	throw new Error(`Unmocked request: ${url}`);
}
