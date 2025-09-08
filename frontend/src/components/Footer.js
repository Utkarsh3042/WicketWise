import React from 'react';

const Footer = () => {
  return (
    <footer style={{ 
      backgroundColor: '#f8f9fa', 
      padding: '20px', 
      textAlign: 'center',
      borderTop: '1px solid #eaeaea',
      marginTop: '40px'
    }}>
      <p>WicketWise - Cricket Match Analytics & Player Performance System © {new Date().getFullYear()}</p>
    </footer>
  );
};

export default Footer;
