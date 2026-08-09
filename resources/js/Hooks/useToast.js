import { useCallback, useState } from 'react';

export default function useToast() {
    const [message, setMessage] = useState('');
    const [show, setShow] = useState(false);

    const showToast = useCallback((text) => {
        setMessage(text);
        setShow(true);
    }, []);

    const dismissToast = useCallback(() => setShow(false), []);

    return { message, show, showToast, dismissToast };
}
