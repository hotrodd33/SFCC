'use strict';

module.exports = function () {
    $('body').on('click', '.js-ups-label-recovery', function (e) {
        e.preventDefault();
        var $this = $(this);
        var url = $this.attr('data-url');
        var $errorDiv = $this.next('.js-ups-label-recovery-error');
        $errorDiv.addClass('d-none').html('');
        $.ajax({
            url: url,
            method: 'POST',
            success: function (response) {
                if (response && response.url) {
                    var win = window.open('', '_blank');
                    if (win) {
                        win.location = response.url;
                    } else {
                        $errorDiv.removeClass('d-none').html('Popup blocked. Please allow popups for this site.');
                    }
                } else {
                    $errorDiv.removeClass('d-none').html('Label not found');
                }
            },
            error: function (xhr, status, error) {
                var errorMsg = xhr.responseJSON && xhr.responseJSON.error ? xhr.responseJSON.error : error;
                $errorDiv.removeClass('d-none').html('Error recovering label: ' + errorMsg);
            }
        });
    });
};
