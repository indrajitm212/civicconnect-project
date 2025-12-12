import { useState, useEffect } from "react";
import FirebaseStatus from "@/components/FirebaseStatus";
import { useAuth } from "@/contexts/AuthContext";

const TestPage = () => {
  const { currentUser } = useAuth();
  const [count, setCount] = useState(0);
  const [initTeamsStatus, setInitTeamsStatus] = useState<string>("");
  const [addTeamsStatus, setAddTeamsStatus] = useState<string>("");
  const [seedStatus, setSeedStatus] = useState<string>("");
  const [postsStatus, setPostsStatus] = useState<string>("");
  const [reviewStatus, setReviewStatus] = useState<string>("");
  const [deleteStatus, setDeleteStatus] = useState<string>("");

  useEffect(() => {
    if (currentUser?.uid) {
      console.log('👤 Current User ID:', currentUser.uid);
    }
  }, [currentUser]);

  const handleSeedDatabase = async () => {
    try {
      setSeedStatus("🌱 Seeding database with users and data...");
      const { seedAllData } = await import("@/utils/seedDatabase");
      const result = await seedAllData();
      
      if (result.success) {
        setSeedStatus(`✅ Database seeded! Members: ${result.summary.members}, Authority: ${result.summary.authority}, Reports: ${result.summary.reports}`);
      } else {
        setSeedStatus(`⚠️ Partial seeding completed. Check console.`);
      }
    } catch (error: any) {
      setSeedStatus(`❌ Error: ${error.message}`);
      console.error('Seeding error:', error);
    }
  };

  const handleCreate50Posts = async () => {
    try {
      setPostsStatus("📝 Creating 50 posts for public feed...");
      const { seed50Reports } = await import("@/utils/seedDatabase");
      const result = await seed50Reports();
      
      if (result.success && result.count > 0) {
        setPostsStatus(`✅ Successfully created ${result.count}/50 posts!`);
      } else if (result.error) {
        setPostsStatus(`❌ Error: ${result.error}`);
      } else {
        setPostsStatus(`⚠️ Created ${result.count}/50 posts. Check console.`);
      }
    } catch (error: any) {
      setPostsStatus(`❌ Error: ${error.message}`);
      console.error('Post creation error:', error);
    }
  };

  const handleCreate100Posts = async () => {
    try {
      setPostsStatus("📝 Creating 100 posts for public feed...");
      const { seed100Reports } = await import("@/utils/seedDatabase");
      const result = await seed100Reports();
      
      if (result.success && result.count > 0) {
        setPostsStatus(`✅ Successfully created ${result.count}/100 posts!`);
      } else if (result.error) {
        setPostsStatus(`❌ Error: ${result.error}`);
      } else {
        setPostsStatus(`⚠️ Created ${result.count}/100 posts. Check console.`);
      }
    } catch (error: any) {
      setPostsStatus(`❌ Error: ${error.message}`);
      console.error('Post creation error:', error);
    }
  };

  const handleReview75Posts = async () => {
    try {
      setReviewStatus("🔍 Reviewing 75 posts (assigning teams & updating status)...");
      const { review75Posts } = await import("@/utils/seedDatabase");
      const result = await review75Posts();
      
      if (result.success) {
        setReviewStatus(`✅ Reviewed ${result.reviewed} posts! | Total: ${result.total} | Pending: ${result.pending}, In Progress: ${result.inProgress}, Resolved: ${result.resolved}`);
      } else if (result.error) {
        setReviewStatus(`❌ Error: ${result.error}`);
      } else {
        setReviewStatus(`⚠️ Partial review completed. Check console.`);
      }
    } catch (error: any) {
      setReviewStatus(`❌ Error: ${error.message}`);
      console.error('Review error:', error);
    }
  };

  const handleDeleteAllPosts = async () => {
    const confirmed = window.confirm('⚠️ Are you sure you want to delete ALL posts? This cannot be undone!');
    if (!confirmed) return;
    
    try {
      setDeleteStatus("🗑️ Deleting all posts...");
      const { deleteAllReports } = await import("@/utils/seedDatabase");
      const result = await deleteAllReports();
      
      if (result.success) {
        setDeleteStatus(`✅ Successfully deleted ${result.count} posts!`);
      } else if (result.error) {
        setDeleteStatus(`❌ Error: ${result.error}`);
      } else {
        setDeleteStatus(`⚠️ Partial deletion. Check console.`);
      }
    } catch (error: any) {
      setDeleteStatus(`❌ Error: ${error.message}`);
      console.error('Deletion error:', error);
    }
  };

  const handleFullWorkflow = async () => {
    try {
      // Step 1: Delete all posts
      setDeleteStatus("🗑️ Step 1/3: Deleting all existing posts...");
      const { deleteAllReports } = await import("@/utils/seedDatabase");
      const deleteResult = await deleteAllReports();
      
      if (deleteResult.success) {
        setDeleteStatus(`✅ Step 1/3: Deleted ${deleteResult.count} posts`);
        
        // Step 2: Create 100 posts
        setPostsStatus("📝 Step 2/3: Creating 100 new posts...");
        const { seed100Reports } = await import("@/utils/seedDatabase");
        const createResult = await seed100Reports();
        
        if (createResult.success && createResult.count > 0) {
          setPostsStatus(`✅ Step 2/3: Created ${createResult.count} posts`);
          
          // Step 3: Review 75 posts
          setReviewStatus("🔍 Step 3/3: Reviewing 75 posts as authority...");
          const { review75Posts } = await import("@/utils/seedDatabase");
          const reviewResult = await review75Posts();
          
          if (reviewResult.success) {
            setReviewStatus(`✅ Complete! Total: ${reviewResult.total} | Pending: ${reviewResult.pending}, In Progress: ${reviewResult.inProgress}, Resolved: ${reviewResult.resolved}`);
          } else {
            setReviewStatus(`❌ Step 3/3 Error: ${reviewResult.error}`);
          }
        } else {
          setPostsStatus(`❌ Step 2/3 Error: ${createResult.error || 'Failed to create posts'}`);
        }
      } else {
        setDeleteStatus(`❌ Step 1/3 Error: ${deleteResult.error}`);
      }
    } catch (error: any) {
      setDeleteStatus(`❌ Workflow Error: ${error.message}`);
      console.error('Full workflow error:', error);
    }
  };

  const handleInitializeTeams = async () => {
    try {
      setInitTeamsStatus("Initializing teams...");
      const { initializeDefaultTeams } = await import("@/services/teamService");
      const result = await initializeDefaultTeams();
      
      if (result.success) {
        setInitTeamsStatus(`✅ Successfully initialized ${result.count} teams!`);
      } else {
        setInitTeamsStatus(`❌ Error: ${result.error}`);
      }
    } catch (error: any) {
      setInitTeamsStatus(`❌ Error: ${error.message}`);
    }
  };

  const handleAddTeams = async () => {
    try {
      setAddTeamsStatus("Adding 10 teams to database...");
      const { addInitialTeams } = await import("@/utils/addTeams");
      const results = await addInitialTeams();
      
      const successful = results.filter((r: any) => r.success).length;
      if (successful === 10) {
        setAddTeamsStatus(`✅ Successfully added all 10 teams to the database!`);
      } else {
        setAddTeamsStatus(`⚠️ Added ${successful}/10 teams. Check console for details.`);
      }
    } catch (error: any) {
      setAddTeamsStatus(`❌ Error: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '32px', color: '#333', marginBottom: '20px' }}>
        Test Page - CivicConnect
      </h1>
      <p style={{ fontSize: '18px', color: '#666', marginBottom: '20px' }}>
        If you can see this, React is working!
      </p>
      
      <div style={{ marginBottom: '20px' }}>
        <FirebaseStatus />
      </div>
      <button 
        onClick={() => setCount(count + 1)}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px'
        }}
      >
        Count: {count}
      </button>

      <button 
        onClick={handleInitializeTeams}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#2196F3',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px'
        }}
      >
        Initialize Teams in Database
      </button>

      <button 
        onClick={handleAddTeams}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#FF9800',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px'
        }}
      >
        Add 10 Teams to Database
      </button>

      <button 
        onClick={handleSeedDatabase}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#9C27B0',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px'
        }}
      >
        Seed Database (Users & Data)
      </button>

      <button 
        onClick={handleCreate50Posts}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#E91E63',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px',
          marginBottom: '10px'
        }}
      >
        Create 50 Posts
      </button>

      <button 
        onClick={handleCreate100Posts}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#F44336',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px',
          marginBottom: '10px'
        }}
      >
        Create 100 Posts
      </button>

      <button 
        onClick={handleReview75Posts}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#00BCD4',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px',
          marginBottom: '10px'
        }}
      >
        Review 75 Posts (Authority)
      </button>

      <button 
        onClick={handleDeleteAllPosts}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          background: '#9E9E9E',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginRight: '10px',
          marginBottom: '10px'
        }}
      >
        Delete All Posts
      </button>

      <div style={{ marginTop: '10px', marginBottom: '10px' }}>
        <button 
          onClick={handleFullWorkflow}
          style={{
            padding: '15px 30px',
            fontSize: '18px',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}
        >
          🚀 Complete Workflow: Delete → Create 100 → Review 75
        </button>
      </div>

      {initTeamsStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#fff', 
          borderRadius: '5px',
          border: '1px solid #ddd'
        }}>
          {initTeamsStatus}
        </div>
      )}

      {addTeamsStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#fff', 
          borderRadius: '5px',
          border: '1px solid #ddd'
        }}>
          {addTeamsStatus}
        </div>
      )}

      {seedStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#fff', 
          borderRadius: '5px',
          border: '1px solid #ddd'
        }}>
          {seedStatus}
        </div>
      )}

      {postsStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#fff', 
          borderRadius: '5px',
          border: '1px solid #ddd'
        }}>
          {postsStatus}
        </div>
      )}

      {reviewStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#fff', 
          borderRadius: '5px',
          border: '1px solid #ddd'
        }}>
          {reviewStatus}
        </div>
      )}

      {deleteStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#fff', 
          borderRadius: '5px',
          border: '1px solid #ddd'
        }}>
          {deleteStatus}
        </div>
      )}

      <div style={{ marginTop: '20px' }}>
        <a href="/login" style={{ color: '#2196F3', textDecoration: 'underline' }}>
          Go to Login Page
        </a>
      </div>
    </div>
  );
};

export default TestPage;
