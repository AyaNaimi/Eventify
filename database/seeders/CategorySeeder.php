<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Technology', 'icon' => 'cpu'],
            ['name' => 'Business', 'icon' => 'briefcase'],
            ['name' => 'Marketing', 'icon' => 'megaphone'],
            ['name' => 'Design', 'icon' => 'palette'],
            ['name' => 'Health', 'icon' => 'heart-pulse'],
            ['name' => 'Lifestyle', 'icon' => 'sparkles'],
        ];

        foreach ($categories as $category) {
            \App\Models\Category::create($category);
        }
    }
}
