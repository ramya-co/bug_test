import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import bugTracker, { BugDetectionResult } from '../services/bugTracker';

interface BugTrackingContextType {
  discoveredBugs: string[];
  showBugNotification: boolean;
  bugNotification: BugDetectionResult | null;
  reportBrokenAccessControl: () => Promise<void>;
  hasDiscoveredBug: (bugType: string) => boolean;
  resetDiscoveredBugs: () => void;
}

const BugTrackingContext = createContext<BugTrackingContextType | undefined>(undefined);

export const useBugTracking = () => {
  const context = useContext(BugTrackingContext);
  if (context === undefined) {
    throw new Error('useBugTracking must be used within a BugTrackingProvider');
  }
  return context;
};

interface BugTrackingProviderProps {
  children: ReactNode;
}

export const BugTrackingProvider: React.FC<BugTrackingProviderProps> = ({ children }) => {
  const [discoveredBugs, setDiscoveredBugs] = useState<string[]>([]);
  const [showBugNotification, setShowBugNotification] = useState(false);
  const [bugNotification, setBugNotification] = useState<BugDetectionResult | null>(null);

  useEffect(() => {
    // Set up bug detection callback
    bugTracker.onBugFound((result: BugDetectionResult) => {
      setBugNotification(result);
      setShowBugNotification(true);
      
      // Hide notification after 5 seconds
      setTimeout(() => {
        setShowBugNotification(false);
        setBugNotification(null);
      }, 5000);
    });

    // Load discovered bugs from localStorage
    const savedBugs = localStorage.getItem('discoveredBugs');
    if (savedBugs) {
      try {
        const bugs = JSON.parse(savedBugs);
        setDiscoveredBugs(bugs);
        bugs.forEach((bug: string) => {
          bugTracker['discoveredBugs'].add(bug);
        });
      } catch (error) {
        console.error('Error loading discovered bugs:', error);
      }
    }
  }, []);

  const updateDiscoveredBugs = (newBugs: string[]) => {
    setDiscoveredBugs(newBugs);
    localStorage.setItem('discoveredBugs', JSON.stringify(newBugs));
  };

  const reportBrokenAccessControl = async () => {
    await bugTracker.reportBrokenAccessControl();
    const currentBugs = bugTracker.getDiscoveredBugs();
    updateDiscoveredBugs(currentBugs);
  };

  const hasDiscoveredBug = (bugType: string): boolean => {
    return bugTracker.hasDiscoveredBug(bugType);
  };

  const resetDiscoveredBugs = () => {
    bugTracker.resetDiscoveredBugs();
    setDiscoveredBugs([]);
    localStorage.removeItem('discoveredBugs');
  };

  const value: BugTrackingContextType = {
    discoveredBugs,
    showBugNotification,
    bugNotification,
    reportBrokenAccessControl,
    hasDiscoveredBug,
    resetDiscoveredBugs,
  };

  return (
    <BugTrackingContext.Provider value={value}>
      {children}
    </BugTrackingContext.Provider>
  );
}; 