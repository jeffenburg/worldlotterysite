{{-- A country's flag and name. $text replaces the name. --}}
@if ($flag = \App\Services\Countries::flag($code))<img src="{{ $flag }}" alt="" class="flag" loading="lazy">@endif{{ $text ?? \App\Services\Countries::name($code) }}
