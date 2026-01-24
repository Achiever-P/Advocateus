// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useAuth } from '../AuthContext';
// import '../App.css';

// function ProfileSetup() {
//   const { user, updateUserProfile } = useAuth();
//   const navigate = useNavigate();

//   const [step, setStep] = useState(1);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [errors, setErrors] = useState({});

//   // Profile data based on user type
//   const [profileData, setProfileData] = useState({
//     // Common fields for all user types
//     profilePicture: '',
//     phoneNumber: '',
//     location: '',

//     // Client specific fields
//     clientFields: {
//       preferredCommunication: 'email',
//       legalInterests: [],
//       caseType: '',
//       urgency: 'not-urgent',
//       budget: '',
//       howFound: '',
//       preferredAttorneyType: '',
//       caseDescription: '',
//       previousLegalHistory: '',
//     },

//     // Attorney specific fields
//     attorneyFields: {
//       education: [],
//       certifications: [],
//       languages: [],
//       barAdmissions: [],
//       practiceAreas: [],
//       courtAdmissions: [],
//       professionalMemberships: [],
//       ratePerHour: '',
//       availabilityHours: '',
//       consultationFee: '',
//       paymentMethods: [],
//     },

//     // Law firm specific fields
//     firmFields: {
//       firmName: '',
//       firmType: '',
//       yearEstablished: '',
//       numberOfAttorneys: '',
//       practiceAreas: [],
//       barAssociations: [],
//       courtAdmissions: [],
//       officeLocations: [],
//       contactEmail: '',
//       contactPhone: '',
//       website: '',
//       barAssociation: '',
//       socialMediaLinks: {
//         linkedin: '',
//         barAssociation: ''
//       },
//       communicationOptions: ['video consultation', 'in-person consultation', 'secure client portal', 'legal document portal'],
//       paymentMethods: ['credit card', 'bank transfer', 'check', 'cash'],
//       billingOptions: ['hourly', 'fixed fee', 'contingency', 'retainer'],
//       clientPortal: false,
//       proBonoServices: false,
//       languages: [],
//       certifications: [],
//       firmDescription: '',
//       notableCases: '',
//       awards: '',
//       proBonoCommitment: '',
//       diversityStatement: '',
//       communityInvolvement: '',
//       firmPolicies: {
//         conflictOfInterest: '',
//         clientConfidentiality: '',
//         feeStructure: '',
//         communicationPolicy: ''
//       }
//     }
//   });

//   // Options for dropdowns and checkboxes
//   const communicationOptions = [
//     'email',
//     'phone',
//     'video consultation',
//     'in-person consultation',
//     'secure client portal',
//     'legal document portal'
//   ];
//   const urgencyOptions = [
//     { value: 'emergency', label: 'Legal Emergency (within 24 hours)' },
//     { value: 'urgent', label: 'Urgent (within 72 hours)' },
//     { value: 'standard', label: 'Standard (within a week)' },
//     { value: 'planning', label: 'Legal Planning (no immediate deadline)' }
//   ];
//   const legalInterestOptions = [
//     'Family Law', 'Criminal Defense', 'Personal Injury', 'Estate Planning',
//     'Corporate Law', 'Intellectual Property', 'Immigration', 'Tax Law',
//     'Real Estate', 'Labor & Employment', 'Bankruptcy', 'Civil Litigation'
//   ];
//   const languageOptions = ['English', 'Spanish', 'French', 'Chinese', 'German', 'Arabic', 'Russian', 'Portuguese', 'Japanese', 'Hindi'];
//   const paymentMethodOptions = ['Credit Card', 'Debit Card', 'Bank Transfer', 'PayPal', 'Check', 'Cash'];
//   const howFoundOptions = [
//     'Bar Association Referral',
//     'Court Referral',
//     'Client Referral',
//     'Legal Directory',
//     'Law Firm Website',
//     'Legal Aid Society',
//     'Pro Bono Network',
//     'Other'
//   ];
//   const barAdmissionOptions = [
//     'State Bar',
//     'Federal Bar',
//     'Supreme Court Bar',
//     'International Bar'
//   ];

