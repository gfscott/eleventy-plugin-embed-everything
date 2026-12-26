const statuses = 'https://social.vivaldi.net/api/v1/statuses/';
const oembed = 'https://fosstodon.org/api/oembed?url=';
const posts = 'https://fosstodon.org/@eleventy/';

// This simulates the real error returned by the Mastodon API
const notFound = () => Response.json({ error: 'Record not found' }, { status: 404 });

export async function fakeFetch(url) {
	switch (url) {
		// Existing status
		case `${statuses}123`:
			return Response.json({ url: `${posts}123` });

		// Status exists, but this will simulate a failing oembed response below
		case `${statuses}500`:
			return Response.json({ url: `${posts}500` });

		// Success. Production endpoints return more, but the HTML string
		// is the only data that actually gets used and it's really long.
		case `${oembed}${posts}123`:
			return Response.json({ html: 'OEMBED_HTML' });

		// Network failure: real fetch rejects with a TypeError instead of returning a response
		case `${oembed}${posts}500`:
			throw new TypeError('fetch failed');

		// Non-existent status
		case `${statuses}404`:
		case `${oembed}${posts}404`:
			return notFound();
	}

	throw new Error(`Unmocked request: ${url}`);
}
