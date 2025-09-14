<?php

namespace App\Http\Controllers;

use App\Events\SocketMessage;
use App\Http\Requests\StoreMessageRequest;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Group;
use App\Models\Message;
use App\Models\MessageAttachment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MessageController extends Controller
{
    public function byUser(User $user)
    {
        // Load messages by user. selecting all message between logged in user and selected user
        $message = Message::where("sender_id", auth()->id())
            ->where("receiver_id", $user->id)
            ->orWhere("sender_id", $user->id)
            ->where("receiver_id", auth()->id())
            ->latest()
            ->paginate(10);

        return inertia('Home', [
            'selectedConversation' => $user->toConversationArray(),
            'messages' => MessageResource::collection($message),
        ]);
    }

    public function byGroup(Group $group)
    {
        // Load messages by Group
        $message = Message::where('group_id', $group->id)
            ->latest()
            ->paginate(perPage: 10);

        return inertia('Home', [
            'selectedConversation' => $group->toConversationArray(),
            'messages' => MessageResource::collection($message),
        ]);
    }

    public function loadOlder(Message $message)
    {
        // Load older messages which case we accept message as a param.
        // Load older messages that are older than the given message, sort them by the latest
        if ($message->group_id) {
            $message = Message::where('created_at', '<', $message->created_at) // load older messages than the given convo
                ->where('group_id', $message->group_id)
                ->latest()
                ->paginate(10);
        } else {
            $message = Message::where('created_at', '<', $message->created_at)
                ->where(function ($query) use ($message) {
                    $query->where('sender_id', $message->sender_id)
                        ->where('receiver_id', $message->receiver_id)
                        ->orWhere('sender_id', $message->receiver_id)
                        ->where('receiver_id', $message->sender_id);
                })
                ->latest()
                ->paginate(10);
        }

        return MessageResource::collection($message);
    }

    public function store(StoreMessageRequest $request)
    {
        $data = $request->validated();
        $data['sender_id'] = auth()->id();
        $receiverId = $data['receiver_id'] ?? null;
        $group_id = $data['group_id'] ?? null;

        $files = $data['attachments'] ?? null;

        $message = Message::create($data);

        $attachments = [];
        if ($files) {
            foreach ($files as $file) {
                $directory = 'attachments/' . Str::random(32); //new directory for every attachments, files. so, there will be some random strings under attachments
                Storage::makeDirectory($directory);

                $model = [
                    'message_id' => $message->id,
                    'name' => $file->getClientOriginalName(),
                    'mime' => $file->getClientMimeType(),
                    'size' => $file->getSize(),
                    'path' => $file->store($directory, 'public')
                ];
                $attachment = MessageAttachment::create($model);
                $attachments[] = $attachment;
            }
            $message->attachments = $attachments;
        }

        // Update conversation and group whether that sent to 1-1 or into group
        // If the receiver is exist it sent to 1-1 coversation
        if ($receiverId) {
            // updateConversationWithMessage means update last message id in the conversation model
            Conversation::updateConversationWithMessage($receiverId, auth()->id(), $message);
        }

        if ($group_id) {
            Group::updateGroupWithMessage($group_id, $message);
        }

        // Tell the Laravel reverb that message was received
        SocketMessage::dispatch($message);

        return new MessageResource($message);
    }

    public function destroy(Message $message)
    {
        // Check is the user is the owner of the message
        if ($message->sender_id !== auth()->id()) {
            return response()->json(['message' => 'Forbiden'], 403);
        }

        // this will remove only the message and leave the attachment files. So, we will create a observer
        // and also need to update the last message from group and conversations if that was the last message
        $message->delete();

        return response('', 204);
    }
}
