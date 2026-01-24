import { useEffect, useRef, useState } from 'react';
import {
  FaChevronDown,
  FaCircle,
  FaEnvelope,
  FaLinkedinIn,
  FaTwitter,
  FaUserPlus,
} from 'react-icons/fa';
import styled, { createGlobalStyle } from 'styled-components';
import image from '../../assets/images/law-office.jpg';
import NotificationsTab from '../../components/admin/NotificationsTab.jsx';
import PaymentsTab from '../../components/admin/PaymentGateway/PaymentsTab.jsx';
import ProfileTab from '../../components/admin/ProfileTab.jsx';
import TasksTab from '../../components/admin/TasksTab.jsx';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/legal/axios.js';
import { Link } from 'react-router-dom';
// import { FaChevronDown, FaCircle, FaUserPlus } from "react-icons/fa";
const GlobalStyle = createGlobalStyle`

  body {
    margin: 0;
    padding: 0;
    font-family: 'Outfit', 'Segoe UI', sans-serif;
    line-height: 1.6;
    color: #333;
    overflow-x: hidden;
    
    &.modal-open {
      overflow: hidden;
    }
  }

  * {
    box-sizing: border-box;
  }

  :root {
   --primary: #1a365d;
  --primary-light: #2c4f7c;
  --primary-dark: #0f2942;
  --secondary: #9c4221;
  --secondary-light: #c05621;
  --accent: #d69e2e;
  --accent-light: #ecc94b;
  --light: #f7fafc;
  --dark: #1a202c;
  --text: #2d3748;
  --text-light: #4a5568;
  --text-lighter: #718096;
  --success: #38a169;
  --error: #e53e3e;
  --gray-light: #edf2f7;
  --gray-medium: #e2e8f0;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 8px 16px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
  --transition: all 0.3s ease;
  }
`;

const AttorneysPage = styled.div`
  min-height: 100vh;
  background-color: var(--light);
`;

const AttorneysHero = styled.section`
  background:
    linear-gradient(rgba(26, 54, 93, 0.6), rgba(26, 54, 93, 0.65)),
    url(${image});
  background-size: cover;
  background-position: center;
  height: 450px;
  color: white;
  text-align: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1rem;

  &::before {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 80px;
    background: linear-gradient(transparent, rgba(255, 255, 255, 0.2));
    z-index: 1;
  }

  h1 {
    font-size: 3rem;
    margin-bottom: 1rem;
    color: white;
    line-height: 1.1;
  }

  @media (max-width: 768px) {
    height: 350px;

    h1 {
      font-size: 2.4rem;
    }
  }

  @media (max-width: 480px) {
    height: 300px;

    h1 {
      font-size: 2rem;
    }
  }
`;

const HeroContent = styled.div`
  max-width: 800px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
`;

const Subtitle = styled.p`
  font-size: 1.3rem;
  opacity: 0.9;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }

  @media (max-width: 480px) {
    font-size: 1rem;
  }
`;

const AttorneysContainer = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 4rem 2rem;

  @media (max-width: 768px) {
    padding: 3rem 1.5rem;
  }

  @media (max-width: 480px) {
    padding: 2rem 1rem;
  }
`;

const SectionIntro = styled.section`
  text-align: center;
  max-width: 800px;
  margin: 0 auto 3rem;
  position: relative;
  padding-top: 2rem;

  h2 {
    font-size: 2.4rem;
    margin-bottom: 1.2rem;
    position: relative;
    display: inline-block;

    &::after {
      content: '';
      position: absolute;
      width: 100px;
      height: 3px;
      background-color: var(--secondary);
      bottom: -12px;
      left: 50%;
      transform: translateX(-50%);
    }
  }

  p {
    color: var(--text-light);
    font-size: 1.1rem;
    line-height: 1.7;
    margin-top: 1.5rem;
  }

  @media (max-width: 768px) {
    h2 {
      font-size: 2rem;
    }

    p {
      font-size: 1rem;
    }
  }
