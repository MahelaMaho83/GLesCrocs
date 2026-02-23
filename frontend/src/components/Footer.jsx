import React from 'react';

const Footer = () => {
const currentYear = new Date().getFullYear();

return (
    <footer>
      <p>&copy; {currentYear} GLesCrocs. Tous droits réservés.</p>
      <div>
        <a href="#privacy">Politique de confidentialité</a>
        <a href="#terms">Conditions d'utilisation</a>
        <a href="mailto:support@glecrocs.com">Support</a>
      </div>
    </footer>
  );
};

export default Footer;