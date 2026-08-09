<?php

use Illuminate\Support\Facades\Route;

Route::get('/boom', function () {
    throw new \RuntimeException('Backend test error from analytics-lab');
});
