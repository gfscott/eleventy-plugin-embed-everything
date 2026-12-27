import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import merge from 'deepmerge';
import { _getFederatedStatus, _getOriginOembed } from '../lib/replace.js';
import asyncReplace from 'string-replace-async';
import defaults from '../lib/defaults.js';
import replace from '../lib/replace.js';
import patternGenerator from '../lib/pattern.js';
import { fakeFetch } from './_mocking.mjs';

// Fresh fetch cache per run, so an earlier run can't answer for the mock
process.chdir(mkdtempSync(join(tmpdir(), 'embed-test-')))

// Mock API responses
// Mostly mocking is beneficial because Mastodon API response times and reliability
// are all over the place.
beforeEach(() => mock.method(globalThis, 'fetch', fakeFetch))

// Restores fetch and console spies so calls don't accumulate
afterEach(() => mock.restoreAll())

describe('Query Mastodon status', () => {

	let consoleMock;
  beforeEach(() => {
    consoleMock = mock.method(console, 'error', () => undefined);
  });

	it('Returns null if missing hostname', async () => {
		const noHostname = await _getFederatedStatus(undefined, '123')
		assert.equal(noHostname, null)
		assert.equal(consoleMock.mock.calls.length, 1);
		assert.deepEqual(consoleMock.mock.calls[0].arguments, ['Missing Mastodon instance or status ID.']);
	});
	it('Returns null if missing id', async () => {
		const noId = await _getFederatedStatus('social.vivaldi.net', undefined)
		assert.equal(noId, null)
		assert.equal(consoleMock.mock.calls.length, 1);
		assert.deepEqual(consoleMock.mock.calls[0].arguments, ['Missing Mastodon instance or status ID.']);
	});
	it('Returns null if missing both parameters', async () => {
		const neither = await _getFederatedStatus()
		assert.equal(neither, null)
		assert.equal(consoleMock.mock.calls.length, 1);
		assert.deepEqual(consoleMock.mock.calls[0].arguments, ['Missing Mastodon instance or status ID.']);
	});
	it('Queries federated server for original URL', async () => {
		const originUrl = await _getFederatedStatus('social.vivaldi.net', '123')
		assert.equal(originUrl, "https://fosstodon.org/@eleventy/123")
	});

	it('Returns null on HTTP 404 status', async () => {
		const originUrl = await _getFederatedStatus('social.vivaldi.net', '404')
		assert.equal(originUrl, null)
	});
});

describe('Query oembed data', () => {

	let consoleMock;
  beforeEach(() => {
    consoleMock = mock.method(console, 'error', () => undefined);
  });

	it('Returns null if missing hostname', async () =>{
		const noHostname = await _getOriginOembed(undefined, 'https://fosstodon.org');
		assert.equal(noHostname, null);
		assert.equal(consoleMock.mock.calls.length, 1);
		assert.deepEqual(consoleMock.mock.calls[0].arguments, ['Missing hostname or URL.']);

	});
	it('Returns null if missing url', async () =>{
		const noUrl = await _getOriginOembed('fosstodon.org', undefined);
		assert.equal(noUrl, null);
		assert.equal(consoleMock.mock.calls.length, 1);
		assert.deepEqual(consoleMock.mock.calls[0].arguments, ['Missing hostname or URL.']);
	});
	it('Returns null if missing both parameters', async () =>{
		const neither = await _getOriginOembed();
		assert.equal(neither, null);
		assert.equal(consoleMock.mock.calls.length, 1);
		assert.deepEqual(consoleMock.mock.calls[0].arguments, ['Missing hostname or URL.']);
	});
	it('Queries oembed data', async () => {
		const oembedHtml = await _getOriginOembed('fosstodon.org', 'https://fosstodon.org/@eleventy/123')
		assert.equal(oembedHtml, "OEMBED_HTML")
	});

	it('Returns null on HTTP 404 status', async () => {
		const oembedHtml = await _getOriginOembed('fosstodon.org', 'https://fosstodon.org/@eleventy/404')
		assert.equal(oembedHtml, null);
	});
});

describe('Graceful failures', () => {

	it('Returns original input if match not found', async () => {
		const config = merge(defaults, {server: 'social.vivaldi.net'});
		const pattern = patternGenerator(config.server);
		const content = "<p>Foo bar baz</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, content);
	});

	it('Returns original input config.server is not set', async () => {
		const config = defaults;
		const pattern = patternGenerator(config.server);
		const content = "<p>https://social.vivaldi.net/@eleventy@fosstodon.org/123</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, content);
	});

	it('Returns original input if API query for origin status ID fails', async () => {
		const config = merge(defaults, {server: 'social.vivaldi.net'});
		const pattern = patternGenerator(config.server);
		const content = "<p>https://social.vivaldi.net/@eleventy@fosstodon.org/404</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, content);
	});

	it('Returns original input if oembed response fails', async () => {
		const config = merge(defaults, {server: 'social.vivaldi.net'});
		const pattern = patternGenerator(config.server);
		const content = "<p>https://social.vivaldi.net/@eleventy@fosstodon.org/500</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, content);
	});


});

describe('Returns expected HTML', () => {

	// This is the mock HTML string returned by ./_mocking.mjs.
	const mockOEmbedResponse = "OEMBED_HTML"

	it('Origin server status', async () => {
		const config = merge(defaults, {server: 'fosstodon.org'});
		const pattern = patternGenerator(config.server);
		const content = "<p>https://fosstodon.org/@eleventy/123</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, `<div class="eleventy-plugin-embed-mastodon">${mockOEmbedResponse}</div>`);
	});

	it('Federated server status', async () => {
		const config = merge(defaults, {server: 'social.vivaldi.net'});
		const pattern = patternGenerator(config.server);
		const content = "<p>https://social.vivaldi.net/@eleventy@fosstodon.org/123</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, `<div class="eleventy-plugin-embed-mastodon">${mockOEmbedResponse}</div>`);
	});

	it('With extraneous URL params', async () => {
		const config = merge(defaults, {server: 'social.vivaldi.net'});
		const pattern = patternGenerator(config.server);
		const content = "<p>https://social.vivaldi.net/@eleventy@fosstodon.org/123?foo=bar&baz</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, `<div class="eleventy-plugin-embed-mastodon">${mockOEmbedResponse}</div>`);
	});

	it('Custom wrapper class', async () => {
		const config = merge(defaults, {embedClass: 'foo', server: 'social.vivaldi.net'});
		const pattern = patternGenerator(config.server);
		const content = "<p>https://social.vivaldi.net/@eleventy@fosstodon.org/123</p>";

		const output = await asyncReplace(content, pattern, (...match) => replace(match, config));
		assert.equal(output, `<div class="foo">${mockOEmbedResponse}</div>`);
	});

});
