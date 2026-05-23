(() => {
  // Create random, unique ID
  let inputId = 'customWysiwyg' + Math.random().toString(36).replace(/[^a-z]+/g, '');
  while(document.querySelectorAll('#' + inputId).length) {
    inputId = 'customWysiwyg' + Math.random().toString(36).replace(/[^a-z]+/g, '');
  }
  
  const obtainTemplate = ({ placeholder, description }, value) => {
    const template = document.createElement('template');
    template.innerHTML = `<textarea id="${inputId}" name="${inputId}">${value ? value.value : ''}</textarea>`;
    return template;
  };

  subscribe('sfcc:ready', async ({ value, config, isDisabled, isRequired, dataLocale, displayLocale }) => {
    const { options = {}, localization = {} } = config;

    // Append basic DOM
    const template = obtainTemplate(localization, value);
    const clone = document.importNode(template.content, true);
    document.body.appendChild(clone);

    // Set props
    const selectEl = document.querySelector('#' + inputId);
    selectEl.required = isRequired;
    selectEl.disabled = false;

    const tinyMceInit = document.createElement('script');
    const tinyMceInitCode = `
    function tinyMceInit() {
      // "Loop" until tinymce is initialized
      if (typeof tinymce === 'undefined') {
        setTimeout(tinyMceInit, 500);
        return;
      }
      tinymce.init({
        selector: '#${inputId}',
        branding: false,
        plugins: "code image dwreLink lists",
        height: 400,
        automatic_uploads: true,
        urlconverter_callback: function (url, name, bool, elm) {
          var self = this, settings = self.settings;
          if (!settings.convert_urls || elm && elm.nodeName === 'LINK' || url.indexOf('file:') === 0 ||
          url.indexOf('mailto:') === 0 || url.indexOf('tel:') === 0 || url.indexOf('#') === 0 || url.length === 0) {
            return url;
          }
          if (settings.relative_urls) {
            return self.documentBaseURI.toRelative(url);
          }
          url = self.documentBaseURI.toAbsolute(url, settings.remove_script_host);
          return url;
        },
        contextmenu: "dwrelink image imagetools spellchecker",
        menubar: 'file edit view insert format tools table tc help',
        toolbar: "undo redo | formatselect | bold italic | alignleft aligncenter alignright alignjustify | underline strikethrough blockquote | numlist bullist | dwreLink image code",
        images_upload_handler : function handler(blobInfo, success, failure, progress) {
          
                var xhr, formData;

                xhr = new XMLHttpRequest();
                xhr.withCredentials = false;
                xhr.open('POST', '${options.uploader}', true);
            
                xhr.onerror = function() {
                  console.log("Image upload failed due to a XHR Transport error. Code: " + xhr.status);
                  failure("Image upload failed due to a XHR Transport error. Code: " + xhr.status);
              };

                xhr.onload = function() {
                  var json;

                  if (xhr.status != 200) {
                    console.log('HTTP Error: ' + xhr.status);
                    failure('HTTP Error: ' + xhr.status);
                    return;
                  }


                  try {
                    json = JSON.parse(xhr.responseText);
                  } catch(e) {
                    console.log('Caught: ' + xhr.responseText + ' first');
                    failure('Invalid JSON: ' + xhr.responseText);
                    return;
                  }

                  if (!json || typeof json.location != 'string') {
                    console.log('Invalid JSON: ' + xhr.responseText);
                    failure('Invalid JSON: ' + xhr.responseText);
                    return;
                  }

                  success(json.location);
                };

                formData = new FormData();
                formData.append('files', blobInfo.blob(), blobInfo.filename());
                xhr.send(formData);
          },
        images_upload_url: '${options.uploader}',
        file_picker_types: 'image',
        /* and here's our custom image picker*/
        file_picker_callback: function (cb, value, meta) {
          var input = document.createElement('input');
          input.setAttribute('type', 'file');
          input.setAttribute('accept', 'image/*');

          /*
            Note: In modern browsers input[type="file"] is functional without
            even adding it to the DOM, but that might not be the case in some older
            or quirky browsers like IE, so you might want to add it to the DOM
            just in case, and visually hide it. And do not forget do remove it
            once you do not need it anymore.
          */

          input.onchange = function () {
            console.log('input changed');
            var file = this.files[0];

            var reader = new FileReader();
            reader.onload = function () {
              /*
                Note: Now we need to register the blob in TinyMCEs image blob
                registry. In the next release this part hopefully won't be
                necessary, as we are looking to handle it internally.
              */
              var id = 'blobid' + (new Date()).getTime();
              var blobCache =  tinymce.activeEditor.editorUpload.blobCache;
              var base64 = reader.result.split(',')[1];
              var blobInfo = blobCache.create(id, file, base64);
              blobCache.add(blobInfo);

              /* call the callback and populate the Title field with the file name */
              cb(blobInfo.blobUri(), { title: file.name });
            };
            reader.readAsDataURL(file);
          };

          console.log('before click');
          input.click();
          console.log('after click');
        },
        init_instance_callback: function (editor) {
          editor.on('Change', function (e) {
            console.log('editor change');
            console.log(document.querySelector('#${inputId}'));
            document.querySelector('#${inputId}').innerHtml = editor.getContent();
            document.querySelector('#${inputId}').value = editor.getContent();

            let change = new Event('change', {
              'bubbles': true,
              'cancelable': true
            });
            document.querySelector('#${inputId}').dispatchEvent(change);
          });
        }
      });
    }
    tinyMceInit();
    `;
    try {
      tinyMceInit.appendChild(document.createTextNode(tinyMceInitCode));
      document.body.appendChild(tinyMceInit);
    } catch (e) {
      tinyMceInit.text = tinyMceInitCode;
      document.body.appendChild(tinyMceInit);
    }

    // Apply change listener
    selectEl.addEventListener('change', event => {
      const val = event.target.value;
      emit({
        type: 'sfcc:value',
        payload: val ? { value: val } : null
      });
    });
  });
})();