import { useEffect, useRef } from 'react';

export default function NewMessageInput({ value, onChange, onSend }) {
    const input = useRef();

    const onInputKeyDown = (e) => {
        // If the enter key pressed without shit, that means try to send, not line break.
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    }

    const onChangeEvent = (e) => {
        // as a examp if we hit enter key with shift to move cursor to new line, means height of
        // text area need to be increased. So, wanna adjust the height
        setTimeout(() => {
            adjustHeight();
        }, 10);
        onChange(e); // So parent component knows what is current value of input
    }

    const adjustHeight = () => {
        setTimeout(() => {
            input.current.style.height = "auto"; // from this it will auto expand based on the content on it
            // bcs of that will identify the height and 1 pix to it.
            input.current.style.height = `${input.current.scrollHeight + 1}px`;
        }, 100)
    };

    // When ever the value is change will call to the adjustHeight
    useEffect(() => {
        adjustHeight();
    }, [value]);

    return (
        <textarea
            ref={input}
            value={value}
            rows="1"
            placeholder="Type a message"
            onKeyDown={onInputKeyDown}
            onChange={(ev) => onChangeEvent(ev)}
            className="input input-bordered w-full rounded-r-none resize-none overflow-y-auto max-h-40"
        ></textarea>
    )
}
