import SweetyLogo from './SweetyLogo.jsx';

export default function SweetyBrand() {
  return (
    <div className="logo-lockup" role="img" aria-label="Sweety — Blood Glucose Tracker">
      <SweetyLogo size={210} />
      <span className="logo-wordmark" aria-hidden="true">Sweety</span>
      <span className="logo-subtitle" aria-hidden="true">BLOOD GLUCOSE TRACKER</span>
      <span className="logo-dots" aria-hidden="true"><i /><i /><i /><i /></span>
    </div>
  );
}