`;

const IntroIcon = styled.div`
  width: 70px;
  height: 70px;
  background-color: var(--primary-light);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  color: white;
  box-shadow: var(--shadow);

  @media (max-width: 480px) {
    width: 60px;
    height: 60px;
  }
`;

const FilterControls = styled.div`
  display: flex;
  margin-bottom: 1rem;
  background: white;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--gray-light);
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
    padding: 1rem;
  }
`;

const DetailWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  width: 100%;
`;

const BackButton = styled.button`
  align-self: flex-start;
  margin-bottom: 1rem;
  background: none;
  border: none;
  color: var(--primary);
  font-size: 1rem;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
`;

// Make DetailCardContent narrower & centered

const FilterGroup = styled.div`
  position: relative;
  min-width: 200px;
  flex: 1;

  @media (max-width: 768px) {
    min-width: 100%;
  }
`;

const FilterLabel = styled.label`
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 0.5rem;

  @media (max-width: 480px) {
    font-size: 0.9rem;
  }
`;

const FilterSelect = styled.div`
  position: relative;
`;

const FilterHeader = styled.button`
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--gray-light);
  background-color: white;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-dark);
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-light);
  }

  &.active {
    border-color: var(--primary);
  }

  @media (max-width: 480px) {
    padding: 0.6rem 0.8rem;
    font-size: 0.9rem;
  }
`;

const DropdownIcon = styled.span`
  transition: transform 0.2s ease;
  display: flex;
  align-items: center;

  &.open {
    transform: rotate(180deg);
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid var(--gray-light);
  border-radius: 6px;
  margin-top: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 10;
  max-height: 300px;
  overflow-y: auto;
  display: ${(props) => (props.$isOpen ? 'block' : 'none')};
`;

const DropdownItem = styled.button`
  width: 100%;
  padding: 0.75rem 1rem;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.95rem;
  color: var(--text-dark);
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--primary-light);
    color: white;
  }

  &.active {
    background-color: var(--primary);
    color: white;
    font-weight: 600;
  }

  @media (max-width: 480px) {
    padding: 0.6rem 0.8rem;
    font-size: 0.9rem;
  }
`;

const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  padding: 0.75rem 1rem;
  background-color: white;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--gray-light);
  font-size: 0.95rem;
  color: var(--text-dark);
  flex-wrap: wrap;

  @media (max-width: 480px) {
    font-size: 0.9rem;
    padding: 0.6rem;
    gap: 0.3rem;
  }
`;

const OnlineStatus = styled.span`
  display: flex;
  align-items: center;
  gap: 0.3rem;

  &.online {
    color: #2ecc71;
  }

  &.offline {
    color: #e74c3c;
  }
`;

const AttorneyStatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.8rem;
  margin-left: 0.5rem;

  &.online {
    color: #2ecc71;
  }

  &.offline {
    color: #e74c3c;
  }

  @media (max-width: 480px) {
    font-size: 0.7rem;
    margin-left: 0.3rem;
  }
`;

const AttorneysGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2.5rem;
  margin-bottom: 4rem;

  @media (max-width: 992px) {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const AttorneyCard = styled.article`
  background-color: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: var(--shadow);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  border: 1px solid var(--gray-medium);
  display: flex;
  flex-direction: column;
  height: 100%;

  &:hover {
    transform: translateY(-7px);
    box-shadow: var(--shadow-md);
  }
`;

const AttorneyImageContainer = styled.div`
  position: relative;
  padding-top: 100%;
  overflow: hidden;
`;

const AttorneyImage = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;

  ${AttorneyCard}:hover & {
    transform: scale(1.05);
  }
`;

const AttorneySocial = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 1rem;
  padding: 1.2rem;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  transform: translateY(100%);
  transition: transform 0.3s ease;

  ${AttorneyCard}:hover & {
    transform: translateY(0);
  }

  a {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background-color: white;
    border-radius: 50%;
    color: var(--primary);
    transition: var(--transition);

    &:hover {
      background-color: var(--secondary);
      color: white;
      transform: translateY(-3px);
    }
  }

  @media (max-width: 480px) {
    padding: 1rem;
    gap: 0.8rem;

    a {
      width: 36px;
      height: 36px;
      font-size: 0.9rem;
    }
  }
`;

const AttorneyInfo = styled.div`
  padding: 1.8rem;
  flex: 1;
  display: flex;
  flex-direction: column;

  h3 {
    font-size: 1.5rem;
    margin-bottom: 0.3rem;
    font-family: 'Cormorant Garamond', serif;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }

  @media (max-width: 768px) {
    padding: 1.5rem;
  }

  @media (max-width: 480px) {
    padding: 1.2rem;

    h3 {
      font-size: 1.3rem;
    }
  }
`;

const AttorneyTitle = styled.p`
  color: var(--secondary);
  font-size: 1rem;
  font-weight: 500;
  margin-bottom: 1rem;

  @media (max-width: 480px) {
    font-size: 0.9rem;
    margin-bottom: 0.8rem;
  }
`;

const AttorneySpecialties = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;

  @media (max-width: 480px) {
    gap: 0.4rem;
    margin-bottom: 1.2rem;
  }
`;

const SpecialtyTag = styled.span`
  background-color: var(--primary-light);
  color: white;
  font-size: 0.8rem;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  display: inline-block;

  @media (max-width: 480px) {
    font-size: 0.7rem;
    padding: 0.2rem 0.6rem;
  }
`;

const MoreDetailsButton = styled.button`
  background-color: var(--primary-light);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  margin-top: auto;
  transition: all 0.3s ease;
  width: 100%;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  &:hover {
    background-color: var(--primary);
    transform: translateY(-2px);
  }

  @media (max-width: 480px) {
    padding: 0.6rem 1rem;
    font-size: 0.9rem;
  }
`;

const AttorneyDetailCard = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
  opacity: ${(props) => (props.$isOpen ? 1 : 0)};
  visibility: ${(props) => (props.$isOpen ? 'visible' : 'hidden')};
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    padding: 1rem;
  }

  @media (max-width: 480px) {
    padding: 0.5rem;
  }
`;

const DetailCardContent = styled.div`
  background-color: white;
  border-radius: 10px;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  animation: ${(props) => (props.$isOpen ? 'fadeInUp 0.4s ease' : 'none')};

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 768px) {
    max-height: 95vh;
  }
`;

const DetailCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--gray-light);
  position: sticky;
  top: 0;
  background-color: white;
  z-index: 1;

  h3 {
    font-size: 1.8rem;
    margin: 0;
    color: var(--primary);
  }

  button {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: var(--text-light);
    transition: color 0.2s ease;
    padding: 0.5rem;

    &:hover {
      color: var(--primary);
    }
  }

  @media (max-width: 768px) {
    padding: 1.2rem;

    h3 {
      font-size: 1.5rem;
    }
  }

  @media (max-width: 480px) {
    padding: 1rem;

    h3 {
      font-size: 1.3rem;
    }

    button {
      font-size: 1.3rem;
    }
  }
`;

const DetailCardBody = styled.div`
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 2rem;
  padding: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 250px 1fr;
    gap: 1.5rem;
    padding: 1.5rem;
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }

  @media (max-width: 480px) {
    gap: 1rem;
    padding: 1rem;
  }
`;

const DetailCardImage = styled.div`
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  height: 350px;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: 768px) {
    height: 300px;
  }

  @media (max-width: 640px) {
    height: 400px;
  }

  @media (max-width: 480px) {
    height: 300px;
  }
`;

const DetailCardInfo = styled.div`
  h4 {
    font-size: 1.3rem;
    margin-top: 0;
    margin-bottom: 1rem;
    color: var(--primary);
  }

  @media (max-width: 768px) {
    h4 {
      font-size: 1.2rem;
    }
  }

  @media (max-width: 480px) {
    h4 {
      font-size: 1.1rem;
      margin-bottom: 0.8rem;
    }
  }
