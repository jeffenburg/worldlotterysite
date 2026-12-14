<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class EditorImageUploadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.supabase.url' => 'https://example.supabase.co',
            'services.supabase.service_key' => 'sb_secret_test',
            'services.supabase.bucket' => 'images',
        ]);

        Http::fake(['example.supabase.co/*' => Http::response(['Key' => 'ok'])]);
    }

    public function test_guests_cannot_upload(): void
    {
        $this->postJson(route('admin.editor-images.store'), [
            'file' => UploadedFile::fake()->image('photo.jpg'),
        ])->assertUnauthorized();

        Http::assertNothingSent();
    }

    public function test_admin_upload_returns_public_url_for_tinymce(): void
    {
        $response = $this->actingAs(User::factory()->create())
            ->postJson(route('admin.editor-images.store'), [
                'file' => UploadedFile::fake()->image('photo.png', 800, 600),
            ]);

        $response->assertOk();
        $this->assertMatchesRegularExpression(
            '#^https://example\.supabase\.co/storage/v1/object/public/images/content/\d{4}/\d{2}/[0-9a-f-]+\.png$#',
            $response->json('location'),
        );

        Http::assertSent(fn ($request) => $request->method() === 'POST'
            && str_contains($request->url(), '/storage/v1/object/images/content/'));
    }

    public function test_non_images_are_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson(route('admin.editor-images.store'), [
                'file' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
            ])->assertUnprocessable()->assertJsonValidationErrors('file');

        Http::assertNothingSent();
    }

    public function test_editor_is_configured_with_the_upload_endpoint(): void
    {
        config(['services.tinymce.api_key' => 'test-key']);

        $this->actingAs(User::factory()->create())
            ->get(route('admin.posts.create'))
            ->assertOk()
            ->assertSee('images_upload_handler', false)
            ->assertSee("buttonlink: { block: 'p', classes: 'button' }", false)
            ->assertSee(json_encode(route('admin.editor-images.store')), false);
    }

    public function test_oversized_images_are_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson(route('admin.editor-images.store'), [
                'file' => UploadedFile::fake()->image('huge.jpg')->size(6000),
            ])->assertUnprocessable()->assertJsonValidationErrors('file');
    }
}
