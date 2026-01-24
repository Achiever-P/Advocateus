import React from 'react';
import useAuth from '../../../../hooks/client/useAuth';
import useForm from '../../../../hooks/client/useForm';

import './Profile.css';

const Profile = () => {
  const { currentUser, updateProfile } = useAuth();
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } =
    useForm(
      {
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        phone: currentUser?.phone || '',
        address: currentUser?.address || '',
      },
      {
        name: { required: true },
        email: {
          required: true,
          pattern: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
          message: 'Invalid email address',
        },
        phone: {
          pattern: /^[0-9]{10}$/,
          message: 'Invalid phone number',
        },
      }
    );

  const onSubmit = async (formData) => {
    try {
      await updateProfile(formData);
      // Show success message
    } catch (error) {
      console.error('Profile update failed:', error);
    }
  };

  return (
    <div className="profile">
      <h1>Profile Settings</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="profile-form">
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={touched.name && errors.name ? 'error' : ''}
          />
          {touched.name && errors.name && (
            <div className="error-message">{errors.name}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            className={touched.email && errors.email ? 'error' : ''}
          />
          {touched.email && errors.email && (
            <div className="error-message">{errors.email}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={values.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            className={touched.phone && errors.phone ? 'error' : ''}
          />
          {touched.phone && errors.phone && (
            <div className="error-message">{errors.phone}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            value={values.address}
            onChange={handleChange}
            onBlur={handleBlur}
            rows="3"
          />
        </div>

        <button type="submit" className="profile-button">
          Update Profile
        </button>
      </form>
    </div>
  );
};

export default Profile;
