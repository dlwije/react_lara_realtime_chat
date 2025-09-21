import { Link, usePage } from '@inertiajs/react';
import { route } from 'ziggy-js';
import UserAvatar from '@/components/chat_app/UserAvatar.jsx';
import GroupAvatar from '@/components/chat_app/GroupAvatar.jsx';
import UserOptionsDropdown from '@/components/chat_app/UserOptionsDropdown.jsx';
import { formatMessageDateShort } from '@/lib/helpers.jsx';


const ConversationItem = ({ conversation, selectedConversation = null, online = null }) => {
    const page = usePage();
    const currentUser = page.props.auth.user;
    let classes = ' border-transparent';

    if (selectedConversation) {
        if (
            !selectedConversation.is_group &&
            !conversation.is_group &&
            selectedConversation.id == conversation.id //selected convo is equal to the given convo
        ) {
            classes = 'border-blue-500 bg-black/20';
        }
        if (
            selectedConversation.is_group &&
            conversation.is_group &&
            selectedConversation.id == conversation.id
        ) {
            classes = 'border-blue-500 bg-black/20';
        }
    }

    return (
        // clicking this link should open the messages
        <Link
            href={
                conversation.is_group ? route('chat.group', conversation) : route('chat.user', conversation)
            }
            preserveState // this is a inertia property to keep the state to not show completely new page opened
            className={'conversation-item flex items-center gap-2 p-2 text-gray-300 transition-all ' +
                'cursor-pointer border-l-4 hover:bg-black/30' +
                classes +
                (conversation.is_user && currentUser.is_admin ? ' pr-2' : ' pr-4') // Later i plan to show UserOptionsDropdown only for admin so adding padding right
            }
        >
            {conversation.is_user && (
                <UserAvatar user={conversation} online={online} />
            )}
            {conversation.is_group && <GroupAvatar />}

            {/*if the convo is user and if the convo is blocked then it will mark with opacity-50*/}
            <div className={
                `flex-1 text-xs max-w-full overflow-hidden` +
                (conversation.is_user && conversation.blocked_at ? ' opacity-50' : '')
            }>
                <div className="flex gap-1 justify-between items-center">
                    <h3 className={'text-sm font-semibold overflow-hidden text-nowrap text-ellipsis'}>
                        {conversation.name}
                    </h3>
                    {conversation.last_message_date && (
                        <span className={"text-nowrap"}>
                            {formatMessageDateShort(conversation.last_message_date)}
                        </span>
                    )}
                </div>
                {conversation.last_message && (
                    <p className={"text-xs text-nowrap overflow-hidden text-ellipsis"}>
                        {conversation.last_message}
                    </p>
                )}
            </div>
            {currentUser.is_admin && conversation.is_user && (
                <UserOptionsDropdown conversation={conversation} />
            )}
        </Link>
    );
};

export default ConversationItem;
