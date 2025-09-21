import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { PencilSquareIcon } from '@heroicons/react/24/outline/index.js';
import { Input } from '@/components/ui/input.js';
import ConversationItem from '@/components/chat_app/ConversationItem.jsx';
import message from '@/routes/message/index.js';
import { useEventBus } from '@/components/chat_app/EvenBus.js';

const ChatLayout = ({ children, breadcrumbs }) => {
    const page = usePage();
    const conversations = page.props.conversations;
    const selectedConversation = page.props.selectedConversation;
    const [localConversations, setLocalConversations] = useState([]);
    const [sortedConversations, setSortedConversations] = useState([]);

    const [onlineUsers, setOnlineUsers] = useState({});
    const {on} = useEventBus();

    const isUserOnline = (userId) => onlineUsers[userId];

    const onSearch = (e) => {
        const search = e.target.value.toLowerCase();
        // setting LocalConversation because i dont wanna loss sorting and i am watching localConversation and update sortedConvo
        setLocalConversations(
            conversations.filter((conversation) => {
                return (
                    conversation.name.toLowerCase().includes(search)
                )
            }),
        );
    }

    const messageCreated = (message) => {
        // when a new message comes that conversation or group should come to the first from side list.
        // old users means actually existing conversations. this might be user or group
        setLocalConversations((oldUsers) => {
            return oldUsers.map((u) => {
                // If the message is for user
                if(
                    message.receiver_id &&
                    !u.is_group &&
                    (u.id == message.sender_id || u.id == message.receiver_id)
                ){
                    u.last_message = message.message;
                    u.last_message_date = message.created_at;
                    return u;
                }
                // If the message is for group
                if(
                    message.group_id &&
                    u.is_group &&
                    u.id == message.group_id
                ){
                    u.last_message = message.message;
                    u.last_message_date = message.created_at;
                    return u;
                }
                return u;
            })

        })
    }

    // creating event listener by event bus through that message create
    useEffect(() => {
        const offCreated = on("message.created", messageCreated);

        // calling to unsubscribe or off
        return () => {
            offCreated();
        }
    }, [on])

    // when the local convo change will do the sort of local convo
    useEffect(() => {
        setSortedConversations(
            localConversations.sort((a, b) => {
                // the group dosn't get blocked. user might get blocked. So, blocked users shown to be very bottom of
                // the conversation list also will be shown to only admin users
                if (a.blocked_at && b.blocked_at) {
                    return a.blocked_at > b.blocked_at ? 1 : -1;
                } else if (a.blocked_at) {
                    return 1;
                } else if (b.blocked_at) {
                    return -1;
                }

                //each convo has last message and it will be always at the top
                if (a.last_message_date && b.last_message_date) {
                    return b.last_message_date.localeCompare(a.last_message_date);
                } else if (a.last_message_date) {
                    return -1;
                } else if (b.last_message_date) {
                    return 1;
                } else
                    return 0;
            })
        );
    }, [localConversations]);
    // To listen when ever the conversation change
    useEffect(() => {
        setLocalConversations(conversations); // when the convo is changed put this in localConvocations
    }, [conversations]);


    // use effect to call when component mounted
    useEffect(() => {
        // listening to a presence channel by using join.
        Echo.join('online')
            .here((users) => { // When ever I connect i get all the other users connected
                // Here users I wanna convert into a map
                const onlineUsersObj = Object.fromEntries(
                    users.map((user) => [user.id, user]
                    ));

                // setOnlineUsers(onlineUsersObj); We can set like this also
                setOnlineUsers((prevOnlineUsers) => {
                    return { ...prevOnlineUsers, ...onlineUsersObj }; // mostly this prevOnlineUsers will be empty object. but trying to merge
                });
            })
            .joining((user) => { // When somebody connect to a channel that user comes here
                setOnlineUsers((prevOnlineUsers) => {
                    const updatedUsers = { ...prevOnlineUsers };
                    updatedUsers[user.id] = user;
                    return updatedUsers;
                });
            })
            .leaving((user) => { // When someone leaves the channel i will get it
                setOnlineUsers((prevOnlineUsers) => {
                    const updatedUsers = { ...prevOnlineUsers };
                    delete updatedUsers[user.id];
                    return updatedUsers;
                });
            })
            .error((error) => {
                console.log('error', error);
            });

        return () => {
            Echo.leave('online'); // added this to fire leaving when Logout
        };
    }, []);

    return (
        <>
            {/*w-full to stretch full, flex-1 to full stretch on full height*/}
            <div className="flex h-screen">
                {/*split into two parts. first part left for conversations, Right side render all messages of it */}

                {/* will have fixed with */}
                {/* full width on small screen, above small 220 px width, above medium 300 px width. And additional dynamic classes*/}
                {/* if the conversation get selected whole convo will jump to left side and hidden '-ml-[100%]', Larger will be stick on left 'sm:ml-0' */}
                <div
                    className={`flex w-80 flex-col border-r border-gray-200 p-4
                    ${selectedConversation ? "-ml-[100%] sm:ml-0" : ""}
                    `}
                >
                    <div className="flex items-center justify-between py-2 px-3 text-xl font-medium text-gray-200">
                        Chat
                        {/* tooltip and tooltip-left is from daisy ui*/}
                        <div className="tooltip tooltip-left"
                             data-tip="Create new group">
                            <button className="text-gray-400 hover:text-gray-200">
                                <PencilSquareIcon className="w-4 h-4 inline-block ml-2" />
                            </button>
                        </div>
                    </div>
                    {/* Search section */}
                    <div className="p-3">
                        <Input
                            onKeyUp={onSearch}
                            placeholder="Filter users and groups"
                            className="w-full"
                        />
                    </div>
                    {/* Actual conversations. overflow auto for scrollable area*/}
                    <div className="flex-1 space-y-2 overflow-y-auto pr-2">
                        {sortedConversations.map((conversation) => (
                            // here i am using composite key because there could be duplicate ids if we use group_id or user_id
                            <ConversationItem
                                key={`${
                                    conversation.is_group ? "group_" : "user_"
                                }${conversation.id}`}
                                conversation={conversation} // provide current conversation it needs to render
                                online={!!isUserOnline(conversation.id)} // '!!' to make sure it is boolean. current conversation online or not. more relevant to user and show either null or user data
                                selectedConversation={selectedConversation}
                            />
                        ))}
                    </div>
                </div>
                {/*Below have flex 1*/}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Homepage content in our case*/}
                    {children}
                </div>
            </div>
        </>
    );
};

export default ChatLayout;
