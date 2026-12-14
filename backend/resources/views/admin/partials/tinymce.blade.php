@php($tinymceKey = config('services.tinymce.api_key'))
@if ($tinymceKey)
    <script src="https://cdn.tiny.cloud/1/{{ $tinymceKey }}/tinymce/8/tinymce.min.js" referrerpolicy="origin" crossorigin="anonymous"></script>
    <script>
        tinymce.init({
            selector: 'textarea.rich-editor',
            plugins: 'advlist anchor autolink autoresize charmap code fullscreen image link lists media searchreplace table visualblocks wordcount',
            menubar: 'edit view insert format table',
            toolbar: 'undo redo | blocks | bold italic underline | bullist numlist blockquote | link buttonlink image media table | code fullscreen',
            min_height: 420,
            max_height: 900,
            block_formats: 'Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4',
            link_default_target: '_blank',
            // Ready-made links (play links, lottery pages, guides, news) in the link dialog's "Link list".
            link_list: @json(route('admin.editor-links.index')),
            link_title: false,
            relative_urls: false,
            remove_script_host: false,
            convert_urls: false,
            branding: false,
            promotion: false,
            content_style: 'body { font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; max-width: 46rem; margin: 1rem auto; } img { max-width: 100%; height: auto; }' +
                // Mirror the public site's button style so editors see what they'll get.
                ' p.button a { display: inline-block; background: #f43f5e; color: #fff; font-weight: 800; text-decoration: none; padding: 0.6em 1.3em; border-radius: 9999px; }',

            // "Button" toggle: puts class="button" on the current paragraph, which the site
            // renders as a pink pill (see .prose p.button a in frontend/app/globals.css).
            formats: {
                buttonlink: { block: 'p', classes: 'button' },
            },
            setup: function (editor) {
                editor.ui.registry.addToggleButton('buttonlink', {
                    text: 'Button',
                    tooltip: 'Show the link in this paragraph as a button',
                    onAction: function () {
                        editor.formatter.toggle('buttonlink');
                    },
                    onSetup: function (api) {
                        var binding = editor.formatter.formatChanged('buttonlink', function (active) {
                            api.setActive(active);
                        });
                        return function () { binding.unbind(); };
                    },
                });
            },

            // Image uploads: the image dialog gets an "Upload" tab, and pasted or dragged-in
            // images are uploaded too. Files go to Supabase Storage via the admin endpoint.
            image_title: true,
            image_caption: true,
            image_dimensions: false,
            automatic_uploads: true,
            images_file_types: 'jpg,jpeg,png,webp,gif',
            images_upload_handler: function (blobInfo, progress) {
                return new Promise(function (resolve, reject) {
                    var xhr = new XMLHttpRequest();
                    xhr.open('POST', @json(route('admin.editor-images.store')));
                    xhr.setRequestHeader('X-CSRF-TOKEN', @json(csrf_token()));
                    xhr.setRequestHeader('Accept', 'application/json');
                    xhr.upload.onprogress = function (e) {
                        if (e.lengthComputable) progress(e.loaded / e.total * 100);
                    };
                    xhr.onload = function () {
                        var json = null;
                        try { json = JSON.parse(xhr.responseText); } catch (e) {}
                        if (xhr.status >= 200 && xhr.status < 300 && json && json.location) {
                            resolve(json.location);
                            return;
                        }
                        var message = (json && (json.errors && json.errors.file ? json.errors.file[0] : json.message))
                            || (xhr.status === 413 ? 'That image is too large for the server.' : 'Upload failed (HTTP ' + xhr.status + ').');
                        reject({ message: message, remove: true });
                    };
                    xhr.onerror = function () {
                        reject({ message: 'Upload failed: network error.', remove: true });
                    };
                    var formData = new FormData();
                    formData.append('file', blobInfo.blob(), blobInfo.filename());
                    xhr.send(formData);
                });
            },
        });
    </script>
@else
    <script>
        document.querySelectorAll('textarea.rich-editor').forEach(function (el) {
            var hint = document.createElement('div');
            hint.className = 'error';
            hint.textContent = 'Rich text editor disabled: TINYMCE_API_KEY is not set in the server environment.';
            el.insertAdjacentElement('afterend', hint);
        });
    </script>
@endif
