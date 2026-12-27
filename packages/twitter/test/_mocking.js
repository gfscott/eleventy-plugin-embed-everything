const oEmbed = "https://publish.twitter.com/oembed";
const tweet = "https://twitter.com/SaraSoueidan/status/";

// The fake `html` echoes the query string, so assertions cover what we asked Twitter for,
// even when eleventy-fetch answers from its cache.
module.exports = async function fakeFetch(input) {
	const url = new URL(input);
	if (`${url.origin}${url.pathname}` === oEmbed) {
		switch (url.searchParams.get("url")) {
			case `${tweet}1289865845053652994`:
				return Response.json({html: `OEMBED_HTML${url.search}`});
			// Non-existent tweet
			case `${tweet}1289865845053652900`:
				return new Response("Not Found", {status: 404});
			// Network failure: real fetch rejects with a TypeError instead of returning a response
			case `${tweet}1289865845053652911`:
				throw new TypeError("fetch failed");
		}
	}
	throw new Error(`Unmocked request: ${input}`);
};
