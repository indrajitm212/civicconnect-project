import { registerUser } from '../services/userService';
import { createReport } from '../services/reportService';

// Sample community members data
const communityMembers = [
  {
    email: 'john.doe@example.com',
    password: 'password123',
    userData: {
      username: 'johndoe',
      displayName: 'John Doe',
      bio: 'Community member passionate about local issues',
      address: '123 Main Street, Downtown',
      phone: '+1 (555) 0101'
    }
  },
  {
    email: 'sarah.smith@example.com',
    password: 'password123',
    userData: {
      username: 'sarahsmith',
      displayName: 'Sarah Smith',
      bio: 'Concerned citizen and neighborhood advocate',
      address: '456 Oak Avenue, Riverside',
      phone: '+1 (555) 0102'
    }
  },
  {
    email: 'mike.johnson@example.com',
    password: 'password123',
    userData: {
      username: 'mikejohnson',
      displayName: 'Mike Johnson',
      bio: 'Local business owner, active community member',
      address: '789 Elm Street, West Side',
      phone: '+1 (555) 0103'
    }
  },
  {
    email: 'emily.brown@example.com',
    password: 'password123',
    userData: {
      username: 'emilybrown',
      displayName: 'Emily Brown',
      bio: 'Teacher and community volunteer',
      address: '321 Pine Road, East District',
      phone: '+1 (555) 0104'
    }
  },
  {
    email: 'david.wilson@example.com',
    password: 'password123',
    userData: {
      username: 'davidwilson',
      displayName: 'David Wilson',
      bio: 'Retired engineer, neighborhood watch coordinator',
      address: '654 Maple Drive, North End',
      phone: '+1 (555) 0105'
    }
  }
];

// Authority user
const authorityUser = {
  email: 'authority@cityauth.gov',
  password: 'authority123',
  userData: {
    username: 'cityauthority',
    displayName: 'City Authority Admin',
    department: 'Public Works',
    employeeId: 'AUTH-001',
    phone: '+1 (555) 9999'
  }
};

// Sample report data
const reportCategories = [
  'Potholes',
  'Street Lights',
  'Garbage Collection',
  'Water Supply',
  'Road Damage',
  'Public Safety',
  'Noise Complaint',
  'Illegal Parking',
  'Traffic Signal',
  'Drainage Issue'
];

const locations = [
  'Main Street & 5th Avenue',
  'Oak Avenue near City Park',
  'Elm Street (opposite Library)',
  'Pine Road & Market Street',
  'Maple Drive near School',
  'River Road Bridge',
  'Downtown Shopping Center',
  'Central Bus Station',
  'City Hall Area',
  'Riverside Park',
  'West Side Plaza',
  'East District Market',
  'North End Community Center',
  'South Gate Intersection',
  'Harbor View Drive'
];

const sampleDescriptions = [
  'Large pothole causing vehicle damage. Urgent repair needed.',
  'Street light not working for over a week. Safety concern at night.',
  'Garbage not collected for 3 days. Creating sanitation issues.',
  'Low water pressure in the entire neighborhood.',
  'Road surface severely cracked and dangerous for vehicles.',
  'Suspicious activity reported in the area. Need patrol.',
  'Loud construction noise late at night disturbing residents.',
  'Vehicles blocking emergency access. Needs immediate action.',
  'Traffic signal malfunctioning causing accidents.',
  'Drainage overflow during rain causing flooding.',
  'Broken pavement creating pedestrian hazard.',
  'Graffiti on public property needs cleaning.',
  'Tree branches blocking road visibility.',
  'Missing road signs at intersection.',
  'Public bench damaged and unsafe to use.'
];

