<?php

namespace App\Http\Controllers;

use App\Services\MonitoringDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MonitoringController extends Controller
{
    public function index(Request $request, MonitoringDashboardService $dashboard): Response
    {
        return Inertia::render('Monitoring', $dashboard->getDashboardData(
            forceRefresh: $request->boolean('refresh'),
        ));
    }
}
