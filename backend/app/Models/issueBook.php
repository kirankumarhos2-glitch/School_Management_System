<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// class issueBook extends Model
// {
//     use HasFactory;

//     protected $table = 'issued_books';

//     protected $fillable = [
//     'user_id',
//     'user_type',
//     'book_Id',
//     'issue_date',
//     'due_date',
//     'return_date',
//     'fine',
//     'status'
// ];


// }
class issueBook extends Model
{
    use HasFactory;

    protected $table = 'issued_books';

    protected $fillable = [
        'user_id',
        'user_type',
        'issued_books',
    ];

    // 👇 This will automatically cast JSON column to array
    protected $casts = [
        'issued_books' => 'array',
        
    ];
}

?>