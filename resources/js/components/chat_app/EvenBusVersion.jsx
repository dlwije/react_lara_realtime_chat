export const EventBusContext = React.createContext();

// Later we will use to wrap the entire application
export const EvenBusProvider = ({ children }) => {
    //events=key: event names
    // value: array of callbacks
    const [events, setEvents] = React.useState([]);

    // Emit will trigger, execute that event listeners and 'on' will start listening to that.
    const emit = (name, data) => {
        // If the events name exist, then its means an array
        if(events[name]){
            // Iterate over event names and events array of callback
            for(const cb of events[name]){
                // We are going to execute the callbacks by passing the data
                cb(data);
            }
        }
    }

    // Accepts name and the callbacks function
    const on = (name, cb) => {
        // If the event name does not exist, means we are listening to the very first time.
        // Then we are gonna create an empty array under that key inside events
        if(!events[name]){
            events[name] = [];
        }

        events[name].push(cb); // push that callback
    }

    // This Necessary to stop listening to that event
    // Lets call this unsubscribe or off function
    //when ever this off function called its going to remove listeners of that specific callback on that specific name.
    // So, we filter and return only callbacks which is not the given callbacks
    // EX: message.create => [call1, call2]. from the place where I listened to callback2,
    // if I decided to stop listening(call off function) then inside message.create only have call1
    return () => {
        events[name] = events[name].filter((callback) => callback !== cb);
    }

    // return the context provider. providing the emit and on function inside the object
    return (
        <EventBusContext.Provider value={{ emit, on }}>
            {children}
        </EventBusContext.Provider>
    )
}

// To use event bus context
export const useEventBusVersion = () => {
    return React.useContext(EventBusContext);
}