//   const courtAdmissionOptions = [
//     'District Court',
//     'Circuit Court',
//     'Supreme Court',
//     'Tax Court',
//     'Bankruptcy Court',
//     'International Courts'
//   ];

//   const professionalMembershipOptions = [
//     'American Bar Association',
//     'State Bar Association',
//     'Local Bar Association',
//     'Specialized Bar Association',
//     'Legal Aid Society',
//     'Pro Bono Network'
//   ];

//   const practiceAreaOptions = [
//     'Family Law',
//     'Criminal Law',
//     'Corporate Law',
//     'Real Estate Law',
//     'Intellectual Property',
//     'Immigration Law',
//     'Tax Law',
//     'Estate Planning',
//     'Labor & Employment',
//     'Bankruptcy Law',
//     'Civil Litigation',
//     'Environmental Law',
//     'Healthcare Law',
//     'International Law'
//   ];

//   const caseTypeOptions = [
//     'New Case',
//     'Appeal',
//     'Legal Consultation',
//     'Document Review',
//     'Contract Review',
//     'Legal Research',
//     'Other'
//   ];

//   const preferredAttorneyTypeOptions = [
//     'Solo Practitioner',
//     'Small Firm',
//     'Large Firm',
//     'Specialized Practice',
//     'No Preference'
//   ];

//   const firmTypeOptions = [
//     'Solo Practice',
//     'Small Firm (2-10 attorneys)',
//     'Medium Firm (11-50 attorneys)',
//     'Large Firm (51+ attorneys)',
//     'Boutique Law Firm',
//     'Full-Service Law Firm',
//     'Specialized Practice'
//   ];

//   const billingOptions = [
//     'Hourly Rate',
//     'Fixed Fee',
//     'Contingency Fee',
//     'Retainer',
//     'Hybrid (Combination)',
//     'Pro Bono',
//     'Sliding Scale'
//   ];

//   const firmPoliciesOptions = {
//     conflictOfInterest: [
//       'Standard Conflict Check',
//       'Enhanced Conflict Check',
//       'Industry-Specific Conflict Check',
//       'Custom Conflict Policy'
//     ],
//     clientConfidentiality: [
//       'Standard Attorney-Client Privilege',
//       'Enhanced Security Measures',
//       'Industry-Specific Confidentiality',
//       'Custom Confidentiality Policy'
//     ],
//     feeStructure: [
//       'Standard Hourly Rates',
//       'Fixed Fee Structure',
//       'Contingency Based',
//       'Hybrid Fee Structure',
//       'Custom Fee Arrangement'
//     ],
//     communicationPolicy: [
//       '24/7 Emergency Contact',
//       'Business Hours Only',
//       'Scheduled Consultations',
//       'Client Portal Based',
//       'Custom Communication Policy'
//     ]
//   };

//   // Handle field changes
//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     // Determine which section of the form is being updated
//     const field = name.includes('.') ? name.split('.')[0] : null;
//     const subField = name.includes('.') ? name.split('.')[1] : null;

//     if (field && subField) {
//       // Handle nested fields (e.g., firmFields.websiteUrl)
//       setProfileData(prev => ({
//         ...prev,
//         [field]: {
//           ...prev[field],
//           [subField]: type === 'checkbox' ? checked : value
//         }
//       }));
//     } else if (field === 'socialMediaLinks') {
//       // Handle social media links (triple nested)
//       const platform = name.split('.')[2];
//       setProfileData(prev => ({
//         ...prev,
//         firmFields: {
//           ...prev.firmFields,
//           socialMediaLinks: {
//             ...prev.firmFields.socialMediaLinks,
//             [platform]: value
//           }
//         }
//       }));
//     } else {
//       // Handle top-level fields
//       setProfileData(prev => ({
//         ...prev,
//         [name]: type === 'checkbox' ? checked : value
//       }));
//     }

//     // Clear error for the field
//     if (errors[name]) {
//       setErrors(prev => ({ ...prev, [name]: '' }));
//     }
//   };

//   // Handle array fields (like checkboxes)
//   const handleArrayChange = (e, fieldName) => {
//     const { value, checked } = e.target;
//     const field = fieldName.split('.')[0];
//     const subField = fieldName.split('.')[1];

