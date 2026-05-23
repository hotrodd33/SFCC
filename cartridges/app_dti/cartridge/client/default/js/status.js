'use strict';

// Update speed in milliseconds
const speed = 50;

$('.js-test-all').on('click', function () {
    $('.js-test-api').each(function () { $(this).trigger('click'); });
});

$('.js-test-api').on('click', function () {
    var parent = $(this).parent().parent();
    var statusBar = parent.find('.status-bar__bar');
    var messageBlock = parent.find('.message');
    var api = parent.attr('data-api');
    var url = $('.js-test-apis').attr('data-url');

    var start = new Date();
    var end;
    var elapsedTime;

    // Reset status bar background color, width, and reset message
    statusBar.css('background-color', '#00a1e0');
    statusBar.css('width', '0%');
    messageBlock.text('');

    // Update status bar
    var timer = setInterval(function () {
        var currentTime = new Date();
        elapsedTime = currentTime - start;
        statusBar.css('width', (((elapsedTime / 30000) * 100).toFixed(2) + '%'));
        messageBlock.text('Elapsed time: ' + (elapsedTime / 1000).toFixed(2) + 's');
    }, speed);

    // Add a just-in-case timer removal?
    // setTimeout(function () { clearInterval(timer); }, 35000);

    $.ajax({
        url: url,
        type: 'post',
        dataType: 'json',
        data: {
            api: api
        },
        success: function (data) {
            clearInterval(timer);
            end = new Date();
            elapsedTime = end - start;
            statusBar.css('width', '100%');
            var timeMessage = 'Total time: ' + (elapsedTime / 1000).toFixed(2) + 's';

            if (data.success) {
                messageBlock.text(timeMessage);
            } else {
                statusBar.css('background-color', '#f00');
                messageBlock.text(timeMessage + ' (' + data.message + ')');
            }
        },
        error: function (data) {
            clearInterval(timer);
            end = new Date();
            elapsedTime = end - start;
            statusBar.css('width', '100%');
            statusBar.css('background-color', '#f00');
            messageBlock.text('Total time: ' + (elapsedTime / 1000).toFixed(2) + 's (Unknown SFCC error)');
        }
    });
});
