@extends('admin.layout')

@section('title', 'Edit post')

@section('actions')
    <form method="POST" action="{{ route('admin.posts.destroy', $post) }}" onsubmit="return confirm('Delete “{{ addslashes($post->title) }}”? This cannot be undone.');">
        @csrf @method('DELETE')
        <button type="submit" class="btn btn-danger">Delete</button>
    </form>
@endsection

@section('content')
    @if (session()->has('ai_checks'))
        <div class="ai-checks">
            <strong>Written by AI: please check before publishing</strong>
            @if (count(session('ai_checks')))
                <p>These facts didn't come from our own lottery data, so check them (a quick web search is usually enough):</p>
                <ul>
                    @foreach (session('ai_checks') as $check)
                        <li>{{ $check }}</li>
                    @endforeach
                </ul>
            @else
                <p>Every fact came from our own lottery data. Still give it a read before publishing.</p>
            @endif
        </div>
    @endif
    <form method="POST" action="{{ route('admin.posts.update', $post) }}" enctype="multipart/form-data">
        @method('PUT')
        @include('admin.posts._form')
    </form>
@endsection
