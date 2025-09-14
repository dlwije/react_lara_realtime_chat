<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMessageRequest;
use App\Models\Group;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function byUser(User $user)
    {
        // Load messages by user
    }

    public function byGroup(Group $group)
    {
        // Load messages by Group
    }

    public function loadOlder(Message $message)
    {
        // Load older messages which case we accept message as a param.
    }

    public function store(StoreMessageRequest $request)
    {

    }
}
