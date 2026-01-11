import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getProfilePicUrl } from '../utils/imageHelpers';
import axios from 'axios';

const API_BASE = '/api';

export default function ProfileEdit() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    profilePic: null,
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [previewPic, setPreviewPic] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Load user profile
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    try {
      const response = await axios.get(`${API_BASE}/auth/profile/${user.id}`);
      const profilePicUrl = getProfilePicUrl(response.data.profilePic, false);
      setFormData(prev => ({
        ...prev,
        name: response.data.name || '',
        email: response.data.email || '',
        profilePic: response.data.profilePic || null
      }));
      setPreviewPic(profilePicUrl);
    } catch (error) {
      console.error('Error loading profile:', error);
      // If API fails, use local user data
      const profilePicUrl = getProfilePicUrl(user.profilePic, false);
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        profilePic: user.profilePic || null
      }));
      setPreviewPic(profilePicUrl);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showToast('Please select an image file', 'error');
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewPic(reader.result);
      };
      reader.readAsDataURL(file);

      setFormData(prev => ({ ...prev, profilePic: file }));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name.trim());

      if (formData.profilePic && formData.profilePic instanceof File) {
        formDataToSend.append('profilePic', formData.profilePic);
      }

      const response = await axios.put(
        `${API_BASE}/auth/profile/${user.id}`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      // Update user in context
      const profilePicPath = response.data.profilePic;
      console.log('Profile update response:', response.data);
      console.log('Profile pic path from server:', profilePicPath);
      
      // Construct the full URL for preview (without cache-busting, we'll add it separately)
      const profilePicUrl = getProfilePicUrl(profilePicPath, false);
      
      console.log('Constructed profile pic URL:', profilePicUrl);
      
      // Update user context with the profile picture path
      const updatedUser = {
        ...user,
        id: user.id, // Ensure ID is preserved
        name: response.data.name,
        email: response.data.email || user.email,
        role: response.data.role || user.role,
        profilePic: profilePicPath // Store the path, not the full URL
      };
      setUser(updatedUser);
      
      // Update preview with cache-busting timestamp to force reload
      // Always update preview with the server response URL
      if (profilePicUrl) {
        const previewUrl = getProfilePicUrl(profilePicPath, true);
        console.log('Setting preview URL:', previewUrl);
        // Update preview immediately - this should replace the FileReader preview
        setPreviewPic(previewUrl);
      } else {
        console.warn('No profile pic URL from server, clearing preview');
        // If no profile pic from server, clear preview
        setPreviewPic(null);
      }
      
      // Force a page refresh of profile picture in other components by updating localStorage
      localStorage.setItem('profilePicUpdated', timestamp.toString());

      showToast('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Update profile error:', error);
      showToast(
        error.response?.data?.error || 'Failed to update profile',
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setIsChangingPassword(true);

    try {
      // Validate passwords
      if (formData.newPassword !== formData.confirmPassword) {
        showToast('New passwords do not match', 'error');
        setIsChangingPassword(false);
        return;
      }

      if (formData.newPassword.length < 6) {
        showToast('Password must be at least 6 characters long', 'error');
        setIsChangingPassword(false);
        return;
      }

      await axios.put(`${API_BASE}/auth/change-password/${user.id}`, {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });

      showToast('Password changed successfully!', 'success');
      
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      console.error('Change password error:', error);
      showToast(
        error.response?.data?.error || 'Failed to change password',
        'error'
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#0B0C15]' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'} relative overflow-hidden`}>
      {/* Floating Glass Navbar */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 mx-auto max-w-7xl px-4 py-4"
      >
        <div className={`${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white/80 backdrop-blur-md border-gray-200'} border rounded-2xl px-6 py-4 flex items-center justify-between shadow-xl`}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className={`w-10 h-10 ${isDark ? 'bg-black' : 'bg-white'} rounded-xl flex items-center justify-center shadow-lg overflow-hidden`}
            >
              <img 
                src="/Logo.png" 
                alt="Portfolio Builder" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  if (e.target.nextElementSibling) {
                    e.target.nextElementSibling.style.display = 'block';
                  }
                }}
              />
              <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-lg hidden`}>AI</span>
            </button>
            <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-semibold text-lg`}>Edit Profile</span>
          </div>

          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
            }`}
          >
            {isDark ? (
              <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="pt-32 pb-12 px-4 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className={`${isDark ? 'bg-white/5 backdrop-blur-md border-white/10' : 'bg-white/80 backdrop-blur-md border-gray-200'} border rounded-2xl p-8 shadow-xl`}
        >
          <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Profile Information
          </h2>

          {/* Profile Picture Section */}
          <div className="mb-8">
            <label className={`block text-sm font-medium mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Profile Picture
            </label>
            <div className="flex items-center gap-6">
              <div className="relative">
                {previewPic ? (
                  <img
                    key={previewPic} // Force re-render when previewPic changes
                    src={previewPic}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 dark:border-gray-700"
                    onError={(e) => {
                      // If image fails to load, show placeholder
                      console.error('Profile picture failed to load:', previewPic);
                      // Don't set to null immediately, try to reload
                      const img = e.target;
                      const currentSrc = img.src;
                      // Try reloading with a new timestamp
                      if (currentSrc.includes('?v=')) {
                        const baseUrl = currentSrc.split('?v=')[0];
                        img.src = `${baseUrl}?v=${Date.now()}`;
                      } else {
                        // If still fails, show placeholder
                        setPreviewPic(null);
                      }
                    }}
                    onLoad={() => {
                      // Image loaded successfully
                      console.log('Profile picture loaded successfully');
                    }}
                  />
                ) : (
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-white ${
                    user?.role === 'admin'
                      ? 'bg-gradient-to-br from-red-500 to-orange-500'
                      : 'bg-gradient-to-br from-violet-400 to-indigo-500'
                  }`}>
                    {(formData.name || user?.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-gray-300 border border-white/10'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                  }`}
                >
                  Change Picture
                </button>
                <p className={`text-xs mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  JPG, PNG, GIF or WEBP (max. 5MB)
                </p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className={`w-full px-4 py-3 rounded-lg border ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                placeholder="Your Name"
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                disabled
                className={`w-full px-4 py-3 rounded-lg border ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-100 border-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              />
              <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Email cannot be changed
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full px-6 py-3 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700'
              } text-white`}
            >
              {isLoading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>

          {/* Password Change Section */}
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Change Password
            </h2>

            <form onSubmit={handleChangePassword} className="space-y-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Current Password
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleInputChange}
                  required
                  className={`w-full px-4 py-3 rounded-lg border ${
                    isDark
                      ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    isDark
                      ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  placeholder="Enter new password (min. 6 characters)"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Confirm New Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    isDark
                      ? 'bg-white/5 border-white/10 text-white placeholder-gray-500'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  placeholder="Confirm new password"
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className={`w-full px-6 py-3 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg ${
                  isChangingPassword
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                } text-white`}
              >
                {isChangingPassword ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

