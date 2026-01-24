import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Inline styles
  const styles = {
    container: {
      position: 'fixed',
      right: '20px',
      bottom: '90px', // was 20px, now 90px to avoid overlap with Help Desk
      zIndex: 1000,
    },
    button: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      background: '#0f2942',
      color: 'white',
      border: 'none',
      fontSize: '20px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
      transition: 'all 0.3s ease',
    },
    buttonHover: {
      background: '#2c4f7c',
    },
  };

  return (
    <motion.div
      style={styles.container}
      initial={{ y: 100 }}
      animate={{ y: isVisible ? 0 : 100 }}
      transition={{ type: 'spring', damping: 10 }}
    >
      {isVisible && (
        <motion.button
          style={styles.button}
          onClick={scrollToTop}
          whileHover={{
            scale: 1.05,
            ...styles.buttonHover,
          }}
          whileTap={{ scale: 0.95 }}
          title="Back to Top"
          aria-label="Back to top"
        >
          ↑
        </motion.button>
      )}
    </motion.div>
  );
};

export default BackToTop;
