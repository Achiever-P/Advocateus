import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaSearch,
  FaBookOpen,
  FaChartBar,
  FaStar,
  FaHistory,
  FaBookmark,
  FaFilter,
  FaDownload,
  FaShare,
  FaPrint,
  FaRegBell,
  FaUserTie,
  FaBalanceScale,
  FaGavel,
  FaChevronRight,
  FaAngleLeft,
  FaAngleRight,
} from 'react-icons/fa';
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Badge,
  ListGroup,
  Spinner,
} from 'react-bootstrap';
import styled, { keyframes } from 'styled-components';
import libraryBg from '../../assets/images/library-background.jpg';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeInUp = keyframes`
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
`;

const popIn = keyframes`
  0% { 
    opacity: 0;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: scale(1);
  }
`;

// Styled Components
const ElibraryPage = styled.div`
  min-height: calc(100vh - 60px);
  overflow-x: hidden;
  background-color: #f8fafc;
`;

const ElibraryHero = styled.section`
  background:
    linear-gradient(135deg, rgba(26, 54, 93, 0.8), rgba(26, 54, 93, 0.85)),
    url(${libraryBg});
  background-size: cover;
  height: 500px;
  background-position: center;
  color: white;
  text-align: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 -10px 20px rgba(0, 0, 0, 0.1);

  @media (min-width: 768px) {
    height: 65vh;
  }
`;

const HeroTitle = styled.h1`
  font-size: 2.75rem;
  margin-bottom: 1.5rem;
  color: white;
  line-height: 1.2;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  animation: ${fadeInUp} 0.8s ease-out;

  @media (min-width: 768px) {
    font-size: 3.75rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  margin-bottom: 2.5rem;
  opacity: 0.9;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
  animation: ${fadeInUp} 0.8s ease-out 0.2s forwards;
  opacity: 0;

  @media (min-width: 768px) {
    font-size: 1.4rem;
  }
`;

const SearchBar = styled.form`
  max-width: 800px;
  margin: 2.5rem auto;
  display: flex;
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 2px solid transparent;
  animation: ${fadeInUp} 0.8s ease-out 0.4s forwards;
  opacity: 0;

  &:focus-within {
    border-color: #1a6ed8;
    box-shadow: 0 8px 20px rgba(26, 54, 93, 0.2);
  }

  input {
    flex: 1;
    padding: 1.25rem 1.75rem;
    border: none;
    font-size: 1.1rem;
    outline: none;
    min-width: 0;

    &::placeholder {
      color: #6b7280;
      opacity: 0.8;
    }
  }

  button {
    border-radius: 0;
    padding: 1.25rem 2rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    background-color: #1a365d;
    color: white;
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    white-space: nowrap;
    font-weight: 500;

    &:hover {
      background-color: #1a6ed8;
    }
  }

  @media (max-width: 575px) {
    flex-direction: column;
    border-radius: 10px;

    input {
      border-radius: 10px 10px 0 0;
      padding: 1.25rem;
    }

    button {
      border-radius: 0 0 10px 10px;
      width: 100%;
      justify-content: center;
    }
  }
`;

const QuickStats = styled.div`
  display: flex;
  justify-content: center;
  gap: 4rem;
  margin-top: 3rem;
  flex-wrap: wrap;
  animation: ${fadeInUp} 0.8s ease-out 0.6s forwards;
  opacity: 0;
`;

const StatItem = styled.div`
  text-align: center;
  min-width: 120px;
`;

const StatNumber = styled.div`
  font-size: 1.75rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: white;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  opacity: 0.9;
  color: rgba(255, 255, 255, 0.9);
`;

const LibraryContainer = styled(Container)`
  max-width: 1400px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
`;

const SectionTitle = styled.h2`
  text-align: center;
  position: relative;
  margin-bottom: 4rem;
  font-size: 2.25rem;
  color: #1a365d;
  animation: ${fadeIn} 0.6s ease-out;
  font-weight: 700;

  &::after {
    content: '';
    position: absolute;
    width: 100px;
    height: 5px;
    background: linear-gradient(to right, #1a6ed8, #1a365d);
    bottom: -20px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 3px;
  }
`;

