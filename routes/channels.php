<?php

use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('online', function ($user) {
    return $user ? new UserResource($user) : null; // unless it is false either 1,true, $user... auth will be fine
    // if I added true, in front end .here will give only true on all users.
});