//     setProfileData(prev => {
//       const updatedArray = checked
//         ? [...prev[field][subField], value]
//         : prev[field][subField].filter(item => item !== value);

//       return {
//         ...prev,
//         [field]: {
//           ...prev[field],
//           [subField]: updatedArray
//         }
//       };
//     });

//     // Clear error for the field
//     if (errors[fieldName]) {
//       setErrors(prev => ({ ...prev, [fieldName]: '' }));
//     }
//   };

//   // Handle education fields (dynamic fields)
//   const [educationFields, setEducationFields] = useState([
//     { institution: '', degree: '', year: '' }
//   ]);

//   const handleEducationChange = (index, field, value) => {
//     const updatedFields = [...educationFields];
//     updatedFields[index][field] = value;
//     setEducationFields(updatedFields);

//     // Update the main profile data
//     setProfileData(prev => ({
//       ...prev,
//       attorneyFields: {
//         ...prev.attorneyFields,
//         education: updatedFields
//       }
//     }));
//   };

//   const addEducationField = () => {
//     setEducationFields([
//       ...educationFields,
//       { institution: '', degree: '', year: '' }
//     ]);
//   };

//   const removeEducationField = (index) => {
//     if (educationFields.length > 1) {
//       const updatedFields = educationFields.filter((_, i) => i !== index);
//       setEducationFields(updatedFields);

//       // Update the main profile data
//       setProfileData(prev => ({
//         ...prev,
//         attorneyFields: {
//           ...prev.attorneyFields,
//           education: updatedFields
//         }
//       }));
//     }
//   };

//   // Handle certification fields (dynamic fields)
//   const [certificationFields, setCertificationFields] = useState([
//     { name: '', issuingBody: '', year: '' }
//   ]);

//   const handleCertificationChange = (index, field, value) => {
//     const updatedFields = [...certificationFields];
//     updatedFields[index][field] = value;
//     setCertificationFields(updatedFields);

//     // Update the main profile data
//     setProfileData(prev => ({
//       ...prev,
//       attorneyFields: {
//         ...prev.attorneyFields,
//         certifications: updatedFields
//       }
//     }));
//   };

//   const addCertificationField = () => {
//     setCertificationFields([
//       ...certificationFields,
//       { name: '', issuingBody: '', year: '' }
//     ]);
//   };

//   const removeCertificationField = (index) => {
//     if (certificationFields.length > 1) {
//       const updatedFields = certificationFields.filter((_, i) => i !== index);
//       setCertificationFields(updatedFields);

//       // Update the main profile data
//       setProfileData(prev => ({
//         ...prev,
//         attorneyFields: {
//           ...prev.attorneyFields,
//           certifications: updatedFields
//         }
//       }));
//     }
//   };

//   // File upload handler for profile picture/firm logo
//   const handleFileUpload = (e, fieldName) => {
//     const file = e.target.files[0];
//     if (file) {
//       // In a real app, you would upload the file to your server/storage
//       // This is a simplified version to show the UI interaction
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         // Set the image preview
//         if (fieldName === 'profilePicture') {
//           setProfileData(prev => ({
//             ...prev,
//             profilePicture: reader.result
//           }));
//         } else if (fieldName === 'firmLogo') {
//           setProfileData(prev => ({
//             ...prev,
//             firmFields: {
//               ...prev.firmFields,
//               firmLogo: reader.result
//             }
//           }));
//         }
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   // Validate form based on current step and user type
//   const validateForm = () => {
//     const newErrors = {};

//     // Common validations for Step 1
//     if (step === 1) {
//       if (!profileData.phoneNumber) {
//         newErrors.phoneNumber = 'Phone number is required';
//       }

//       if (!profileData.location) {
//         newErrors.location = 'Location is required';
//       }
//     }

//     // User type specific validations
//     if (step === 2) {
//       if (user.userType === 'client') {
//         if (profileData.clientFields.legalInterests.length === 0) {
//           newErrors['clientFields.legalInterests'] = 'Please select at least one area of interest';
//         }

