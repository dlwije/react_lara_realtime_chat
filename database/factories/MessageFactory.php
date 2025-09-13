<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Message>
 */
class MessageFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $senderId = $this->faker->randomElement([0,1]);
        if($senderId === 0) {
            // here need to make sure to not select $senderId 1. So, will add a where here.
            $senderId = $this->faker->randomElement(\App\Models\User::where('id', '!=', 1)->pluck('id')->toArray());
            $receiverId = 1;
        }else{
            $receiverId = $this->faker->randomElement(\App\Models\User::pluck('id')->toArray());
        }

        $groupId = null;
        if($this->faker->boolean(50)) // Probability of 50 chances true or false
        {
            $groupId = $this->faker->randomElement(\App\Models\Group::pluck('id')->toArray());
            // if the group id is selected i wanna make sure the receiver need to be null.

            $group = \App\Models\Group::find($groupId);
            // The sender id should be any user inside this group.
            // Sender Id cannot be which is selected on top. That sender id might not be in this selected group.
            $senderId = $this->faker->randomElement($group->users()->pluck('id')->toArray());
            $receiverId = null;
        }

        return [
            'sender_id' => $senderId,
            'receiver_id' => $receiverId,
            'group_id' => $groupId,
            'message' => $this->faker->realText(200),
            'created_at' => $this->faker->dateTimeBetween('-1 years', 'now'),
        ];
    }
}
