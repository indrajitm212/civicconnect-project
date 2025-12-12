import { db } from '../firebase/config';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp,
  updateDoc
} from 'firebase/firestore';

export interface Notification {
  id: string;
  userId: string;
  type: 'report_status' | 'comment' | 'like' | 'assignment' | 'system' | 'new_report';
  title: string;
  message: string;
  reportId?: string;
  read: boolean;
  createdAt: any;
}

// Create a new notification
export const createNotification = async (notificationData: Omit<Notification, 'id' | 'createdAt'>) => {
  try {
    console.log('📬 Creating notification:', notificationData);
    const notificationRef = doc(collection(db, 'notifications'));
    const notification = {
      id: notificationRef.id,
      ...notificationData,
      createdAt: Timestamp.now()
    };

    await setDoc(notificationRef, notification);
    console.log('✅ Notification saved to Firestore:', notification.id);
    return { success: true, notification };
  } catch (error: any) {
    console.error('❌ Error creating notification:', error);
    return { success: false, error: error.message };
  }
};

// Get all notifications for a user
export const getUserNotifications = async (userId: string, limitCount: number = 50) => {
  try {
    console.log('📥 Fetching notifications for userId:', userId);
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    console.log('📦 Query returned', querySnapshot.size, 'notifications');
    const notifications = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log('✅ Processed notifications:', notifications);
    return { success: true, notifications };
  } catch (error: any) {
    console.error('❌ Error getting notifications:', error);
    return { success: false, error: error.message, notifications: [] };
  }
};

// Get unread notification count
export const getUnreadCount = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    return { success: true, count: querySnapshot.size };
  } catch (error: any) {
    console.error('Error getting unread count:', error);
    return { success: false, error: error.message, count: 0 };
  }
};

// Mark notification as read
export const markAsRead = async (notificationId: string) => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true
    });
    return { success: true };
  } catch (error: any) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

// Mark all notifications as read for a user
export const markAllAsRead = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    const updatePromises = querySnapshot.docs.map(doc => 
      updateDoc(doc.ref, { read: true })
    );
    
    await Promise.all(updatePromises);
    return { success: true };
  } catch (error: any) {
    console.error('Error marking all as read:', error);
    return { success: false, error: error.message };
  }
};

// Create notification when report status changes
export const notifyReportStatusChange = async (
  userId: string, 
  reportId: string, 
  oldStatus: string, 
  newStatus: string,
  reportDescription: string
) => {
  const statusMessages: { [key: string]: string } = {
    pending: 'Your report is pending review',
    progress: 'Your report is being worked on',
    resolved: 'Your report has been resolved'
  };

  return createNotification({
    userId,
    type: 'report_status',
    title: 'Report Status Updated',
    message: `${reportDescription.slice(0, 50)}... - ${statusMessages[newStatus]}`,
    reportId,
    read: false
  });
};

// Create notification when someone comments on a report
export const notifyNewComment = async (
  userId: string,
  reportId: string,
  commenterName: string,
  reportDescription: string
) => {
  return createNotification({
    userId,
    type: 'comment',
    title: 'New Comment',
    message: `${commenterName} commented on your report: ${reportDescription.slice(0, 50)}...`,
    reportId,
    read: false
  });
};

// Create notification when someone likes a report
export const notifyNewLike = async (
  userId: string,
  reportId: string,
  likerName: string,
  reportDescription: string
) => {
  return createNotification({
    userId,
    type: 'like',
    title: 'New Like',
    message: `${likerName} liked your report: ${reportDescription.slice(0, 50)}...`,
    reportId,
    read: false
  });
};

// Create notification when a team is assigned to a report
export const notifyTeamAssignment = async (
  userId: string,
  reportId: string,
  teamName: string,
  reportDescription: string
) => {
  console.log('📬 Creating team assignment notification for user:', userId);
  return createNotification({
    userId,
    type: 'assignment',
    title: 'Team Assigned to Your Report',
    message: `${teamName} has been assigned to handle your report: ${reportDescription.slice(0, 50)}...`,
    reportId,
    read: false
  });
};

// Create notification when a new report is created (notify authorities)
export const notifyNewReport = async (
  reportId: string,
  reporterName: string,
  category: string,
  location: string,
  description: string
) => {
  try {
    // Get all authority users from the users collection
    const usersQuery = query(
      collection(db, 'users'),
      where('userType', '==', 'authority')
    );
    const usersSnapshot = await getDocs(usersQuery);
    
    // Create notification for each authority user
    const notificationPromises = usersSnapshot.docs.map(async (userDoc) => {
      return createNotification({
        userId: userDoc.id,
        type: 'new_report',
        title: 'New Report Submitted',
        message: `${reporterName} reported ${category} issue at ${location}: ${description.slice(0, 50)}...`,
        reportId,
        read: false
      });
    });

    await Promise.all(notificationPromises);
    return { success: true, count: notificationPromises.length };
  } catch (error: any) {
    console.error('Error notifying authorities:', error);
    return { success: false, error: error.message };
  }
};
