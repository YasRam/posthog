<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Article');
    }
}
