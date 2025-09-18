import axios from 'axios';
import { Component, useState } from 'react';
import {
    FaceSmileIcon,
    HandThumbUpIcon,
    PaperAirplaneIcon,
    PaperClipIcon,
    PhotoIcon
} from '@heroicons/react/24/solid/index.js';
import { Input } from '@/components/ui/input.js';
import NewMessageInput from '@/components/chat_app/NewMessageInput.jsx';
import { route } from 'ziggy-js';

export default function MessageInput ({ conversation }) {
    const [newMessage, setNewMessage] = useState("");
    const [inputErrorMessage, setInputErrorMessage] = useState("");
    const [messageSending, setMessageSending] = useState(false);

    const onSendClick = () => {
        if(newMessage.trim() === ""){
            setInputErrorMessage("Please provide a message or upload attachments.");

            // Wanna disappear after 3 seconds
            setTimeout(() => setInputErrorMessage(""), 3000);
            return;
        }

        // we can send the json data, bcs of file attachments we are gonna use formData
        const formData = new FormData();
        formData.append("message", newMessage);
        if(conversation.is_user){
            formData.append("receiver_id", conversation.id);
        }else if(conversation.is_group){
            formData.append("group_id", conversation.id);
        }

        setMessageSending(true);
        axios.post(route('message.store'), formData, {
            onUploadProgress: (progressEvent) => {
                // calculate the percentage of uploading
                const progress = Math.round(
                    (progressEvent.loaded / progressEvent.total) * 100
                );
                console.log(progress);
            }
        }).then((response) => {
            setNewMessage("");
            setMessageSending(false);
        }).catch((error) => {
            console.log("Error:"+error);
            setMessageSending(false);
        });
    }

    return (
        <div className="flex flex-wrap items-start border-t border-slate-700 py-3">
            {/* xs:order-1 above extra small devices will change the order to 1 */}
            <div className="order-2 flex-1 xs:flex-none xs:order-1 p-2">
                {/* File upload */}
                <button className={"p-1 text-gray-400 hover:text-gray-300 relative"}>
                    <PaperClipIcon className="w-6" />
                    <Input type="file"
                           multiple
                           className={"absolute left-0 top-0 right-0 bottom-0 z-20 opacity-0 cursor-pointer"}
                    />
                </button>
                <button className={"p-1 text-gray-400 hover:text-gray-300 relative"}>
                    <PhotoIcon className="w-6" />
                    <input type="file" multiple accept="image/*"
                           className={"absolute left-0 top-0 right-0 bottom-0 z-20 opacity-0 cursor-pointer"}
                    />
                </button>
            </div>
            {/* xs:order-2, extra small devices very first element, but larger devices 2nd element */}
            <div className="order-1 px-3 xs:p-0 min-w-[220px] basis-full xs:basis-0 xs:order-2 flex-1 relative">
                <div className="flex">
                    <NewMessageInput
                        value={newMessage}
                        onSend={onSendClick}
                        onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button disabled={messageSending} onClick={onSendClick} className="btn btn-info rounded-1-none">
                        {messageSending && (
                            <span className="loading loading-spiner loading-xs"></span>
                        )}
                        <PaperAirplaneIcon className="w-6" />
                        {/*Above small 'send' text will be visible. below will be hidden*/}
                        <span className="hidden sm:inline">Send</span>
                    </button>
                </div>
                {inputErrorMessage && (
                    <p className={"text-xs text-red-400"}>{inputErrorMessage}</p>
                )}
            </div>
            {/* 3rd div for Emojis and thumbs up */}
            <div className="order-3 xs:order-3 p-2 flex">
                <button className={"p-1 text-gray-400 hover:text-gray-300"}>
                    <FaceSmileIcon className="w-6 h-6" />
                </button>
                <button className={"p-1 text-gray-400 hover:text-gray-300"}>
                    <HandThumbUpIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
    )
}