`;

const DetailSection = styled.div`
  margin-bottom: 1.5rem;

  h5 {
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
    color: var(--text-dark);
  }

  p {
    margin: 0;
    color: var(--text-light);
    line-height: 1.6;
  }

  @media (max-width: 768px) {
    margin-bottom: 1.2rem;

    h5 {
      font-size: 1rem;
    }
  }

  @media (max-width: 480px) {
    margin-bottom: 1rem;

    h5 {
      font-size: 0.95rem;
    }

    p {
      font-size: 0.9rem;
    }
  }
`;

const DetailList = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.5rem 1rem;
  margin: 0;

  dt {
    font-weight: 600;
    color: var(--text-dark);
  }

  dd {
    margin: 0;
    color: var(--text-light);
  }

  @media (max-width: 480px) {
    gap: 0.4rem 0.8rem;

    dt,
    dd {
      font-size: 0.9rem;
    }
  }
`;

const ContactButton = styled.a`
  display: inline-block;
  background-color: var(--primary);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  margin-top: 1rem;
  transition: all 0.3s ease;

  &:hover {
    background-color: var(--primary-dark);
    transform: translateY(-2px);
  }

  @media (max-width: 480px) {
    padding: 0.6rem 1.2rem;
    font-size: 0.9rem;
    margin-top: 0.8rem;
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;

  a {
    color: var(--primary);
    font-size: 1.5rem;
    transition: color 0.2s ease;

    &:hover {
      color: var(--primary-dark);
    }
  }

  @media (max-width: 480px) {
    gap: 0.8rem;

    a {
      font-size: 1.3rem;
    }
  }
`;

const TeamCTA = styled.section`
  text-align: center;
  background-color: var(--primary);
  padding: 3rem;
  border-radius: 10px;
  color: white;
  box-shadow: var(--shadow);
  margin-top: 2rem;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    width: 200px;
    height: 200px;
    background-color: rgba(255, 255, 255, 0.05);
    border-radius: 50%;
    top: -100px;
    right: -50px;
  }

  &::after {
    content: '';
    position: absolute;
    width: 150px;
    height: 150px;
    background-color: rgba(255, 255, 255, 0.05);
    border-radius: 50%;
    bottom: -50px;
    left: -50px;
  }

  h3 {
    font-size: 2.2rem;
    margin-bottom: 1rem;
    color: white;
  }

  p {
    max-width: 600px;
    margin: 0 auto 2rem;
    font-size: 1.1rem;
    opacity: 0.9;
  }

  .btn {
    background-color: var(--secondary);
    color: var(--dark);
    font-weight: 600;
    min-width: 200px;
  }

  .btn:hover {
    background-color: var(--secondary-light);
    transform: translateY(-3px);
  }

  @media (max-width: 768px) {
    padding: 2rem;

    h3 {
      font-size: 1.8rem;
    }

    p {
      font-size: 1rem;
    }
  }

  @media (max-width: 480px) {
    padding: 1.5rem;

    h3 {
      font-size: 1.5rem;
    }

    p {
      font-size: 0.95rem;
      margin-bottom: 1.5rem;
    }

    .btn {
      min-width: auto;
      width: 100%;
    }
  }
`;

// — your GlobalStyle and all styled-components (copy from your AttorneyCardStyles) —
/* … */

