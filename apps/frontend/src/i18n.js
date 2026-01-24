import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      greeting:
        'Hello! How may I assist you today? Please select an option or type your question.',
      placeholder: 'Type your message...',
      typing: 'Assistant is typing...',
      suggestions: [
        'What is the status of my case?',
        'I want to book an appointment',
        'How do I upload documents?',
        'Explain Section 420',
      ],
    },
  },
  hi: {
    translation: {
      greeting:
        'नमस्ते! मैं आपकी किस प्रकार सहायता कर सकता हूँ? कृपया एक विकल्प चुनें या अपना प्रश्न लिखें।',
      placeholder: 'अपना संदेश लिखें...',
      typing: 'सहायक टाइप कर रहा है...',
      suggestions: [
        'मेरे केस की स्थिति क्या है?',
        'मैं अपॉइंटमेंट बुक करना चाहता हूँ',
        'मैं दस्तावेज़ कैसे अपलोड करूँ?',
        'धारा 420 समझाएं',
      ],
    },
  },
  hinglish: {
    translation: {
      greeting:
        'Hello! Kaise help kar sakta hoon aapki? Option choose karo ya message bhejo.',
      placeholder: 'Yaha type karo...',
      typing: 'Assistant likh raha hai...',
      suggestions: [
        'Mera case ka status kya hai?',
        'Appointment book karni hai',
        'Documents kaise upload karu?',
        'Section 420 explain karo',
      ],
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
