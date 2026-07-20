<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained('modules')->onDelete('cascade');
            $table->foreignId('sub_module_id')->constrained('sub_modules')->onDelete('cascade');
            $table->string('name', 100);
            $table->string('method_name', 255);
            $table->tinyInteger('method_type')->default(1)->comment('1=GET, 2=POST, 3=PUT, 4=DELETE');
            $table->boolean('status')->default(true);
            $table->timestamps();

            $table->index(['sub_module_id', 'method_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pages');
    }
};
