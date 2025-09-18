import React from 'react';

export const EventBusContext = React.createContext<{
    emit: (name: string, data?: any) => void;
on: (name: string, cb: (data?: any) => void) => () => void;
} | null>(null);

export const EvenBusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // events: key -> event name, value -> array of callbacks
    //eventsRef instead of state → avoids re-renders on every .on()/.emit().
    const eventsRef = React.useRef<Record<string, ((data?: any) => void)[]>>({});

    // Emit triggers all listeners for a name
    const emit = React.useCallback((name: string, data?: any) => {
        const callbacks = eventsRef.current[name] || [];
        for (const cb of callbacks) {
            cb(data);
        }
    }, []);

    // Subscribe to an event; returns an unsubscribe function
    const on = React.useCallback((name: string, cb: (data?: any) => void) => {
        if (!eventsRef.current[name]) {
            eventsRef.current[name] = [];
        }
        eventsRef.current[name].push(cb);

        // return off/unsubscribe function
        return () => {
            eventsRef.current[name] = eventsRef.current[name].filter((c) => c !== cb);
        };
    }, []);

    return (
        <EventBusContext.Provider value={{ emit, on }}>
            {children} {/* <-- this renders the wrapped app */}
        </EventBusContext.Provider>
    );
};

// Hook to use the event bus
export const useEventBus = () => {
    const ctx = React.useContext(EventBusContext);
    if (!ctx) throw new Error('useEventBus must be used within EvenBusProvider');
    return ctx;
};
