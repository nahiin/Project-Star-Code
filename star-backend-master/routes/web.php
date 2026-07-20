<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/permissions/test', function () {
    return view('permissions.test');
})->name('permissions.test');
