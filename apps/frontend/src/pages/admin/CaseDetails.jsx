import axios from 'axios';
import { useEffect, useState } from 'react';

import {
  FiAlertCircle,
  FiArrowLeft,
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiRefreshCw,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

// Styled components
const Container = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem;
`;
const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;
const Title = styled.h1`
  font-size: 1.75rem;
  color: #1a365d;
  margin: 0;
`;
const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background-color: #edf2f7;
  }
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #2c4f7c;
  color: white;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background-color: #1a365d;
  }

  &:disabled {
    background-color: #a0aec0;
    cursor: not-allowed;
  }
`;

const CaseCard = styled.div`
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  color: #2d3748;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const FieldGroup = styled.div`
  margin-bottom: 1rem;
`;

const FieldLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  color: #4a5568;
  margin-bottom: 0.25rem;
`;
const FieldValue = styled.div`
  font-size: 1rem;
  font-weight: 500;
  color: #1a202c;
  padding: 0.5rem;
  background-color: #f7fafc;
  border-radius: 0.25rem;
  min-height: 2.5rem;
  display: flex;
  align-items: center;
`;
const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  ${({ $status }) => {
    switch ($status) {
      case 'open':
        return 'background-color: #bee3f8; color: #2b6cb0;';
      case 'closed':
        return 'background-color: #c6f6d5; color: #276749;';
      case 'pending':
        return 'background-color: #feebc8; color: #975a16;';
      default:
        return 'background-color: #e2e8f0; color: #4a5568;';
    }
  }}
`;

const HistorySection = styled.div`
  margin-top: 2rem;
`;

const HistoryItem = styled.div`
  display: flex;
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;

  &:last-child {
    border-bottom: none;
  }
`;

const HistoryDate = styled.div`
  font-size: 0.875rem;
  color: #718096;
  min-width: 120px;
`;

const HistoryContent = styled.div`
  flex: 1;
`;

const HistoryEvent = styled.div`
  font-weight: 500;
  margin-bottom: 0.25rem;
`;
const HistoryDetails = styled.div`
  font-size: 0.875rem;
  color: #4a5568;
`;
const Loading = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 1.125rem;
  color: #4a5568;
`;
const ErrorMessage = styled.div`
  padding: 1rem;
  background-color: #fff5f5;
  color: #c53030;
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const CaseDetail = () => {
  const { caseNumber } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const location = useLocation();

  const preloaded = location.state?.caseData ?? null;

  const [caseData, setCaseData] = useState(preloaded);
  const [loading, setLoading] = useState(preloaded ? false : true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCaseData = async () => {
    try {
      const isRefresh = refreshing;
      if (!isRefresh) setLoading(true);
      setError(null);
      // 🔥 Fetch the real case you just created
      const { data } = await axios.get(
        `${process.env.REACT_APP_API_URL}/cases/${caseNumber}`
      );
      setCaseData(data);
    } catch (err) {
      setError(err.message || 'Failed to load case details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!preloaded) {
      fetchCaseData();
    }
  }, [caseNumber, preloaded]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCaseData();
  };

  if (loading && !refreshing) {
    return (
      <Container>
        <Loading>Loading case details...</Loading>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <ErrorMessage>
          <FiAlertCircle size={20} />
          {error}
        </ErrorMessage>
        <BackButton onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Cases
        </BackButton>
      </Container>
    );
  }

  if (!caseData) {
    return (
      <Container>
        <ErrorMessage>
          <FiAlertCircle size={20} />
          Case not found
        </ErrorMessage>
        <BackButton onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Cases
        </BackButton>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Cases
        </BackButton>
        <Title>Case Details</Title>
        <RefreshButton onClick={handleRefresh} disabled={refreshing}>
          <FiRefreshCw className={refreshing ? 'spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </RefreshButton>
      </Header>

      <CaseCard>
        <SectionTitle>
          <FiBriefcase /> Case Information
        </SectionTitle>
        <Grid>
          <FieldGroup>
            <FieldLabel>Case Number</FieldLabel>
            <FieldValue>{caseData.caseNumber}</FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Title</FieldLabel>
            <FieldValue>{caseData.title}</FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Status</FieldLabel>
            <FieldValue>
              <StatusBadge $status={caseData.status}>
                {caseData.status === 'open' && (
                  <FiCheckCircle style={{ marginRight: '0.25rem' }} />
                )}
                {caseData.status}
              </StatusBadge>
            </FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Case Type</FieldLabel>
            <FieldValue>{caseData.caseType}</FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Priority</FieldLabel>
            <FieldValue>{caseData.priority}</FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Filing Date</FieldLabel>
            <FieldValue>
              <FiCalendar style={{ marginRight: '0.5rem' }} />
              {new Date(caseData.filingDate).toLocaleDateString()}
            </FieldValue>
          </FieldGroup>

          <FieldGroup>
            <FieldLabel>Next Hearing Date</FieldLabel>
            <FieldValue>
              {caseData.nextHearingDate ? (
                <>
                  <FiCalendar style={{ marginRight: '0.5rem' }} />
                  {new Date(caseData.nextHearingDate).toLocaleDateString()}
                </>
              ) : (
                'Not scheduled'
              )}
            </FieldValue>
          </FieldGroup>

          <FieldGroup>
            <FieldLabel>Court</FieldLabel>
            <FieldValue>
              <FiMapPin style={{ marginRight: '0.5rem' }} />
              {caseData.courtName}
            </FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Judge</FieldLabel>
            <FieldValue>
              <FiAward style={{ marginRight: '0.5rem' }} />
              {caseData.judge}
            </FieldValue>
          </FieldGroup>
        </Grid>

        <FieldGroup>
          <FieldLabel>Description</FieldLabel>
          <FieldValue style={{ minHeight: 'auto', padding: '1rem' }}>
            {caseData.description || 'No description provided'}
          </FieldValue>
        </FieldGroup>

        <Grid>
          <FieldGroup>
            <FieldLabel>Petitioner</FieldLabel>
            <FieldValue>
              <FiUser style={{ marginRight: '0.5rem' }} />
              {caseData.petitioner}
            </FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Respondent</FieldLabel>
            <FieldValue>
              <FiUser style={{ marginRight: '0.5rem' }} />
              {caseData.respondent}
            </FieldValue>
          </FieldGroup>
          <FieldGroup>
            <FieldLabel>Assigned Attorney</FieldLabel>
            <FieldValue>
              <FiUsers style={{ marginRight: '0.5rem' }} />
              {caseData.assignedAttorney || 'Not assigned'}
            </FieldValue>
          </FieldGroup>
        </Grid>

        {caseData.history && caseData.history.length > 0 && (
          <HistorySection>
            <SectionTitle>
              <FiClock /> Case History
            </SectionTitle>
            {caseData.history.map((item, index) => (
              <HistoryItem key={index}>
                <HistoryDate>
                  {new Date(item.date).toLocaleDateString()}
                </HistoryDate>
                <HistoryContent>
                  <HistoryEvent>{item.event}</HistoryEvent>
                  <HistoryDetails>{item.details}</HistoryDetails>
                </HistoryContent>
              </HistoryItem>
            ))}
          </HistorySection>
        )}
      </CaseCard>
    </Container>
  );
};

export default CaseDetail;
