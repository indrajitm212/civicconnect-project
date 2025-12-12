import { db } from '../firebase/config';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { 
  notifyReportStatusChange, 
  notifyNewComment, 
  notifyNewLike,
  notifyNewReport,
  createNotification 
} from './notificationService';

export interface ReportData {
  userId: string;
  userName: string;
  userEmail: string;
  category: string;
  description: string;
  location: string;
  priority: string;
  imageUrls?: string[];
  status?: string;
}

export interface CommentData {
  userId: string;
  userName: string;
  text: string;
  timestamp: string;
}

// Create a new report
export const createReport = async (reportData: ReportData) => {
  try {
    const reportRef = doc(collection(db, 'reports'));
    const report = {
      id: reportRef.id,
      userId: reportData.userId,
      userName: reportData.userName,
      userEmail: reportData.userEmail,
      category: reportData.category,
      description: reportData.description,
      location: reportData.location,
      priority: reportData.priority,
      imageUrls: reportData.imageUrls || [],
      status: reportData.status || 'pending',
      likes: 0,
      likedBy: [],
      comments: [],
      shares: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    await setDoc(reportRef, report);
    
    // Award points for creating a report (5 points)
    const { addCommunityPoints } = await import('./userService');
    addCommunityPoints(reportData.userId, 5, 'Created a report').catch(error => {
      console.error('Error awarding points for report creation:', error);
    });
    
    // Create notifications asynchronously (don't block report creation)
    Promise.all([
      // Notify all authority users about the new report
      notifyNewReport(
        report.id,
        reportData.userName,
        reportData.category,
        reportData.location,
        reportData.description
      ),
      // Notify the reporter that their report was submitted successfully
      createNotification({
        userId: reportData.userId,
        type: 'system',
        title: 'Report Submitted',
        message: `Your ${reportData.category} report at ${reportData.location} has been submitted successfully and is pending review.`,
        reportId: report.id,
        read: false
      })
    ]).catch(error => {
      console.error('Error creating notifications:', error);
      // Continue even if notification fails - report was still created
    });
    
    return { success: true, report };
  } catch (error: any) {
    console.error('Error creating report:', error);
    return { success: false, error: error.message };
  }
};

// Get all reports
export const getAllReports = async (limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'reports'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const reports = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, reports };
  } catch (error: any) {
    console.error('Error getting reports:', error);
    return { success: false, error: error.message, reports: [] };
  }
};

// Get reports by user
export const getUserReports = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'reports'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const reports = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, reports };
  } catch (error: any) {
    console.error('Error getting user reports:', error);
    return { success: false, error: error.message, reports: [] };
  }
};

// Get single report
export const getReport = async (reportId: string) => {
  try {
    const reportDoc = await getDoc(doc(db, 'reports', reportId));
    if (reportDoc.exists()) {
      return { success: true, report: { id: reportDoc.id, ...reportDoc.data() } };
    }
    return { success: false, error: 'Report not found' };
  } catch (error: any) {
    console.error('Error getting report:', error);
    return { success: false, error: error.message };
  }
};

// Update report
export const updateReport = async (reportId: string, updates: any) => {
  try {
    // Get the report first to access userId and description
    const reportRef = doc(db, 'reports', reportId);
    const reportDoc = await getDoc(reportRef);
    
    if (!reportDoc.exists()) {
      return { success: false, error: 'Report not found' };
    }
    
    const report = reportDoc.data();
    
    // Clean the updates object - remove undefined values
    const cleanUpdates: any = {};
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        cleanUpdates[key] = updates[key];
      }
    });
    
    // Add timestamp
    cleanUpdates.updatedAt = Timestamp.now();
    
    console.log('📝 Updating report in Firestore:', reportId, cleanUpdates);
    
    // Update the report
    await updateDoc(reportRef, cleanUpdates);
    
    // Create notification if a team was assigned
    if (cleanUpdates.assignedTeam && report.userId) {
      try {
        console.log('Team assigned, creating notification...');
        const { notifyTeamAssignment } = await import('./notificationService');
        const notifResult = await notifyTeamAssignment(
          report.userId,
          reportId,
          cleanUpdates.assignedTeam,
          report.description || 'your report'
        );
        if (notifResult.success) {
          console.log('✅ Team assignment notification created');
        } else {
          console.error('❌ Failed to create notification:', notifResult.error);
        }
      } catch (notifError) {
        console.error('Error creating team assignment notification:', notifError);
        // Continue even if notification fails
      }
    }
    
    return { success: true };
  } catch (error: any) {
    console.error('Error updating report:', error);
    return { success: false, error: error.message };
  }
};