//         if (!profileData.clientFields.budget) {
//           newErrors['clientFields.budget'] = 'Please provide your budget range';
//         }
//       }
//       else if (user.userType === 'attorney') {
//         if (profileData.attorneyFields.languages.length === 0) {
//           newErrors['attorneyFields.languages'] = 'Please select at least one language';
//         }

//         if (!profileData.attorneyFields.ratePerHour) {
//           newErrors['attorneyFields.ratePerHour'] = 'Hourly rate is required';
//         }

//         // Validate each education entry
//         const educationInvalid = educationFields.some(field => !field.institution || !field.degree);
//         if (educationInvalid) {
//           newErrors['attorneyFields.education'] = 'Please complete all education fields';
//         }
//       }
//       else if (user.userType === 'firm') {
//         if (!profileData.firmFields.numberOfAttorneys) {
//           newErrors['firmFields.numberOfAttorneys'] = 'Number of attorneys is required';
//         }
//       }
//     }

//     return newErrors;
//   };

//   // Handle next step
//   const handleNextStep = () => {
//     const validationErrors = validateForm();

//     if (Object.keys(validationErrors).length > 0) {
//       setErrors(validationErrors);
//       return;
//     }

//     setStep(step + 1);
//     window.scrollTo(0, 0);
//   };

//   // Handle form submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);

//     const validationErrors = validateForm();

//     if (Object.keys(validationErrors).length > 0) {
//       setErrors(validationErrors);
//       setIsSubmitting(false);
//       return;
//     }

//     try {
//       // Submit profile data to the server
//       await updateUserProfile(profileData);

//       // Redirect to dashboard
//       navigate('/dashboard');
//     } catch (error) {
//       setErrors({ submit: error.message });
//       setIsSubmitting(false);
//     }
//   };

//   // Animation variants
//   const formVariants = {
//     hidden: { opacity: 0, x: -50 },
//     visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
//     exit: { opacity: 0, x: 50, transition: { duration: 0.5 } }
//   };

//   // Render form based on user type and current step
//   const renderForm = () => {
//     if (!user) return null;

//     // Step 1: Common profile information
//     if (step === 1) {
//       return (
//         <motion.div
//           variants={formVariants}
//           initial="hidden"
//           animate="visible"
//           exit="exit"
//           className="profile-form"
//         >
//           <h2>Basic Profile Information</h2>
//           <p className="form-subtitle">Let's set up your profile with some basic information</p>

//           <div className="form-group profile-picture-upload">
//             <label>Profile Picture</label>
//             <div className="file-upload-container">
//               {profileData.profilePicture ? (
//                 <div className="image-preview">
//                   <img src={profileData.profilePicture} alt="Profile Preview" />
//                   <button
//                     type="button"
//                     className="remove-image"
//                     onClick={() => setProfileData(prev => ({ ...prev, profilePicture: '' }))}
//                   >
//                     Remove
//                   </button>
//                 </div>
//               ) : (
//                 <div className="upload-placeholder">
//                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                     <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
//                     <circle cx="12" cy="7" r="4"></circle>
//                   </svg>
//                   <span>Upload Photo</span>
//                   <input
//                     type="file"
//                     accept="image/*"
//                     onChange={(e) => handleFileUpload(e, 'profilePicture')}
//                   />
//                 </div>
//               )}
//             </div>
//             <p className="input-description">Optional: Upload a professional profile picture</p>
//           </div>

//           <div className="form-group">
//             <label htmlFor="phoneNumber">Phone Number*</label>
//             <input
//               type="tel"
//               id="phoneNumber"
//               name="phoneNumber"
//               value={profileData.phoneNumber}
//               onChange={handleChange}
//               className={errors.phoneNumber ? 'error' : ''}
//               placeholder="(555) 123-4567"
//             />
//             {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
//           </div>

//           <div className="form-group">
//             <label htmlFor="location">Location*</label>
//             <input
//               type="text"
//               id="location"
//               name="location"
//               value={profileData.location}
//               onChange={handleChange}
//               className={errors.location ? 'error' : ''}
//               placeholder="City, State"
//             />
//             {errors.location && <span className="error-message">{errors.location}</span>}
//           </div>

