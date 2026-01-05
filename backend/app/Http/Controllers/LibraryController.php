<?php

namespace App\Http\Controllers;

use App\Models\add_student;
use App\Models\addBook;
use App\Models\employee;
use App\Models\issueBook;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;


class LibraryController extends Controller
{
    public function addBook(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'author' => 'required|string',
            'category'=>'required|string',
            'book_Id' => 'required|string|unique:books,book_Id',
            'total_copies' => 'required|integer|min:1',
        ]);
          // 🚨 Strip <script> or any HTML tags from all string inputs
    $validated['title']    = strip_tags($validated['title']);
    $validated['author']   = strip_tags($validated['author']);
    $validated['category'] = strip_tags($validated['category']);
    $validated['book_Id']  = strip_tags($validated['book_Id']);

         $validated['available_copies'] = $validated['total_copies']; // Initialize

        $book = addBook::create($validated);

        return response()->json([
            'message' => 'Book added successfully',
            'data' => $book
        ]);
    }


    public function getBooks()
    {
        try {
            // Fetch all books from table
            // $books = addBook::all(); 
             $books = addBook::orderBy('id', 'desc')->get();

            return response()->json([
                "success" => true,
                "data" => $books
            ], 200);
            
        } catch (\Exception $e) {
            return response()->json([
                "success" => false,
                "message" => "Failed to fetch books",
                "error" => $e->getMessage()
            ], 500);
        }
    }


public function updateBook(Request $request, $id)
{
    // Find book by auto-increment primary key
    $book = addBook::find($id);

    if (!$book) {
        return response()->json(['message' => 'Book not found.'], 404);
    }

    // Store how many books are already borrowed
    $borrowed = $book->total_copies - $book->available_copies;

    // Update book details
    $book->title    = $request->input('title', $book->title);
    $book->author   = $request->input('author', $book->author);
    $book->category = $request->input('category', $book->category);

    if ($request->has('total_copies')) {
        $newTotal = (int) $request->input('total_copies');

        // available = new total - borrowed (but never negative)
        $book->available_copies = max($newTotal - $borrowed, 0);
        $book->total_copies     = $newTotal;
    }

    $book->save();

    return response()->json([
        'message' => 'Book updated successfully.',
        'book'    => $book
    ]);
}



public function deleteBook($id)
{
    // Find book by auto-increment primary key
    $book = addBook::find($id);

    if (!$book) {
        return response()->json(['message' => 'Book not found.'], 404);
    }

    $book->delete();

    return response()->json(['message' => 'Book deleted successfully.']);
}

public function issueBook(Request $request)
{
    $data = $request->validate([
        'user_id'   => 'required|string',
        'book_Id'   => 'required|exists:books,book_Id',
        'user_type' => 'required|in:Student,Faculty',
    ]);

    // Find or create issue record for the user
    $issue = issueBook::firstOrCreate(
        ['user_id' => $data['user_id'], 'user_type' => $data['user_type']],
        ['issued_books' => []]
    );

    // Ensure issued_books is always an array
    $issuedBooks = $issue->issued_books;
    if (is_string($issuedBooks)) {
        $issuedBooks = json_decode($issuedBooks, true) ?? [];
    } elseif (!is_array($issuedBooks)) {
        $issuedBooks = [];
    }

    // Check if book already issued
    foreach ($issuedBooks as $book) {
        if (isset($book['book_Id'], $book['status']) &&
            $book['book_Id'] === $data['book_Id'] &&
            $book['status'] === 'issued') {
            return response()->json(['message' => 'This book is already issued to the user'], 400);
        }
    }

    // Reduce available copies
    $book = addBook::where('book_Id', $data['book_Id'])->first();
    if (!$book || $book->available_copies < 1) {
        return response()->json(['message' => 'No copies available'], 400);
    }
    $book->decrement('available_copies');

    // Add new issued book entry
    $issuedBooks[] = [
        'book_Id'     => $book->book_Id,
        'issue_date'  => now()->toDateString(),
        'due_date'    => now()->addDays(15)->toDateString(),
        'return_date' => null,
        'fine'        => 0,
        'status'      => 'issued'
    ];

    // Update the JSON column safely
    $issue->issued_books = $issuedBooks;
    $issue->save();

    return response()->json([
        'message' => 'Book issued successfully',
        'issued_books' => $issue->issued_books
    ]);
}

