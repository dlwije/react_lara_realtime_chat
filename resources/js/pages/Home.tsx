import AppLayout from '@/layouts/app-layout';
import ChatLayout from '@/layouts/ChatLayout';
import { type BreadcrumbItem } from '@/types';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/solid';
import { useEffect, useRef, useState } from 'react';
import ConversationHeader from '@/components/chat_app/ConversationHeader';
import MessageItem from '@/components/chat_app/MessageItem';
import MessageInput from '@/components/chat_app/MessageInput';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Home',
        href: '/',
    },
];

function Home({ messages }) {
    const [localMessages, setLocalMessages] = useState([]);
    const messagesCtrRef = useRef(null);

    useEffect(() => {
        setLocalMessages(messages);
    }, [messages]);
    return (
        <>
            {/* if the messages do not exist we are going to show placeholder */}
            {!messages && (
                <div className="flex h-full flex-col items-center justify-center gap-8 text-center opacity-35">
                    <div className="p-16 text-2xl text-slate-200 md:text-4xl">Please select conversation to see messages</div>
                    <ChatBubbleLeftRightIcon className="inline-block h-32 w-32" />
                </div>
            )}
            {messages && (
                <>
                    <ConversationHeader selectedConversation={selectedConversation} />
                    {/* Main scrollable area */}
                    <div ref={messagesCtrRef} className="flex-1 overflow-y-auto p-5">
                        {/* Messages */}
                        {localMessages.length === 0 && (
                            <div className="flex h-full items-center justify-center">
                                <div className="text-lg text-slate-200">No messages found</div>
                            </div>
                        )}
                        {localMessages.length > 0 && (
                            <div className="flex flex-1 flex-col">
                                {localMessages.map((message) => (
                                    <MessageItem key={message.id} message={message} />
                                ))}
                            </div>
                        )}
                    </div>
                    <MessageInput conversation={selectedConversation} />
                </>
            )}
        </>
    );
}

Home.layout = (page) => {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <ChatLayout children={page} breadcrumbs={breadcrumbs} />
        </AppLayout>
    );
};

export default Home;
