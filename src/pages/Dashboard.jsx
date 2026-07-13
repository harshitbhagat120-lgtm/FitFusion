import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import Card from '../components/Card';
import { getRecommendations } from '../utils/bmi';

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        // Redirect to details form if profile has not been created yet
        navigate('/details');
      } else {
        setProfile(data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err.message);
      setErrorMsg(err.message || 'Could not load your health profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      if (onLogout) onLogout();
      navigate('/');
    } catch (err) {
      console.error('Error logging out:', err.message);
    }
  };

  const handleEditDetails = () => {
    navigate('/details');
  };

  if (loading) {
    return (
      <div className="loader-container page-container">
        <div className="spinner"></div>
        <p>Loading your FitFusion dashboard...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="page-container">
        <div className="alert alert-error">
          <span>{errorMsg}</span>
        </div>
        <button onClick={fetchProfile} className="btn-primary">Retry</button>
      </div>
    );
  }

  if (!profile) return null;

  // Fallback to client-side logic if database values are empty
  const categoryClass = `card-${profile.category.toLowerCase()}`;
  const badgeClass = `badge-${profile.category.toLowerCase()}`;
  
  const dietList = profile.diet && profile.diet.length > 0 
    ? profile.diet 
    : getRecommendations(profile.category).diet;
    
  const exerciseList = profile.exercise && profile.exercise.length > 0 
    ? profile.exercise 
    : getRecommendations(profile.category).exercise;

  const waterIntake = profile.water_intake || getRecommendations(profile.category).water_intake;

  return (
    <div className="container dashboard-container animate-fade-in">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>Hello, {profile.full_name}! 👋</h1>
          <p>Here is your personalized health summary based on your metrics.</p>
        </div>
        <div className="dashboard-actions">
          <button onClick={handleEditDetails} className="btn-secondary">
            Edit Details
          </button>
          <button onClick={handleLogout} className="btn-primary" style={{ background: 'var(--grad-warning)', color: '#fff' }}>
            Log Out
          </button>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Left Column: Metrics & Stats */}
        <div className="metrics-panel">
          
          {/* Card 1: BMI Score */}
          <Card title="Your BMI Score" categoryClass={categoryClass}>
            <div className="bmi-display">
              <div className="bmi-value">{profile.bmi}</div>
              <div className={`bmi-badge ${badgeClass}`}>
                {profile.category}
              </div>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: '15px', fontSize: '0.9rem' }}>
              A healthy BMI for adults typically ranges between 18.5 and 24.9.
            </p>
          </Card>

          {/* Card 2: User Stats */}
          <Card title="Physical Stats">
            <div className="user-stats-grid">
              <div className="stat-item">
                <div className="stat-label">Height</div>
                <div className="stat-value">{profile.height} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>cm</span></div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Weight</div>
                <div className="stat-value">{profile.weight} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>kg</span></div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Age</div>
                <div className="stat-value">{profile.age} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>years</span></div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Gender</div>
                <div className="stat-value">{profile.gender}</div>
              </div>
            </div>
          </Card>

          {/* Card 3: Water Intake */}
          <Card title="Daily Water Target">
            <div className="water-tracker">
              <div className="water-icon">
                💧
              </div>
              <div className="water-info">
                <h3>{waterIntake} Liters</h3>
                <p>Recommended daily hydration intake</p>
              </div>
            </div>
          </Card>

        </div>

        {/* Right Column: Recommendations */}
        <div className="recommendations-panel">
          
          {/* Card 4: Diet Plan */}
          <Card title="Recommended Diet Intake" className="card-recommendations">
            <p style={{ color: 'var(--text-secondary)', marginBottom: '15px', fontSize: '0.95rem' }}>
              Add these nutrient-rich foods to your daily meals for optimal results:
            </p>
            <div className="recommendations-list">
              {dietList.map((food, index) => (
                <div key={index} className="recommendation-item">
                  <div className="bullet-number">{index + 1}</div>
                  <div className="recommendation-text">{food}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Card 5: Exercise Routine */}
          <Card title="Recommended Exercises" className="card-recommendations">
            <p style={{ color: 'var(--text-secondary)', marginBottom: '15px', fontSize: '0.95rem' }}>
              Perform these activities regularly to support your metabolism and health:
            </p>
            <div className="recommendations-list">
              {exerciseList.map((exercise, index) => (
                <div key={index} className="recommendation-item">
                  <div className="bullet-number" style={{ background: 'var(--grad-accent)' }}>{index + 1}</div>
                  <div className="recommendation-text">{exercise}</div>
                </div>
              ))}
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}
