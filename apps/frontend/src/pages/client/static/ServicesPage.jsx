import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaGavel,
  FaBalanceScale,
  FaUserTie,
  FaHandshake,
  FaBuilding,
  FaPassport,
  FaFileContract,
  FaCopyright,
  FaPaintBrush,
  FaShieldAlt,
  FaExclamationTriangle,
  FaHome,
  FaUsers,
  FaEye,
  FaLightbulb,
  FaFileAlt,
  FaBell,
  FaBriefcase,
  FaKey,
  FaSearch,
} from 'react-icons/fa';
import '../../../styles/pages/services.css';

const ServicesPage = () => {
  return (
    <>
      <div className="services-page">
        {/* Hero Section */}
        <section className="services-hero">
          <div className="services-hero-content">
            <h1>Comprehensive Legal Services</h1>
            <p>
              From intellectual property protection to business agreements, we
              provide expert legal solutions tailored to your specific needs.
              Explore our wide range of services designed to protect your
              interests and ensure compliance.
            </p>
          </div>
        </section>

        {/* Main Services Grid */}
        <div className="dashboard-page">
          <div className="dashboard-header">
            <h1>Our Legal Services</h1>
            <p>
              Choose from our comprehensive range of legal services designed to
              meet all your legal needs
            </p>
          </div>

          <div className="service-categories">
            {/* Intellectual Property Section */}
            <div className="category-section">
              <h2 className="category-title">
                <FaLightbulb style={{ marginRight: '0.5rem' }} />
                Intellectual Property Protection
              </h2>
              <div className="category-grid">
                <div className="service-item">
                  <h4>
                    <FaCopyright style={{ marginRight: '0.5rem' }} />
                    Trademark Services
                  </h4>
                  <div className="service-item-content">
                    <p>• Trademark Registration & Search</p>
                    <p>• Trademark Opposition & Objection Response</p>
                    <p>• Well Known Trademark Applications</p>
                    <p>• Trademark Renewal & Transfer</p>
                    <p>• International Trademark Protection</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#trademark-services"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaCopyright style={{ marginRight: '0.5rem' }} />
                    Copyright Services
                  </h4>
                  <div className="service-item-content">
                    <p>• Copyright Registration & Protection</p>
                    <p>• Copyright Objection Handling</p>
                    <p>• Music & Creative Work Copyright</p>
                    <p>• Digital Content Protection</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#copyright-services"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaLightbulb style={{ marginRight: '0.5rem' }} />
                    Patent Services
                  </h4>
                  <div className="service-item-content">
                    <p>• Patent Registration & Search</p>
                    <p>• Indian Patent Applications</p>
                    <p>• Provisional Patent Applications</p>
                    <p>• Patent Portfolio Management</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link to="/services#patent-services" className="learn-more">
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaPaintBrush style={{ marginRight: '0.5rem' }} />
                    Design Protection
                  </h4>
                  <div className="service-item-content">
                    <p>• Industrial Design Registration</p>
                    <p>• Logo Design & Protection</p>
                    <p>• Creative Design Rights</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#design-protection"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Legal Documents & Agreements */}
            <div className="category-section">
              <h2 className="category-title">
                <FaFileContract style={{ marginRight: '0.5rem' }} />
                Legal Documents & Agreements
              </h2>
              <div className="category-grid">
                <div className="service-item">
                  <h4>
                    <FaHome style={{ marginRight: '0.5rem' }} />
                    Personal & Property Agreements
                  </h4>
                  <div className="service-item-content">
                    <p>• Will Preparation & Estate Planning</p>
                    <p>• Power of Attorney Documents</p>
                    <p>• Rental & Lease Agreements</p>
                    <p>• Property Sale Deeds</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#personal-property-agreements"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaBuilding style={{ marginRight: '0.5rem' }} />
                    Commercial & Corporate Agreements
                  </h4>
                  <div className="service-item-content">
                    <p>• Service Level Agreements</p>
                    <p>• Master Service Agreements</p>
                    <p>• Franchise Agreements</p>
                    <p>• Marketing & Performance Contracts</p>
                    <p>• Production Agreements</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#commercial-corporate-agreements"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaEye style={{ marginRight: '0.5rem' }} />
                    Confidentiality & NDAs
                  </h4>
                  <div className="service-item-content">
                    <p>• Unilateral & Bilateral NDAs</p>
                    <p>• Multilateral NDAs</p>
                    <p>• Non-Compete Agreements</p>
                    <p>• Confidentiality Agreements</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#confidentiality-ndas"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaLightbulb style={{ marginRight: '0.5rem' }} />
                    IP Assignment Agreements
                  </h4>
                  <div className="service-item-content">
                    <p>• Invention Assignment Agreements</p>
                    <p>• Technology Transfer Agreements</p>
                    <p>• Copyright License Agreements</p>
                    <p>• Trademark Assignment Agreements</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#ip-assignment-agreements"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Business & Corporate Law */}
            <div className="category-section">
              <h2 className="category-title">
                <FaBriefcase style={{ marginRight: '0.5rem' }} />
                Business & Corporate Law
              </h2>
              <div className="category-grid">
                <div className="service-item">
                  <h4>
                    <FaHandshake style={{ marginRight: '0.5rem' }} />
                    Business Formation & Partnerships
                  </h4>
                  <div className="service-item-content">
                    <p>• Partnership Deed Preparation</p>
                    <p>• Company Formation Documents</p>
                    <p>• Shareholders Agreements</p>
                    <p>• Joint Venture Agreements</p>
                    <p>• Articles of Association</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#business-formation-partnerships"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaBriefcase style={{ marginRight: '0.5rem' }} />
                    Employment & Contracts
                  </h4>
                  <div className="service-item-content">
                    <p>• Employment Agreement Contracts</p>
                    <p>• Independent Contractor Agreements</p>
                    <p>• Consultant Agreements</p>
                    <p>• Offer Letters & Terms</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#employment-contracts"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaFileAlt style={{ marginRight: '0.5rem' }} />
                    Investment & Funding
                  </h4>
                  <div className="service-item-content">
                    <p>• Investment Agreements</p>
                    <p>• Funding Agreements</p>
                    <p>• Memorandum of Understanding</p>
                    <p>• Memorandum of Association</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#investment-funding"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Legal Notices & Dispute Resolution */}
            <div className="category-section">
              <h2 className="category-title">
                <FaBell style={{ marginRight: '0.5rem' }} />
                Legal Notices & Dispute Resolution
              </h2>
              <div className="category-grid">
                <div className="service-item">
                  <h4>
                    <FaBell style={{ marginRight: '0.5rem' }} />
                    Legal Notices
                  </h4>
                  <div className="service-item-content">
                    <p>• Legal Notice Drafting</p>
                    <p>• Recovery of Dues Notices</p>
                    <p>• Cheque Bounce Notices</p>
                    <p>• Reply to Legal Notices</p>
                    <p>• Legal Disclaimers</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#legal-notices-sub"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
                <div className="service-item">
                  <h4>
                    <FaExclamationTriangle style={{ marginRight: '0.5rem' }} />
                    Infringement Actions
                  </h4>
                  <div className="service-item-content">
                    <p>• Copyright Infringement Cases</p>
                    <p>• Patent Infringement Actions</p>
                    <p>• Trademark Infringement Notices</p>
                    <p>• Design Objection Handling</p>
                  </div>
                  <div className="service-item-buttons">
                    <Link
                      to="/services#infringement-actions"
                      className="learn-more"
                    >
                      Learn More <span>→</span>
                    </Link>
                    <button className="btn btn-secondary">
                      Book This Service
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Services Overview Section */}
          <section className="services">
            <div className="section-header">
              <h2>Our Legal Services</h2>
              <p>
                From trademark registration to complex business agreements, we
                provide comprehensive legal services to protect your interests
                and ensure compliance.
              </p>
            </div>
            <div className="services-grid">
              <div className="service-card">
                <div className="service-icon">
                  <FaCopyright />
                </div>
                <div className="service-content">
                  <h3>Trademark Services</h3>
                  <p>
                    Complete trademark registration, search, opposition, and
                    protection services including international trademark
                    applications and certificate issuance.
                  </p>
                  <Link to="/services#trademark" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaFileContract />
                </div>
                <div className="service-content">
                  <h3>Copyright & Patent</h3>
                  <p>
                    Copyright registration, patent applications, design
                    registration, and intellectual property protection services.
                  </p>
                  <Link to="/services#copyright-patent" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaBuilding />
                </div>
                <div className="service-content">
                  <h3>Personal & Property Agreements</h3>
                  <p>
                    Wills, power of attorney, rental agreements, lease
                    agreements, and sale deeds for personal and property
                    matters.
                  </p>
                  <Link to="/services#personal-property" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaBell />
                </div>
                <div className="service-content">
                  <h3>Legal Notices & Dispute Resolution</h3>
                  <p>
                    Legal notices, recovery notices, cheque bounce notices,
                    replies to legal notices, and disclaimers.
                  </p>
                  <Link to="/services#legal-notices" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaUserTie />
                </div>
                <div className="service-content">
                  <h3>Employment & Consultant Contracts</h3>
                  <p>
                    Employment agreements, independent contractor agreements,
                    consultant agreements, and offer letters.
                  </p>
                  <Link to="/services#employment" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaHandshake />
                </div>
                <div className="service-content">
                  <h3>Business & Corporate Agreements</h3>
                  <p>
                    Partnership deeds, founders agreements, joint ventures,
                    investment agreements, and corporate documentation.
                  </p>
                  <Link
                    to="/services#business-corporate"
                    className="learn-more"
                  >
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaGavel />
                </div>
                <div className="service-content">
                  <h3>Commercial & Corporate Agreements</h3>
                  <p>
                    Service agreements, franchise agreements, marketing
                    agreements, performance contracts, and production
                    agreements.
                  </p>
                  <Link to="/services#commercial" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaShieldAlt />
                </div>
                <div className="service-content">
                  <h3>Confidentiality & NDA</h3>
                  <p>
                    Unilateral, bilateral, and multilateral NDAs,
                    confidentiality agreements, and non-compete agreements.
                  </p>
                  <Link to="/services#nda" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaLightbulb />
                </div>
                <div className="service-content">
                  <h3>Intellectual Property Agreements</h3>
                  <p>
                    Invention assignments, technology assignments, copyright
                    licenses, and trademark assignment agreements.
                  </p>
                  <Link to="/services#ip-agreements" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaSearch />
                </div>
                <div className="service-content">
                  <h3>Design & Infringement Services</h3>
                  <p>
                    Design registration, logo design, infringement notices for
                    copyright, patent, trademark, and design protection.
                  </p>
                  <Link
                    to="/services#design-infringement"
                    className="learn-more"
                  >
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon">
                  <FaBalanceScale />
                </div>
                <div className="service-content">
                  <h3>Miscellaneous Services</h3>
                  <p>
                    End-user license agreements, website terms of use, and other
                    specialized legal documentation services.
                  </p>
                  <Link to="/services#miscellaneous" className="learn-more">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default ServicesPage;
