<?php

namespace Database\Seeders;

use App\Models\ContentItem;
use App\Models\Subject;
use App\Models\Topic;
use App\Models\User;
use Illuminate\Database\Seeder;

class TopicContentSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@gmail.com')->first();
        if (!$admin) {
            return;
        }

        $subjects = Subject::all();
        if ($subjects->isEmpty()) {
            return;
        }

        $sampleTopics = [
            'Mathematics' => [
                ['name' => 'Algebra Fundamentals', 'description' => 'Basic algebraic concepts including variables, expressions, and equations'],
                ['name' => 'Geometry Basics', 'description' => 'Introduction to geometric shapes, angles, and theorems'],
                ['name' => 'Trigonometry', 'description' => 'Trigonometric functions, identities, and applications'],
            ],
            'Physics' => [
                ['name' => 'Mechanics', 'description' => 'Laws of motion, forces, energy, and momentum'],
                ['name' => 'Thermodynamics', 'description' => 'Heat, temperature, and the laws of thermodynamics'],
                ['name' => 'Optics', 'description' => 'Light, reflection, refraction, and optical instruments'],
            ],
            'English' => [
                ['name' => 'Grammar Essentials', 'description' => 'Parts of speech, sentence structure, and punctuation'],
                ['name' => 'Composition Writing', 'description' => 'Essay structure, thesis statements, and argument development'],
            ],
        ];

        foreach ($subjects as $subject) {
            $topics = $sampleTopics[$subject->name] ?? [
                ['name' => "Introduction to {$subject->name}", 'description' => "Fundamental concepts of {$subject->name}"],
                ['name' => "Advanced {$subject->name}", 'description' => "Advanced topics in {$subject->name}"],
            ];

            foreach ($topics as $i => $topicData) {
                $topic = Topic::create([
                    'subject_id' => $subject->id,
                    'name' => $topicData['name'],
                    'description' => $topicData['description'],
                    'sequence' => $i + 1,
                    'status' => 'active',
                    'created_by' => $admin->id,
                ]);

                // Create content items for each topic
                ContentItem::create([
                    'topic_id' => $topic->id,
                    'type' => 'document',
                    'title' => "{$topic->name} - Study Notes",
                    'description' => 'Comprehensive study notes covering all key concepts',
                    'file_url' => null,
                    'duration' => null,
                    'file_size' => null,
                    'status' => 'active',
                    'sequence' => 1,
                    'created_by' => $admin->id,
                ]);

                ContentItem::create([
                    'topic_id' => $topic->id,
                    'type' => 'video',
                    'title' => "{$topic->name} - Video Lecture",
                    'description' => 'Recorded video lecture explaining core concepts',
                    'file_url' => null,
                    'duration' => 3600,
                    'file_size' => null,
                    'status' => 'active',
                    'sequence' => 2,
                    'created_by' => $admin->id,
                ]);
            }
        }

        $this->command?->info('Topics and content items seeded successfully.');
    }
}
