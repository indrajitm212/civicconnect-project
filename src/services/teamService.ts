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
  Timestamp 
} from 'firebase/firestore';

export interface Team {
  id: string;
  name: string;
  department: string;
  description?: string;
  status: 'active' | 'inactive';
  memberCount?: number;
  assignedReports?: number;
  completedReports?: number;
  createdAt: any;
  updatedAt: any;
}

// Create a new team
export const createTeam = async (teamData: {
  name: string;
  department: string;
  description?: string;
}) => {
  try {
    const teamRef = doc(collection(db, 'teams'));
    const team: Team = {
      id: teamRef.id,
      name: teamData.name,
      department: teamData.department,
      description: teamData.description || '',
      status: 'active',
      memberCount: 0,
      assignedReports: 0,
      completedReports: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    await setDoc(teamRef, team);
    return { success: true, team };
  } catch (error: any) {
    console.error('Error creating team:', error);
    return { success: false, error: error.message };
  }
};

// Get all teams
export const getAllTeams = async () => {
  try {
    const q = query(
      collection(db, 'teams'),
      orderBy('name', 'asc')
    );
    const querySnapshot = await getDocs(q);
    const teams = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, teams };
  } catch (error: any) {
    console.error('Error getting teams:', error);
    return { success: false, error: error.message, teams: [] };
  }
};

// Get active teams only
export const getActiveTeams = async () => {
  try {
    const result = await getAllTeams();
    if (result.success && result.teams) {
      const activeTeams = result.teams.filter((team: any) => team.status === 'active');
      return { success: true, teams: activeTeams };
    }
    return result;
  } catch (error: any) {
    console.error('Error getting active teams:', error);
    return { success: false, error: error.message, teams: [] };
  }
};

// Get single team
export const getTeam = async (teamId: string) => {
  try {
    const teamDoc = await getDoc(doc(db, 'teams', teamId));
    if (teamDoc.exists()) {
      return { success: true, team: { id: teamDoc.id, ...teamDoc.data() } };
    }
    return { success: false, error: 'Team not found' };
  } catch (error: any) {
    console.error('Error getting team:', error);
    return { success: false, error: error.message };
  }
};

// Update team
export const updateTeam = async (teamId: string, updates: Partial<Team>) => {
  try {
    await updateDoc(doc(db, 'teams', teamId), {
      ...updates,
      updatedAt: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    console.error('Error updating team:', error);
    return { success: false, error: error.message };
  }
};

// Delete team
export const deleteTeam = async (teamId: string) => {
  try {
    await deleteDoc(doc(db, 'teams', teamId));
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting team:', error);
    return { success: false, error: error.message };
  }
};

// Initialize default teams (run once to populate database)
export const initializeDefaultTeams = async () => {
  try {
    const defaultTeams = [
      { name: 'Road Maintenance Team', department: 'Public Works', description: 'Handles road repairs, potholes, and street maintenance' },
      { name: 'Sanitation Team A', department: 'Sanitation', description: 'Waste management and garbage collection for Zone A' },
      { name: 'Sanitation Team B', department: 'Sanitation', description: 'Waste management and garbage collection for Zone B' },
      { name: 'Water Department', department: 'Utilities', description: 'Water supply, leaks, and water quality issues' },
      { name: 'Electrical Services', department: 'Utilities', description: 'Street lights, power issues, and electrical infrastructure' },
      { name: 'Parks & Recreation', department: 'Community Services', description: 'Park maintenance, recreation facilities, and green spaces' },
      { name: 'Building Inspection', department: 'Planning & Development', description: 'Building code enforcement and safety inspections' },
      { name: 'Emergency Services', department: 'Public Safety', description: 'Urgent civic issues requiring immediate attention' }
    ];

    const results = await Promise.all(
      defaultTeams.map(team => createTeam(team))
    );

    const successCount = results.filter(r => r.success).length;
    console.log(`✅ Initialized ${successCount} teams in database`);
    
    return { success: true, count: successCount };
  } catch (error: any) {
    console.error('Error initializing teams:', error);
    return { success: false, error: error.message };
  }
};
