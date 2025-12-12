import { createNotification } from '../services/notificationService';

// Test function to create sample notifications for the current user
export const createTestNotifications = async (userId: string) => {
  console.log('🧪 Creating test notifications for userId:', userId);
  
  const testNotifications = [
    {
      userId,
      type: 'report_status' as const,
      title: 'Report Status Updated',
      message: 'Your report about broken streetlight has been resolved',
      reportId: 'test-report-1',
      read: false
    },
    {
      userId,
      type: 'assignment' as const,
      title: 'Team Assigned to Your Report',
      message: 'Public Works Maintenance has been assigned to handle your report',
      reportId: 'test-report-2',
      read: false
    },
    {
      userId,
      type: 'comment' as const,
      title: 'New Comment',
      message: 'John Doe commented on your report: This will be fixed soon',
      reportId: 'test-report-3',
      read: false
    }
  ];

  const results = [];
  
  for (const notif of testNotifications) {
    try {
      const result = await createNotification(notif);
      if (result.success) {
        console.log('✅ Created notification:', notif.title);
        results.push({ success: true, title: notif.title });
      } else {
        console.error('❌ Failed to create notification:', notif.title, result.error);
        results.push({ success: false, title: notif.title, error: result.error });
      }
    } catch (error) {
      console.error('❌ Error creating notification:', notif.title, error);
      results.push({ success: false, title: notif.title, error });
    }
  }

  const successCount = results.filter(r => r.success).length;
  console.log(`\n✅ Created ${successCount}/${testNotifications.length} test notifications`);
  
  return { success: true, results, count: successCount };
};
