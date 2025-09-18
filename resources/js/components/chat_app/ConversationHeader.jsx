import { Component } from 'react';
import { Link } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { ArrowLeftIcon } from '@heroicons/react/24/solid/index.js';
import UserAvatar from '@/components/chat_app/UserAvatar.jsx';
import GroupAvatar from '@/components/chat_app/GroupAvatar.jsx';

export default function ConversationHeader ({ selectedConversation}) {

    return (
        <>
            {selectedConversation && (
                <div className="p-3 flex justify-between items-center border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        {/* will be only visible on mobile screens, and this will be go back link */}
                        <Link
                            href={route("dashboard")}
                            className="inline-block sm:hidden"
                        >
                            <ArrowLeftIcon className="w-6" />
                        </Link>
                        {selectedConversation.is_user && (
                            <UserAvatar user={selectedConversation} />
                        )}
                        {selectedConversation.is_group && <GroupAvatar />}
                        <div>
                            <h3>{selectedConversation.name}</h3>
                            {selectedConversation.is_group && (
                                <p className="text-xs text-gray-500">
                                    {selectedConversation.users.length} members
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
