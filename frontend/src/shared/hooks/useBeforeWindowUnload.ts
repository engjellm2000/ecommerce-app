// useBeforeWindowUnload.ts
import { useEffect } from 'react';
import { socket } from 'src/sockets/socket.service';
import { getDataFromSessionStorage } from '../utils/utils.service';

const useBeforeWindowUnload = (): void => {
  useEffect(() => {
    const handleBeforeUnload = () => {
      const loggedInUsername: string = getDataFromSessionStorage('loggedInUser');
      socket.emit('removeLoggedInUser', loggedInUsername);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);
};

export default useBeforeWindowUnload;
