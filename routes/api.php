<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TimetableController;
use Illuminate\Support\Facades\Route;

// Test route
Route::get('/test', function () {
    return ['message' => 'API is working!'];
});

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    
    // Timetable CRUD
    Route::get('/timetable', [TimetableController::class, 'index']);
    Route::post('/timetable', [TimetableController::class, 'store']);
    Route::delete('/timetable/{id}', [TimetableController::class, 'destroy']);
    
    // Courses and stats
    Route::get('/courses', [TimetableController::class, 'getCourses']);
    Route::get('/timetable/stats', [TimetableController::class, 'getStats']);
    Route::get('/timetable/today', [TimetableController::class, 'getTodaySchedule']);
});