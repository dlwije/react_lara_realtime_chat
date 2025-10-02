import axios from 'axios';
import { Component, useState } from 'react';
import {
    FaceSmileIcon,
    HandThumbUpIcon,
    PaperAirplaneIcon,
    PaperClipIcon,
    PhotoIcon, XCircleIcon
} from '@heroicons/react/24/solid/index.js';
import { Input } from '@/components/ui/input.js';
import NewMessageInput from '@/components/chat_app/NewMessageInput.jsx';
import { route } from 'ziggy-js';
import EmojiPicker from 'emoji-picker-react';
import { Popover } from '@headlessui/react';
import { isAudio, isImage} from '@/lib/helpers.jsx';
import AttachmentPreview from '@/components/chat_app/AttachmentPreview.jsx';
import CustomAudioPlayer from '@/components/chat_app/CustomAudioPlayer.jsx';
import AudioRecorder from '@/components/chat_app/AudioRecorder.jsx';
import { useEventBus } from '@/components/chat_app/EvenBus.js';

export default function MessageInput({ conversation }) {
    const [newMessage, setNewMessage] = useState('');
    const [inputErrorMessage, setInputErrorMessage] = useState('');
    const [messageSending, setMessageSending] = useState(false);
    const [chosenFiles, setChosenFiles] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const { emit } = useEventBus();

    const onFileChange = (ev) => {
        const files = ev.target.files;

        // Map each files into an object
        const updatedFiles = [...files].map((file) => {
            // not only files we will add url as well for the preview
            return {
                file: file,
                url: URL.createObjectURL(file),
            }
        });
        ev.target.value = null;

        setChosenFiles((prevFiles) => [...prevFiles, ...updatedFiles]);
    }

    const onSendClick = () => {
        emit('toast.show', 'Message sent')
        if (messageSending) return;

        if (newMessage.trim() === "" && chosenFiles.length === 0) {
            setInputErrorMessage('Please provide a message or upload attachments.');

            // Wanna disappear after 3 seconds
            setTimeout(() => setInputErrorMessage(''), 3000);
            return;
        }

        // we can send the json data, bcs of file attachments we are gonna use formData
        const formData = new FormData();
        chosenFiles.forEach((file) => {
            formData.append('attachments[]', file.file);
        })

        formData.append('message', newMessage);
        if (conversation.is_user) {
            formData.append('receiver_id', conversation.id);
        } else if (conversation.is_group) {
            formData.append('group_id', conversation.id);
        }

        setMessageSending(true);

        axios.post(route('message.store'), formData, {
            onUploadProgress: (progressEvent) => {
                // calculate the percentage of uploading
                const progress = Math.round(
                    (progressEvent.loaded / progressEvent.total) * 100
                );
                console.log(progress);
                setUploadProgress(progress);
            }
        }).then((response) => {
            setNewMessage('');
            setMessageSending(false);
            setUploadProgress(0);
            setChosenFiles([]);
        }).catch((error) => {
            console.log('Error:' + error);
            setMessageSending(false);
            setChosenFiles([]);
            const message = error?.response?.data?.message;
            setInputErrorMessage(message || "An error occurred while sending message.");
        });
    };

    const onLikeClick = () => {
        if(messageSending) return;

        // here i wanna send the like by preserving what typed in the text area
        const data = {
            message: "👍",
        };

        if (conversation.is_user) {
            data['receiver_id'] = conversation.id;
        } else if (conversation.is_group) {
            data['group_id'] = conversation.id;
        }

        axios.post(route('message.store'), data)
    }
    const recordedAudioReady = (file, url) => {
        setChosenFiles((prevFiles) => [...prevFiles, { file,url }]);
    }


    return (
        <div className="flex items-center gap-3 border-t">
            {/* xs:order-1 above extra small devices will change the order to 1 */}
            <div className="order-2 flex-1 xs:flex-none xs:order-1 p-2">
                {/* File upload */}
                <button className={'p-1 text-gray-400 hover:text-gray-300 relative'}>
                    <PaperClipIcon className="w-6" />
                    <Input type="file"
                           multiple
                           onChange={onFileChange}
                           className={'absolute left-0 top-0 right-0 bottom-0 z-20 opacity-0 cursor-pointer'}
                    />
                </button>
                <button className={'p-1 text-gray-400 hover:text-gray-300 relative'}>
                    <PhotoIcon className="w-6" />
                    <input type="file" multiple onChange={onFileChange} accept="image/*"
                           className={'absolute left-0 top-0 right-0 bottom-0 z-20 opacity-0 cursor-pointer'}
                    />
                </button>
                <AudioRecorder fileReady={recordedAudioReady} />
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
                {/*'!!' is mark for convert uploadprogress to a boolean variable. IF it is true we will show daisy ui loading*/}
                {!!uploadProgress && (
                    <progress className={"progress progress-info w-full"} value={uploadProgress} max={"100"}></progress>
                )}
                {inputErrorMessage && (
                    <p className={'text-xs text-red-400'}>{inputErrorMessage}</p>
                )}
                {/*file preview div*/}
                <div className="flex flex-wrap gap-1 mt-2">
                    {chosenFiles.map((file) => {
                        return (
                            <div key={file.file.name} className={
                                `relative flex justify-between cursor-pointer` + (!isImage(file.file) ? " w-[240px]" : "")

                            }>
                                {isImage(file.file) && (
                                    <img
                                        src={file.url}
                                        alt=""
                                        className={"w-16 h-16 object-cover"}
                                    />
                                )}
                                {/*Create custom player for the audio*/}
                                {isAudio(file.file) && (
                                    <CustomAudioPlayer
                                        file={file}
                                        showVolume={false}
                                    />
                                )}
                                {/*if it is not an audio or image just show the preview*/}
                                {!isAudio(file.file) && !isImage(file.file) && (
                                    <AttachmentPreview file={file} />
                                )}
                                {/*Button for the remove attachments*/}
                                <button
                                    onClick={() => {
                                        setChosenFiles(
                                            chosenFiles.filter(
                                                (f) => f.file.name !== file.file.name
                                            )
                                        )
                                    }}
                                    className="absolute w-6 h-6 rounded-full bg-gray-800 -right-2-top-2 text-gray-300 hover:text-gray-100 z-10"
                                >
                                    <XCircleIcon className="w-6" />
                                </button>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* 3rd div for Emojis and thumbs up */}
            <div className="order-3 xs:order-3 p-2 flex">
                {/*creating a headless UI*/}
                <Popover className={'relative'}>
                    <Popover.Button className={'p-1 text-gray-400 hover:text-gray-300'}>
                        <FaceSmileIcon className="w-6 h-6" />
                    </Popover.Button>
                    <Popover.Panel>
                        <EmojiPicker
                            theme="dark"
                            onEmojiClick={(ev) => setNewMessage(newMessage + ev.emoji)}
                        />
                    </Popover.Panel>
                </Popover>

                <button onClick={onLikeClick} className={'p-1 text-gray-400 hover:text-gray-300'}>
                    <HandThumbUpIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
}
