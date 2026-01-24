export const getMe = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Unauthorized' });

    // Return complete user data based on role
    const userData = {
      _id: user._id,
      email: user.email,
      role: user.role,
      avatar: user.idProof,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
      isDeleted: user.isDeleted,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      idProof: user.idProof,
    };

    // Add role-specific fields
    if (user.role === 'client') {
      userData.firstName = user.firstName;
      userData.lastName = user.lastName;
      userData.phone = user.phone;
      userData.address = user.address;
      userData.profileImage = user.profileImage;
    } else if (
      user.role === 'lawyer' ||
      user.role === 'firm' ||
      user.role === 'employee'
    ) {
      userData.firstName = user.firstName;
      userData.lastName = user.lastName;
      userData.contact_phone = user.contact_phone;
      userData.address = user.address;
      userData.profileComplete = user.profileComplete;

      // Lawyer-specific fields
      if (user.role === 'lawyer') {
        userData.barNumber = user.barNumber;
        userData.yearsOfExperience = user.yearsOfExperience;
        userData.specialties = user.specialties;
      }

      // Firm-specific fields
      if (user.role === 'firm') {
        userData.firmName = user.firmName;
        userData.firmAddress = user.firmAddress;
        userData.regNumber = user.regNumber;
        userData.cityState = user.cityState;
        userData.website = user.website;
        userData.barNumber = user.barNumber;
        userData.yearsOfExperience = user.yearsOfExperience;
        userData.specialties = user.specialties;
      }

      // Employee-specific fields
      if (user.role === 'employee') {
        userData.barNumber = user.barNumber;
        userData.yearsOfExperience = user.yearsOfExperience;
        userData.specialties = user.specialties;
        userData.firmId = user.firmId;
      }
    }

    res.status(200).json(userData);
  } catch (err) {
    console.error('Error in getMe:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
