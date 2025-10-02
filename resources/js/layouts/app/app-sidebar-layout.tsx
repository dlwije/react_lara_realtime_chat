import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';
import { type PropsWithChildren, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useEventBus } from '@/components/chat_app/EvenBus';
import Toast from '@/components/chat_app/Toast';
import NewMessageNotification from '@/components/chat_app/NewMessageNotification';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    const page = usePage();
    const user = page.props.auth.user;
    const conversations = page.props.conversations;
    const {emit} = useEventBus();

    useEffect(() => {
        conversations.forEach((conversation) => {
            let channel = `message.group.${conversation.id}`;

            if(conversation.is_user){
                // sort this to be the lowest number first
                channel = `message.user.${[
                    parseInt(user.id),
                    parseInt(conversation.id),
                ]
                    .sort((a, b) => a - b)
                    .join("-")
                }`;
            }
            Echo.private(channel)
                .error((error) => {
                console.log(error)
            }).listen("SocketMessage", (e) => {
                console.log("SocketMessage",e)
                const message = e.message;
                // If the conversation with the sender is not selected then show a notification

                // Event BUS approach
                // Event bus is a mechanism where we have a central place which we can listen and dispatch events.
                // It is common practice to exchange the data between multiple components
                // this case authenticated controller going to emit that message has been created,
                // and home.tsx gonna listen when message is created and gonna put that new message in my local messages and append it.
                emit("message.created", message)
                if(message.sender_id === user.id){
                    return;
                }

                emit("newMessageNotification", {
                    user: message.sender,
                    group_id: message.group_id,
                    message: message.message || `Shared ${
                        message.attachments.length === 1
                            ? "an attachment"
                            : message.attachments.length +  " attachments"
                    }`,
                })
            });
        })

        // when unmount... when ever we start listening to each channel then, we need to stop listening on callback down here
        return () => {
            conversations.forEach((conversation) => {
                let channel = `message.${conversation.id}`;

                if(conversation.is_user){
                    // sort this to be the lowest number first
                    channel = `message.user.${[
                        parseInt(user.id),
                        parseInt(conversation.id),
                    ]
                        .sort((a, b) => a - b)
                        .join("-")
                    }`;
                }
                Echo.leave(channel);
            })
        }
    }, [conversations]);

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
            <Toast />
            <NewMessageNotification />
        </AppShell>
    );
}