// Function to seed community members
export const seedCommunityMembers = async () => {
  console.log('🌱 Seeding community members...');
  const results = [];

  for (const member of communityMembers) {
    try {
      const result = await registerUser(member.email, member.password, {
        ...member.userData,
        userType: 'citizen'
      });
      
      if (result.success) {
        console.log(`✅ Created member: ${member.userData.displayName}`);
        results.push({ success: true, email: member.email, user: result.user });
      } else {
        console.log(`⚠️ Member already exists or error: ${member.userData.displayName}`);
        results.push({ success: false, email: member.email, error: result.error });
      }
    } catch (error: any) {
      console.error(`❌ Error creating ${member.userData.displayName}:`, error);
      results.push({ success: false, email: member.email, error: error.message });
    }
  }

  return { success: true, results, count: results.filter(r => r.success).length };
};

// Function to seed authority user
export const seedAuthorityUser = async () => {
  console.log('🏛️ Seeding authority user...');
  
  try {
    const result = await registerUser(authorityUser.email, authorityUser.password, {
      ...authorityUser.userData,
      userType: 'authority'
    });
    
    if (result.success) {
      console.log(`✅ Created authority: ${authorityUser.userData.displayName}`);
      return { success: true, user: result.user };
    } else {
      console.log(`⚠️ Authority already exists or error`);
      return { success: false, error: result.error };
    }
  } catch (error: any) {
    console.error(`❌ Error creating authority:`, error);
    return { success: false, error: error.message };
  }
};

// Function to generate random reports
const generateRandomReport = (userId: string, userEmail: string, userName: string, index: number) => {
  const category = reportCategories[Math.floor(Math.random() * reportCategories.length)];
  const location = locations[Math.floor(Math.random() * locations.length)];
  const description = sampleDescriptions[Math.floor(Math.random() * sampleDescriptions.length)];
  const priority = ['low', 'medium', 'high'][Math.floor(Math.random() * 3)];
  
  return {
    userId,
    userName,
    userEmail,
    category,
    description,
    location,
    priority,
    imageUrl: '' // No images for now
  };
};

// Function to seed reports (call this after logging in as each user)
export const seedReports = async (userCredentials: Array<{ email: string, password: string, uid: string, displayName: string }>) => {
  console.log('📝 Seeding reports...');
  const results = [];

  // Create 10 reports per user (50 total for 5 users)
  for (const user of userCredentials) {
    for (let i = 0; i < 10; i++) {
      try {
        const reportData = generateRandomReport(user.uid, user.email, user.displayName, i);
        const result = await createReport(reportData);
        
        if (result.success) {
          console.log(`✅ Created report ${i + 1} for ${user.displayName}`);
          results.push({ success: true, reportId: result.report?.id });
        } else {
          console.error(`❌ Failed to create report for ${user.displayName}:`, result.error);
          results.push({ success: false, error: result.error });
        }
      } catch (error: any) {
        console.error(`❌ Error creating report:`, error);
        results.push({ success: false, error: error.message });
      }
    }
  }

  return { success: true, results, count: results.filter(r => r.success).length };
};

// Function to seed reports with variable count
const seedReportsWithCount = async (reportsPerUser: number, totalLabel: string) => {
  console.log(`📝 Creating ${totalLabel} reports for public feed...\n`);
  const results = [];
  
  // Get existing users' UIDs by their emails
  const { db } = await import('../firebase/config');
  const { collection, query, where, getDocs } = await import('firebase/firestore');
  
  const usersToUse = [];
  
  // Fetch all community member users
  for (const member of communityMembers) {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', member.email));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const userData = snapshot.docs[0].data();
        usersToUse.push({
          uid: userData.uid,
          email: member.email,
          displayName: member.userData.displayName
        });
        console.log(`✓ Found user: ${member.userData.displayName}`);
      }
    } catch (error) {
      console.error(`Error fetching ${member.email}:`, error);
    }
  }
  
  if (usersToUse.length === 0) {
    return { 
      success: false, 
      error: 'No users found. Please seed users first.',
      count: 0 
    };
  }
  
  const totalExpected = usersToUse.length * reportsPerUser;
  console.log(`\nCreating ${reportsPerUser} reports for each of ${usersToUse.length} users (Total: ${totalExpected})...\n`);
  
  // Create reports per user
  for (const user of usersToUse) {
    for (let i = 0; i < reportsPerUser; i++) {
      try {
        const reportData = generateRandomReport(user.uid, user.email, user.displayName, i);
        const result = await createReport(reportData);
        
        if (result.success) {
          console.log(`✅ Created report ${results.length + 1}/50 for ${user.displayName}`);
          results.push({ success: true, reportId: result.report?.id });
        } else {
          console.error(`❌ Failed to create report:`, result.error);
          results.push({ success: false, error: result.error });
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error: any) {
        console.error(`❌ Error:`, error);
        results.push({ success: false, error: error.message });
      }
    }
  }
  
  const successCount = results.filter(r => r.success).length;
  console.log(`\n📊 Created ${successCount}/${totalExpected} reports successfully!`);
  
  return { success: true, count: successCount, results };
};

