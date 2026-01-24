import React from 'react';
import PropTypes from 'prop-types';

const Tabs = ({ tabs, currentTab, onTabChange }) => (
  <div className="flex border-b mb-4">
    {tabs.map((tab, idx) => (
      <button
        key={tab}
        className={`px-4 py-2 -mb-px border-b-2 font-medium focus:outline-none ${currentTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-blue-600'}`}
        onClick={() => onTabChange(tab)}
        type="button"
      >
        {tab}
      </button>
    ))}
  </div>
);

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(PropTypes.string).isRequired,
  currentTab: PropTypes.string.isRequired,
  onTabChange: PropTypes.func.isRequired,
};

export default Tabs;
