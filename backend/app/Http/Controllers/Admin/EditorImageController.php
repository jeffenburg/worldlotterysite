<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\SupabaseStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

/**
 * Receives images inserted into the TinyMCE editor (via the image dialog, paste or drag-and-drop),
 * stores them in Supabase Storage and returns the public URL in the shape TinyMCE expects.
 */
class EditorImageController extends Controller
{
    public function __construct(private SupabaseStorage $storage) {}

    public function __invoke(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ], [
            'file.max' => 'Images must be 5 MB or smaller.',
            'file.uploaded' => 'The image could not be uploaded. It may be larger than the server allows.',
        ]);

        try {
            $url = $this->storage->upload($request->file('file'), 'content');
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }

        return response()->json(['location' => $url]);
    }
}
