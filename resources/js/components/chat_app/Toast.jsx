import { useEffect, useState } from 'react';
import { useEventBus } from '@/components/chat_app/EvenBus.js';
import { v4 as uuidv4 } from 'uuid';

export default function Toast({  }) {
    const [toasts, setToasts] = useState([]);
    const { on } = useEventBus();

    useEffect(() => {
        on("toast.show", (message) => {
            const uuid = uuidv4();

            setToasts((oldToasts) => [...oldToasts, { message, uuid }]);

            setTimeout(() => {
                setToasts((oldToasts) => {
                    oldToasts.filter((toast) => toast.uuid !== uuid)
                });
            }, 5000);
        })
    }, [on]);

    return (
        // Daisy ui
        <div className="toast min-w-[280px]">
            {Array.isArray(toasts) && toasts.map((toast, i) => {
                return (
                    <div key={toast.uuid} className="alert alert-success py-3 px-4 text-gray-100 rounded-md" role="alert">
                        <span>{toast.message}</span>
                    </div>
                )
            })}
        </div>
    )
}
