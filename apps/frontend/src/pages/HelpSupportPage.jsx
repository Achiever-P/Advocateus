import React, { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  Clock,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  CreditCard,
  FileText,
  Settings,
  Lock,
  Users,
  Send,
  CheckCircle,
  Loader2,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import faqsData from './faqs.json';

const ICONS = { FileText, CreditCard, Users, Settings };

const SUPPORT_EMAIL =
  process.env.REACT_APP_SUPPORT_EMAIL || 'support@advocateus.com';
const SUPPORT_PHONE = process.env.REACT_APP_SUPPORT_PHONE || '+91 98765 43210';
const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || 'http://localhost:5001';

const HelpAndSupport = () => {
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    phone: '',
    issueType: '',
    priority: 'medium',
    subject: '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [faqs, setFaqs] = useState([]);
  const [categories, setCategories] = useState([]);

  const issueTypes = [
    'Technical Issue',
    'Account Access',
    'Payment Problem',
    'Feature Request',
    'Bug Report',
    'General Inquiry',
    'Other',
  ];

  const priorityLevels = [
    { value: 'low', label: 'Low', color: 'text-green-600' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
    { value: 'high', label: 'High', color: 'text-red-600' },
  ];

  useEffect(() => {
    setFaqs(faqsData.faqs || []);
    setCategories(faqsData.categories || []);
  }, []);

  const filteredFaqs =
    activeCategory === 'all'
      ? faqs
      : faqs.filter((faq) => faq.category === activeCategory);

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setSupportForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!supportForm.name.trim()) {
      newErrors.name = 'Please fill out this field.';
    } else if (supportForm.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long.';
    }

    if (!supportForm.email.trim()) {
      newErrors.email = 'Please fill out this field.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportForm.email)) {
      newErrors.email = 'Invalid email format.';
    }

    if (!supportForm.phone.trim()) {
      newErrors.phone = 'Please fill out this field.';
    } else if (!/^\d{10}$/.test(supportForm.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit phone number.';
    }

    if (!supportForm.issueType) {
      newErrors.issueType = 'Please select an issue type.';
    }

    if (!supportForm.subject.trim()) {
      newErrors.subject = 'Please fill out this field.';
    } else if (supportForm.subject.trim().length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters long.';
    }

    if (!supportForm.message.trim()) {
      newErrors.message = 'Please fill out this field.';
    } else if (supportForm.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long.';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Form submission started');
    setSubmitError('');

    if (!validateForm()) {
      console.log('❌ Form validation failed');
      return;
    }

    console.log('✅ Form validation passed');
    console.log('📝 Form data:', supportForm);
    console.log('🌐 Backend URL:', BACKEND_URL);

    setIsLoading(true);

    try {
      const requestBody = {
        ...supportForm,
        phone: supportForm.phone.replace(/\s/g, ''),
        submittedAt: new Date().toISOString(),
      };

      console.log(
        '📤 Sending request to:',
        `${BACKEND_URL}/api/support/request`
      );
      console.log('📦 Request body:', requestBody);

      const response = await fetch(`${BACKEND_URL}/api/support/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response headers:', response.headers);

      const data = await response.json();
      console.log('📥 Response data:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit support request');
      }

      console.log('✅ Request successful');
      setIsSubmitted(true);
      setSupportForm({
        name: '',
        email: '',
        phone: '',
        issueType: '',
        priority: 'medium',
        subject: '',
        message: '',
      });
      setFormErrors({});

      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
    } catch (error) {
      console.error('❌ Support request error:', error);
      setSubmitError(
        error.message || 'Failed to submit support request. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: '48rem',
        margin: '0 auto',
        padding: '1.5rem',
        backgroundColor: '#f9fafb',
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1
          style={{
            fontSize: '1.875rem',
            lineHeight: '2.25rem',
            fontWeight: '700',
            color: '#111827',
            marginBottom: '0.5rem',
          }}
        >
          Help & Support
        </h1>
        <p style={{ color: '#4b5563' }}>
          Get the help you need to make the most of RBFA platform
        </p>
      </div>

      {/* Contact Support Card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          padding: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <MessageCircle
            style={{
              height: '1.5rem',
              width: '1.5rem',
              color: '#2563eb',
              marginRight: '0.75rem',
            }}
          />
          <h2
            style={{
              fontSize: '1.25rem',
              lineHeight: '1.75rem',
              fontWeight: '600',
              color: '#111827',
            }}
          >
            Contact Support
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}
          >
            <Mail
              style={{
                height: '1.25rem',
                width: '1.25rem',
                color: '#2563eb',
                marginTop: '0.25rem',
              }}
            />
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>
                Email Support
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                style={{ color: '#2563eb', textDecoration: 'none' }}
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}
          >
            <Phone
              style={{
                height: '1.25rem',
                width: '1.25rem',
                color: '#2563eb',
                marginTop: '0.25rem',
              }}
            />
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>
                Phone Support
              </p>
              <a
                href={`tel:${SUPPORT_PHONE.replace(/\s/g, '')}`}
                style={{ color: '#2563eb', textDecoration: 'none' }}
              >
                {SUPPORT_PHONE}
              </a>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}
          >
            <Clock
              style={{
                height: '1.25rem',
                width: '1.25rem',
                color: '#2563eb',
                marginTop: '0.25rem',
              }}
            />
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>
                Support Hours
              </p>
              <p style={{ color: '#4b5563' }}>Mon–Fri, 10am–6pm IST</p>
            </div>
          </div>
        </div>
      </div>

      {/* Issue Categories */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          padding: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <Settings
            style={{
              height: '1.5rem',
              width: '1.5rem',
              color: '#2563eb',
              marginRight: '0.75rem',
            }}
          />
          <h2
            style={{
              fontSize: '1.25rem',
              lineHeight: '1.75rem',
              fontWeight: '600',
              color: '#111827',
            }}
          >
            Browse by Category
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {categories.map((category) => {
            const IconComponent = ICONS[category.icon] || FileText;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  border: `1px solid ${activeCategory === category.id ? '#bfdbfe' : '#e5e7eb'}`,
                  transition:
                    'background-color 0.15s ease-in-out, border-color 0.15s ease-in-out',
                  backgroundColor:
                    activeCategory === category.id ? '#eff6ff' : '#f9fafb',
                  color: activeCategory === category.id ? '#1d4ed8' : '#374151',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  lineHeight: '1.25rem',
                  fontWeight: '500',
                }}
              >
                <IconComponent
                  style={{
                    height: '1rem',
                    width: '1rem',
                    marginRight: '0.5rem',
                  }}
                />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQs */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          padding: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <FileText
            style={{
              height: '1.5rem',
              width: '1.5rem',
              color: '#2563eb',
              marginRight: '0.75rem',
            }}
          />
          <h2
            style={{
              fontSize: '1.25rem',
              lineHeight: '1.75rem',
              fontWeight: '600',
              color: '#111827',
            }}
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredFaqs.map((faq) => (
            <div
              key={faq.id}
              style={{ border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}
            >
              <button
                onClick={() => toggleFaq(faq.id)}
                style={{
                  width: '100%',
                  padding: '1rem',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease-in-out',
                }}
              >
                <span style={{ fontWeight: '500', color: '#111827' }}>
                  {faq.question}
                </span>
                {expandedFaq === faq.id ? (
                  <ChevronUp
                    style={{
                      height: '1.25rem',
                      width: '1.25rem',
                      color: '#6b7280',
                    }}
                  />
                ) : (
                  <ChevronDown
                    style={{
                      height: '1.25rem',
                      width: '1.25rem',
                      color: '#6b7280',
                    }}
                  />
                )}
              </button>

              {expandedFaq === faq.id && (
                <div
                  style={{
                    padding: '0 1rem 1rem 1rem',
                    borderTop: '1px solid #f3f4f6',
                  }}
                >
                  <p style={{ color: '#4b5563', marginTop: '0.75rem' }}>
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredFaqs.length === 0 && (
          <p
            style={{ color: '#6b7280', textAlign: 'center', padding: '2rem 0' }}
          >
            No FAQs found for this category.
          </p>
        )}
      </div>

      {/* Support Request Form */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          padding: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <Send
            style={{
              height: '1.5rem',
              width: '1.5rem',
              color: '#2563eb',
              marginRight: '0.75rem',
            }}
          />
          <h2
            style={{
              fontSize: '1.25rem',
              lineHeight: '1.75rem',
              fontWeight: '600',
              color: '#111827',
            }}
          >
            Raise a Support Request
          </h2>
        </div>

        {isSubmitted ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <CheckCircle
              style={{
                height: '3rem',
                width: '3rem',
                color: '#10b981',
                margin: '0 auto 1rem auto',
              }}
            />
            <h3
              style={{
                fontSize: '1.125rem',
                lineHeight: '1.75rem',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '0.5rem',
              }}
            >
              Request Submitted Successfully!
            </h3>
            <p style={{ color: '#4b5563' }}>
              We'll get back to you within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Message */}
            {submitError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <p className="text-red-700">{submitError}</p>
              </div>
            )}

            {/* Name and Email */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem',
              }}
            >
              <div>
                <label
                  htmlFor="name"
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    lineHeight: '1.25rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem',
                  }}
                >
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={supportForm.name}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    outline: 'none',
                    boxShadow: '0 0 0 0px #2563eb',
                    transition:
                      'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                  }}
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    lineHeight: '1.25rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem',
                  }}
                >
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={supportForm.email}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    outline: 'none',
                    boxShadow: '0 0 0 0px #2563eb',
                    transition:
                      'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                  }}
                  placeholder="Enter your email address"
                />
                {formErrors.name && (
                  <p
                    style={{
                      color: '#ef4444',
                      fontSize: '0.75rem',
                      lineHeight: '1rem',
                      marginTop: '0.25rem',
                    }}
                  >
                    {formErrors.name}
                  </p>
                )}
              </div>
            </div>

            {/* Phone and Issue Type */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem',
              }}
            >
              <div>
                <label
                  htmlFor="phone"
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    lineHeight: '1.25rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem',
                  }}
                >
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  value={supportForm.phone}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    border: `1px solid ${formErrors.phone ? '#f87171' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    outline: 'none',
                    boxShadow: `0 0 0 2px ${formErrors.phone ? 'rgba(239, 68, 68, 0.2)' : 'transparent'}`,
                    transition:
                      'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                  }}
                  placeholder="Enter your 10-digit phone number"
                />
                {formErrors.phone && (
                  <p
                    style={{
                      color: '#ef4444',
                      fontSize: '0.75rem',
                      lineHeight: '1rem',
                      marginTop: '0.25rem',
                    }}
                  >
                    {formErrors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="issueType"
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    lineHeight: '1.25rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem',
                  }}
                >
                  Issue Type *
                </label>
                <select
                  id="issueType"
                  name="issueType"
                  required
                  value={supportForm.issueType}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    border: `1px solid ${formErrors.issueType ? '#f87171' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    outline: 'none',
                    boxShadow: `0 0 0 2px ${formErrors.issueType ? 'rgba(239, 68, 68, 0.2)' : 'transparent'}`,
                    transition:
                      'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <option value="" disabled>
                    Select an issue type
                  </option>
                  {issueTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {formErrors.issueType && (
                  <p
                    style={{
                      color: '#ef4444',
                      fontSize: '0.75rem',
                      lineHeight: '1rem',
                      marginTop: '0.25rem',
                    }}
                  >
                    {formErrors.issueType}
                  </p>
                )}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  lineHeight: '1.25rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem',
                }}
              >
                Priority
              </label>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {priorityLevels.map((level) => (
                  <label
                    key={level.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={level.value}
                      checked={supportForm.priority === level.value}
                      onChange={handleFormChange}
                      style={{ marginRight: '0.5rem' }}
                    />
                    <span className={level.color}>{level.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label
                htmlFor="subject"
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  lineHeight: '1.25rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem',
                }}
              >
                Subject *
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                required
                value={supportForm.subject}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${formErrors.subject ? '#f87171' : '#d1d5db'}`,
                  borderRadius: '0.375rem',
                  outline: 'none',
                  boxShadow: `0 0 0 2px ${formErrors.subject ? 'rgba(239, 68, 68, 0.2)' : 'transparent'}`,
                  transition:
                    'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                }}
                placeholder="Enter a brief subject"
              />
              {formErrors.subject && (
                <p
                  style={{
                    color: '#ef4444',
                    fontSize: '0.75rem',
                    lineHeight: '1rem',
                    marginTop: '0.25rem',
                  }}
                >
                  {formErrors.subject}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="message"
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  lineHeight: '1.25rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem',
                }}
              >
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows="4"
                value={supportForm.message}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1px solid ${formErrors.message ? '#f87171' : '#d1d5db'}`,
                  borderRadius: '0.375rem',
                  outline: 'none',
                  boxShadow: `0 0 0 2px ${formErrors.message ? 'rgba(239, 68, 68, 0.2)' : 'transparent'}`,
                  transition:
                    'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                }}
                placeholder="Describe your issue in detail..."
              ></textarea>
              {formErrors.message && (
                <p
                  style={{
                    color: '#ef4444',
                    fontSize: '0.75rem',
                    lineHeight: '1rem',
                    marginTop: '0.25rem',
                  }}
                >
                  {formErrors.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  backgroundColor: isLoading ? '#9ca3af' : '#2563eb',
                  color: '#ffffff',
                  fontWeight: '600',
                  borderRadius: '0.375rem',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'background-color 0.15s ease-in-out',
                }}
              >
                {isLoading ? (
                  <>
                    <Loader2
                      style={{
                        height: '1.25rem',
                        width: '1.25rem',
                        animation: 'spin 1s linear infinite',
                      }}
                    />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send style={{ height: '1.25rem', width: '1.25rem' }} />
                    <span>Submit Request</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default HelpAndSupport;
