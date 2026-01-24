import React, { useState } from "react";
import "./Feedback.css";


const Feedback = () => {
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    feedback: "",
    screenshot: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Feedback submitted:", formData);
    alert("✅ Thank you for your feedback!");
    setFormData({ name: "", url: "", feedback: "", screenshot: null });
  };

  return (
    <div className="feedback-container">
      <h1>Feedback</h1>
      <p>Please share your feedback with us.</p>

      <form onSubmit={handleSubmit} className="feedback-form">
        {/* Name */}
        <label>
          Name <span className="required">*</span>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </label>

        {/* URL */}
        <label>
          URL <span className="required">*</span>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            required
          />
        </label>

        {/* Feedback */}
        <label>
          Feedback <span className="required">*</span>
          <textarea
            name="feedback"
            value={formData.feedback}
            onChange={handleChange}
            required
          />
        </label>

        {/* Screenshot */}
        <label>
          Screenshot
          <input
            type="file"
            name="screenshot"
            accept="image/*"
            onChange={handleChange}
          />
        </label>

        <button type="submit" className="submit-btn">
          Submit
        </button>
      </form>
    </div>
  );
};

export default Feedback;
