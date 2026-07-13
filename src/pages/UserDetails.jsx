import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { calculateBMI, getBMICategory, getRecommendations } from '../utils/bmi';

export default function UserDetails({ user }) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  
  // Loading & Message states
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch existing details if they exist (allows this page to serve as "Edit Details")
  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        setFetching(true);
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();

          if (error) throw error;
          
          if (data) {
            setFullName(data.full_name || '');
            setAge(data.age.toString() || '');
            setGender(data.gender || 'Male');
            setHeight(data.height.toString() || '');
            setWeight(data.weight.toString() || '');
          }
        } catch (err) {
          console.error('Error fetching existing profile:', err.message);
        } finally {
          setFetching(false);
        }
      };

      fetchProfile();
    }
  }, [user]);

  const validateForm = () => {
    if (!fullName.trim()) {
      setErrorMsg('Full Name is required.');
      return false;
    }
    
    const parsedAge = parseInt(age);
    if (isNaN(parsedAge) || parsedAge <= 0) {
      setErrorMsg('Age must be a valid number greater than 0.');
      return false;
    }

    const parsedHeight = parseFloat(height);
    if (isNaN(parsedHeight) || parsedHeight <= 0) {
      setErrorMsg('Height must be a valid number greater than 0 cm.');
      return false;
    }

    const parsedWeight = parseFloat(weight);
    if (isNaN(parsedWeight) || parsedWeight <= 0) {
      setErrorMsg('Weight must be a valid number greater than 0 kg.');
      return false;
    }

    if (!gender) {
      setErrorMsg('Please select a gender.');
      return false;
    }

    setErrorMsg('');
    return true;
  };

  const handleCalculateAndSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const numericWeight = parseFloat(weight);
      const numericHeight = parseFloat(height);
      const numericAge = parseInt(age);

      // Perform BMI and category calculations
      const bmi = calculateBMI(numericWeight, numericHeight);
      const category = getBMICategory(bmi);
      const recommendations = getRecommendations(category);

      // Save user details using upsert (inserts if not exists, updates if exists)
      const profileData = {
        user_id: user.id,
        full_name: fullName.trim(),
        age: numericAge,
        gender,
        height: numericHeight,
        weight: numericWeight,
        bmi,
        category,
        water_intake: recommendations.water_intake,
        diet: recommendations.diet,
        exercise: recommendations.exercise,
      };

      const { error } = await supabase
        .from('profiles')
        .upsert(profileData, { onConflict: 'user_id' });

      if (error) throw error;

      setSuccessMsg('Details saved successfully! Navigating to dashboard...');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message || 'Error occurred while saving profile details.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="loader-container page-container">
        <div className="spinner"></div>
        <p>Loading user profile...</p>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="form-card">
        <h2 className="auth-title" style={{ marginBottom: '10px', textAlign: 'center' }}>
          Personal Details
        </h2>
        <p className="auth-subtitle" style={{ marginBottom: '30px', textAlign: 'center' }}>
          Enter your measurements to calculate your BMI and get customized health guidelines.
        </p>

        {errorMsg && (
          <div className="alert alert-error">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleCalculateAndSave}>
          <div className="form-group">
            <label className="form-label" htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              className="form-input"
              placeholder="e.g. John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={loading}
              maxLength="50"
            />
          </div>

          <div className="grid-2-cols">
            <div className="form-group">
              <label className="form-label" htmlFor="age">Age (Years)</label>
              <input
                id="age"
                type="number"
                className="form-input"
                placeholder="e.g. 25"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                disabled={loading}
                min="1"
                max="120"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <div className="gender-selector">
                {['Male', 'Female', 'Other'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`gender-btn ${gender === g ? 'active' : ''}`}
                    onClick={() => setGender(g)}
                    disabled={loading}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid-2-cols">
            <div className="form-group">
              <label className="form-label" htmlFor="height">Height (cm)</label>
              <input
                id="height"
                type="number"
                className="form-input"
                placeholder="e.g. 175"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                disabled={loading}
                min="30"
                max="250"
                step="0.1"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="weight">Weight (kg)</label>
              <input
                id="weight"
                type="number"
                className="form-input"
                placeholder="e.g. 70"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                disabled={loading}
                min="10"
                max="300"
                step="0.1"
              />
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <span className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></span>
                  Calculating BMI & Saving...
                </span>
              ) : (
                'Calculate BMI'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
