const test = require("node:test");
const {mkdtempSync} = require("node:fs");
const {tmpdir} = require("node:os");
const {join} = require("node:path");
const assert = require("node:assert/strict");
const merge = require("deepmerge");
const extractMatch = require("../lib/extractMatch.js");
const buildEmbed = require("../lib/buildEmbed.js");
const pluginDefaults = require("../lib/pluginDefaults.js");
const validStrings = require("./_validStrings.js");
const fakeFetch = require("./_mocking.js");

// Fresh fetch cache per run, so an earlier run can't answer for the mock
process.chdir(mkdtempSync(join(tmpdir(), "embed-test-")));

test.beforeEach(() => {
	test.mock.method(globalThis, "fetch", fakeFetch);
	test.mock.method(console, "error", () => undefined);
});
test.afterEach(() => test.mock.restoreAll());

// The `url` param as it appears in the oEmbed request
const tweetParam = "url=https%3A%2F%2Ftwitter.com%2FSaraSoueidan%2Fstatus%2F1289865845053652994";

/**
 * TEST: Build script returns expected HTML string, given valid input and default options
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed behavior`,
		() => {
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, pluginDefaults, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string for NONZERO-INDEX entries, given valid input and default options
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed behavior, nonzero array index`,
		() => {
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, pluginDefaults, 1);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, given valid input and async script option disabled
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, synchronous twitter script`,
		() => {
			const twitterAsyncFalse = {
				twitterScript: {
					async: false,
				},
			};
			const customOpt = merge(pluginDefaults, twitterAsyncFalse);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, given valid input AND twitter script defer = true
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, deferred twitter script`,
		() => {
			const twitterDeferTrue = {
				twitterScript: {
					defer: true,
				},
			};
			const customOpt = merge(pluginDefaults, twitterDeferTrue);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async defer></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, given valid input and default options
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, disabled twitter script`,
		() => {
			const twitterScriptEnabledFalse = {
				twitterScript: {
					enabled: false,
				},
			};
			const customOpt = merge(pluginDefaults, twitterScriptEnabledFalse);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, theme dark
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, dark theme`,
		() => {
			const darkTheme = {
				theme: "dark",
			};
			const customOpt = merge(pluginDefaults, darkTheme);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-theme="dark"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, do not track
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, do not track`,
		() => {
			const doNotTrack = {
				doNotTrack: true,
			};
			const customOpt = merge(pluginDefaults, doNotTrack);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-dnt="true"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, dark mode
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, dark mode`,
		() => {
			const darkMode = {
				theme: "dark",
			};
			const customOpt = merge(pluginDefaults, darkMode);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-theme="dark"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, custom alignment
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, custom alignment`,
		() => {
			const align = {
				align: "right",
			};
			const customOpt = merge(pluginDefaults, align);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-align="right"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, disable cards/media
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, disable cards/media`,
		() => {
			const cards = {
				cards: "hidden",
			};
			const customOpt = merge(pluginDefaults, cards);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-cards="hidden"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, disable cards/media
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, disable conversation/threading`,
		() => {
			const conversation = {
				conversation: "none",
			};
			const customOpt = merge(pluginDefaults, conversation);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-conversation="none"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, custom language
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, custom language`,
		() => {
			const lang = {
				lang: "es",
			};
			const customOpt = merge(pluginDefaults, lang);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-lang="es"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected HTML string, custom width
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} default embed, custom width`,
		() => {
			const width = {
				width: 329,
			};
			const customOpt = merge(pluginDefaults, width);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = buildEmbed(tweetObj, customOpt, 0);
			const expected = '<div class="eleventy-plugin-embed-twitter"><blockquote id="tweet-1289865845053652994" class="twitter-tweet" data-width="329"><a href="https://twitter.com/SaraSoueidan/status/1289865845053652994"></a></blockquote></div><script src="https://platform.twitter.com/widgets.js" charset="utf-8" async></script>';
			assert.equal(output, expected);
		},
	);
});

/**
 * oEMBED BEHAVIORS
 * ================
 */

/**
 * TEST: Build script returns expected oEmbed HTML string, given valid input with oembed option active
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior`,
		async () => {
			const oEmbedOption = merge(pluginDefaults, {cacheText: true});
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string without scripts given index being NONZERO-INDEX
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, nonzero array index`,
		async () => {
			const oEmbedOption = merge(pluginDefaults, {cacheText: true});
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 1);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?omit_script=true&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string without scripts given twitterScript not being enabled.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, disabled twitter script`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					twitterScript: {
						enabled: false,
					},
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?omit_script=true&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with dark theme.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, dark theme`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					theme: "dark",
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?theme=dark&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with do not track.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, do not track`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					doNotTrack: true,
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?dnt=true&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with custom alignment.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, custom alignment`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					align: "center",
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?align=center&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with cards deactivated.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, cards deactivated`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					cards: "hidden",
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?hide_media=true&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with conversations deactivated.
 * NOTE: If the tweet is NOT a response to another tweet, the oEmbed simply omits
 * the data-conversation="none" custom data-attribute in the returned HTML value.
 * In this case the returned HTML has no custom data attribute. See following test!
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, conversations deactivated`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					conversation: "none",
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?hide_thread=true&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with custom language.
 * NOTE: The `data-lang` value is independent of the language the Tweet
 * is written in. This test demonstrates that the `data-lang` value can
 * be totally different from the `lang` value on the <p> tag that contains
 * the Tweet text, and defaults to "en" for English. See next test for a
 * variation on this.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, custom language`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					lang: "es",
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?lang=es&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns expected oEmbed HTML string with custom width.
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} cached oembed behavior, custom width`,
		async () => {
			const oEmbedOption = merge(
				pluginDefaults,
				{
					cacheText: true,
					width: 325,
				},
			);
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			const expected = `<div class="eleventy-plugin-embed-twitter">OEMBED_HTML?maxwidth=325&${tweetParam}</div>`;
			assert.equal(output, expected);
		},
	);
});

/**
 * TEST: Build script returns unaltered URL if oEmbed network response ≠ 200
 */
validStrings.forEach(function(obj) {
	test(
		`${obj.type} network failure case`,
		async () => {
			const oEmbedOption = merge(pluginDefaults, {cacheText: true});
			const idealCase = `<p>${obj.str}</p>`;
			const tweetObj = extractMatch(idealCase);
			// change the last two digits to zero to make the tweet URL invalid for oEmbed.
			tweetObj.tweetId = `${tweetObj.tweetId.slice(0, -2)}00`;
			const output = await buildEmbed(tweetObj, oEmbedOption, 0);
			// Remember, the expected returned value is still an invalid URL for the purposes of this test!
			const expected = "https://twitter.com/SaraSoueidan/status/1289865845053652900";
			assert.equal(output, expected);
		},
	);
});

test(
	"Returns unaltered URL if the oEmbed request itself fails",
	async () => {
		const oEmbedOption = merge(pluginDefaults, {cacheText: true});
		const tweetObj = {userHandle: "SaraSoueidan", tweetId: "1289865845053652911"};
		const output = await buildEmbed(tweetObj, oEmbedOption, 0);
		assert.equal(output, "https://twitter.com/SaraSoueidan/status/1289865845053652911");
	},
);
