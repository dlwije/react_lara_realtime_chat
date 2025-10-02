import ConversationHeader from '@/components/chat_app/ConversationHeader';
import MessageInput from '@/components/chat_app/MessageInput';
import MessageItem from '@/components/chat_app/MessageItem';
import AppLayout from '@/layouts/app-layout';
import ChatLayout from '@/layouts/ChatLayout';
import { type BreadcrumbItem } from '@/types';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/solid';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useEventBus } from '@/components/chat_app/EvenBus';
import axios from 'axios';
import { route } from 'ziggy-js';
import message from '@/routes/message';
import AttachmentPreviewModel from '@/components/chat_app/AttachmentPreviewModel';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Home',
        href: '/'
    }
];

function Home({ selectedConversation = null, messages = null }) {
    const [localMessages, setLocalMessages] = useState([]);
    const [noMoreMessages, setNoMoreMessages] = useState(true);
    const [scrollFromBottom, setScrollFromBottom] = useState(0);
    const loadMoreIntersect = useRef(null);
    const messagesCtrRef = useRef(null);
    const [showAttachmentPreview, setShowAttachmentPreview] = useState(false);
    const [previewAttachment, setPreviewAttachment] = useState({});// object
    const [allPreviewAttachment, setAllPreviewAttachment] = useState([]);// object
    const { on } = useEventBus();

    // console.log("Home")
    // console.log(selectedConversation);
    const messageCreated = (message) => {
        if (
            selectedConversation &&
            selectedConversation.is_group &&
            selectedConversation.id == message.group_id
        ) {
            // This means received a new message inside a group
            // PrevMessages will be existing messages currently seeing. So, that why the second place of the array.
            setLocalMessages((prevMessages) => [...prevMessages, message]);
        }
        if (
            selectedConversation &&
            selectedConversation.is_user &&
            (selectedConversation.id == message.sender_id ||
                selectedConversation.id == message.receiver_id)
        ) {
            // This means received a new message inside a conversation 1-1
            // PrevMessages will be existing messages currently seeing. So, that why the second place of the array.
            setLocalMessages((prevMessages) => [...prevMessages, message]);
        }
    };

    // useCallback will caches the function, and it's going to recreate the function every time local messages is changed.
    const loadMoreMessages = useCallback(() => {
        // debugger;
        if(noMoreMessages) return;

        // Find the first message object. veri first message when we scroll up.
        const firstMessage = localMessages[0];

        axios.get(route('message.loadOlder', firstMessage.id))
            .then(({ data }) => {
                // loadOlder do not load any new messages, So, set the NoMoreMessages 'true'
                if (data.data.length === 0) {
                    setNoMoreMessages(true);
                    return;
                }

                const scrollHeight = messagesCtrRef.current.scrollHeight;
                const scrollTop = messagesCtrRef.current.scrollTop;
                const clientHeight = messagesCtrRef.current.clientHeight;

                // Full scrollable area including hidden top and bottom areas
                const tmpScrollFromBottom = scrollHeight - scrollTop - clientHeight;
                console.log('tmpScrollFromBottom ' + tmpScrollFromBottom);
                setScrollFromBottom(tmpScrollFromBottom);

                // This will trigger local message update and it will call to the recover scroll useEffect
                setLocalMessages((prevMessages) => {
                    // Reverse the data bcs, result will be returned by latest message at the top. But we need it on front opposite way
                    return [...data.data.reverse(), ...prevMessages];
                });
            });

        // noMoreMessages dependence bcs even though there is noMoreMessages true, it is not stopping sending request
    }, [localMessages, noMoreMessages]);

    const onAttachmentClick = (attachments, ind) => {
        // set on preview attachments. its gonna be an object
        // This will set data to preview on model
        setPreviewAttachment({
            attachments,
            ind
        });
        // This will flags to model show or not
        setShowAttachmentPreview(true);
    }

    useEffect(() => {
        // We add timeout to fire the event after properly rendered the component
        // we will autoscroll the conversation to top once convo is changed
        setTimeout(() => {
            if (messagesCtrRef.current) {
                messagesCtrRef.current.scrollTop = messagesCtrRef.current.scrollHeight;
            }
        }, 10);

        // This will return unsubscribe function, So we clear it from return below
        const offCreated = on('message.created', messageCreated);

        // When ever the conversation get selected the scroll should goes to the very bottom
        setScrollFromBottom(0);
        // Otherwise it will think no more messages true on this selected conversation as well
        setNoMoreMessages(false);
        return () => {
            offCreated();
        };
    }, [selectedConversation]);
    useEffect(() => {
        setLocalMessages(messages ? messages.data.reverse() : []);
    }, [messages]);

    useEffect(() => {
        // Recover scroll from bottom after messages are loaded
        if (messagesCtrRef.current && scrollFromBottom !== null) {
            messagesCtrRef.current.scrollTop = messagesCtrRef.current.scrollHeight - messagesCtrRef.current.offsetHeight - scrollFromBottom;
        }

        if(noMoreMessages){
            return;
        }

        // When we get a new messages we are gonna to listened to the loadMoreIntersect div
        // and when it hit only we are gonna call to loadmore function

        const observer = new IntersectionObserver(
            (entries) =>
                entries.forEach(
                    (entry) => entry.isIntersecting && loadMoreMessages()
                ),
            {
                rootMargin: "0px 0px 250px 0px",
            }
        );

        if(loadMoreIntersect.current){
            setTimeout(() => {
                observer.observe(loadMoreIntersect.current);
            }, 100)
        }

        return () => {
            observer.disconnect();
        };
    }, [localMessages]);
    return (
        <>
            {/* if the messages do not exist we are going to show placeholder */}
            {!messages && (
                <div className="flex h-full flex-col items-center justify-center gap-8 text-center opacity-35">
                    <div className="p-16 text-2xl text-slate-200 md:text-4xl">Please select conversation to see
                        messages
                    </div>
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
                                {/*When ever our scroll position hits to the div, then we are going to load more messages*/}
                                <div ref={loadMoreIntersect}></div>
                                {localMessages.map((message) => (
                                    <MessageItem key={message.id} message={message} attachmentClick={onAttachmentClick} />
                                ))}
                            </div>
                        )}
                    </div>
                    <MessageInput conversation={selectedConversation} />
                </>
            )}

            {previewAttachment.attachments && (
                <AttachmentPreviewModel
                    attachments={previewAttachment.attachments}
                    index={previewAttachment.ind}
                    show={showAttachmentPreview}
                    onClose={() => setShowAttachmentPreview(false)}
                />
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
