import React from 'react';
import { useBugTracking } from '../contexts/BugTrackingContext';
import { BugAntIcon, XMarkIcon } from '@heroicons/react/24/outline';

const BugFoundPopup: React.FC = () => {
  const { showBugNotification, bugNotification } = useBugTracking();

  if (!showBugNotification || !bugNotification) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 animate-bounce">
      <div className="bg-success-500 text-white p-4 rounded-lg shadow-lg max-w-sm">
        <div className="flex items-start space-x-3">
          <BugAntIcon className="h-6 w-6 text-white flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold mb-1">
              {bugNotification.bugName}
            </h3>
            <p className="text-xs text-success-100 mb-2">
              {bugNotification.message}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs bg-success-600 px-2 py-1 rounded">
                +{bugNotification.points} points
              </span>
              <span className="text-xs text-success-100">
                🎉 Great job!
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BugFoundPopup; 