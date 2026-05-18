/**
 * Seanime Extension for nHentai
 * Uses nHentai API v2
 */

class Provider {

    constructor() {
        this.api = 'https://nhentai.net';
        this.cdn = 'https://i.nhentai.net';
        this.thumbCdn = 'https://t.nhentai.net';
    }

    getSettings() {
        return {
            supportsMultiLanguage: false,
            supportsMultiScanlator: false,
        };
    }

    /**
     * SEARCH (API v2)
     */
    async search(opts) {

        const url = this.api + '/api/galleries/search';

        try {

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Referer': this.api + '/',
                    'User-Agent': 'Mozilla/5.0'
                },
                body: JSON.stringify({
                    query: opts.query || '',
                    page: 1,
                    sort: 'popular'
                })
            });

            if (!response.ok) return [];

            const data = await response.json();

            if (!data.result || !Array.isArray(data.result)) return [];

            return data.result.map(function (g) {

                var title = 'Gallery ' + g.id;

                if (g.title) {
                    title =
                        g.title.english ||
                        g.title.pretty ||
                        title;
                }

                var ext = 'jpg';
                if (g.images && g.images.cover) {
                    ext = getExt(g.images.cover.t);
                }

                return {
                    id: String(g.id),
                    title: title,
                    image: 'https://t.nhentai.net/galleries/' +
                        g.media_id +
                        '/cover.' +
                        ext
                };
            });

        } catch (e) {
            return [];
        }
    }

    /**
     * CHAPTER (nHentai = single chapter)
     */
    async findChapters(mangaId) {

        const url = this.api + '/api/gallery/' + encodeURIComponent(mangaId);

        try {

            const response = await fetch(url, {
                headers: {
                    'Referer': this.api + '/',
                    'User-Agent': 'Mozilla/5.0'
                }
            });

            if (!response.ok) return [];

            const data = await response.json();

            return [{
                id: String(data.id),
                url: this.api + '/g/' + data.id + '/',
                title: 'Read',
                chapter: '1',
                index: 0
            }];

        } catch (e) {
            return [];
        }
    }

    /**
     * PAGES
     */
    async findChapterPages(chapterId) {

        const url = this.api + '/api/gallery/' + encodeURIComponent(chapterId);
        const referer = this.api + '/g/' + chapterId + '/';

        try {

            const response = await fetch(url, {
                headers: {
                    'Referer': referer,
                    'User-Agent': 'Mozilla/5.0'
                }
            });

            if (!response.ok) return [];

            const data = await response.json();

            if (!data.images || !data.images.pages) return [];

            return data.images.pages.map(function (page, index) {

                return {
                    url: 'https://i.nhentai.net/galleries/' +
                        data.media_id +
                        '/' +
                        (index + 1) +
                        '.' +
                        getExt(page.t),

                    index: index,
                    headers: {
                        Referer: referer
                    }
                };
            });

        } catch (e) {
            return [];
        }
    }
}

/**
 * Image extension mapping
 */
function getExt(type) {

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