//           <div className="form-buttons">
//             <motion.button
//               type="button"
//               className="btn btn-primary"
//               whileHover={{ scale: 1.03 }}
//               whileTap={{ scale: 0.98 }}
//               onClick={handleNextStep}
//             >
//               Continue
//             </motion.button>
//           </div>
//         </motion.div>
//       );
//     }

//     // Step 2: User type specific information
//     if (step === 2) {
//       if (user.userType === 'client') {
//         return (
//           <motion.div
//             variants={formVariants}
//             initial="hidden"
//             animate="visible"
//             exit="exit"
//             className="profile-form"
//           >
//             <h2>Client Preferences</h2>
//             <p className="form-subtitle">Help us understand your legal needs better</p>

//             <div className="form-group">
//               <label>Preferred Communication Method</label>
//               <div className="radio-options">
//                 {communicationOptions.map(option => (
//                   <label key={option} className="radio-label">
//                     <input
//                       type="radio"
//                       name="clientFields.preferredCommunication"
//                       value={option}
//                       checked={profileData.clientFields.preferredCommunication === option}
//                       onChange={handleChange}
//                     />
//                     <span>{option.charAt(0).toUpperCase() + option.slice(1)}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>

//             <div className="form-group">
//               <label>Areas of Legal Interest*</label>
//               <div className="checkbox-grid">
//                 {legalInterestOptions.map(interest => (
//                   <label key={interest} className="checkbox-label">
//                     <input
//                       type="checkbox"
//                       value={interest}
//                       checked={profileData.clientFields.legalInterests.includes(interest)}
//                       onChange={(e) => handleArrayChange(e, 'clientFields.legalInterests')}
//                     />
//                     <span>{interest}</span>
//                   </label>
//                 ))}
//               </div>
//               {errors['clientFields.legalInterests'] && (
//                 <span className="error-message">{errors['clientFields.legalInterests']}</span>
//               )}
//             </div>

//             <div className="form-group">
//               <label htmlFor="urgency">How urgent is your legal need?</label>
//               <select
//                 id="urgency"
//                 name="clientFields.urgency"
//                 value={profileData.clientFields.urgency}
//                 onChange={handleChange}
//               >
//                 {urgencyOptions.map(option => (
//                   <option key={option.value} value={option.value}>
//                     {option.label}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="form-group">
//               <label htmlFor="budget">Budget Range*</label>
//               <input
//                 type="text"
//                 id="budget"
//                 name="clientFields.budget"
//                 value={profileData.clientFields.budget}
//                 onChange={handleChange}
//                 className={errors['clientFields.budget'] ? 'error' : ''}
//                 placeholder="e.g. $1,000-$5,000"
//               />
//               {errors['clientFields.budget'] && (
//                 <span className="error-message">{errors['clientFields.budget']}</span>
//               )}
//             </div>

//             <div className="form-group">
//               <label htmlFor="howFound">How did you hear about us?</label>
//               <select
//                 id="howFound"
//                 name="clientFields.howFound"
//                 value={profileData.clientFields.howFound}
//                 onChange={handleChange}
//               >
//                 <option value="">Select an option</option>
//                 {howFoundOptions.map(option => (
//                   <option key={option} value={option}>
//                     {option}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {errors.submit && <div className="error-message error-banner">{errors.submit}</div>}

//             <div className="form-buttons">
//               <motion.button
//                 type="button"
//                 className="btn btn-secondary"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={() => setStep(1)}
//               >
//                 Back
//               </motion.button>

//               <motion.button
//                 type="button"
//                 className="btn btn-primary"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={handleSubmit}
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting && <span className="spinner"></span>}
//                 Complete Profile
//               </motion.button>
//             </div>
//           </motion.div>
//         );
//       }

//       if (user.userType === 'attorney') {
//         return (
//           <motion.div
//             variants={formVariants}
//             initial="hidden"
//             animate="visible"
//             exit="exit"
//             className="profile-form"
//           >
//             <h2>Attorney Professional Details</h2>
//             <p className="form-subtitle">Showcase your expertise and qualifications</p>

