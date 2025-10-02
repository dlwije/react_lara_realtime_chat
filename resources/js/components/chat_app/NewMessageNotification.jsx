import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Link } from '@inertiajs/react';
import { useEventBus } from '@/components/chat_app/EvenBus.js';
import UserAvatar from '@/components/chat_app/UserAvatar.jsx';
import { route } from 'ziggy-js';

export default function NewMessageNotification({  }) {
    const [toasts, setToasts] = useState([]);
    const { on } = useEventBus();

    useEffect(() => {
        on("newMessageNotification", ({message, user, group_id}) => {
            const uuid = uuidv4();

            setToasts((oldToasts) => [...oldToasts, { message, uuid, user, group_id }]);

            setTimeout(() => {
                setToasts((oldToasts) => {
                    oldToasts.filter((toast) => toast.uuid !== uuid)
                });
            }, 5000);
        })
    }, [on]);

    return (
        // Daisy ui
        <div className="toast toast-top toast-center min-w-[280px]">
            {Array.isArray(toasts) && toasts.map((toast, i) => {
                return (
                    <div key={toast.uuid} className="alert alert-success py-3 px-4 text-gray-100 rounded-md" role="alert">
                        <Link href={
                            toast.group_id
                                ? route("chat.group", toast.group_id)
                                : route("chat.user", toast.user.id)
                        }
                              className="flex items-center gap-2"
                        >
                            <UserAvatar user={toast.user} />
                            <span>{toast.message}</span>
                        </Link>
                    </div>
                )
            })}
        </div>
    )
}
