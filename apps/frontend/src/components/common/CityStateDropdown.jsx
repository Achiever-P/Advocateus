import React, { useState, useEffect, useRef } from 'react';

const CityStateDropdown = ({
  value,
  onChange,
  onBlur,
  error,
  className = '',
  placeholder = 'e.g. Mumbai, Maharashtra',
  required = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredCities, setFilteredCities] = useState([]);
  const [inputValue, setInputValue] = useState(value || '');
  const dropdownRef = useRef(null);

  // Comprehensive list of major Indian cities and states
  const citiesList = [
    // Maharashtra
    'Mumbai, Maharashtra',
    'Pune, Maharashtra',
    'Nagpur, Maharashtra',
    'Thane, Maharashtra',
    'Nashik, Maharashtra',
    'Aurangabad, Maharashtra',
    'Solapur, Maharashtra',
    'Kolhapur, Maharashtra',
    'Amravati, Maharashtra',
    'Nanded, Maharashtra',

    // Delhi
    'New Delhi, Delhi',
    'Delhi, Delhi',

    // Karnataka
    'Bangalore, Karnataka',
    'Mysore, Karnataka',
    'Hubli, Karnataka',
    'Mangalore, Karnataka',
    'Belgaum, Karnataka',
    'Gulbarga, Karnataka',
    'Davanagere, Karnataka',
    'Bellary, Karnataka',
    'Bijapur, Karnataka',
    'Shimoga, Karnataka',

    // Tamil Nadu
    'Chennai, Tamil Nadu',
    'Coimbatore, Tamil Nadu',
    'Madurai, Tamil Nadu',
    'Salem, Tamil Nadu',
    'Tiruchirappalli, Tamil Nadu',
    'Vellore, Tamil Nadu',
    'Erode, Tamil Nadu',
    'Tiruppur, Tamil Nadu',
    'Thoothukkudi, Tamil Nadu',
    'Dindigul, Tamil Nadu',

    // Telangana
    'Hyderabad, Telangana',
    'Warangal, Telangana',
    'Nizamabad, Telangana',
    'Karimnagar, Telangana',
    'Khammam, Telangana',

    // Andhra Pradesh
    'Visakhapatnam, Andhra Pradesh',
    'Vijayawada, Andhra Pradesh',
    'Guntur, Andhra Pradesh',
    'Nellore, Andhra Pradesh',
    'Kurnool, Andhra Pradesh',
    'Rajahmundry, Andhra Pradesh',
    'Kakinada, Andhra Pradesh',
    'Tirupati, Andhra Pradesh',

    // Gujarat
    'Ahmedabad, Gujarat',
    'Surat, Gujarat',
    'Vadodara, Gujarat',
    'Rajkot, Gujarat',
    'Bhavnagar, Gujarat',
    'Jamnagar, Gujarat',
    'Gandhinagar, Gujarat',
    'Anand, Gujarat',
    'Bharuch, Gujarat',
    'Valsad, Gujarat',

    // Uttar Pradesh
    'Lucknow, Uttar Pradesh',
    'Kanpur, Uttar Pradesh',
    'Varanasi, Uttar Pradesh',
    'Agra, Uttar Pradesh',
    'Prayagraj, Uttar Pradesh',
    'Bareilly, Uttar Pradesh',
    'Gorakhpur, Uttar Pradesh',
    'Aligarh, Uttar Pradesh',
    'Moradabad, Uttar Pradesh',
    'Saharanpur, Uttar Pradesh',

    // West Bengal
    'Kolkata, West Bengal',
    'Howrah, West Bengal',
    'Durgapur, West Bengal',
    'Asansol, West Bengal',
    'Siliguri, West Bengal',
    'Bardhaman, West Bengal',
    'Malda, West Bengal',
    'Baharampur, West Bengal',
    'Habra, West Bengal',
    'Kharagpur, West Bengal',

    // Rajasthan
    'Jaipur, Rajasthan',
    'Jodhpur, Rajasthan',
    'Kota, Rajasthan',
    'Bikaner, Rajasthan',
    'Ajmer, Rajasthan',
    'Udaipur, Rajasthan',
    'Bhilwara, Rajasthan',
    'Alwar, Rajasthan',
    'Sri Ganganagar, Rajasthan',
    'Sikar, Rajasthan',

    // Madhya Pradesh
    'Bhopal, Madhya Pradesh',
    'Indore, Madhya Pradesh',
    'Jabalpur, Madhya Pradesh',
    'Gwalior, Madhya Pradesh',
    'Ujjain, Madhya Pradesh',
    'Sagar, Madhya Pradesh',
    'Dewas, Madhya Pradesh',
    'Satna, Madhya Pradesh',
    'Ratlam, Madhya Pradesh',
    'Rewa, Madhya Pradesh',

    // Kerala
    'Thiruvananthapuram, Kerala',
    'Kochi, Kerala',
    'Kozhikode, Kerala',
    'Thrissur, Kerala',
    'Kollam, Kerala',
    'Alappuzha, Kerala',
    'Palakkad, Kerala',
    'Kannur, Kerala',
    'Kottayam, Kerala',
    'Malappuram, Kerala',

    // Punjab
    'Chandigarh, Punjab',
    'Ludhiana, Punjab',
    'Amritsar, Punjab',
    'Jalandhar, Punjab',
    'Patiala, Punjab',
    'Bathinda, Punjab',
    'Pathankot, Punjab',
    'Hoshiarpur, Punjab',
    'Moga, Punjab',
    'Firozpur, Punjab',

    // Haryana
    'Gurgaon, Haryana',
    'Faridabad, Haryana',
    'Panipat, Haryana',
    'Yamunanagar, Haryana',
    'Rohtak, Haryana',
    'Hisar, Haryana',
    'Karnal, Haryana',
    'Sonipat, Haryana',
    'Ambala, Haryana',
    'Bhiwani, Haryana',

    // Bihar
    'Patna, Bihar',
    'Gaya, Bihar',
    'Bhagalpur, Bihar',
    'Muzaffarpur, Bihar',
    'Purnia, Bihar',
    'Darbhanga, Bihar',
    'Arrah, Bihar',
    'Begusarai, Bihar',
    'Katihar, Bihar',
    'Chhapra, Bihar',

    // Odisha
    'Bhubaneswar, Odisha',
    'Cuttack, Odisha',
    'Rourkela, Odisha',
    'Brahmapur, Odisha',
    'Sambalpur, Odisha',
    'Puri, Odisha',
    'Balasore, Odisha',
    'Bhadrak, Odisha',
    'Baripada, Odisha',
    'Jharsuguda, Odisha',

    // Assam
    'Guwahati, Assam',
    'Silchar, Assam',
    'Dibrugarh, Assam',
    'Jorhat, Assam',
    'Nagaon, Assam',
    'Tinsukia, Assam',
    'Tezpur, Assam',
    'Karimganj, Assam',
    'Sivasagar, Assam',
    'Goalpara, Assam',

    // Jharkhand
    'Ranchi, Jharkhand',
    'Jamshedpur, Jharkhand',
    'Dhanbad, Jharkhand',
    'Bokaro, Jharkhand',
    'Hazaribagh, Jharkhand',
    'Giridih, Jharkhand',
    'Deoghar, Jharkhand',
    'Phusro, Jharkhand',
    'Adityapur, Jharkhand',
    'Chatra, Jharkhand',

    // Chhattisgarh
    'Raipur, Chhattisgarh',
    'Bhilai, Chhattisgarh',
    'Korba, Chhattisgarh',
    'Bilaspur, Chhattisgarh',
    'Durg, Chhattisgarh',
    'Rajnandgaon, Chhattisgarh',
    'Jagdalpur, Chhattisgarh',
    'Ambikapur, Chhattisgarh',
    'Dhamtari, Chhattisgarh',
    'Raigarh, Chhattisgarh',

    // Uttarakhand
    'Dehradun, Uttarakhand',
    'Haridwar, Uttarakhand',
    'Roorkee, Uttarakhand',
    'Haldwani, Uttarakhand',
    'Rudrapur, Uttarakhand',
    'Kashipur, Uttarakhand',
    'Rishikesh, Uttarakhand',
    'Nainital, Uttarakhand',
    'Almora, Uttarakhand',
    'Pithoragarh, Uttarakhand',

    // Himachal Pradesh
    'Shimla, Himachal Pradesh',
    'Solan, Himachal Pradesh',
    'Mandi, Himachal Pradesh',
    'Kullu, Himachal Pradesh',
    'Dharamshala, Himachal Pradesh',
    'Bilaspur, Himachal Pradesh',
    'Una, Himachal Pradesh',
    'Hamirpur, Himachal Pradesh',
    'Chamba, Himachal Pradesh',
    'Kangra, Himachal Pradesh',

    // Jammu and Kashmir
    'Srinagar, Jammu and Kashmir',
    'Jammu, Jammu and Kashmir',
    'Anantnag, Jammu and Kashmir',
    'Baramulla, Jammu and Kashmir',
    'Udhampur, Jammu and Kashmir',
    'Kathua, Jammu and Kashmir',
    'Rajouri, Jammu and Kashmir',
    'Poonch, Jammu and Kashmir',
    'Doda, Jammu and Kashmir',
    'Kishtwar, Jammu and Kashmir',

    // Goa
    'Panaji, Goa',
    'Margao, Goa',
    'Vasco da Gama, Goa',
    'Mapusa, Goa',
    'Ponda, Goa',

    // Tripura
    'Agartala, Tripura',
    'Udaipur, Tripura',
    'Dharmanagar, Tripura',
    'Kailasahar, Tripura',
    'Belonia, Tripura',

    // Manipur
    'Imphal, Manipur',
    'Thoubal, Manipur',
    'Bishnupur, Manipur',
    'Churachandpur, Manipur',
    'Ukhrul, Manipur',

    // Meghalaya
    'Shillong, Meghalaya',
    'Tura, Meghalaya',
    'Jowai, Meghalaya',
    'Nongstoin, Meghalaya',
    'Williamnagar, Meghalaya',

    // Nagaland
    'Kohima, Nagaland',
    'Dimapur, Nagaland',
    'Mokokchung, Nagaland',
    'Tuensang, Nagaland',
    'Wokha, Nagaland',

    // Mizoram
    'Aizawl, Mizoram',
    'Lunglei, Mizoram',
    'Saiha, Mizoram',
    'Champhai, Mizoram',
    'Serchhip, Mizoram',

    // Arunachal Pradesh
    'Itanagar, Arunachal Pradesh',
    'Naharlagun, Arunachal Pradesh',
    'Pasighat, Arunachal Pradesh',
    'Bomdila, Arunachal Pradesh',
    'Tawang, Arunachal Pradesh',

    // Sikkim
    'Gangtok, Sikkim',
    'Namchi, Sikkim',
    'Gyalshing, Sikkim',
    'Mangan, Sikkim',
    'Ravangla, Sikkim',
  ];

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    // Create a proper event object with the correct name
    const event = {
      target: {
        name: 'cityState',
        value: newValue,
      },
    };
    onChange(event);

    if (newValue.trim() === '') {
      setFilteredCities([]);
      setIsOpen(false);
      return;
    }

    const filtered = citiesList.filter((city) =>
      city.toLowerCase().includes(newValue.toLowerCase())
    );
    setFilteredCities(filtered);
    setIsOpen(filtered.length > 0);
  };

  const handleSelectCity = (city) => {
    setInputValue(city);
    onChange({ target: { name: 'cityState', value: city } });
    setIsOpen(false);
  };

  const handleInputBlur = (e) => {
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
    // Create a proper event object with the correct name
    const event = {
      target: {
        name: 'cityState',
        value: inputValue,
      },
    };
    if (onBlur) onBlur(event);
  };

  return (
    <div className={`city-state-dropdown ${className}`} ref={dropdownRef}>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        onFocus={() => {
          if (inputValue.trim() !== '') {
            const filtered = citiesList.filter((city) =>
              city.toLowerCase().includes(inputValue.toLowerCase())
            );
            setFilteredCities(filtered);
            setIsOpen(filtered.length > 0);
          }
        }}
        placeholder={placeholder}
        required={required}
        className={`signup-input-main ${error ? 'signup-input-error' : ''}`}
        autoComplete="off"
      />

      {isOpen && filteredCities.length > 0 && (
        <div className="city-state-dropdown-list">
          {filteredCities.map((city, index) => (
            <div
              key={index}
              className="city-state-dropdown-item"
              onClick={() => handleSelectCity(city)}
            >
              {city}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CityStateDropdown;
