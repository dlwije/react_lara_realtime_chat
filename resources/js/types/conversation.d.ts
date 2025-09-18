// Base fields shared by both
interface BaseChatItem {
    id: number;
    name: string;
    created_at: string;        // or Date if you parse it
    updated_at: string;        // or Date
    last_message: string | null;
    last_message_date: string | null; // or Date
}

// For individual user
export interface ChatUser extends BaseChatItem {
    is_group: false;
    is_user: true;
    is_admin: boolean;
    blocked_at: string | null; // or Date | null
}

// For group
export interface ChatGroup extends BaseChatItem {
    is_group: true;
    is_user: false;
    owner_id: number;
    users: ChatUser[];      // or whatever your User shape is
    user_ids: number[];
}

// Combined type (union)
export type ChatItem = ChatUser | ChatGroup;