public function checkUser($id)
{
    $id = strtoupper($id); // Make it case-insensitive if needed

    // Check students table
    $student = DB::table('add_students')->where('student_id', $id)->first();
    if ($student) {
        return response()->json(['type' => 'Student']);
    }

    // Check employees table
    $faculty = DB::table('employees')->where('employee_id', $id)->first();
    if ($faculty) {
        return response()->json(['type' => 'Faculty']);
    }

    // Not found
    return response()->json(['type' => null]);
}


//  public function getIssueBooks()
// {
//     $issues = issueBook::select('id', 'user_id', 'user_type', 'issued_books')->get();

//     if ($issues->isEmpty()) {
//         return response()->json(['message' => 'No issued books found.'], 404);
//     }

//     $today = now()->toDateString();
//     $allIssuedBooks = [];

//     foreach ($issues as $issue) {
//         // Decode issued_books safely
//         $books = $issue->issued_books;

//         if (is_string($books)) {
//             $decoded = json_decode($books, true);
//             $books   = is_string($decoded) ? json_decode($decoded, true) : $decoded;
//         }

//         if (!is_array($books)) {    
//             continue; // skip invalid JSON
//         }

//         // ✅ Fetch phone/contact info based on user_type
//         $contactInfo = null;
//         if ($issue->user_type === 'student') {
//             $contactInfo = DB::table('add_students')
//                 ->where('student_id', $issue->user_id)
//                 ->value('phone');
//         } elseif ($issue->user_type === 'employee') {
//             $contactInfo = DB::table('employees')
//                 ->where('employee_id', $issue->user_id)
//                 ->value('contact');
//         }

//         foreach ($books as &$book) {
//             if (!isset($book['status'])) {
//                 continue;


//             // Only active issued/overdue books
//             if (in_array($book['status'], ['issued', 'overdue'])) {
//                 if ($book['status'] === 'issued' && $book['due_date'] < $today) {
//                     $daysLate       = \Carbon\Carbon::parse($book['due_date'])->diffInDays($today, false);
//                     $book['status'] = 'overdue';
//                     $book['fine']   = max(0, $daysLate);
//                 }

//                 // Push formatted JSON row
//                 $allIssuedBooks[] = [
//                     'id'         => $issue->id,
//                     'user_id'    => $issue->user_id,
//                     'user_type'  => $issue->user_type,
//                     'book_Id'    => $book['book_Id'] ?? null,
//                     'issue_date' => $book['issue_date'] ?? null,
//                     'due_date'   => $book['due_date'] ?? null,
//                     'status'     => $book['status'],
//                     'fine'       => $book['fine'] ?? 0,
//                 ];
//             }
//         }

//         // Save updated JSON back to DB (in case status/fine changed)
//         $issue->issued_books = json_encode($books);
//         $issue->save();
//     }

//     return response()->json([
//         'message' => 'Issued books fetched successfully',
//         'data'    => $allIssuedBooks
//     ]);
// }

public function getIssueBooks()
{
    $issues = issueBook::select('id', 'user_id', 'user_type', 'issued_books')->get();

    if ($issues->isEmpty()) {
        return response()->json(['message' => 'No issued books found.'], 404);
    }

    $today = now()->toDateString();
    $allIssuedBooks = [];

    foreach ($issues as $issue) {
        // Decode issued_books safely
        $books = $issue->issued_books;

        if (is_string($books)) {
            $decoded = json_decode($books, true);
            $books   = is_string($decoded) ? json_decode($decoded, true) : $decoded;
        }

        if (!is_array($books)) {    
            continue; // skip invalid JSON
        }

        // ✅ Fetch phone/contact info based on user_type
        $contactInfo = null;
        if ($issue->user_type === 'Student') {
            // Try matching both student_id and id
            $contactInfo = DB::table('add_students')
                ->where('student_id', $issue->user_id)
                ->value('phone');
        } elseif ($issue->user_type === 'Faculty') {
            $contactInfo = DB::table('employees')
                ->where('employee_id', $issue->user_id)
                ->value('contact');
        }

        foreach ($books as &$book) {
            if (!isset($book['status'])) {
                continue;
            }

            // Only active issued/overdue books
            if (in_array($book['status'], ['issued', 'overdue'])) {
                if ($book['status'] === 'issued' && $book['due_date'] < $today) {
                    $daysLate       = \Carbon\Carbon::parse($book['due_date'])->diffInDays($today, false);
                    $book['status'] = 'overdue';
                    $book['fine']   = max(0, $daysLate);
                }

                // Push formatted JSON row
                $allIssuedBooks[] = [
                    'id'         => $issue->id,
                    'user_id'    => $issue->user_id,
                    'user_type'  => $issue->user_type,
                    'phone'    => $contactInfo ?? '-', // ✅ Added contact/phone info
                    'book_Id'    => $book['book_Id'] ?? null,
                    'issue_date' => $book['issue_date'] ?? null,
                    'due_date'   => $book['due_date'] ?? null,
                    'status'     => $book['status'],
                    'fine'       => $book['fine'] ?? 0,
                    
                ];
            }
        }

        // Save updated JSON back to DB (in case status/fine changed)
        $issue->issued_books = json_encode($books);
        $issue->save();
    }

    return response()->json([
        'message' => 'Issued books fetched successfully',
        'data'    => $allIssuedBooks
    ]);
}


