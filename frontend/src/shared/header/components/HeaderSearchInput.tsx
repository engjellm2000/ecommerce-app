import { ChangeEvent, FC, FormEvent, useState, useRef, useEffect } from 'react';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { createSearchParams, NavigateFunction, useNavigate } from 'react-router-dom';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';

const SUGGESTED_SEARCHES = [
  'Dizajn logo',
  'Zhvillim website',
  'Përkthim',
  'Marketing dixhital',
  'Shkrim përmbajtje',
  'Redaktim video',
  'Konsulencë biznesi',
  'Fotografi',
  'Programim & Teknologji'
];

const HeaderSearchInput: FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
  const navigate: NavigateFunction = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const navigateToSearchPage = (query?: string): void => {
    const searchQuery = query || searchTerm.trim();
    if (searchQuery) {
      const url = `/gigs/search?${createSearchParams({ query: searchQuery })}`;
      navigate(url);
      setShowSuggestions(false);
      setIsInputFocused(false);
      inputRef.current?.blur();
    }
  };

  const handleInputChange = (event: ChangeEvent): void => {
    const value = (event.target as HTMLInputElement).value;
    setSearchTerm(value);
    
    if (value.trim()) {
      const filtered = SUGGESTED_SEARCHES.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setFilteredSuggestions(SUGGESTED_SEARCHES);
      setShowSuggestions(isInputFocused);
    }
  };

  const handleInputFocus = (): void => {
    setIsInputFocused(true);
    if (!searchTerm.trim()) {
      setFilteredSuggestions(SUGGESTED_SEARCHES);
    }
    setShowSuggestions(true);
  };

  const handleInputBlur = (): void => {
    setTimeout(() => {
      setIsInputFocused(false);
      setShowSuggestions(false);
    }, 200);
  };

  const clearSearch = (): void => {
    setSearchTerm('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (suggestion: string): void => {
    setSearchTerm(suggestion);
    navigateToSearchPage(suggestion);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setIsInputFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      <form
        className="flex w-full"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          navigateToSearchPage();
        }}
      >
        <div className="relative flex w-full h-14">
          {/* Search Input Container */}
          <div className={`
            flex w-full items-center rounded-l-full border-2 transition-all duration-200 ease-in-out
            ${isInputFocused || showSuggestions 
              ? 'border-green-400 shadow-lg' 
              : 'border-gray-300 hover:border-gray-400'
            }
            bg-white
          `}>
            <div className="flex-1 relative">
              <TextInput
                ref={inputRef}
                type="text"
                name="search"
                value={searchTerm}
                placeholder="Çfarë shërbimi po kërkoni sot?"
                className="w-full rounded-l-full px-5 py-3 text-base text-gray-800 placeholder-gray-400 bg-transparent border-none focus:outline-none focus:ring-0"
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                autoComplete="off"
              />
              
              {/* Clear button */}
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Pastro kërkimin"
                >
                  <FaTimes className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Search Button */}
          <Button
            type="submit"
            className={`
              rounded-r-full px-6 py-3 text-white font-medium transition-all duration-200 ease-in-out
              flex items-center justify-center h-full
              ${isInputFocused || showSuggestions
                ? 'bg-green-500 hover:bg-green-600 shadow-lg'
                : 'bg-green-400 hover:bg-green-500'
              }
              focus:outline-none focus:ring-2 focus:ring-green-200
            `}
            label={<FaSearch className="h-5 w-5" />}
            onClick={() => navigateToSearchPage()}
            aria-label="Kërko"
          />
        </div>
      </form>

      {/* Search Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl max-h-80 overflow-y-auto">
          {filteredSuggestions.length > 0 ? (
            <>
              {!searchTerm && (
                <div className="px-4 py-3 text-sm font-medium text-gray-500 bg-gray-50 border-b">
                  Kërkime të popullarizuara
                </div>
              )}
              {filteredSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full px-5 py-3 text-left text-base text-gray-800 hover:bg-green-50 hover:text-green-600 transition-colors duration-150 flex items-center gap-3 group"
                >
                  <FaSearch className="h-4 w-4 text-gray-400 group-hover:text-green-500" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </>
          ) : searchTerm ? (
            <div className="px-4 py-4 text-base text-gray-500 text-center">
              Asnjë sugjerim për "{searchTerm}"
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default HeaderSearchInput;