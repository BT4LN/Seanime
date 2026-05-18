/**
 * Seanime Extension for nHentai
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

    async search(opts) {
        const query = opts.query;
        const url = this.api + '/api/galleries/search?query=' + encodeURIComponent(query);

        try {
            const response = await fetch(url, {
                headers: {
                    'Referer': this.api + '/',
                    'User-Agent': 'Mozilla/5.0',
                },
            });

            if (!response.ok) return [];

            const data = await response.json();

            if (!data.result || !Array.isArray(data.result)) {
                return [];
            }

            return data.result.map(gallery => {

                let title = 'Gallery ' + gallery.id;

                if (gallery.title) {
                    title =
                        gallery.title.english ||
                        gallery.title.pretty ||
                        gallery.title.japanese ||
                        title;
                }

                let ext = 'jpg';

                if (gallery.images && gallery.images.cover) {
                    ext = this.getImageExtension(gallery.images.cover.t);
                }

                return {
                    id: String(gallery.id),
                    title: title,
                    image: this.thumbCdn + '/galleries/' + gallery.media_id + '/cover.' + ext,
                };
            });

        } catch (e) {
            return [];
        }
    }

    async findChapters(mangaId) {

        const url = this.api + '/api/gallery/' + encodeURIComponent(mangaId);

        try {

            const response = await fetch(url, {
                headers: {
                    'Referer': this.api + '/',
                    'User-Agent': 'Mozilla/5.0',
                },
            });

            if (!response.ok) return [];

            const data = await response.json();

            return [{
                id: String(data.id),
                url: this.api + '/g/' + data.id + '/',
                title: 'Read',
                chapter: '1',
                index: 0,
            }];

        } catch (e) {
            return [];
        }
    }

    async findChapterPages(chapterId) {

        const url = this.api + '/api/gallery/' + encodeURIComponent(chapterId);
        const referer = this.api + '/g/' + chapterId + '/';

        try {

            const response = await fetch(url, {
                headers: {
                    'Referer': referer,
                    'User-Agent': 'Mozilla/5.0',
                },
            });

            if (!response.ok) return [];

            const data = await response.json();

            if (!data.images || !Array.isArray(data.images.pages)) {
                return [];
            }

            return data.images.pages.map((page, index) => ({
                url:
                    this.cdn +
                    '/galleries/' +
                    data.media_id +
                    '/' +
                    (index + 1) +
                    '.' +
                    this.getImageExtension(page.t),

                index: index,

                headers: {
                    'Referer': referer,
                },
            }));

        } catch (e) {
            return [];
        }
    }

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