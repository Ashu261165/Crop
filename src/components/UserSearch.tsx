import { useState, useEffect, useRef } from 'react';
import { searchUsers, User } from '../utils/api';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Search, Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface UserSearchProps {
  onUserSelect: (userId: string) => void;
}

export function UserSearch({ onUserSelect }: UserSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Click outside handler
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      if (query.trim().length >= 2) {
        performSearch();
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = async () => {
    setIsSearching(true);
    try {
      const users = await searchUsers(query);
      setResults(users);
      setShowResults(true);
    } catch (error: any) {
      console.error('Error searching users:', error);
      toast.error(error.message || 'Failed to search users');
    } finally {
      setIsSearching(false);
    }
  };

  const handleUserClick = (userId: string) => {
    setQuery('');
    setResults([]);
    setShowResults(false);
    onUserSelect(userId);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'farmer':
        return 'bg-green-500';
      case 'driver':
        return 'bg-blue-500';
      case 'technician':
        return 'bg-orange-500';
      case 'warehouse_manager':
        return 'bg-purple-500';
      case 'admin':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="relative" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) {
              setShowResults(true);
            }
          }}
          className="pl-10 pr-10 w-80"
        />
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-gray-400" />
        )}
      </div>

      {/* Search Results Dropdown */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-white border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          <div className="p-2">
            <p className="text-xs text-gray-500 px-2 py-1">
              {results.length} {results.length === 1 ? 'result' : 'results'} found
            </p>
          </div>
          <div className="divide-y">
            {results.map((user) => (
              <button
                key={user.id}
                onClick={() => handleUserClick(user.id)}
                className="w-full px-4 py-3 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900 truncate">{user.fullName}</p>
                      <Badge className={`${getRoleBadgeColor(user.role)} text-xs`}>
                        {user.role}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{user.email}</p>
                    <p className="text-xs text-gray-500">{user.phoneNumber}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {showResults && query.trim().length >= 2 && results.length === 0 && !isSearching && (
        <div className="absolute top-full mt-2 w-full bg-white border rounded-lg shadow-lg z-50 p-4">
          <p className="text-sm text-gray-500 text-center">No users found matching "{query}"</p>
        </div>
      )}
    </div>
  );
}
