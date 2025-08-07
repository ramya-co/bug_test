import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import { TrophyIcon, StarIcon, ClockIcon } from '@heroicons/react/24/outline';

interface LeaderboardEntry {
  rank: number;
  username: string;
  bugs_found: number;
  total_points: number;
  latest_discovery: string;
  bug_breakdown: Record<string, number>;
}

const Leaderboard: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadLeaderboard();
    // Refresh leaderboard every 10 seconds
    const interval = setInterval(loadLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadLeaderboard = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getLeaderboard();
      setLeaderboard(data);
    } catch (error) {
      setError('Failed to load leaderboard');
      console.error('Error loading leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getBugCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      xss: 'bg-red-100 text-red-800',
      sqli: 'bg-orange-100 text-orange-800',
      idor: 'bg-yellow-100 text-yellow-800',
      access_control: 'bg-purple-100 text-purple-800',
      info_disclosure: 'bg-blue-100 text-blue-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getBugCategoryName = (category: string) => {
    const names: Record<string, string> = {
      xss: 'XSS',
      sqli: 'SQL Injection',
      idor: 'IDOR',
      access_control: 'Access Control',
      info_disclosure: 'Info Disclosure',
    };
    return names[category] || category;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Bug Bounty Leaderboard</h1>
        <p className="text-gray-600">
          Real-time rankings of security researchers who have discovered vulnerabilities.
        </p>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {leaderboard.length === 0 ? (
        <div className="text-center py-12">
          <TrophyIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No discoveries yet</h3>
          <p className="text-gray-500">Be the first to find a bug and claim the top spot!</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Top Bug Hunters</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {leaderboard.map((entry, index) => (
              <div
                key={entry.username}
                className={`px-6 py-4 hover:bg-gray-50 transition-colors duration-200 ${
                  user?.username === entry.username ? 'bg-primary-50 border-l-4 border-primary-500' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 font-semibold">
                      {entry.rank}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {entry.username}
                        </h3>
                        {user?.username === entry.username && (
                          <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                            You
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-1">
                        <div className="flex items-center space-x-1">
                          <StarIcon className="h-4 w-4 text-yellow-400" />
                          <span className="text-sm text-gray-600">
                            {entry.bugs_found} bugs found
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <TrophyIcon className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm font-medium text-gray-900">
                            {entry.total_points} points
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <ClockIcon className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-500">
                            {formatDate(entry.latest_discovery)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bug Breakdown */}
                {Object.keys(entry.bug_breakdown).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Object.entries(entry.bug_breakdown).map(([category, count]) => (
                      <span
                        key={category}
                        className={`text-xs px-2 py-1 rounded-full ${getBugCategoryColor(category)}`}
                      >
                        {getBugCategoryName(category)}: {count}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bug Categories Legend */}
      <div className="mt-8 bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Bug Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span className="text-sm text-gray-700">XSS (Cross-Site Scripting)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
            <span className="text-sm text-gray-700">SQL Injection</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
            <span className="text-sm text-gray-700">IDOR (Insecure Direct Object Reference)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
            <span className="text-sm text-gray-700">Broken Access Control</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
            <span className="text-sm text-gray-700">Information Disclosure</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard; 