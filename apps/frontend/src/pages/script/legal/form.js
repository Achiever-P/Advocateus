import React from 'react';
import { motion } from 'framer-motion';

function Form({ title, subtitle, fields, submitText, onSubmit, loading }) {
  return (
    <div className="form-wrapper">
      {title && <h2 className="form-title">{title}</h2>}
      {subtitle && <p className="form-subtitle">{subtitle}</p>}

      <form onSubmit={onSubmit} className="styled-form">
        {fields.map((field, index) => (
          <motion.div
            key={field.name}
            className={`form-group ${field.halfWidth ? 'half-width' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
          >
            {field.type !== 'checkbox' && (
              <label htmlFor={field.name}>{field.label}</label>
            )}

            {field.type === 'select' ? (
              <select
                id={field.name}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                required={field.required}
                className={field.error ? 'error' : ''}
              >
                <option value="" disabled>
                  {field.placeholder || 'Select an option'}
                </option>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                id={field.name}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                placeholder={field.placeholder}
                required={field.required}
                rows={field.rows || 4}
                className={field.error ? 'error' : ''}
              />
            ) : field.type === 'checkbox' ? (
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  id={field.name}
                  name={field.name}
                  checked={field.value}
                  onChange={field.onChange}
                  required={field.required}
                />
                <span>{field.label}</span>
              </label>
            ) : (
              <input
                type={field.type || 'text'}
                id={field.name}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                placeholder={field.placeholder}
                required={field.required}
                className={field.error ? 'error' : ''}
              />
            )}

            {field.error && (
              <span className="error-message">{field.error}</span>
            )}
          </motion.div>
        ))}

        <motion.button
          type="submit"
          className={`btn btn-primary ${loading ? 'loading' : ''}`}
          disabled={loading}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Processing...
            </>
          ) : (
            submitText || 'Submit'
          )}
        </motion.button>
      </form>
    </div>
  );
}

export default Form;
