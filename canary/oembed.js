// Live check of the oEmbed providers the plugins depend on. Not part of `pnpm test`.
// Run: pnpm canary
// Accept an intended change: pnpm canary:update
const test = require("node:test");
const {oEmbedUrl: twitter} = require("../packages/twitter/lib/pluginDefaults.js");

const tweet = "https://twitter.com/SaraSoueidan/status/1289865845053652994";
const reply = "https://twitter.com/juanstoppa/status/1289865999425167360";
const youtube = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=";
const soundcloud = "https://soundcloud.com/oembed?format=json&url=https://soundcloud.com/earlxsweatshirtmusic";
const bluesky = "https://embed.bsky.app/oembed?url=https://bsky.app/profile/bsky.app/post/";
const mastodon = "https://fosstodon.org/api/oembed?url=https://fosstodon.org/@eleventy/";

const requests = {
	"twitter: tweet": `${twitter}?url=${tweet}`,
	"twitter: reply, hide_thread": `${twitter}?hide_thread=true&url=${reply}`,
	"twitter: lang=es": `${twitter}?lang=es&url=${tweet}`,
	"twitter: missing": `${twitter}?url=${tweet.slice(0, -2)}00`,
	"youtube: video": `${youtube}hIs5StN8J-0`,
	"youtube: missing": `${youtube}00000000000`,
	"soundcloud: artist": soundcloud,
	"soundcloud: track": `${soundcloud}/tisktisk-cookies`,
	"soundcloud: set": `${soundcloud}/sets/earl-15`,
	"soundcloud: missing": `${soundcloud}butnonexistent`,
	"bluesky: post": `${bluesky}3l6oveex3ii2l`,
	"bluesky: missing": `${bluesky}missingpost`,
	"mastodon: status": `${mastodon}114399876716509216`,
	"mastodon: missing": `${mastodon}1`,
};

// Keep the markup, drop what authors can edit (text, titles) and cosmetics.
const normalize = (html) =>
	html
		.replace(/>[^<]*[^<\s][^<]*</g, ">…<")
		.replace(/ (title|style|d|data-bluesky-cid)="[^"]*"/g, ' $1="…"');

// shortcut: no retry, so one network blip fails the run. Add one if that gets noisy.
for (const [name, url] of Object.entries(requests)) {
	test(name, async (t) => {
		const response = await fetch(url, {signal: AbortSignal.timeout(20_000)});
		if (!response.ok) {
			t.assert.snapshot({status: response.status});
			return;
		}
		const json = await response.json();
		t.assert.snapshot({
			status: response.status,
			fields: Object.keys(json).sort(),
			html: normalize(json.html),
		});
	});
}
