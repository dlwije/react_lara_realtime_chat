<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\Group;
use App\Models\Message;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Jhon Doe',
            'email' => 'jhon.doe@gmail.com',
            'password' => bcrypt('password'),
            'is_admin' => true,
        ]);

        User::factory()->create([
            'name' => 'Jane Doe',
            'email' => 'jane@gmail.com',
            'password' => bcrypt('password'),
            'is_admin' => false,
        ]);

        User::factory(10)->create();

        // create regular 5 groups
        for($i = 0; $i < 5; $i++) {
            $group = Group::factory()->create([
                'owner_id' => 1,
            ]);

            // also add some random users on that between 2 and 5. either 2,3,4,5
            $users = User::inRandomOrder()->limit(rand(2, 5))->pluck('id');

            // May be ther could be user 1 inside $users. So we will 'array_unique' down ther.
            $group->users()->attach(array_unique(array_merge([1], $users->toArray())));

        }

        Message::factory(1000)->create();
        // we should select the message which we did not generate for group because there could be 50% chance
        $messages = Message::whereNull('group_id')->orderBy('created_at')->get();

        $conversations = $messages->groupBy(function ($message){
            // to get a collection. and implode by _ to make the array key 1_2.
            return collect([$message->sender_id, $message->receiver_id])->sort()->implode('_');
        })->map(function ($groupedMessages) {
            // The sorted and formated messages will be here. And this will be the inserted later in the conversation table
            return [
                'user_id1' => $groupedMessages->first()->sender_id,
                'user_id2' => $groupedMessages->first()->receiver_id,
                'last_message_id' => $groupedMessages->last()->id,
                'created_at' => new Carbon(),
                'updated_at' => new Carbon(),
            ];
        })->values(); // map returns associative array type of object with keys and values what ever returns here

        Conversation::insertOrIgnore($conversations->toArray());
    }
}
