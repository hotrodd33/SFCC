var _ = require('lodash');

/**
 * @example example video tag. Each dataset is optional. Notice that the source and poster are empty :
 *  <video class="js-video-query"
 *          data-xs="https://url-xm"
 *          data-sm="https://url-sm"
 *          data-md="https://url-md"
 *          data-lg="https://url-lg"
 *          data-xl="https://url-xl"
 *          data-xxl="https://url-xxl"
 *          data-xxxl="https://url-xxl"
 *          data-xs-poster="https://url-xm"
 *          data-sm-poster="https://url-sm"
 *          data-md-poster="https://url-md"
 *          data-lg-poster="https://url-lg"
 *          data-xl-poster="https://url-xl"
 *          data-xxl-poster="https://url-xxl"
 *          data-xxxl-poster="https://url-xxl"
 *          src=""
 *          poster=""></video>
/*

/**
 * Takes the screen pixel width based and returns current breakpoint
 * @param {number} screenWidth screen pixel width
 * @returns {number} The breakpoint number
 */
function getBreakPoint(screenWidth) {
    const breakpoints = [
        {
            min: 0,
            name: 0
        },
        {
            min: 544,
            name: 100
        },
        {
            min: 768,
            name: 200
        },
        {
            min: 1024,
            name: 300
        },
        {
            min: 1150,
            name: 400
        },
        {
            min: 1440,
            name: 500
        },
        {
            min: 1920,
            name: 600
        }
    ];
    return breakpoints.reduce((size, breakpoint) => (breakpoint.min < screenWidth ? breakpoint.name : size), '');
}

/**
 * Matches the breakpoint size and matches it to the elements dataset url size
 * @param {number} size Breakpoint size
 * @param {Element} video video element
 * @returns {Object} video and poster urls
 */
function currentSizeMatch(size, video) {
    const key = {
        0: 'xs',
        100: 'sm',
        200: 'md',
        300: 'lg',
        400: 'xl',
        500: 'xxl',
        600: 'xxxl'
    };
    const posterKey = {
        0: 'xsPoster',
        100: 'smPoster',
        200: 'mdPoster',
        300: 'lgPoster',
        400: 'xlPoster',
        500: 'xxlPoster',
        600: 'xxxlPoster'
    };
    const sets = video.dataset;
    let videoUrl = null;
    let posterUrl = null;

    Object.keys(key).forEach(cur => {
        if (size >= cur) {
            const url = sets[key[cur]];
            if (url) {
                videoUrl = url;
            }
        }
    });

    Object.keys(posterKey).forEach(cur => {
        if (size >= cur) {
            const url = sets[posterKey[cur]];
            if (url) {
                posterUrl = url;
            }
        }
    });

    return { videoUrl, posterUrl };
}

function updatedVideoSrc(videos, size) {
    videos.forEach(video => {
        const { videoUrl, posterUrl } = currentSizeMatch(size, video);
        const curSrc = video.src;
        const curPoster = $(video).attr('poster');

        if (curSrc !== videoUrl && videoUrl) {
            video.src = videoUrl;
        }

        if (curPoster !== posterUrl && posterUrl) {
            $(video).attr('poster', posterUrl);
        }
    });
}

/**
 * Acts like a css media query for video elements.
 * Loading the appropriate video based on screen size.
 */
function videoMediaQuery() {
    const videos = Array.from(document.querySelectorAll('.js-video-query'));

    if (videos.length > 0) {
        let currentSize = getBreakPoint(window.innerWidth);

        // Update video src on page load
        updatedVideoSrc(videos, currentSize);

        window.addEventListener('resize', _.throttle(() => {
            const newSize = getBreakPoint(window.innerWidth);

            // If we have a new widow size
            if (currentSize !== newSize) {
                currentSize = newSize;
                updatedVideoSrc(videos, currentSize);
            }
        }, 500));
    }
}

module.exports = {
    videoMediaQuery: videoMediaQuery
};
