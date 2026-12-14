<?php

namespace App\Services;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMXPath;

/**
 * Tidies rich-text HTML from the admin editor before it is saved.
 *
 * Removes things that can never display on the public site:
 *  - images whose src isn't a usable address (blob: links copied from other browser tabs,
 *    embed code pasted into the image URL field, empty src, ...)
 *  - links, figures and paragraphs left empty once those images are gone
 *  - empty paragraphs (&nbsp;, <br>) at the very start or end of the content
 *
 * If nothing needs removing, the original HTML is returned untouched.
 */
class ContentCleaner
{
    public function clean(?string $html): ?string
    {
        if ($html === null || trim($html) === '') {
            return $html;
        }

        $doc = new DOMDocument('1.0', 'UTF-8');
        $previous = libxml_use_internal_errors(true);
        // The XML declaration makes libxml read the fragment as UTF-8; the wrapper gives us one root to walk.
        $doc->loadHTML(
            '<?xml encoding="UTF-8"?><div id="__content-root">'.$html.'</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET
        );
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = (new DOMXPath($doc))->query('//div[@id="__content-root"]')->item(0);

        if (! $root instanceof DOMElement) {
            return $html;
        }

        $changed = $this->removeBrokenImages($root);
        $changed = $this->trimEmptyParagraphs($root) || $changed;

        if (! $changed) {
            return $html;
        }

        $out = '';
        foreach ($root->childNodes as $child) {
            $out .= $doc->saveHTML($child);
        }

        return trim($out) === '' ? null : trim($out);
    }

    public static function isUsableImageSrc(?string $src): bool
    {
        $src = trim((string) $src);

        if ($src === '' || str_contains($src, '<')) {
            return false;
        }

        return (bool) preg_match('#^(https?://|//|/(?!/)|data:image/)#i', $src);
    }

    private function removeBrokenImages(DOMElement $root): bool
    {
        $changed = false;

        foreach (iterator_to_array($root->getElementsByTagName('img')) as $img) {
            if (self::isUsableImageSrc($img->getAttribute('src'))) {
                continue;
            }

            $parent = $img->parentNode;
            $parent?->removeChild($img);
            $changed = true;

            // Walk up, dropping wrappers (link, figure, paragraph...) that are now empty.
            while ($parent instanceof DOMElement && $parent !== $root && $this->isEmpty($parent)) {
                $grandparent = $parent->parentNode;
                $grandparent?->removeChild($parent);
                $parent = $grandparent;
            }
        }

        return $changed;
    }

    private function trimEmptyParagraphs(DOMElement $root): bool
    {
        $changed = false;

        foreach (['firstChild', 'lastChild'] as $end) {
            while ($node = $root->{$end}) {
                if ($node->nodeType === XML_TEXT_NODE && trim($node->textContent) === '') {
                    $root->removeChild($node);

                    continue;
                }

                if ($node instanceof DOMElement && in_array(strtolower($node->tagName), ['p', 'div'], true) && $this->isEmpty($node)) {
                    $root->removeChild($node);
                    $changed = true;

                    continue;
                }

                break;
            }
        }

        return $changed;
    }

    // Empty means no visible text and nothing visual inside (only whitespace, &nbsp; and <br>).
    private function isEmpty(DOMNode $node): bool
    {
        if (trim(str_replace("\u{00A0}", ' ', $node->textContent)) !== '') {
            return false;
        }

        if ($node instanceof DOMElement) {
            foreach (['img', 'iframe', 'video', 'audio', 'embed', 'object', 'svg', 'hr', 'table', 'input', 'script'] as $tag) {
                if ($node->getElementsByTagName($tag)->length > 0) {
                    return false;
                }
            }

            if (in_array(strtolower($node->tagName), ['img', 'iframe', 'video', 'audio', 'embed', 'object', 'svg', 'hr', 'td', 'th'], true)) {
                return false;
            }
        }

        return true;
    }
}
