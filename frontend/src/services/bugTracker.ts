import apiService from './api';

export interface BugReport {
  id: number;
  name: string;
  category: string;
  severity: string;
  points: number;
  description: string;
  trigger_condition: string;
}

export interface BugDetectionResult {
  bugFound: boolean;
  bugName?: string;
  points?: number;
  message?: string;
}

class BugTrackerService {
  private discoveredBugs: Set<string> = new Set();
  private bugDetectionCallbacks: ((result: BugDetectionResult) => void)[] = [];

  constructor() {
    this.initializeBugDetection();
  }

  private initializeBugDetection() {
    // XSS Detection - Listen for script execution
    window.addEventListener('error', (event) => {
      if (event.message.includes('XSS-Bug') || event.message.includes('alert')) {
        this.detectXSSBug();
      }
    });

    // Monitor for unauthorized download attempts
    this.monitorDownloadAttempts();

    // Monitor for SQL injection attempts
    this.monitorSearchAttempts();

    // Monitor for debug endpoint access
    this.monitorDebugAccess();

    // Monitor for review deletion (broken access control)
    this.monitorReviewDeletion();
  }

  private async detectXSSBug() {
    if (this.discoveredBugs.has('xss_review_vulnerability')) return;

    try {
      await apiService.reportBug(1, 'XSS detected in review content');
      this.discoveredBugs.add('xss_review_vulnerability');
      this.notifyBugFound({
        bugFound: true,
        bugName: 'XSS in Product Reviews',
        points: 15,
        message: '🎉 Bug Found! You discovered XSS in Product Reviews'
      });
    } catch (error) {
      console.error('Error reporting XSS bug:', error);
    }
  }

  private async detectIDORBug(productId: number) {
    if (this.discoveredBugs.has('insecure_direct_object_reference')) return;

    try {
      await apiService.reportBug(2, `Unauthorized download attempt for product ${productId}`);
      this.discoveredBugs.add('insecure_direct_object_reference');
      this.notifyBugFound({
        bugFound: true,
        bugName: 'Insecure Direct Object Reference',
        points: 12,
        message: '🎉 Bug Found! You discovered Insecure Direct Object Reference'
      });
    } catch (error) {
      console.error('Error reporting IDOR bug:', error);
    }
  }

  private async detectSQLInjectionBug(query: string) {
    if (this.discoveredBugs.has('sql_injection_vulnerability')) return;

    try {
      await apiService.reportBug(3, `SQL injection attempt: ${query}`);
      this.discoveredBugs.add('sql_injection_vulnerability');
      this.notifyBugFound({
        bugFound: true,
        bugName: 'SQL Injection in Search',
        points: 20,
        message: '🎉 Bug Found! You discovered SQL Injection in Search'
      });
    } catch (error) {
      console.error('Error reporting SQL injection bug:', error);
    }
  }

  private async detectBrokenAccessControlBug() {
    if (this.discoveredBugs.has('broken_access_control')) return;

    try {
      await apiService.reportBug(4, 'Cross-user review deletion attempt');
      this.discoveredBugs.add('broken_access_control');
      this.notifyBugFound({
        bugFound: true,
        bugName: 'Broken Access Control',
        points: 10,
        message: '🎉 Bug Found! You discovered Broken Access Control'
      });
    } catch (error) {
      console.error('Error reporting broken access control bug:', error);
    }
  }

  private async detectInformationDisclosureBug() {
    if (this.discoveredBugs.has('information_disclosure')) return;

    try {
      await apiService.reportBug(5, 'Debug endpoint accessed');
      this.discoveredBugs.add('information_disclosure');
      this.notifyBugFound({
        bugFound: true,
        bugName: 'Information Disclosure',
        points: 8,
        message: '🎉 Bug Found! You discovered Information Disclosure'
      });
    } catch (error) {
      console.error('Error reporting information disclosure bug:', error);
    }
  }

  private monitorDownloadAttempts() {
    // Override the download function to detect unauthorized access
    const originalDownload = apiService.downloadProduct;
    apiService.downloadProduct = async (productId: number) => {
      try {
        const result = await originalDownload.call(apiService, productId);
        // If download succeeds without purchase verification, it's an IDOR bug
        this.detectIDORBug(productId);
        return result;
      } catch (error) {
        throw error;
      }
    };
  }

  private monitorSearchAttempts() {
    // Override the search function to detect SQL injection
    const originalSearch = apiService.searchProducts;
    apiService.searchProducts = async (query: string) => {
      // Check for SQL injection patterns
      const sqlPatterns = [
        /'.*(?:DROP|DELETE|INSERT|UPDATE|SELECT|UNION|OR|AND)\s/i,
        /'.*--/i,
        /'.*\/\*.*\*\//i,
        /'.*;.*/i,
        /'.*OR\s+'1'='1/i,
        /'.*OR\s+1=1/i,
      ];

      for (const pattern of sqlPatterns) {
        if (pattern.test(query)) {
          this.detectSQLInjectionBug(query);
          break;
        }
      }

      return await originalSearch.call(apiService, query);
    };
  }

  private monitorDebugAccess() {
    // Override the debug function to detect information disclosure
    const originalDebug = apiService.getDebugInfo;
    apiService.getDebugInfo = async () => {
      const result = await originalDebug.call(apiService);
      this.detectInformationDisclosureBug();
      return result;
    };
  }

  private monitorReviewDeletion() {
    // Override the delete review function to detect broken access control
    const originalDeleteReview = apiService.deleteReview;
    apiService.deleteReview = async (reviewId: number) => {
      try {
        const result = await originalDeleteReview.call(apiService, reviewId);
        // If deletion succeeds, it might be broken access control
        // We'll assume it's broken access control for the demo
        this.detectBrokenAccessControlBug();
        return result;
      } catch (error) {
        throw error;
      }
    };
  }

  public onBugFound(callback: (result: BugDetectionResult) => void) {
    this.bugDetectionCallbacks.push(callback);
  }

  private notifyBugFound(result: BugDetectionResult) {
    this.bugDetectionCallbacks.forEach(callback => callback(result));
  }

  public async reportBrokenAccessControl() {
    await this.detectBrokenAccessControlBug();
  }

  public getDiscoveredBugs(): string[] {
    return Array.from(this.discoveredBugs);
  }

  public hasDiscoveredBug(bugType: string): boolean {
    return this.discoveredBugs.has(bugType);
  }

  public resetDiscoveredBugs() {
    this.discoveredBugs.clear();
  }
}

export const bugTracker = new BugTrackerService();
export default bugTracker; 