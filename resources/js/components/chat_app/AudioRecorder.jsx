import { useState } from 'react';
import { MicrophoneIcon, StopCircleIcon } from '@heroicons/react/24/solid/index.js';

const AudioRecorder = ({ fileReady }) => {
    const [mediaRecorder, setMediaRecorder] = useState(null);
    const [recording, setRecording] = useState(false);

    const onMicrophoneClick = async () => {
        if(recording) {
            setRecording(false);
            if(mediaRecorder) {
                mediaRecorder.stop();
                setMediaRecorder(null);
            }
            return;
        }
        if (!navigator?.mediaDevices?.getUserMedia) {
            console.error("getUserMedia not supported in this browser.");
            return;
        }
        setRecording(true);
        try{
            // getting users permission for the microphone to start recording
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            })
            // create new media recorder based on that stream
            let mimeType = '';
            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                mimeType = 'audio/webm;codecs=opus';
            } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
                mimeType = 'audio/ogg;codecs=opus';
            }

            const newMediaRecorder = new MediaRecorder(
                stream,
                mimeType ? { mimeType } : {}
            );

            // will get the data from media recorder in chunks
            const chunks = [];

            newMediaRecorder.addEventListener("dataavailable", (event) => {
                chunks.push(event.data);
            });

            // this will fire when we set stop on above if condition
            newMediaRecorder.addEventListener("stop", () => {
                // create new audio blob
                let audioBlob = new Blob(chunks, {
                    type: "audio/ogg; codecs=opus;",
                });
                // Create new audio file by converting the blob
                let audioFile = new File([audioBlob], 'recorder_audio.ogg', {
                    type: 'audio/ogg: codecs=opus',
                });
                // create a url for audio file
                const url = URL.createObjectURL(audioFile);

                fileReady(audioFile, url);
            });
            // start the recoding by start
            newMediaRecorder.start();
            setMediaRecorder(newMediaRecorder);
        }catch(e){
            setRecording(false);
            console.error("Error accessing the microphone:",e);
        }
    }
    return (
        <button
            onClick={onMicrophoneClick}
            className="p-1 text-gray-400 hover:text-gray-200"
        >
            {recording && <StopCircleIcon className="w-6 text-red-500" />}
            {!recording && <MicrophoneIcon className="w-6" />}
        </button>
    )
}
export default AudioRecorder;