//             <div className="form-section">
//               <h3>Education</h3>
//               {educationFields.map((field, index) => (
//                 <div key={index} className="dynamic-field-group">
//                   <div className="form-row">
//                     <div className="form-group">
//                       <label htmlFor={`education-institution-${index}`}>Institution*</label>
//                       <input
//                         type="text"
//                         id={`education-institution-${index}`}
//                         value={field.institution}
//                         onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
//                         placeholder="e.g. Harvard Law School"
//                       />
//                     </div>

//                     <div className="form-group">
//                       <label htmlFor={`education-degree-${index}`}>Degree*</label>
//                       <input
//                         type="text"
//                         id={`education-degree-${index}`}
//                         value={field.degree}
//                         onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
//                         placeholder="e.g. J.D."
//                       />
//                     </div>

//                     <div className="form-group">
//                       <label htmlFor={`education-year-${index}`}>Year</label>
//                       <input
//                         type="text"
//                         id={`education-year-${index}`}
//                         value={field.year}
//                         onChange={(e) => handleEducationChange(index, 'year', e.target.value)}
//                         placeholder="e.g. 2015"
//                       />
//                     </div>
//                   </div>

//                   {educationFields.length > 1 && (
//                     <button
//                       type="button"
//                       className="remove-field-btn"
//                       onClick={() => removeEducationField(index)}
//                     >
//                       Remove
//                     </button>
//                   )}
//                 </div>
//               ))}

//               <button
//                 type="button"
//                 className="add-field-btn"
//                 onClick={addEducationField}
//               >
//                 + Add Education
//               </button>

//               {errors['attorneyFields.education'] && (
//                 <span className="error-message">{errors['attorneyFields.education']}</span>
//               )}
//             </div>

//             <div className="form-section">
//               <h3>Certifications & Specializations</h3>
//               {certificationFields.map((field, index) => (
//                 <div key={index} className="dynamic-field-group">
//                   <div className="form-row">
//                     <div className="form-group">
//                       <label htmlFor={`certification-name-${index}`}>Certification</label>
//                       <input
//                         type="text"
//                         id={`certification-name-${index}`}
//                         value={field.name}
//                         onChange={(e) => handleCertificationChange(index, 'name', e.target.value)}
//                         placeholder="e.g. Board Certified in Family Law"
//                       />
//                     </div>

//                     <div className="form-group">
//                       <label htmlFor={`certification-issuer-${index}`}>Issuing Body</label>
//                       <input
//                         type="text"
//                         id={`certification-issuer-${index}`}
//                         value={field.issuingBody}
//                         onChange={(e) => handleCertificationChange(index, 'issuingBody', e.target.value)}
//                         placeholder="e.g. State Bar Association"
//                       />
//                     </div>

//                     <div className="form-group">
//                       <label htmlFor={`certification-year-${index}`}>Year</label>
//                       <input
//                         type="text"
//                         id={`certification-year-${index}`}
//                         value={field.year}
//                         onChange={(e) => handleCertificationChange(index, 'year', e.target.value)}
//                         placeholder="e.g. 2018"
//                       />
//                     </div>
//                   </div>

//                   {certificationFields.length > 1 && (
//                     <button
//                       type="button"
//                       className="remove-field-btn"
//                       onClick={() => removeCertificationField(index)}
//                     >
//                       Remove
//                     </button>
//                   )}
//                 </div>
//               ))}

//               <button
//                 type="button"
//                 className="add-field-btn"
//                 onClick={addCertificationField}
//               >
//                 + Add Certification
//               </button>
//             </div>

//             <div className="form-group">
//               <label>Languages*</label>
//               <div className="checkbox-grid">
//                 {languageOptions.map(language => (
//                   <label key={language} className="checkbox-label">
//                     <input
//                       type="checkbox"
//                       value={language}
//                       checked={profileData.attorneyFields.languages.includes(language)}
//                       onChange={(e) => handleArrayChange(e, 'attorneyFields.languages')}
//                     />
//                     <span>{language}</span>
//                   </label>
//                 ))}
//               </div>
//               {errors['attorneyFields.languages'] && (
//                 <span className="error-message">{errors['attorneyFields.languages']}</span>
//               )}
//             </div>

