import { useState } from 'react';
import { XpAppIcon } from '../icons/XpAppIcon';
import './ContactApp.css';

export function ContactApp() {
  const [copied, setCopied] = useState(false);
  const [sentMessage, setSentMessage] = useState(false);
  const [formData, setFormData] = useState({
    senderName: '',
    senderEmail: '',
    subject: 'Robotics Engineering Inquiry',
    message: '',
  });

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('josiah.saji@example.com')?.catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.senderName || !formData.message) return;
    setSentMessage(true);
  };

  return (
    <div className="contact-app-container">
      {/* Top Banner / Contact Card */}
      <div className="contact-card-header">
        <div className="contact-avatar-badge" aria-hidden="true">
          <XpAppIcon id="email" size={24} />
        </div>
        <div className="contact-identity">
          <h1 className="contact-name">Josiah Saji</h1>
          <p className="contact-role">Robotics Systems Engineer &amp; Course Instructor</p>
          <div className="contact-meta-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <XpAppIcon id="thumbtack" size={13} /> Kerala, India
            </span>
            <span>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <XpAppIcon id="globe" size={13} /> Open to Global Robotics Roles
            </span>
          </div>
        </div>
      </div>

      {/* Direct Contact Channels */}
      <fieldset className="xp-contact-groupbox">
        <legend>Communication Channels</legend>
        <div className="channels-grid">
          <div className="channel-item">
            <span className="channel-icon" aria-hidden="true">
              <XpAppIcon id="email" size={20} />
            </span>
            <div className="channel-info">
              <span className="channel-label">Email Address:</span>
              <strong className="channel-value">josiah.saji@example.com</strong>
            </div>
            <button
              type="button"
              className="channel-action-btn"
              onClick={handleCopyEmail}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>

          <div className="channel-item">
            <span className="channel-icon" aria-hidden="true">
              <XpAppIcon id="github" size={20} />
            </span>
            <div className="channel-info">
              <span className="channel-label">GitHub Profile:</span>
              <strong className="channel-value">github.com/JosiahSK</strong>
            </div>
            <a
              href="https://github.com/JosiahSK"
              target="_blank"
              rel="noopener noreferrer"
              className="channel-action-btn"
            >
              Visit &rarr;
            </a>
          </div>
        </div>
      </fieldset>

      {/* Inquiry Message Form */}
      <fieldset className="xp-contact-groupbox" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <legend>Compose Message</legend>
        {sentMessage ? (
          <div className="message-sent-banner">
            <span className="sent-icon">
              <XpAppIcon id="check" size={28} />
            </span>
            <strong>Message Prepared Successfully!</strong>
            <p>Thank you for reaching out, {formData.senderName}. I look forward to discussing robotics opportunities with you.</p>
            <button
              type="button"
              className="channel-action-btn"
              onClick={() => {
                setSentMessage(false);
                setFormData({ senderName: '', senderEmail: '', subject: 'Robotics Engineering Inquiry', message: '' });
              }}
            >
              Send Another
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label htmlFor="contact-sender-name">Your Name:</label>
              <input
                id="contact-sender-name"
                type="text"
                className="xp-input"
                required
                placeholder="Dr. Robotics / Recruiter"
                value={formData.senderName}
                onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
              />
            </div>

            <div className="form-row">
              <label htmlFor="contact-sender-email">Your Email:</label>
              <input
                id="contact-sender-email"
                type="email"
                className="xp-input"
                required
                placeholder="colleague@domain.com"
                value={formData.senderEmail}
                onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
              />
            </div>

            <div className="form-row" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <label htmlFor="contact-message">Message:</label>
              <textarea
                id="contact-message"
                className="xp-textarea"
                required
                placeholder="Hi Josiah, I saw your ROS 2 quadruped kinematics and differential drive work..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <div className="form-footer">
              <button type="submit" className="xp-send-btn">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <XpAppIcon id="email" size={16} /> Send Message
                </span>
              </button>
            </div>
          </form>
        )}
      </fieldset>
    </div>
  );
}