const OurAttorneys = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('name-asc');
  const [filterBy, setFilterBy] = useState('all');
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const sortRef = useRef();
  const filterRef = useRef();
  const [onlineStatuses, setOnlineStatuses] = useState({});
  const { socket, isConnected } = useSocket();

  console.log('LMD.jsx render', { selectedLawyer, activeTab });

  useEffect(() => {
    console.log('lawyerDashboard mounted');
    api
      .get('/lawyers')
      .then((res) => {
        let arr = Array.isArray(res.data) ? res.data : res.data.lawyers || [];
        console.log('Fetched lawyers/employees data:', arr);
        // Normalize _id for online status tracking
        arr = arr.map((lawyer) => ({
          ...lawyer,
          _id: lawyer._id || lawyer.id,
        }));
        console.log('Normalized lawyers/employees data:', arr);
        setLawyers(arr);
      })
      .catch((err) => {
        console.error('Error fetching lawyers:', err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    console.log(
      'LMD socket useEffect - isConnected:',
      isConnected,
      'socket:',
      socket
    );
    if (!isConnected) return;
    const handleLawyerStatusChanged = ({ lawyerId, status }) => {
      console.log('Received lawyerStatusChanged:', lawyerId, status);
      setLawyers((prev) =>
        prev.map((l) =>
          l._id === lawyerId ? { ...l, isOnline: status === 'online' } : l
        )
      );
    };

    const handleEmployeeStatusChanged = ({ employeeId, status }) => {
      console.log('Received employeeStatusChanged:', employeeId, status);
      console.log('Current lawyers state before update:', lawyers);
      setLawyers((prev) => {
        const updated = prev.map((l) => {
          console.log(
            `Comparing ${l._id} with ${employeeId}:`,
            l._id === employeeId
          );
          return l._id === employeeId
            ? { ...l, isOnline: status === 'online' }
            : l;
        });
        console.log('Updated lawyers state:', updated);
        return updated;
      });
    };

    socket.on('lawyerStatusChanged', handleLawyerStatusChanged);
    socket.on('employeeStatusChanged', handleEmployeeStatusChanged);

    return () => {
      socket.off('lawyerStatusChanged', handleLawyerStatusChanged);
      socket.off('employeeStatusChanged', handleEmployeeStatusChanged);
    };
  }, [isConnected, socket]);

  // sort
  const sorted = [...lawyers].sort((a, b) => {
    const aName = a.firstName || a.name || '';
    const bName = b.firstName || b.name || '';
    if (sortBy === 'name-asc') return aName.localeCompare(bName);
    if (sortBy === 'name-desc') return bName.localeCompare(aName);
    if (sortBy === 'exp-high')
      return (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0);
    if (sortBy === 'exp-low')
      return (a.yearsOfExperience || 0) - (b.yearsOfExperience || 0);
    return 0;
  });

  // filter
  const filtered = sorted.filter((l) => {
    if (filterBy === 'online') return l.isOnline;
    if (filterBy === 'offline') return !l.isOnline;
    if (filterBy === 'senior') return (l.yearsOfExperience || 0) >= 10;
    if (filterBy === 'junior') return (l.yearsOfExperience || 0) < 10;
    return true;
  });

  const onlineCount = lawyers.filter((l) => l.isOnline).length;

  const selectLawyer = (l) => {
    console.log('selectLawyer called with:', l);
    setSelectedLawyer(l);
    setActiveTab('profile');
    console.log(
      'After selectLawyer: selectedLawyer',
      l,
      'activeTab',
      'profile'
    );
  };
  const closeDetail = () => {
    console.log('closeDetail called');
    setSelectedLawyer(null);
  };

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;

  return (
    <>
      <GlobalStyle />
      <AttorneysPage>

        <AttorneysContainer>
          {/* only show filters + status when no card is selected */}
          {!selectedLawyer && (
            // FaUserPlus is optional, just for icon

            <>
              <FilterControls
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px', // ✅ consistent spacing between groups
                  flexWrap: 'wrap',
                }}
              >
                {/* 🔹 Sort By */}
                <FilterGroup ref={sortRef}>
                  <FilterLabel>Sort by:</FilterLabel>
                  <FilterSelect>
                    <FilterHeader
                      onClick={() => setSortDropdownOpen((o) => !o)}
                    >
                      {
                        {
                          'name-asc': 'Name A–Z',
                          'name-desc': 'Name Z–A',
                          'exp-high': 'Experience High→Low',
                          'exp-low': 'Experience Low→High',
                        }[sortBy]
                      }
                      <FaChevronDown />
                    </FilterHeader>
                    <DropdownMenu $isOpen={sortDropdownOpen}>
                      {[
                        ['name-asc', 'Name (A–Z)'],
                        ['name-desc', 'Name (Z–A)'],
                        ['exp-high', 'Experience (High→Low)'],
                        ['exp-low', 'Experience (Low→High)'],
                      ].map(([val, label]) => (
                        <DropdownItem
                          key={val}
                          className={sortBy === val ? 'active' : ''}
                          onClick={() => {
                            setSortBy(val);
                            setSortDropdownOpen(false);
                          }}
                        >
                          {label}
                        </DropdownItem>
                      ))}
                    </DropdownMenu>
                  </FilterSelect>
                </FilterGroup>

                {/* 🔹 Filter By */}
                <FilterGroup ref={filterRef}>
                  <FilterLabel>Filter by:</FilterLabel>
                  <FilterSelect>
                    <FilterHeader
                      onClick={() => setFilterDropdownOpen((o) => !o)}
                    >
                      {
                        {
                          all: 'All Attorneys',
                          online: 'Online',
                          offline: 'Offline',
                          senior: 'Senior (≥10)',
                          junior: 'Junior (<10)',
                        }[filterBy]
                      }
                      <FaChevronDown />
                    </FilterHeader>
                    <DropdownMenu $isOpen={filterDropdownOpen}>
                      {[
                        ['all', 'All Attorneys'],
                        ['online', 'Online'],
                        ['offline', 'Offline'],
                        ['senior', 'Senior (≥10 yrs)'],
                        ['junior', 'Junior (<10 yrs)'],
                      ].map(([val, label]) => (
                        <DropdownItem
                          key={val}
                          className={filterBy === val ? 'active' : ''}
                          onClick={() => {
                            setFilterBy(val);
                            setFilterDropdownOpen(false);
                          }}
                        >
                          {label}
                        </DropdownItem>
                      ))}
                    </DropdownMenu>
                  </FilterSelect>
                </FilterGroup>

                {/* 🔹 Invite Employee */}
                <FilterGroup>
                  <Link
                    to="/admin/invite-employee"
                    className="invite-btn"
                    style={{
                      marginTop: '24px', // ✅ aligns with dropdowns
                      marginLeft: '88px', // ✅ pushes to right
                      display: 'inline-flex',
                      alignItems: 'center',
                      height: '40px',
                      gap: '6px',
                      padding: '6px 12px', // ✅ same vertical rhythm as dropdowns
                      background: '#2563eb',
                      color: '#fff',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontWeight: '500',
                      fontSize: '14px',
                      whiteSpace: 'nowrap',
                      lineHeight: '1.2',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      transition: 'background 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1d4ed8';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#2563eb';
                    }}
                  >
                    <FaUserPlus size={14} /> Invite Employee
                  </Link>
                </FilterGroup>
              </FilterControls>

              {/* 🔹 Availability Status */}
              <StatusIndicator
                style={{
                  marginTop: '12px', // ✅ clear spacing from filters
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  color: '#374151',
                }}
              >
                <span>Availability:</span>
                <OnlineStatus className="online">
                  <FaCircle /> {onlineCount} Online
                </OnlineStatus>
                <span>•</span>
                <OnlineStatus className="offline">
                  <FaCircle /> {lawyers.length - onlineCount} Offline
                </OnlineStatus>
              </StatusIndicator>
            </>
          )}

          {/* grid vs detail */}
          {!selectedLawyer ? (
            <AttorneysGrid>
              {filtered.map((l) => (
                <AttorneyCard key={l._id} onClick={() => selectLawyer(l)}>
                  <AttorneyImageContainer>
                    <AttorneyImage
                      src={
                        l.avatar ||
                        'https://ui-avatars.com/api/?name=' +
                          encodeURIComponent(l.firstName + ' ' + l.lastName) +
                          '&background=1a365d&color=fff&size=256&font-size=0.3'
                      }
                      alt={`${l.firstName} ${l.lastName}`}
                    />
                    <AttorneySocial>
                      <a href={`mailto:${l.email}`}>
                        <FaEnvelope />
                      </a>
                      <a href="#">
                        <FaLinkedinIn />
                      </a>
                      <a href="#">
                        <FaTwitter />
                      </a>
                    </AttorneySocial>
                  </AttorneyImageContainer>
                  <AttorneyInfo>
                    <h3>
                      {l.name || `${l.firstName || ''} ${l.lastName || ''}`}
                      <AttorneyStatusBadge
                        className={l.isOnline ? 'online' : 'offline'}
                      >
                        <FaCircle size={8} />{' '}
                        {l.isOnline ? 'Online' : 'Offline'}
                      </AttorneyStatusBadge>
                    </h3>
                    <AttorneyTitle>{l.practiceAreas?.[0] || '—'}</AttorneyTitle>
                    <AttorneySpecialties>
                      {l.specialties?.map((s) => (
                        <SpecialtyTag key={s}>{s}</SpecialtyTag>
                      ))}
                    </AttorneySpecialties>
                    <MoreDetailsButton>View Details</MoreDetailsButton>
                  </AttorneyInfo>
                </AttorneyCard>
              ))}
            </AttorneysGrid>
          ) : (
            <div className="detail-wrapper">
              {console.log('selectedLawyer', selectedLawyer)}
              {console.log('activeTab', activeTab)}
              <button
                onClick={closeDetail}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#f4f6fa',
                  color: '#1a365d',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 18px',
                  fontSize: '1rem',
                  fontWeight: 500,
                  boxShadow: '0 2px 8px rgba(30,64,175,0.06)',
                  cursor: 'pointer',
                  marginBottom: 18,
                  transition: 'background 0.2s, box-shadow 0.2s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = '#e8ecf4';
                  e.currentTarget.style.boxShadow =
                    '0 4px 16px rgba(30,64,175,0.10)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = '#f4f6fa';
                  e.currentTarget.style.boxShadow =
                    '0 2px 8px rgba(30,64,175,0.06)';
                }}
              >
                <span style={{ fontSize: '1.1rem', marginRight: 6 }}>←</span>{' '}
                Back to List
              </button>
              <nav
                style={{
                  display: 'flex',
                  gap: '2.2rem',
                  marginBottom: '2.2rem',
                  background: '#f4f6fa',
                  borderRadius: '10px',
                  padding: '8px 18px',
                  boxShadow: '0 2px 8px rgba(30,64,175,0.04)',
                }}
              >
                {['profile', 'tasks', 'notifications', 'payments'].map(
                  (tab) => (
                    <button
                      key={tab}
                      onClick={() => {
                        console.log('Tab button clicked:', tab);
                        console.log('Current selectedLawyer:', selectedLawyer);
                        setActiveTab(tab);
                        console.log('Tab changed to', tab);
                        if (tab === 'notifications') {
                          console.log('Notifications tab clicked!');
                          console.log(
                            'selectedLawyer._id:',
                            selectedLawyer?._id
                          );
                        }
                      }}
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: '8px 0',
                        fontSize: '1.08rem',
                        fontWeight: 500,
                        color: activeTab === tab ? '#1a365d' : '#64748b',
                        borderBottom:
                          activeTab === tab
                            ? '2.5px solid #2563eb'
                            : '2.5px solid transparent',
                        transition: 'color 0.2s, border-bottom 0.2s',
                        cursor: 'pointer',
                        outline: 'none',
                        minWidth: 90,
                      }}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  )
                )}
              </nav>

              {activeTab === 'profile' && selectedLawyer && (
                <ProfileTab lawyer={selectedLawyer} />
              )}
              {activeTab === 'tasks' && selectedLawyer && (
                <TasksTab lawyerId={selectedLawyer._id} />
              )}
              {activeTab === 'notifications' && selectedLawyer && (
                <div>
                  {console.log(
                    'Rendering NotificationsTab with lawyerId:',
                    selectedLawyer._id
                  )}
                  <NotificationsTab lawyerId={selectedLawyer._id} />
                </div>
              )}
              {activeTab === 'payments' && selectedLawyer && (
                <PaymentsTab lawyerId={selectedLawyer._id} />
              )}
            </div>
          )}
        </AttorneysContainer>
      </AttorneysPage>
    </>
  );
};

export default OurAttorneys;