//             <div className="form-row">
//               <div className="form-group">
//                 <label htmlFor="ratePerHour">Hourly Rate ($)*</label>
//                 <input
//                   type="number"
//                   id="ratePerHour"
//                   name="attorneyFields.ratePerHour"
//                   value={profileData.attorneyFields.ratePerHour}
//                   onChange={handleChange}
//                   className={errors['attorneyFields.ratePerHour'] ? 'error' : ''}
//                   placeholder="e.g. 250"
//                 />
//                 {errors['attorneyFields.ratePerHour'] && (
//                   <span className="error-message">{errors['attorneyFields.ratePerHour']}</span>
//                 )}
//               </div>

//               <div className="form-group">
//                 <label htmlFor="consultationFee">Initial Consultation Fee ($)</label>
//                 <input
//                   type="number"
//                   id="consultationFee"
//                   name="attorneyFields.consultationFee"
//                   value={profileData.attorneyFields.consultationFee}
//                   onChange={handleChange}
//                   placeholder="e.g. 100"
//                 />
//               </div>
//             </div>

//             <div className="form-group">
//               <label htmlFor="availabilityHours">Typical Availability</label>
//               <input
//                 type="text"
//                 id="availabilityHours"
//                 name="attorneyFields.availabilityHours"
//                 value={profileData.attorneyFields.availabilityHours}
//                 onChange={handleChange}
//                 placeholder="e.g. Mon-Fri, 9am-5pm"
//               />
//             </div>

//             <div className="form-group">
//               <label>Accepted Payment Methods</label>
//               <div className="checkbox-grid">
//                 {paymentMethodOptions.map(method => (
//                   <label key={method} className="checkbox-label">
//                     <input
//                       type="checkbox"
//                       value={method}
//                       checked={profileData.attorneyFields.paymentMethods.includes(method)}
//                       onChange={(e) => handleArrayChange(e, 'attorneyFields.paymentMethods')}
//                     />
//                     <span>{method}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>

//             {errors.submit && <div className="error-message error-banner">{errors.submit}</div>}

//             <div className="form-buttons">
//               <motion.button
//                 type="button"
//                 className="btn btn-secondary"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={() => setStep(1)}
//               >
//                 Back
//               </motion.button>

//               <motion.button
//                 type="button"
//                 className="btn btn-primary"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={handleSubmit}
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting && <span className="spinner"></span>}
//                 Complete Profile
//               </motion.button>
//             </div>
//           </motion.div>
//         );
//       }

//       if (user.userType === 'firm') {
//         return (
//           <motion.div
//             variants={formVariants}
//             initial="hidden"
//             animate="visible"
//             exit="exit"
//             className="profile-form"
//           >
//             <h2>Law Firm Profile Details</h2>
//             <p className="form-subtitle">Enhance your firm's presence on AdvocateUs</p>

//             <div className="form-group profile-picture-upload">
//               <label>Firm Logo</label>
//               <div className="file-upload-container">
//                 {profileData.firmFields.firmLogo ? (
//                   <div className="image-preview">
//                     <img src={profileData.firmFields.firmLogo} alt="Firm Logo Preview" />
//                     <button
//                       type="button"
//                       className="remove-image"
//                       onClick={() => setProfileData(prev => ({
//                         ...prev,
//                         firmFields: {
//                           ...prev.firmFields,
//                           firmLogo: ''
//                         }
//                       }))}
//                     >
//                       Remove
//                     </button>
//                   </div>
//                 ) : (
//                   <div className="upload-placeholder">
//                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
//                       <polyline points="9 22 9 12 15 12 15 22"></polyline>
//                     </svg>
//                     <span>Upload Logo</span>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={(e) => handleFileUpload(e, 'firmLogo')}
//                     />
//                   </div>
//                 )}
//               </div>
//               <p className="input-description">Optional: Upload your firm's logo</p>
//             </div>

//             <div className="form-group">
//               <label htmlFor="websiteUrl">Website URL</label>
//               <input
//                 type="url"
//                 id="websiteUrl"
//                 name="firmFields.websiteUrl"
//                 value={profileData.firmFields.websiteUrl}
//                 onChange={handleChange}
//                 placeholder="e.g. https://yourfirm.com"
//               />
//             </div>

