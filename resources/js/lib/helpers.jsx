export const formatMessageDateLong = (date) => {
    const now = new Date();
    const inputDate = new Date(date);

    if(isToday(inputDate)) {
        return inputDate.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    }else if(isYesterday(inputDate)) {
        return (
            "Yesterday " +
                inputDate.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                })
        );
    }else if(inputDate.getFullYear() === now.getFullYear()){
        return inputDate.toLocaleDateString([], {
            day: '2-digit',
            month: 'short',
        });
    }else {
        return inputDate.toLocaleDateString();
    }
}

export const formatMessageDateShort = (date) => {
    const now = new Date();
    const inputDate = new Date(date);

    if(isToday(inputDate)) {
        return inputDate.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    }else if(isYesterday(inputDate)) {
        return (
            "Yesterday"
        );
    }else if(inputDate.getFullYear() === now.getFullYear()){
        return inputDate.toLocaleDateString([], {
            day: '2-digit',
            month: 'short',
        });
    }else {
        return inputDate.toLocaleDateString();
    }
}

export const isToday = (date) => {
    const today = new Date();
    return (
        date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
    );
}

export const isYesterday = (date) => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return (
        date.getDate() === yesterday.getDate() &&
            date.getMonth() === yesterday.getMonth() &&
            date.getFullYear() === yesterday.getFullYear()
    );
}

// in chosen file i'm not passing mime, it has type. So, we are gonna support both. bcs database files for preview comes with mime
export const isImage = (attachment) => {
    let mime = attachment.mime || attachment.type;
    mime = mime.split("/");
    return mime[0].toLowerCase() === "image"; // take the first part
}
export const isVideo = (attachment) => {
    let mime = attachment.mime || attachment.type;
    mime = mime.split("/");
    return mime[0].toLowerCase() === "video"; // take the first part
}
export const isAudio = (attachment) => {
    let mime = attachment.mime || attachment.type;
    mime = mime.split("/");
    return mime[0].toLowerCase() === "video"; // take the first part
}

export const isPDF = (attachment) => {
    let mime = attachment.mime || attachment.type;
    return mime === "application/pdf"; // pdf is a single mime type
}

// to check is it previewable or not
export const isPreviewable = (attachment) => {
    return (
        isImage(attachment) ||
        isVideo(attachment) ||
        isAudio(attachment) ||
        isPDF(attachment)
    );
}

// Format the file nicely
export const formatBytes = (bytes, decimals = 2) => {
    if(bytes === 0) return "0 Bytes";

    const k = 1024; // how many bytes are there in single kb
    const dm = decimals < 0 ? 0 : decimals; //decimal is a proper value given
    const sizes = ["Bytes", "KB", "MB", "GB"];// sizes array that we will need in application

    // How to determine the file size
    let i = 0;
    let size = bytes;
    while(size >= k) { //if size more than k then we are decreasing the size by dividing this on k.
        size /= k;
        i++;
    }

    // size to fixed with decimals and convert to float and append actual size
    // EX: bytes=500 return 500 Bytes
    // EX: bytes=50000, size /= k = 50, i=1 return 50KB
    return parseFloat(size.toFixed(dm)) + " " + sizes[i];
}
