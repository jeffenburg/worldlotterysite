<?php

namespace App\Services;

use RuntimeException;

/** An AI writer failure whose message is safe to show the editor as-is. */
class AiWriterException extends RuntimeException {}
