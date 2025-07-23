// useDetectOutsideClick.ts
import { Dispatch, MutableRefObject, SetStateAction, useCallback, useEffect, useState } from 'react';

const useDetectOutsideClick = (
  ref: MutableRefObject<HTMLDivElement | null>,
  initialState: boolean
): [boolean, Dispatch<SetStateAction<boolean>>] => {
  const [isActive, setIsActive] = useState<boolean>(initialState);

  const handleClick = useCallback(
    (event: MouseEvent): void => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsActive(false); // more reliable than toggling
      }
    },
    [ref]
  );

  useEffect(() => {
    if (isActive) {
      window.addEventListener('click', handleClick);
    }

    return () => {
      window.removeEventListener('click', handleClick);
    };
  }, [isActive, handleClick]);

  return [isActive, setIsActive];
};

export default useDetectOutsideClick;
