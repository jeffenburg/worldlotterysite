<?php

namespace Tests\Unit;

use App\Services\ContentCleaner;
use PHPUnit\Framework\TestCase;

class ContentCleanerTest extends TestCase
{
    private ContentCleaner $cleaner;

    protected function setUp(): void
    {
        parent::setUp();
        $this->cleaner = new ContentCleaner;
    }

    public function test_clean_content_is_returned_byte_for_byte(): void
    {
        $html = "<p>Hello &mdash; world</p>\r\n{hero}\r\n<figure class=\"image\"><img src=\"https://example.com/a.jpg\" alt=\"A\"><figcaption>Caption</figcaption></figure>\r\n<p class=\"button\"><a href=\"/go/powerball/\">Enter Powerball</a></p>";

        $this->assertSame($html, $this->cleaner->clean($html));
    }

    public function test_null_and_blank_pass_through(): void
    {
        $this->assertNull($this->cleaner->clean(null));
        $this->assertSame('', $this->cleaner->clean(''));
    }

    public function test_real_world_broken_post_is_cleaned(): void
    {
        // The end of a real post: a good upload next to a blob: image, a link wrapping a non-image,
        // and banner embed code pasted into the image URL field.
        $html = '<p>shareholders.</p>'
            ."\r\n".'<p><img src="https://x.supabase.co/storage/v1/object/public/images/content/2026/12/a.jpg" alt=""><img src="blob:https://gemini.google.com/f39f2139" alt=""></p>'
            ."\r\n".'<p><a href="/go/spanish-loteria-de-navidad/" target="_blank" rel="noopener">Play Online<img src="blob:https://gemini.google.com/abc" alt=""></a></p>'
            ."\r\n".'<p><img src="&lt;a href=&quot;https://lnk.to/TLBIG&quot;&gt;&lt;img src=&quot;//banners/79de6573.gif&quot; /&gt;&lt;/a&gt;" alt=""></p>';

        $clean = $this->cleaner->clean($html);

        $this->assertStringContainsString('shareholders.', $clean);
        $this->assertStringContainsString('images/content/2026/12/a.jpg', $clean);
        $this->assertStringContainsString('<a href="/go/spanish-loteria-de-navidad/" target="_blank" rel="noopener">Play Online</a>', $clean);
        $this->assertStringNotContainsString('blob:', $clean);
        $this->assertStringNotContainsString('lnk.to', $clean);
        $this->assertSame(3, substr_count($clean, '<p'), 'The paragraph that only held the banner should be gone.');
    }

    public function test_links_and_figures_emptied_by_removal_are_dropped(): void
    {
        $html = '<p>Intro</p><figure><img src="blob:abc"><figcaption></figcaption></figure><p><a href="https://example.com"><img src="blob:def"></a></p><p>Outro</p>';

        $this->assertSame('<p>Intro</p><p>Outro</p>', $this->cleaner->clean($html));
    }

    public function test_figure_with_caption_text_survives_without_its_image(): void
    {
        $clean = $this->cleaner->clean('<figure><img src="blob:abc"><figcaption>Draw night</figcaption></figure>');

        $this->assertSame('<figure><figcaption>Draw night</figcaption></figure>', $clean);
    }

    public function test_leading_and_trailing_empty_paragraphs_are_trimmed(): void
    {
        $html = "<p>&nbsp;</p>\n<p>Body</p>\n<p>&nbsp;</p>\n<p><br></p>\n<p>  </p>";

        $this->assertSame('<p>Body</p>', $this->cleaner->clean($html));
    }

    public function test_empty_paragraphs_in_the_middle_are_kept(): void
    {
        $html = '<p>One</p><p>&nbsp;</p><p>Two</p>';

        $this->assertSame($html, $this->cleaner->clean($html));
    }

    public function test_unicode_survives_a_rewrite(): void
    {
        $clean = $this->cleaner->clean('<p>Lotería de Navidad — €25.9M 🎄</p><p><img src="blob:x"></p>');

        $this->assertSame('<p>Lotería de Navidad — €25.9M 🎄</p>', $clean);
    }

    public function test_usable_image_sources(): void
    {
        foreach (['https://a.com/x.png', 'http://a.com/x', '//cdn.a.com/x.gif', '/images/x.png', 'data:image/png;base64,AAA'] as $src) {
            $this->assertTrue(ContentCleaner::isUsableImageSrc($src), $src);
        }

        foreach (['', '   ', 'blob:https://gemini.google.com/x', '<a href="x"><img src="y"></a>', 'javascript:alert(1)', 'data:text/html,hi', 'x.png'] as $src) {
            $this->assertFalse(ContentCleaner::isUsableImageSrc($src), $src);
        }
    }
}