//             <div className="form-section">
//             <h3>Social Media Presence</h3>
//               <div className="form-row">
//                 <div className="form-group">
//                   <label htmlFor="linkedin">LinkedIn URL</label>
//                   <input
//                     type="url"
//                     id="linkedin"
//                     name="firmFields.socialMediaLinks.linkedin"
//                     value={profileData.firmFields.socialMediaLinks.linkedin}
//                     onChange={handleChange}
//                     placeholder="e.g. https://linkedin.com/company/yourfirm"
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label htmlFor="barAssociation">Bar Association URL</label>
//                   <input
//                     type="url"
//                     id="barAssociation"
//                     name="firmFields.socialMediaLinks.barAssociation"
//                     value={profileData.firmFields.socialMediaLinks.barAssociation}
//                     onChange={handleChange}
//                     placeholder="e.g. https://barassociation.com/yourfirm"
//                   />
//                 </div>
//               </div>

//               <div className="form-row">
//                 <div className="form-group">
//                   <label htmlFor="numberOfAttorneys">Number of Attorneys*</label>
//                   <input
//                     type="number"
//                     id="numberOfAttorneys"
//                     name="firmFields.numberOfAttorneys"
//                     value={profileData.firmFields.numberOfAttorneys}
//                     onChange={handleChange}
//                     className={errors['firmFields.numberOfAttorneys'] ? 'error' : ''}
//                     placeholder="e.g. 12"
//                   />
//                   {errors['firmFields.numberOfAttorneys'] && (
//                     <span className="error-message">{errors['firmFields.numberOfAttorneys']}</span>
//                   )}
//                 </div>
//               </div>

//             <div className="form-group">
//               <label htmlFor="acceptingNewClients" className="checkbox-label">
//                 <input
//                   type="checkbox"
//                   id="acceptingNewClients"
//                   name="firmFields.acceptingNewClients"
//                   checked={profileData.firmFields.acceptingNewClients}
//                   onChange={handleChange}
//                 />
//                 <span>Currently accepting new clients</span>
//               </label>
//             </div>

//             <div className="form-group">
//               <label>Legal Practice Areas</label>
//               <div className="checkbox-grid">
//                 {legalInterestOptions.map(interest => (
//                   <label key={interest} className="checkbox-label">
//                     <input
//                       type="checkbox"
//                       value={interest}
//                       checked={profileData.clientFields.legalInterests.includes(interest)}
//                       onChange={(e) => handleArrayChange(e, 'clientFields.legalInterests')}
//                     />
//                     <span>{interest}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>

//             <div className="form-group">
//               <label>Accepted Payment Methods</label>
//               <div className="checkbox-grid">
//                 {paymentMethodOptions.map(method => (
//                   <label key={method} className="checkbox-label">
//                     <input
//                       type="checkbox"
//                       value={method}
//                       checked={profileData.attorneyFields.paymentMethods.includes(method)}
//                       onChange={(e) => handleArrayChange(e, 'attorneyFields.paymentMethods')}
//                     />
//                     <span>{method}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>

//             {errors.submit && <div className="error-message error-banner">{errors.submit}</div>}

//             <div className="form-buttons">
//               <motion.button
//                 type="button"
//                 className="btn btn-secondary"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={() => setStep(1)}
//               >
//                 Back
//               </motion.button>

//               <motion.button
//                 type="button"
//                 className="btn btn-primary"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={handleSubmit}
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting && <span className="spinner"></span>}
//                 Complete Profile
//               </motion.button>
//             </div>
//           </motion.div>
//         );
//       }
//     }

//     // Default return if no conditions are met
//     return null;
//   };

//   return (
//     <div className="profile-setup-page">
//       <div className="container">
//         <div className="profile-setup-container">
//           <div className="steps-indicator">
//             <div className={`step ${step >= 1 ? 'active' : ''}`}>
//               <div className="step-number">1</div>
//               <span>Basic Info</span>
//             </div>
//             <div className="step-connector"></div>
//             <div className={`step ${step >= 2 ? 'active' : ''}`}>
//               <div className="step-number">2</div>
//               <span>Professional Details</span>
//             </div>
//           </div>

//           <AnimatePresence mode="wait">
//             {renderForm()}
//           </AnimatePresence>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ProfileSetup;
