<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\TimetableEntry;
use Illuminate\Http\Request;

class TimetableController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    public function index(Request $request)
    {
        $entries = TimetableEntry::with(['course'])
            ->where('user_id', $request->user()->id)
            ->orderByRaw("FIELD(day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')")
            ->orderBy('start_time')
            ->get();

        return response()->json($entries);
    }

    public function store(Request $request)
    {
        $request->validate([
            'course_id' => 'required|exists:courses,id',
            'day_of_week' => 'required|in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
            'start_time' => 'required',
            'end_time' => 'required|after:start_time',
            'room' => 'nullable|string|max:50',
        ]);

        $entry = TimetableEntry::create([
            'user_id' => $request->user()->id,
            'course_id' => $request->course_id,
            'day_of_week' => $request->day_of_week,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'room' => $request->room,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Entry added successfully',
            'entry' => $entry->load('course'),
        ]);
    }

    public function destroy($id)
    {
        $entry = TimetableEntry::findOrFail($id);
        $entry->delete();

        return response()->json([
            'success' => true,
            'message' => 'Entry deleted successfully',
        ]);
    }

    public function getCourses()
    {
        $courses = Course::all();
        return response()->json($courses);
    }

    public function getStats(Request $request)
    {
        $totalEntries = TimetableEntry::where('user_id', $request->user()->id)->count();
        
        $totalHours = TimetableEntry::where('user_id', $request->user()->id)
            ->selectRaw('SUM(TIMESTAMPDIFF(HOUR, start_time, end_time)) as total')
            ->value('total') ?? 0;

        return response()->json([
            'total_courses' => $totalEntries,
            'weekly_hours' => $totalHours,
        ]);
    }

    public function getTodaySchedule(Request $request)
    {
        $today = date('l');
        
        $schedule = TimetableEntry::with(['course'])
            ->where('user_id', $request->user()->id)
            ->where('day_of_week', $today)
            ->orderBy('start_time')
            ->get();

        return response()->json($schedule);
    }
}