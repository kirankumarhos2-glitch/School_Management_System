<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model; 

class addBook extends Model
{
    use HasFactory;

    protected $table = 'books';

  protected $fillable = ['title', 'author','category', 'book_Id','total_copies', 'available_copies'];


}
?>