public function editIssuedBook(Request $request, $id)
{
    $issue = issueBook::find($id);

    if (!$issue) {
        return response()->json(['message' => 'Issued record not found.'], 404);
    }

    // Decode issued_books JSON
    $books = $issue->issued_books;
    if (is_string($books)) {
        $books = json_decode($books, true);
    }

    if (!is_array($books)) {
        return response()->json(['message' => 'Invalid issued_books format.'], 500);
    }

    // ✅ If request is GET → return JSON data instead of editing
    if ($request->isMethod('get')) {
        return response()->json([
            'message' => 'Issued record fetched successfully.',
            'data'    => $books
        ]);
    }

    // ✅ For PUT/PATCH → update record
    $validatedData = $request->validate([
        'book_Id'    => 'sometimes|string|exists:books,book_Id',
        'issue_date' => 'sometimes|date',
        'due_date'   => 'sometimes|date',
    ]);

    $updated = false;

    foreach ($books as &$book) {
        if (isset($book['book_Id']) && $book['book_Id'] === ($validatedData['book_Id'] ?? $book['book_Id'])) {
            if (isset($validatedData['issue_date'])) {
                $book['issue_date'] = $validatedData['issue_date'];
            }
            if (isset($validatedData['due_date'])) {
                $book['due_date'] = $validatedData['due_date'];
            }

            if (isset($validatedData['book_Id']) && $validatedData['book_Id'] !== $book['book_Id']) {
                $oldBook = addBook::where('book_Id', $book['book_Id'])->first();
                $newBook = addBook::where('book_Id', $validatedData['book_Id'])->first();

                if ($oldBook) {
                    $oldBook->increment('available_copies');
                }

                if ($newBook && $newBook->available_copies > 0) {
                    $newBook->decrement('available_copies');
                    $book['book_Id'] = $validatedData['book_Id'];
                } else {
                    return response()->json(['message' => 'New book is not available'], 400);
                }
            }

            $updated = true;
            break;
        }
    }
    unset($book);

    if (!$updated) {
        return response()->json(['message' => 'No matching book found to update'], 404);
    }

    $issue->issued_books = $books;
    $issue->save();

    return response()->json([
        'message' => 'Record updated successfully.',
        'data'    => $issue->issued_books
    ]);
}


public function deleteIssuedBook($id)
{
    $issue = issueBook::find($id);

    if (!$issue) {
        return response()->json(['message' => 'Issued book not found.'], 404);
    }

    // Optional: restore available copies
    // $book = addBook::where('book_Id', $issue->book_Id)->first();
    // if ($book) {
    //     $book->available_copies += 1;
    //     $book->save();
    // }

    // $issue->delete();

    return response()->json(['message' => 'Record deleted successfully.']);
}

