<?php

use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Broadcast;
use App\Models\User;

Broadcast::channel('online', function (User $user) {
    return $user ? new UserResource($user) : null; // unless it is false either 1,true, $user... auth will be fine
    // if I added true, in front end .here will give only true on all users.
});

// make one channel duplicate twice, user1 always lessthan the userid2
Broadcast::channel('message.user.{userId1}-{userId2}', function (User $user, int $userId1, int $userId2) {
    // To validate curent user has access on the channel current user id match either userid1 or userid2
    return $user->id === $userId1 || $user->id === $userId2 ? $user : null;
});

Broadcast::channel('message.group.{groupId}', function (User $user, int $groupId) {
    // if that provided group id is one of the current user groups if so allow user to accept and receive messages
    // the groups should contain id to be the given group id, then return the user
    return $user->groups->contains('id', $groupId) ? $user : null;
});