// Function to seed 50 reports directly
export const seed50Reports = async () => {
  return seedReportsWithCount(10, '50');
};

// Function to seed 100 reports directly
export const seed100Reports = async () => {
  return seedReportsWithCount(20, '100');
};

// Master seed function
export const seedAllData = async () => {
  console.log('🚀 Starting database seeding...\n');
  
  const summary = {
    members: 0,
    authority: 0,
    reports: 0
  };

  // Seed community members
  const membersResult = await seedCommunityMembers();
  summary.members = membersResult.count;
  
  // Seed authority
  const authorityResult = await seedAuthorityUser();
  if (authorityResult.success) summary.authority = 1;
  
  // Seed 100 reports
  console.log('\n📝 Now creating 100 reports...\n');
  const reportsResult = await seed100Reports();
  summary.reports = reportsResult.count;
  
  console.log('\n📊 Seeding Summary:');
  console.log(`✅ Community Members: ${summary.members}/5`);
  console.log(`✅ Authority Users: ${summary.authority}/1`);
  console.log(`✅ Reports Created: ${summary.reports}/100`);
  
  return { success: true, summary };
};

// Function to review 75 posts (assign teams and update status)
export const review75Posts = async () => {
  console.log('🔍 Reviewing 75 posts...\n');
  
  try {
    const { db } = await import('../firebase/config');
    const { collection, getDocs, updateDoc, doc, query, orderBy, limit } = await import('firebase/firestore');
    const { getAllTeams } = await import('../services/teamService');
    
    // Get all teams
    const teamsResult = await getAllTeams();
    if (!teamsResult.success || !teamsResult.teams || teamsResult.teams.length === 0) {
      return { 
        success: false, 
        error: 'No teams found. Please add teams first.' 
      };
    }
    
    const teams = teamsResult.teams;
    console.log(`Found ${teams.length} teams available for assignment\n`);
    
    // Get first 100 reports (to review 75 and leave 25)
    const reportsRef = collection(db, 'reports');
    const q = query(reportsRef, orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return { 
        success: false, 
        error: 'No reports found. Please create reports first.' 
      };
    }
    
    const reports = snapshot.docs;
    const totalReports = reports.length;
    const toReview = Math.min(75, totalReports);
    
    console.log(`Found ${totalReports} reports. Reviewing ${toReview}...\n`);
    
    const statuses = ['in-progress', 'resolved'];
    const results = [];
    
    // Review first 75 posts
    for (let i = 0; i < toReview; i++) {
      const report = reports[i];
      const reportData = report.data();
      
      // Randomly assign a team
      const randomTeam = teams[Math.floor(Math.random() * teams.length)];
      
      // Randomly assign status (70% progress, 30% resolved)
      // Note: Use "progress" not "in-progress" to match the dashboard
      const status = Math.random() < 0.7 ? 'progress' : 'resolved';
      
      try {
        const updateData = {
          assignedTeam: randomTeam.name,
          assignedTeamId: randomTeam.id,
          status: status,
          updatedAt: new Date().toISOString()
        };
        
        await updateDoc(doc(db, 'reports', report.id), updateData);
        
        // Verify the update for the first few reports
        if (i < 3) {
          const { getDoc } = await import('firebase/firestore');
          const verifyDoc = await getDoc(doc(db, 'reports', report.id));
          const verifyData = verifyDoc.data();
          console.log(`🔍 Verification - Report ${i + 1} status after update:`, verifyData?.status);
        }
        
        console.log(`✅ Report ${i + 1}/${toReview}: Assigned to "${randomTeam.name}" - Status: ${status}`);
        results.push({ success: true, reportId: report.id, status });
      } catch (error: any) {
        console.error(`❌ Error updating report ${i + 1}:`, error.message);
        results.push({ success: false, reportId: report.id, error: error.message });
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    const successCount = results.filter(r => r.success).length;
    const inProgressCount = results.filter(r => r.success && r.status === 'progress').length;
    const resolvedCount = results.filter(r => r.success && r.status === 'resolved').length;
    
    // Now get the ACTUAL counts from database for accurate reporting
    const allReportsSnapshot = await getDocs(collection(db, 'reports'));
    let totalInDb = 0;
    let pendingCount = 0;
    let inProgressTotal = 0;
    let resolvedTotal = 0;
    const statusCounts: Record<string, number> = {};
    
    allReportsSnapshot.forEach(doc => {
      totalInDb++;
      const data = doc.data();
      const status = data.status || 'pending';
      
      // Track all status values for debugging
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      
      if (status === 'pending') pendingCount++;
      else if (status === 'progress' || status === 'in-progress') inProgressTotal++; // Handle both variants
      else if (status === 'resolved') resolvedTotal++;
    });
    
    console.log('\n🔍 Debug - All status values found:', statusCounts);
    
    console.log('\n📊 Review Summary:');
    console.log(`✅ Successfully reviewed: ${successCount}/${toReview}`);
    console.log(`\n� Current Database Status:`);
    console.log(`📋 Total Reports: ${totalInDb}`);
    console.log(`⏳ Pending: ${pendingCount}`);
    console.log(`📝 In Progress: ${inProgressTotal}`);
    console.log(`✔️ Resolved: ${resolvedTotal}`);
    
    return { 
      success: true, 
      reviewed: successCount,
      total: totalInDb,
      pending: pendingCount,
      inProgress: inProgressTotal,
      resolved: resolvedTotal
    };
  } catch (error: any) {
    console.error('Error reviewing posts:', error);
    return { success: false, error: error.message };
  }
};

// Function to delete all reports/posts
export const deleteAllReports = async () => {
  console.log('🗑️ Deleting all reports...\n');
  
  try {
    const { db } = await import('../firebase/config');
    const { collection, getDocs, deleteDoc, doc } = await import('firebase/firestore');
    
    const reportsRef = collection(db, 'reports');
    const snapshot = await getDocs(reportsRef);
    
    if (snapshot.empty) {
      console.log('No reports found to delete.');
      return { success: true, count: 0, message: 'No reports to delete' };
    }
    
    console.log(`Found ${snapshot.size} reports to delete...\n`);
    
    let deletedCount = 0;
    const errors = [];
    
    for (const reportDoc of snapshot.docs) {
      try {
        await deleteDoc(doc(db, 'reports', reportDoc.id));
        deletedCount++;
        console.log(`✅ Deleted report ${deletedCount}/${snapshot.size}`);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 50));
      } catch (error: any) {
        console.error(`❌ Error deleting report ${reportDoc.id}:`, error.message);
        errors.push({ id: reportDoc.id, error: error.message });
      }
    }
    
    console.log(`\n📊 Deletion Summary:`);
    console.log(`✅ Successfully deleted: ${deletedCount}/${snapshot.size}`);
    if (errors.length > 0) {
      console.log(`❌ Failed: ${errors.length}`);
    }
    
    return { 
      success: true, 
      count: deletedCount,
      total: snapshot.size,
      errors: errors
    };
  } catch (error: any) {
    console.error('Error deleting reports:', error);
    return { success: false, error: error.message, count: 0 };
  }
};

// Helper to get user credentials for report seeding
export const getUserCredentialsForSeeding = () => {
  return communityMembers.map(m => ({
    email: m.email,
    password: m.password,
    displayName: m.userData.displayName
  }));
};

export { communityMembers, authorityUser };