public function returnBook(Request $request)
{
    $user_id = $request->input('user_id');
    $book_id = $request->input('book_Id');

    $userIssues = issueBook::where('user_id', $user_id)->first();

    if (!$userIssues || empty($userIssues->issued_books)) {
        return response()->json(['message' => 'No issued books found.'], 404);
    }

    // ✅ Decode JSON safely
    $books = $userIssues->issued_books;
    if (is_string($books)) {
        $decoded = json_decode($books, true);
        $books   = is_string($decoded) ? json_decode($decoded, true) : $decoded;
    }

    if (!is_array($books)) {
        return response()->json(['message' => 'Invalid issued books format.'], 500);
    }

    $found = false;
    $today = now()->toDateString();

    foreach ($books as &$book) {
        if (($book['book_Id'] ?? null) == $book_id && in_array($book['status'], ['issued', 'overdue'])) {
            $found = true;

            $due_date    = $book['due_date'];
            $return_date = $today;

            // Fine = days late
            $fine = 0;
            if (strtotime($return_date) > strtotime($due_date)) {
                $diffDays = (strtotime($return_date) - strtotime($due_date)) / 86400;
                $fine = (int) $diffDays;
            }

            // ✅ Mark book as returned
            $book['return_date'] = $return_date;
            $book['fine']        = $fine;
            $book['status']      = 'returned';
        }
    }

    if (!$found) {
        return response()->json(['message' => 'No matching issued book found.'], 404);
    }

    // Save JSON back
    $userIssues->issued_books = json_encode($books);
    $userIssues->save();

    // ✅ Increase available copies in books table
    $bookModel = addBook::where('book_Id', $book_id)->first();
    if ($bookModel) {
        $bookModel->increment('available_copies');
    }

    return response()->json([
        'success' => true,
        'message' => 'Book returned successfully.',
        'issuedBooks' => $books
    ]);
}


public function getReports()
{
    $issues = issueBook::select('id','user_id','user_type','issued_books')->get();

    if ($issues->isEmpty()) {
        return response()->json(['message' => 'No reports found.'], 404);
    }

    $today = now()->toDateString();
    $reports = [];

    foreach ($issues as $issue) {
        // Decode issued_books JSON (handle both string & array)
        $issuedBooks = $issue->issued_books;
        if (is_string($issuedBooks)) {
            $issuedBooks = json_decode($issuedBooks, true);
        }
        if (!is_array($issuedBooks)) {
            continue; // skip invalid
        }

        foreach ($issuedBooks as $book) {
            $status = $book['status'] ?? 'issued';
            $fine   = $book['fine'] ?? 0;

            // Case 1: Book not returned
            if (empty($book['return_date'])) {
                if ($book['due_date'] < $today) {
                    $daysLate = \Carbon\Carbon::parse($book['due_date'])->diffInDays($today, false);
                    $status   = 'overdue';
                    $fine     = max(0, $daysLate);
                } else {
                    $status = 'issued';
                    $fine   = 0;
                }
            }
            // Case 2: Book returned
            else {
                $status = 'returned';
            }

            $reports[] = [
                'user_id'     => $issue->user_id,
                'user_type'   => $issue->user_type,
                'book_Id'     => $book['book_Id'] ?? null,
                'issue_date'  => $book['issue_date'] ?? null,
                'due_date'    => $book['due_date'] ?? null,
                'return_date' => $book['return_date'] ?? null,
                'fine'        => $fine,
                'status'      => $status,
            ];
        }
    }

    return response()->json([
        'message' => 'Reports fetched successfully',
        'data'    => $reports
    ]);
}


public function getIssuedBooks($user_id)
{
    $today = \Carbon\Carbon::today();

    // Fetch single row for this user
    $userIssues = issueBook::where('user_id', $user_id)->first();

    if (!$userIssues || empty($userIssues->issued_books)) {
        return response()->json([
            'message' => 'No issued books found.',
            'issuedBooks' => []
        ], 404);
    }

    // Decode JSON safely
    $books = $userIssues->issued_books;
    if (is_string($books)) {
        $books = json_decode($books, true);
    }

    if (!is_array($books)) {
        return response()->json([
            'message' => 'Invalid issued books format.',
            'issuedBooks' => []
        ], 500);
    }

    $activeBooks = [];

    foreach ($books as &$book) {
        // Only check issued / overdue
        if (in_array($book['status'] ?? '', ['issued', 'overdue'])) {
            $dueDate = \Carbon\Carbon::parse($book['due_date'] ?? $today);

            if ($dueDate->lt($today)) {
                // Overdue → calculate fine
                $daysLate = $dueDate->diffInDays($today);
                $book['status'] = 'overdue';
                $book['fine']   = $daysLate;
            } else {
                $book['fine'] = 0;
            }

            $activeBooks[] = $book;
        }
    }
    unset($book);

    // ✅ Save updated status/fines back
    $userIssues->issued_books = json_encode($books);
    $userIssues->save();

    return response()->json([
        'message' => 'Issued books fetched successfully.',
        'issuedBooks' => array_values($activeBooks)
    ]);
}





}
?>