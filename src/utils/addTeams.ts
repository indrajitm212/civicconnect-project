import { createTeam } from '../services/teamService';

// Function to add 10 valid teams to the database
export const addInitialTeams = async () => {
  const teams = [
    {
      name: 'Public Works Maintenance',
      department: 'Public Works',
      description: 'Responsible for road maintenance, pothole repairs, and street infrastructure'
    },
    {
      name: 'Water & Sanitation Unit',
      department: 'Public Works',
      description: 'Handles water supply issues, drainage problems, and sanitation services'
    },
    {
      name: 'Street Lighting Division',
      department: 'Public Works',
      description: 'Manages street light installations, repairs, and electrical infrastructure'
    },
    {
      name: 'Traffic Management Team',
      department: 'Transportation',
      description: 'Oversees traffic signals, road signs, and traffic flow optimization'
    },
    {
      name: 'Public Transit Operations',
      department: 'Transportation',
      description: 'Manages public transportation services, bus routes, and schedules'
    },
    {
      name: 'Community Safety Patrol',
      department: 'Public Safety',
      description: 'Handles public safety concerns, emergency response, and community protection'
    },
    {
      name: 'Fire & Rescue Services',
      department: 'Public Safety',
      description: 'Emergency fire response, rescue operations, and fire prevention services'
    },
    {
      name: 'Parks & Recreation Team',
      department: 'Environment',
      description: 'Maintains public parks, recreational facilities, and green spaces'
    },
    {
      name: 'Waste Management Unit',
      department: 'Environment',
      description: 'Manages garbage collection, recycling programs, and waste disposal'
    },
    {
      name: 'Building & Housing Inspection',
      department: 'Housing',
      description: 'Conducts building inspections, housing quality checks, and safety compliance'
    }
  ];

  console.log('Starting to add teams to database...');
  
  const results = [];
  for (const team of teams) {
    try {
      const result = await createTeam(team);
      if (result.success) {
        console.log(`✅ Added team: ${team.name}`);
        results.push({ success: true, team: team.name });
      } else {
        console.error(`❌ Failed to add team: ${team.name}`);
        results.push({ success: false, team: team.name });
      }
    } catch (error) {
      console.error(`❌ Error adding team ${team.name}:`, error);
      results.push({ success: false, team: team.name, error });
    }
  }

  console.log('\n=== Team Addition Summary ===');
  const successful = results.filter(r => r.success).length;
  console.log(`Successfully added: ${successful}/${teams.length} teams`);
  
  return results;
};
