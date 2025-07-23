// hooks/useChatScrollToBottom.ts
import { useEffect, useRef, MutableRefObject } from 'react';
// You might need to import IMessageDocument if you want to type the 'dep' more strictly,
// but for this specific hook, it's not strictly necessary if you're only using its length.

// It's better to explicitly type what you expect in the dependency,
// or at least clarify its intent.
const useChatScrollToBottom = (messagesLength: number): MutableRefObject<HTMLDivElement | null> => {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (scrollRef.current) {
            // Check if we are already at the bottom or close to it
            // This prevents scrolling when the user is reading older messages
            const { scrollHeight, scrollTop, clientHeight } = scrollRef.current;
            const isAtBottom = scrollHeight - scrollTop <= clientHeight + 50; // A small buffer (e.g., 50px)

            // Only scroll to bottom if new messages are added AND
            // if the user was already at or near the bottom.
            // Or if it's the initial load (messagesLength === 0 and then it becomes > 0)
            // or a manual scroll-to-bottom action is desired.
            // For a simple "scroll to bottom on new message", the check for `isAtBottom` is key.

            // Given your `ChatWindow` already handles initial scroll and loading older messages,
            // this hook should primarily focus on new incoming messages.
            if (isAtBottom) {
                scrollRef.current.scrollTop = scrollHeight; // Scroll directly to the bottom
            }
        }
    }, [messagesLength]); // <-- Change: Depend only on the length of the messages array

    return scrollRef;
};

export default useChatScrollToBottom;