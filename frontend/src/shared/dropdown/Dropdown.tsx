import { filter } from 'lodash';
import { ChangeEvent, FC, MouseEvent, ReactElement, useRef, useState } from 'react';
import { FaChevronDown, FaChevronUp, FaTimes, FaSearch } from 'react-icons/fa';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'framer-motion';

import Button from '../button/Button';
import useDetectOutsideClick from '../hooks/useDetectOutsideClick';
import TextInput from '../inputs/TextInput';
import { IDropdownProps } from '../shared.interface';

const Dropdown: FC<IDropdownProps> = ({
  text,
  maxHeight = '300px',
  mainClassNames = '',
  showSearchInput = false,
  dropdownClassNames = '',
  values = [],
  style = {},
  setValue,
  onClick,
  onClose,
  className = '',
  children,
}): ReactElement => {
  const [dropdownItems, setDropdownItems] = useState<string[]>(values);
  const [inputText, setInputText] = useState<string>(text);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [toggleDropdown, setToggleDropdown] = useDetectOutsideClick(dropdownRef, false);

  const onHandleSelect = (event: MouseEvent): void => {
    const selectedItem: string = (event.target as HTMLLIElement).textContent as string;
    if (setValue) {
      setValue(selectedItem);
    }
    setInputText(selectedItem);
    setDropdownItems(values);
    setToggleDropdown(false);
    if (onClick) {
      onClick(selectedItem);
    }
  };

  const handleClose = (): void => {
    setToggleDropdown(false);
    if (onClose) {
      onClose();
    }
  };

  return (
    <div
      ref={dropdownRef}
      className={`relative w-full ${mainClassNames} ${className}`}
      style={style}
    >
      <Button
        className="flex w-full items-center justify-between rounded-sm border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
        label={
          <>
            <span className="truncate">{inputText}</span>
            {toggleDropdown ? (
              <FaChevronUp className="ml-2 h-3 w-3 text-gray-500" />
            ) : (
              <FaChevronDown className="ml-2 h-3 w-3 text-gray-500" />
            )}
          </>
        }
        onClick={() => setToggleDropdown(!toggleDropdown)}
      />

      <AnimatePresence>
        {toggleDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 z-50 mt-1 origin-top-right rounded-sm border border-gray-200 bg-white shadow-lg"
          >
            {showSearchInput && (
              <div className="relative border-b border-gray-200 p-2">
                <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center pl-1">
                  <FaSearch className="h-3.5 w-3.5 text-gray-400" />
                </div>
                <TextInput
                  type="text"
                  name="search"
                  value={inputText}
                  className="h-9 w-full rounded-sm border-gray-300 pl-9 pr-8 text-sm text-gray-800 placeholder-gray-400 focus:border-gray-400 focus:ring-1 focus:ring-gray-400"
                  placeholder="Search..."
                  onChange={(event: ChangeEvent) => {
                    const inputValue: string = (event.target as HTMLInputElement).value;
                    setInputText(inputValue);
                    const filtered: string[] = filter(
                      dropdownItems,
                      (item: string) => item.toLowerCase().includes(inputValue.toLowerCase())
                    );
                    setDropdownItems(filtered);
                    if (!inputValue) {
                      setDropdownItems(values);
                    }
                  }}
                />
                {inputText && (
                  <button
                    className="absolute inset-y-0 right-3 flex items-center"
                    onClick={() => {
                      setInputText('');
                      setDropdownItems(values);
                    }}
                  >
                    <FaTimes className="h-3.5 w-3.5 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            )}
            <div 
              className={`${dropdownClassNames}`}
              style={{ maxHeight, overflowY: 'auto' }}
            >
              <ul className="py-1 text-sm text-gray-800">
                {children ? (
                  children
                ) : (
                  dropdownItems.map((value: string) => (
                    <li
                      key={uuidv4()}
                      onClick={onHandleSelect}
                      className="px-4 py-2.5 hover:bg-gray-100 hover:text-green-500 cursor-pointer"
                    >
                      {value}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dropdown;