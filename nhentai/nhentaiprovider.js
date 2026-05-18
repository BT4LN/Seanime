/**
 * Seanime Extension for nHentai
 * Implements MangaProvider interface for 'https://nhentai.net'
 *
 * NOTE:
 * - nHentai uses gallery IDs instead of manga/chapter structure.
 * - Each gallery is treated as a manga with a single chapter.
 * - Images are served from i.nhentai.net
 */

class Provider {

    constructor() {
        this.api = 'https://nhentai.net';
        this.cdn = 'https://i.nhentai.net';
        this.thumbCdn = 'https://t.nhentai.net';
    }

    api = '';
    cdn = '';
    thumbCdn = '';

    getSettings() {
        return {
            supportsMultiLanguage: false,
            supportsMultiScanlator: false,
        };
    }

    /**
     * Search galleries
     */
    async search(opts) {
        const query = opts.query;
        const url = `${this.api}/api/galleries/search?query=${encodeURIComponent(query)}`;

        try {
            const response = await fetch(url, {
                headers: {
                    'Referer': `${this.api}/`,
                    'User-Agent': 'Mozilla/5.0',
                },
            });

            if (!response.ok) return [];

            const data = await response.json();

            if (!data.result || !Array.isArray(data.result)) return [];

            return data.result.map(gallery => ({
                id: String(gallery.id),
                title:
                    gallery.title?.english ||
                    gallery.title?.pretty ||
                    gallery.title?.japanese ||
                    `Gallery ${gallery.id}`,

                image: `${this.thumbCdn}/galleries/${gallery.media_id}/cover.${this.getImageExtension(gallery.images?.cover?.t)}`,
            }));

        } catch (e) {
            return [];
        }
    }

    /**
     * nHentai galleries only have one "chapter"
     */
    async findChapters(mangaId) {
        const url = `${this.api}/api/gallery/${encodeURIComponent(mangaId)}`;

        try {
            const response = await fetch(url, {
                headers: {
                    'Referer': `${this.api}/`,
                    'User-Agent': 'Mozilla/5.0',
                },
            });

            if (!response.ok) return [];

            const data = await response.json();

            return [{
                id: String(data.id),
                url: `${this.api}/g/${data.id}/`,
                title: 'Read',
                chapter: '1',
                index: 0,
            }];

        } catch (e) {
            return [];
        }
    }

    /**
     * Get gallery pages
     */
    async findChapterPages(chapterId) {
        const url = `${this.api}/api/gallery/${encodeURIComponent(chapterId)}`;
        const referer = `${this.api}/g/${chapterId}/`;

        try {
            const response = await fetch(url, {
                headers: {
                    'Referer': referer,
                    'User-Agent': 'Mozilla/5.0',
                },
            });

            if (!response.ok) return [];

            const data = await response.json();

            if (!data.images?.pages || !Array.isArray(data.images.pages)) {
                return [];
            }

            return data.images.pages.map((page, index) => ({
                url: `${this.cdn}/galleries/${data.media_id}/${index + 1}.${this.getImageExtension(page.t)}`,
                index,
                headers: {
                    'Referer': referer,
                },
            }));

        } catch (e) {
            return [];
        }
    }

    /**
     * nHentai image type mapping
     * j = jpg
     * p = png
     * g = gif
     */
    getImageExtension(type) {
        switch (type) {
            case 'p':
                return 'png';

            case 'g':
                return 'gif';

            case 'j':
            default:
                return 'jpg';
        }
    }
}