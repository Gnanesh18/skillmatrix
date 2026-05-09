import { useState, useEffect } from 'react';
import { User, LogOut, Mail, Calendar, Shield } from 'lucide-react';
import { Card, Button } from '../components/ui';

import { useNavigate } from 'react-router-dom';

export function Settings() {
  const navigate = useNavigate();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Alex Developer',
    role: 'Pro Member',
    email: 'alex.developer@example.com',
    joinedDate: '2023-10-01'
  });

  useEffect(() => {
    const savedProfile = localStorage.getItem('skillMatrix_profile');
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {}
    }
  }, []);

  const handleProfileSave = async () => {
    try {
      const savedProfileStr = localStorage.getItem('skillMatrix_profile');
      let currentEmail = profile.email;
      if (savedProfileStr) {
        try {
          const parsed = JSON.parse(savedProfileStr);
          currentEmail = parsed.email || profile.email;
        } catch (e) {}
      }

      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentEmail,
          name: profile.name,
          email: profile.email,
          role: profile.role
        })
      });

      if (!response.ok) {
        console.error("Failed to update profile on server");
      }
      
      localStorage.setItem('skillMatrix_profile', JSON.stringify(profile));
      setIsEditingProfile(false);
    } catch (e) {
      console.error(e);
      localStorage.setItem('skillMatrix_profile', JSON.stringify(profile));
      setIsEditingProfile(false);
    }
  };



  const handleLogout = () => {
    localStorage.removeItem('skillMatrix_token');
    localStorage.removeItem('skillMatrix_profile');
    localStorage.removeItem('skillMatrix_testHistory');
    localStorage.removeItem('skillMatrix_strengths');
    navigate('/login');
  };

  return (
    <div className="py-8 space-y-8 pb-20 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-poppins mb-2">Settings</h1>
        <p className="text-text-secondary">Manage your profile, preferences, and application appearance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Details */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <User className="w-5 h-5 text-neon-green" />
                Profile Details
              </h2>
              <Button 
                variant={isEditingProfile ? "primary" : "outline"}
                onClick={() => isEditingProfile ? handleProfileSave() : setIsEditingProfile(true)}
              >
                {isEditingProfile ? 'Save Changes' : 'Edit Profile'}
              </Button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-24 h-24 rounded-full bg-dark-800 border-2 border-neon-green flex items-center justify-center shrink-0">
                <User className="w-10 h-10 text-neon-green" />
              </div>
              
              <div className="flex-1 space-y-4 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-text-muted mb-1 block">Full Name</label>
                    {isEditingProfile ? (
                      <input 
                        type="text"
                        value={profile.name}
                        onChange={(e) => setProfile({...profile, name: e.target.value})}
                        className="w-full bg-dark-900 border border-neon-green rounded-xl px-4 py-3 text-text-primary focus:outline-none"
                      />
                    ) : (
                      <div className="bg-dark-800 border border-dark-border rounded-xl px-4 py-3 text-text-primary">
                        {profile.name}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-sm text-text-muted mb-1 block">Role</label>
                    {isEditingProfile ? (
                      <input 
                        type="text"
                        value={profile.role}
                        onChange={(e) => setProfile({...profile, role: e.target.value})}
                        className="w-full bg-dark-900 border border-neon-green rounded-xl px-4 py-3 text-text-primary focus:outline-none"
                      />
                    ) : (
                      <div className="bg-dark-800 border border-dark-border rounded-xl px-4 py-3 text-text-primary flex items-center gap-2">
                        <Shield className="w-4 h-4 text-neon-green" />
                        {profile.role}
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm text-text-muted mb-1 block">Email Address</label>
                  {isEditingProfile ? (
                    <input 
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({...profile, email: e.target.value})}
                      className="w-full bg-dark-900 border border-neon-green rounded-xl px-4 py-3 text-text-primary focus:outline-none"
                    />
                  ) : (
                    <div className="bg-dark-800 border border-dark-border rounded-xl px-4 py-3 text-text-primary flex items-center gap-2">
                      <Mail className="w-4 h-4 text-text-muted" />
                      {profile.email}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm text-text-muted mb-1 block">Member Since</label>
                  {isEditingProfile ? (
                    <input 
                      type="date"
                      value={profile.joinedDate}
                      onChange={(e) => setProfile({...profile, joinedDate: e.target.value})}
                      className="w-full bg-dark-900 border border-neon-green rounded-xl px-4 py-3 text-text-primary focus:outline-none [color-scheme:dark]"
                    />
                  ) : (
                    <div className="bg-dark-800 border border-dark-border rounded-xl px-4 py-3 text-text-primary flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-text-muted" />
                      {new Date(profile.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>


        </div>

        {/* Danger Zone */}
        <div className="space-y-6">
          <Card className="p-6 border-red-500/20 bg-red-500/5">
            <h2 className="text-lg font-semibold mb-4 text-red-500">Danger Zone</h2>
            <p className="text-sm text-text-secondary mb-6">
              Logging out will end your current session and require you to sign in again.
            </p>
            <Button 
              onClick={handleLogout}
              className="w-full bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/50 flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </Button>
          </Card>
        </div>

      </div>
    </div>
  );
}
