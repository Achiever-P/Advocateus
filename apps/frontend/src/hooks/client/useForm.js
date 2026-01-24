import { useState, useCallback } from 'react';
import { useError } from '../../context/client/ErrorContext';
import { handleApiError } from '../../utils/client/errorHandler';

export const useForm = (initialValues = {}, validationSchema = null) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { handleError } = useError();

  const validateField = useCallback(
    async (name, value) => {
      if (!validationSchema) return null;

      try {
        // Explicitly handle confirmPassword validation to ensure it uses the latest password value
        if (name === 'confirmPassword') {
          const passwordValue = values.password; // Get the current password from state
          if (value !== passwordValue) {
            return 'Passwords must match';
          }
        }

        // Use yup.validateAt for other fields and as a fallback for confirmPassword
        await validationSchema.validateAt(
          name,
          { [name]: value },
          { context: values }
        );
        return null;
      } catch (error) {
        return error.message;
      }
    },
    [validationSchema, values]
  );

  const validateForm = useCallback(async () => {
    if (!validationSchema) return {};

    try {
      // Pass the entire values object as context for yup.ref to work during full form validation
      await validationSchema.validate(values, {
        abortEarly: false,
        context: values,
      });
      return {};
    } catch (error) {
      const validationErrors = {};
      error.inner.forEach((err) => {
        validationErrors[err.path] = err.message;
      });
      return validationErrors;
    }
  }, [validationSchema, values]);

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;
      const newValue = type === 'checkbox' ? checked : value;

      setValues((prev) => ({ ...prev, [name]: newValue }));

      // Clear error when field is being edited
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: null }));
      }
    },
    [errors]
  );

  const handleBlur = useCallback(
    async (e) => {
      const { name } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));

      // Validate using the value from the state, which is already correctly typed by handleChange
      const error = await validateField(name, values[name]);
      setErrors((prev) => ({ ...prev, [name]: error }));
    },
    [validateField, values]
  );

  const handleSubmit = useCallback(
    (onSubmit) => (e) => {
      console.log(
        'handleSubmit outer function called, returning inner function'
      );
      e.preventDefault();
      setIsSubmitting(true);
      setErrors({});

      const submitForm = async () => {
        try {
          // Validate all fields
          const validationErrors = await validateForm();
          if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setTouched(
              Object.keys(values).reduce(
                (acc, key) => ({ ...acc, [key]: true }),
                {}
              )
            );
            console.log('Validation errors found:', validationErrors);
            return;
          }

          console.log(
            'Validation successful, calling onSubmit with values:',
            values
          );
          await onSubmit(values);
        } catch (error) {
          console.error('Error during form submission:', error);
          const appError = handleApiError(error);
          handleError(appError, 'Form Submission');
          setErrors((prev) => ({
            ...prev,
            submit: appError.message,
          }));
        } finally {
          setIsSubmitting(false);
          console.log('Submission process finished');
        }
      };

      submitForm();
    },
    [values, validateForm, handleError]
  );

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  const setFieldValue = useCallback(
    (name, value) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: null }));
      }
    },
    [errors]
  );

  const setFieldError = useCallback((name, error) => {
    setErrors((prev) => ({ ...prev, [name]: error }));
  }, []);

  console.log('useForm hook called, returning hook functions');

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    setFieldError,
    setValues,
    validateField,
    validateForm,
  };
};

export default useForm;