// Grid Layout Components
const GridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;

  @media (min-width: 1200px) {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }
`;

const GridItem = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }
`;

const GridItemHeader = styled.div`
  height: 140px;
  background: linear-gradient(135deg, #1a365d, #1a6ed8);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2.5rem;
`;

const GridItemBody = styled.div`
  padding: 1.75rem;
  flex: 1;
`;

const GridItemTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: #1a365d;
  font-weight: 600;
  line-height: 1.4;
`;

const GridItemText = styled.p`
  color: #6b7280;
  font-size: 1rem;
  margin-bottom: 1.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const GridItemFooter = styled.div`
  padding: 1.25rem 1.75rem;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: #6b7280;
`;

// Recently Viewed Grid
const RecentGridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
`;

const RecentGridItem = styled.div`
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
  }
`;

const RecentGridHeader = styled.div`
  height: 100px;
  background: linear-gradient(135deg, #1a6ed8, #1a365d);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.75rem;
`;

const RecentGridBody = styled.div`
  padding: 1.5rem;
`;

const RecentGridTitle = styled.h4`
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
  font-weight: 600;
  color: #1a365d;
`;

const RecentGridMeta = styled.div`
  font-size: 0.85rem;
  color: #6b7280;
  margin-bottom: 1rem;
`;

// Library Resources Grid
const ResourceGridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
`;

const ResourceGridItem = styled.div`
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  }
`;

const ResourceGridHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 1.25rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #eee;
`;

const ResourceIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: linear-gradient(135deg, #1a6ed8, #1a365d);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 1.25rem;
  flex-shrink: 0;
  font-size: 1.25rem;
`;

const ResourceGridBody = styled.div`
  padding: 1.5rem;
`;

const ResourceGridTitle = styled.h3`
  font-size: 1.2rem;
  margin-bottom: 0.75rem;
  color: #1a365d;
  font-weight: 600;
`;

const ResourceGridDescription = styled.p`
  color: #6b7280;
  font-size: 0.95rem;
  margin-bottom: 1.25rem;
`;

const ResourceGridTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
`;

const ResourceGridTag = styled(Badge)`
  font-weight: 500;
  padding: 0.4em 0.75em;
  background-color: #f0f4f8;
  color: #486581;
  border-radius: 6px;
`;

const ResourceGridFooter = styled.div`
  padding: 1rem 1.5rem;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: #6b7280;
`;

// Enhanced Pagination
const PaginationContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 3rem;
`;

const PaginationList = styled.ul`
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const PaginationItem = styled.li`
  margin: 0;
`;

const PaginationLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.25rem;
  background-color: ${(props) => (props.active ? '#1a6ed8' : 'white')};
  color: ${(props) => (props.active ? 'white' : '#486581')};
  border: 1px solid #e0e0e0;
  border-right: none;
  text-decoration: none;
  transition: all 0.2s ease;
  min-width: 45px;

  &:hover {
    background-color: ${(props) => (props.active ? '#1a6ed8' : '#f8fafc')};
  }

  &:first-child {
    border-radius: 8px 0 0 8px;
  }

  &:last-child {
    border-radius: 0 8px 8px 0;
    border-right: 1px solid #e0e0e0;
  }
`;

// Dashboard Grid Components
const DashboardGridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const DashboardGridItem = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  height: 100%;

  &:hover {
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }
`;

const DashboardGridHeader = styled.div`
  padding: 1.5rem;
  background-color: #fff;
  border-bottom: 1px solid #f0f0f0;
  font-weight: 600;
  color: #1a365d;
  font-size: 1.25rem;
`;

const DashboardGridList = styled(ListGroup)`
  border-radius: 0;
`;

const DashboardGridListItem = styled(ListGroup.Item)`
  border: none;
  border-bottom: 1px solid #f0f0f0;
  padding: 1.25rem;
  transition: all 0.2s ease;

  &:hover {
    background-color: #f8fafc;
  }

  &:last-child {
    border-bottom: none;
  }
`;

const DashboardListItemContent = styled.div`
  display: flex;
  align-items: center;
`;

const DashboardListItemIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background-color: #f0f7ff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1.25rem;
  color: #1a6ed8;
  flex-shrink: 0;
  font-size: 1.1rem;
`;

const DashboardListItemText = styled.div`
  flex: 1;

  small {
    color: #6b7280;
    font-size: 0.9rem;
  }
`;

const RecentUpdateItem = styled.div`
  padding: 1.25rem;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
`;

const UpdateIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f7ff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1.25rem;
  color: #1a6ed8;
  flex-shrink: 0;
  font-size: 1.1rem;
`;

const UpdateContent = styled.div`
  flex: 1;

  small {
    color: #6b7280;
    font-size: 0.9rem;
  }
`;

// Category Navigation
const CategoryContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 2rem;
`;

const CategoryButton = styled(Button)`
  border-radius: 20px;
  padding: 0.6rem 1.5rem;
  font-size: 0.9rem;
  border: 1px solid #e0e0e0;
  color: ${(props) => (props.active ? '#fff' : '#486581')};
  background-color: ${(props) => (props.active ? '#1a6ed8' : '#fff')};
  transition: all 0.2s ease;

  &:hover {
    background-color: ${(props) => (props.active ? '#1a6ed8' : '#f8fafc')};
    border-color: #d0d0d0;
  }
`;

const CtaSection = styled.section`
  background: linear-gradient(135deg, #1a365d, #1a6ed8);
  padding: 4rem 0;
  margin-top: 4rem;
  color: white;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -20px;
    left: 0;
    right: 0;
    height: 40px;
    background: linear-gradient(to bottom right, transparent 49%, #1a365d 50%);
    transform: rotate(180deg);
  }
`;

const QuickAccessToolbar = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  box-shadow: 0 -2px 15px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-around;
  padding: 0.9rem 0;
  z-index: 100;

  @media (min-width: 992px) {
    display: none;
  }
`;

const ToolbarButton = styled(Button)`
  background: transparent;
  border: none;
  color: #1a365d;
  font-size: 0.95rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1rem;

  &:hover {
    color: #1a6ed8;
  }
`;

const ELibrary = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [featuredResources, setFeaturedResources] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [activeSort, setActiveSort] = useState('relevance');
  const [currentPage, setCurrentPage] = useState(1);
  const resourcesPerPage = 6;

  // Categories for legal resources
  const categories = [
    { id: 'all', name: 'All', icon: <FaBookOpen /> },
    { id: 'cases', name: 'Case Law', icon: <FaGavel /> },
    { id: 'statutes', name: 'Statutes', icon: <FaBalanceScale /> },
    { id: 'articles', name: 'Articles', icon: <FaBookOpen /> },
    { id: 'journals', name: 'Journals', icon: <FaBookmark /> },
    { id: 'forms', name: 'Forms', icon: <FaUserTie /> },
    { id: 'research', name: 'Research', icon: <FaChartBar /> },
  ];

  const sortOptions = [
    { id: 'relevance', name: 'Relevance' },
    { id: 'date-newest', name: 'Date (Newest)' },
    { id: 'date-oldest', name: 'Date (Oldest)' },
    { id: 'title-az', name: 'Title (A-Z)' },
    { id: 'title-za', name: 'Title (Z-A)' },
  ];

  // Mock data - in a real application, this would come from an API
  useEffect(() => {
    // Simulating API fetch delay
    setTimeout(() => {
      const mockResources = [
        {
          id: 1,
          title: 'Brown v. Board of Education',
          category: 'cases',
          description:
            'Landmark Supreme Court case declaring segregation in public schools unconstitutional.',
          date: '1954',
          type: 'Case Law',
          starred: true,
          citation: '347 U.S. 483',
          tags: ['Civil Rights', 'Education', 'Constitutional Law'],
          views: 1245,
          downloads: 892,
          rating: 4.8,
        },
        {
          id: 2,
          title: 'Administrative Procedure Act',
          category: 'statutes',
          description:
            'Federal legislation governing administrative agencies and their rule-making process.',
          date: '1946',
          type: 'Statute',
          starred: true,
          citation: '5 U.S.C. § 500 et seq.',
          tags: ['Administrative Law', 'Federal Law'],
          views: 987,
          downloads: 654,
          rating: 4.5,
        },
        {
          id: 3,
          title: 'The Evolution of Privacy Law in Digital Environments',
          category: 'articles',
          description:
            'Comprehensive analysis of privacy law development in response to technological advances.',
          date: '2023',
          type: 'Article',
          starred: false,
          author: 'Elizabeth Warren, J.D.',
          tags: ['Privacy Law', 'Digital Law', 'Technology'],
          views: 765,
          downloads: 432,
          rating: 4.7,
        },
        {
          id: 4,
          title: 'Harvard Law Review: Volume 136',
          category: 'journals',
          description:
            'Latest edition covering contemporary legal issues and scholarship.',
          date: '2023',
          type: 'Journal',
          starred: false,
          publisher: 'Harvard Law Review Association',
          tags: ['Legal Scholarship', 'Law Review'],
          views: 543,
          downloads: 321,
          rating: 4.9,
        },
        {
          id: 5,
          title: 'Standard Power of Attorney Template',
          category: 'forms',
          description:
            'Customizable power of attorney form with comprehensive legal provisions.',
          date: '2022',
          type: 'Legal Form',
          starred: false,
          tags: ['Estate Planning', 'Forms', 'Power of Attorney'],
          views: 876,
          downloads: 765,
          rating: 4.3,
        },
        {
          id: 6,
          title: 'Legal Research Methodology Guide',
          category: 'research',
          description:
            'Comprehensive guide to conducting effective legal research using modern tools and methods.',
          date: '2023',
          type: 'Research Guide',
          starred: true,
          author: 'Legal Research Institute',
          tags: ['Research', 'Methodology', 'Legal Writing'],
          views: 654,
          downloads: 543,
          rating: 4.6,
        },
        {
          id: 7,
          title: 'Roe v. Wade',
          category: 'cases',
          description: 'Landmark Supreme Court decision on abortion rights.',
          date: '1973',
          type: 'Case Law',
          starred: false,
          citation: '410 U.S. 113',
          tags: ['Constitutional Law', 'Privacy Rights', 'Healthcare Law'],
          views: 1432,
          downloads: 987,
          rating: 4.7,
        },
        {
          id: 8,
          title: 'Americans with Disabilities Act',
          category: 'statutes',
          description:
            'Civil rights law prohibiting discrimination against individuals with disabilities.',
          date: '1990',
          type: 'Statute',
          starred: false,
          citation: '42 U.S.C. § 12101 et seq.',
          tags: ['Civil Rights', 'Disability Law', 'Employment Law'],
          views: 765,
          downloads: 543,
          rating: 4.4,
        },
        {
          id: 9,
          title: 'Miranda v. Arizona',
          category: 'cases',
          description:
            'Established Miranda rights for criminal suspects in police custody.',
          date: '1966',
          type: 'Case Law',
          starred: true,
          citation: '384 U.S. 436',
          tags: ['Criminal Law', 'Constitutional Law', 'Rights'],
          views: 987,
          downloads: 654,
          rating: 4.8,
        },
        {
          id: 10,
          title: 'Federal Rules of Civil Procedure',
          category: 'statutes',
          description:
            'Rules governing civil procedure in United States district courts.',
          date: '1938',
          type: 'Rules',
          starred: false,
          citation: '28 U.S.C. App.',
          tags: ['Civil Procedure', 'Federal Rules'],
          views: 876,
          downloads: 765,
          rating: 4.5,
        },
      ];

      setResources(mockResources);
      setFeaturedResources(
        mockResources.filter((resource) => resource.starred)
      );
      setRecentlyViewed(mockResources.slice(0, 4));
      setIsLoading(false);
    }, 800);
  }, []);

  const filteredResources = resources.filter((resource) => {
    const matchesCategory =
      activeCategory === 'all' || resource.category === activeCategory;
    const matchesSearch =
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (resource.tags &&
        resource.tags.some((tag) =>
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        ));
    return matchesCategory && matchesSearch;
  });

  const sortedResources = [...filteredResources].sort((a, b) => {
    switch (activeSort) {
      case 'date-newest':
        return new Date(b.date) - new Date(a.date);
      case 'date-oldest':
        return new Date(a.date) - new Date(b.date);
      case 'title-az':
        return a.title.localeCompare(b.title);
      case 'title-za':
        return b.title.localeCompare(a.title);
      case 'relevance':
      default:
        return (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || b.views - a.views;
    }
  });

  // Pagination logic
  const indexOfLastResource = currentPage * resourcesPerPage;
  const indexOfFirstResource = indexOfLastResource - resourcesPerPage;
  const currentResources = sortedResources.slice(
    indexOfFirstResource,
    indexOfLastResource
  );
  const totalPages = Math.ceil(sortedResources.length / resourcesPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
  };

  const toggleBookmark = (id) => {
    setResources(
      resources.map((resource) =>
        resource.id === id
          ? { ...resource, starred: !resource.starred }
          : resource
      )
    );
    setFeaturedResources(resources.filter((resource) => resource.starred));
  };

  const handleResourceClick = (resource) => {
    console.log('Viewing resource:', resource);
  };

  const getCategoryIcon = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category ? category.icon : <FaBookOpen />;
  };

  return (
    <ElibraryPage>
      {/* Hero Section */}
      <ElibraryHero>
        <Container>
          <Row className="justify-content-center text-center">
            <Col lg={10}>
              <HeroTitle>Legal E-Library</HeroTitle>
              <HeroSubtitle>
                Access comprehensive legal resources, case law, statutes, and
                scholarly articles to support your legal research and practice.
              </HeroSubtitle>

              <SearchBar onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search by case number, title, or party name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit">
                  <FaSearch /> Search
                </button>
              </SearchBar>

              <QuickStats>
                <StatItem>
                  <StatNumber>{resources.length}+</StatNumber>
                  <StatLabel>Legal Resources</StatLabel>
                </StatItem>
                <StatItem>
                  <StatNumber>50+</StatNumber>
                  <StatLabel>Practice Areas</StatLabel>
                </StatItem>
                <StatItem>
                  <StatNumber>24/7</StatNumber>
                  <StatLabel>Access</StatLabel>
                </StatItem>
              </QuickStats>
            </Col>
          </Row>
        </Container>
      </ElibraryHero>

      <LibraryContainer>
        {/* Featured Resources Grid */}
        {featuredResources.length > 0 && (
          <section className="featured-section mb-5">
            <SectionTitle>Featured Resources</SectionTitle>
            <GridContainer>
              {featuredResources.map((resource) => (
                <GridItem
                  key={resource.id}
                  onClick={() => handleResourceClick(resource)}
                >
                  <GridItemHeader>
                    {getCategoryIcon(resource.category)}
                  </GridItemHeader>
                  <GridItemBody>
                    <GridItemTitle>{resource.title}</GridItemTitle>
                    <GridItemText>{resource.description}</GridItemText>
                    <ResourceGridTags>
                      {resource.tags.map((tag, index) => (
                        <ResourceGridTag key={index}>{tag}</ResourceGridTag>
                      ))}
                    </ResourceGridTags>
                  </GridItemBody>
                  <GridItemFooter>
                    <span>
                      {resource.type} • {resource.date}
                    </span>
                    <Button
                      variant="link"
                      className="p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(resource.id);
                      }}
                    >
                      <FaStar
                        className={
                          resource.starred ? 'text-warning' : 'text-muted'
                        }
                      />
                    </Button>
                  </GridItemFooter>
                </GridItem>
              ))}
            </GridContainer>
          </section>
        )}

        {/* Recently Viewed Grid */}
        {recentlyViewed.length > 0 && (
          <section className="recently-viewed mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <SectionTitle>Recently Viewed</SectionTitle>
              <Button variant="link" className="text-primary p-0">
                View All <FaChevronRight className="ms-1" />
              </Button>
            </div>
            <RecentGridContainer>
              {recentlyViewed.map((resource) => (
                <RecentGridItem
                  key={resource.id}
                  onClick={() => handleResourceClick(resource)}
                >
                  <RecentGridHeader>
                    {getCategoryIcon(resource.category)}
                  </RecentGridHeader>
                  <RecentGridBody>
                    <RecentGridTitle>{resource.title}</RecentGridTitle>
                    <RecentGridMeta>
                      {resource.type} • {resource.date}
                    </RecentGridMeta>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <FaStar className="text-warning me-1" />
                        <small>{resource.rating}</small>
                      </div>
                      <Button
                        variant="link"
                        className="p-0 text-muted"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(resource.id);
                        }}
                      >
                        <FaBookmark
                          className={resource.starred ? 'text-primary' : ''}
                        />
                      </Button>
                    </div>
                  </RecentGridBody>
                </RecentGridItem>
              ))}
            </RecentGridContainer>
          </section>
        )}

        {/* Main Library Content */}
        <section className="main-library">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
            <SectionTitle>Library Resources</SectionTitle>
            <div className="d-flex align-items-center mt-3 mt-md-0">
              <Form.Select
                size="sm"
                className="me-2"
                value={activeSort}
                onChange={(e) => setActiveSort(e.target.value)}
                style={{ minWidth: '160px' }}
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </Form.Select>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <FaFilter className="me-1" /> Filters
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <Card className="mb-4 border-0 shadow-sm">
              <Card.Body>
                <h5 className="mb-3">Advanced Filters</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Date Range</Form.Label>
                      <Form.Select>
                        <option>Any Time</option>
                        <option>Last Year</option>
                        <option>Last 5 Years</option>
                        <option>Custom Range</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Jurisdiction</Form.Label>
                      <Form.Select>
                        <option>All Jurisdictions</option>
                        <option>Federal</option>
                        <option>State</option>
                        <option>International</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Content Type</Form.Label>
                      <Form.Select>
                        <option>All Types</option>
                        <option>Full Text</option>
                        <option>Summaries</option>
                        <option>Annotations</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                <div className="d-flex justify-content-end">
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    className="me-2"
                  >
                    Reset
                  </Button>
                  <Button variant="primary" size="sm">
                    Apply Filters
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Category Navigation */}
          <CategoryContainer>
            {categories.map((category) => (
              <CategoryButton
                key={category.id}
                onClick={() => {
                  setActiveCategory(category.id);
                  setCurrentPage(1);
                }}
                active={activeCategory === category.id}
              >
                {category.icon} {category.name}
              </CategoryButton>
            ))}
          </CategoryContainer>
          {/* Resources Grid */}
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Loading legal resources...</p>
            </div>
          ) : currentResources.length > 0 ? (
            <>
              <ResourceGridContainer>
                {currentResources.map((resource) => (
                  <ResourceGridItem
                    key={resource.id}
                    onClick={() => handleResourceClick(resource)}
                  >
                    <ResourceGridHeader>
                      <ResourceIcon>
                        {getCategoryIcon(resource.category)}
                      </ResourceIcon>
                      <div>
                        <h5 className="mb-0">{resource.title}</h5>
                        <small className="text-muted">{resource.type}</small>
                      </div>
                    </ResourceGridHeader>
                    <ResourceGridBody>
                      <ResourceGridDescription>
                        {resource.description}
                      </ResourceGridDescription>
                      <ResourceGridTags>
                        {resource.tags.map((tag, index) => (
                          <ResourceGridTag key={index}>{tag}</ResourceGridTag>
                        ))}
                      </ResourceGridTags>
                    </ResourceGridBody>
                    <ResourceGridFooter>
                      <div>
                        <small className="me-3">
                          <FaChartBar className="me-1" /> {resource.views} views
                        </small>
                        <small>
                          <FaDownload className="me-1" /> {resource.downloads}{' '}
                          downloads
                        </small>
                      </div>
                      <div className="d-flex align-items-center">
                        <Button
                          variant="link"
                          className="p-0 me-2 text-muted"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(resource.id);
                          }}
                        >
                          <FaStar
                            className={resource.starred ? 'text-warning' : ''}
                          />
                        </Button>
                        <Button variant="link" className="p-0 text-muted">
                          <FaShare />
                        </Button>
                      </div>
                    </ResourceGridFooter>
                  </ResourceGridItem>
                ))}
              </ResourceGridContainer>

              {/* Pagination */}
              {sortedResources.length > resourcesPerPage && (
                <PaginationContainer>
                  <PaginationList>
                    <PaginationItem>
                      <PaginationLink
                        onClick={() => paginate(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                      >
                        <FaAngleLeft />
                      </PaginationLink>
                    </PaginationItem>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNumber;
                      if (totalPages <= 5) {
                        pageNumber = i + 1;
                      } else if (currentPage <= 3) {
                        pageNumber = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNumber = totalPages - 4 + i;
                      } else {
                        pageNumber = currentPage - 2 + i;
                      }

                      return (
                        <PaginationItem key={pageNumber}>
                          <PaginationLink
                            onClick={() => paginate(pageNumber)}
                            active={pageNumber === currentPage}
                          >
                            {pageNumber}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}

                    <PaginationItem>
                      <PaginationLink
                        onClick={() =>
                          paginate(Math.min(totalPages, currentPage + 1))
                        }
                        disabled={currentPage === totalPages}
                      >
                        <FaAngleRight />
                      </PaginationLink>
                    </PaginationItem>
                  </PaginationList>
                </PaginationContainer>
              )}
            </>
          ) : (
            <Card className="text-center py-5 border-0 shadow-sm">
              <Card.Body>
                <FaBookOpen size={48} className="text-muted mb-3" />
                <h4>No resources found</h4>
                <p className="text-muted">
                  {searchTerm
                    ? 'Try adjusting your search or filters'
                    : 'There are currently no resources in this category'}
                </p>
                {searchTerm && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setSearchTerm('');
                      setActiveCategory('all');
                    }}
                  >
                    Clear Search
                  </Button>
                )}
              </Card.Body>
            </Card>
          )}
        </section>

        {/* Dashboard Section */}
        <section className="dashboard-section mt-5">
          <SectionTitle>Research Dashboard</SectionTitle>
          <DashboardGridContainer>
            <DashboardGridItem>
              <DashboardGridHeader>Quick Links</DashboardGridHeader>
              <DashboardGridList>
                <DashboardGridListItem>
                  <DashboardListItemContent>
                    <DashboardListItemIcon>
                      <FaBookOpen />
                    </DashboardListItemIcon>
                    <DashboardListItemText>
                      <div>Legal Research Guide</div>
                      <small>How to conduct effective legal research</small>
                    </DashboardListItemText>
                    <FaChevronRight className="text-muted" />
                  </DashboardListItemContent>
                </DashboardGridListItem>
                <DashboardGridListItem>
                  <DashboardListItemContent>
                    <DashboardListItemIcon>
                      <FaUserTie />
                    </DashboardListItemIcon>
                    <DashboardListItemText>
                      <div>Attorney Resources</div>
                      <small>Forms, templates, and practice guides</small>
                    </DashboardListItemText>
                    <FaChevronRight className="text-muted" />
                  </DashboardListItemContent>
                </DashboardGridListItem>
                <DashboardGridListItem>
                  <DashboardListItemContent>
                    <DashboardListItemIcon>
                      <FaBalanceScale />
                    </DashboardListItemIcon>
                    <DashboardListItemText>
                      <div>Court Rules</div>
                      <small>Federal and state court procedures</small>
                    </DashboardListItemText>
                    <FaChevronRight className="text-muted" />
                  </DashboardListItemContent>
                </DashboardGridListItem>
              </DashboardGridList>
            </DashboardGridItem>

            <DashboardGridItem>
              <DashboardGridHeader>Recent Updates</DashboardGridHeader>
              <div>
                <RecentUpdateItem>
                  <div className="d-flex">
                    <UpdateIcon>
                      <FaGavel />
                    </UpdateIcon>
                    <UpdateContent>
                      <div>New Supreme Court Decision Added</div>
                      <small>2 days ago • Constitutional Law</small>
                    </UpdateContent>
                  </div>
                </RecentUpdateItem>
                <RecentUpdateItem>
                  <div className="d-flex">
                    <UpdateIcon>
                      <FaBookOpen />
                    </UpdateIcon>
                    <UpdateContent>
                      <div>Updated Legal Research Guide</div>
                      <small>1 week ago • Research</small>
                    </UpdateContent>
                  </div>
                </RecentUpdateItem>
                <RecentUpdateItem>
                  <div className="d-flex">
                    <UpdateIcon>
                      <FaChartBar />
                    </UpdateIcon>
                    <UpdateContent>
                      <div>New Statistics Report Available</div>
                      <small>2 weeks ago • Legal Analytics</small>
                    </UpdateContent>
                  </div>
                </RecentUpdateItem>
              </div>
            </DashboardGridItem>

            <DashboardGridItem>
              <DashboardGridHeader>Your Activity</DashboardGridHeader>
              <DashboardGridList>
                <DashboardGridListItem>
                  <DashboardListItemContent>
                    <DashboardListItemIcon>
                      <FaHistory />
                    </DashboardListItemIcon>
                    <DashboardListItemText>
                      <div>12 Recent Searches</div>
                      <small>View your search history</small>
                    </DashboardListItemText>
                    <FaChevronRight className="text-muted" />
                  </DashboardListItemContent>
                </DashboardGridListItem>
                <DashboardGridListItem>
                  <DashboardListItemContent>
                    <DashboardListItemIcon>
                      <FaBookmark />
                    </DashboardListItemIcon>
                    <DashboardListItemText>
                      <div>8 Saved Resources</div>
                      <small>Access your bookmarks</small>
                    </DashboardListItemText>
                    <FaChevronRight className="text-muted" />
                  </DashboardListItemContent>
                </DashboardGridListItem>
                <DashboardGridListItem>
                  <DashboardListItemContent>
                    <DashboardListItemIcon>
                      <FaDownload />
                    </DashboardListItemIcon>
                    <DashboardListItemText>
                      <div>5 Recent Downloads</div>
                      <small>View downloaded items</small>
                    </DashboardListItemText>
                    <FaChevronRight className="text-muted" />
                  </DashboardListItemContent>
                </DashboardGridListItem>
              </DashboardGridList>
            </DashboardGridItem>
          </DashboardGridContainer>
        </section>

        {/* CTA Section */}
        <CtaSection>
          <Container>
            <Row className="justify-content-center">
              <Col lg={8} className="text-center">
                <h2 className="text-white mb-4">
                  Need Help With Your Legal Research?
                </h2>
                <p className="lead text-white mb-5">
                  Our team of legal experts is available to assist you with
                  complex research queries and resource recommendations.
                </p>
                <div className="d-flex justify-content-center gap-3">
                  <Button variant="light" size="lg" className="px-4">
                    Contact a Librarian
                  </Button>
                  <Button variant="outline-light" size="lg" className="px-4">
                    Research Assistance
                  </Button>
                </div>
              </Col>
            </Row>
          </Container>
        </CtaSection>
      </LibraryContainer>

      {/* Mobile Quick Access Toolbar */}
      <QuickAccessToolbar>
        <ToolbarButton onClick={() => navigate('/search')}>
          <FaSearch size={18} />
          <span>Search</span>
        </ToolbarButton>
        <ToolbarButton onClick={() => navigate('/bookmarks')}>
          <FaBookmark size={18} />
          <span>Bookmarks</span>
        </ToolbarButton>
        <ToolbarButton onClick={() => navigate('/history')}>
          <FaHistory size={18} />
          <span>History</span>
        </ToolbarButton>
        <ToolbarButton onClick={() => navigate('/account')}>
          <FaUserTie size={18} />
          <span>Account</span>
        </ToolbarButton>
      </QuickAccessToolbar>
    </ElibraryPage>
  );
};

export default ELibrary;