// Delete report
export const deleteReport = async (reportId: string) => {
  try {
    await deleteDoc(doc(db, 'reports', reportId));
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting report:', error);
    return { success: false, error: error.message };
  }
};

// Like report
export const likeReport = async (reportId: string, userId: string, userName?: string) => {
  try {
    const reportRef = doc(db, 'reports', reportId);
    const reportDoc = await getDoc(reportRef);
    
    if (reportDoc.exists()) {
      const report = reportDoc.data();
      const likedBy = report.likedBy || [];
      
      if (!likedBy.includes(userId)) {
        await updateDoc(reportRef, {
          likes: (report.likes || 0) + 1,
          likedBy: [...likedBy, userId],
          updatedAt: Timestamp.now()
        });
        
        // Create notification for the report owner (only if not liking own post)
        if (report.userId !== userId) {
          try {
            await notifyNewLike(
              report.userId, 
              reportId, 
              userName || 'Someone', 
              report.description || 'your report'
            );
          } catch (notifError) {
            console.error('Error creating like notification:', notifError);
            // Continue even if notification fails
          }
        }
        
        return { success: true, liked: true };
      } else {
        // Unlike
        await updateDoc(reportRef, {
          likes: Math.max(0, (report.likes || 0) - 1),
          likedBy: likedBy.filter((id: string) => id !== userId),
          updatedAt: Timestamp.now()
        });
        return { success: true, liked: false };
      }
    }
    return { success: false, error: 'Report not found' };
  } catch (error: any) {
    console.error('Error liking report:', error);
    return { success: false, error: error.message };
  }
};

// Add comment to report
export const addComment = async (reportId: string, commentData: CommentData) => {
  try {
    const reportRef = doc(db, 'reports', reportId);
    const reportDoc = await getDoc(reportRef);
    
    if (reportDoc.exists()) {
      const report = reportDoc.data();
      const comments = report.comments || [];
      
      const newComment = {
        id: Date.now().toString(),
        userId: commentData.userId,
        userName: commentData.userName,
        text: commentData.text,
        timestamp: commentData.timestamp,
        createdAt: new Date().toISOString()
      };
      
      await updateDoc(reportRef, {
        comments: [...comments, newComment],
        updatedAt: Timestamp.now()
      });
      
      // Award points for commenting (2 points)
      const { addCommunityPoints } = await import('./userService');
      addCommunityPoints(commentData.userId, 2, 'Added a comment').catch(error => {
        console.error('Error awarding points for comment:', error);
      });
      
      // Create notification for the report owner (only if not commenting on own post)
      if (report.userId !== commentData.userId) {
        try {
          await notifyNewComment(
            report.userId, 
            reportId, 
            commentData.userName, 
            report.description || 'your report'
          );
        } catch (notifError) {
          console.error('Error creating comment notification:', notifError);
          // Continue even if notification fails
        }
      }
      
      return { success: true, comment: newComment };
    }
    return { success: false, error: 'Report not found' };
  } catch (error: any) {
    console.error('Error adding comment:', error);
    return { success: false, error: error.message };
  }
};

// Update report status (for authorities)
export const updateReportStatus = async (reportId: string, status: string, note?: string) => {
  try {
    const reportRef = doc(db, 'reports', reportId);
    const reportDoc = await getDoc(reportRef);
    
    if (!reportDoc.exists()) {
      return { success: false, error: 'Report not found' };
    }
    
    const report = reportDoc.data();
    const updates: any = {
      status,
      updatedAt: Timestamp.now()
    };
    
    if (note) {
      updates.statusNote = note;
      updates.statusUpdatedAt = Timestamp.now();
    }
    
    await updateDoc(reportRef, updates);
    
    // Award bonus points when report is resolved (10 points)
    if (status === 'resolved' && report.status !== 'resolved') {
      const { addCommunityPoints } = await import('./userService');
      addCommunityPoints(report.userId, 10, 'Report resolved').catch(error => {
        console.error('Error awarding points for resolved report:', error);
      });
    }
    
    // Create notification for the report owner
    try {
      console.log('Creating notification for user:', report.userId, 'Status:', status);
      const notifResult = await notifyReportStatusChange(
        report.userId, 
        reportId, 
        report.status || 'pending', // old status
        status, // new status
        report.description || 'your report'
      );
      if (notifResult.success) {
        console.log('✅ Notification created successfully');
      } else {
        console.error('❌ Notification creation failed:', notifResult.error);
      }
    } catch (notifError) {
      console.error('Error creating status change notification:', notifError);
      // Continue even if notification fails
    }
    
    return { success: true };
  } catch (error: any) {
    console.error('Error updating report status:', error);
    return { success: false, error: error.message };
  }
};
