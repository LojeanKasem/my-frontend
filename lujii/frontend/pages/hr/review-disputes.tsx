import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import performanceService from '../../api/performance.service';

interface Dispute {
  _id: string;
  appraisalId: {
    _id: string;
    employeeProfileId: {
      firstName: string;
      lastName: string;
    };
  };
  reason: string;
  status: string;
  createdAt: string;
}

const ReviewDisputes: React.FC = () => {
  const router = useRouter();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [resolution, setResolution] = useState({
    decision: 'APPROVED',
    hrComment: '',
    adjustedRating: ''
  });

  useEffect(() => {
    loadDisputes();
  }, [filter]);

  async function loadDisputes() {
    try {
      setLoading(true);
      const statusFilter = filter === 'all' ? undefined : filter;
      const data = await performanceService.getDisputes(statusFilter);
      setDisputes(data);
    } catch (error) {
      console.error('Error loading disputes:', error);
      alert('Failed to load disputes');
    } finally {
      setLoading(false);
    }
  }

  async function handleResolve() {
    if (!selectedDispute) return;
    
    if (!resolution.hrComment.trim()) {
      alert('Please provide a comment');
      return;
    }

    try {
      const data = {
        decision: resolution.decision,
        hrComment: resolution.hrComment,
        adjustedRating: resolution.adjustedRating ? Number(resolution.adjustedRating) : undefined
      };

      await performanceService.resolveDispute(selectedDispute._id, data);
      alert('Dispute resolved successfully!');
      setSelectedDispute(null);
      setResolution({ decision: 'APPROVED', hrComment: '', adjustedRating: '' });
      loadDisputes();
    } catch (error: any) {
      console.error('Error resolving dispute:', error);
      alert('Failed to resolve dispute: ' + (error.response?.data?.message || error.message));
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'resolved': return '#4caf50';
      case 'rejected': return '#f44336';
      default: return '#666';
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px', color: 'var(--foreground)' }}>
        <h1>Review Disputes</h1>
        <p style={{ marginTop: '16px' }}>Loading disputes...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px', color: 'var(--foreground)' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ marginBottom: '8px' }}>Review Disputes</h1>
        <p style={{ opacity: 0.7 }}>Review and resolve employee performance appraisal disputes</p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid rgba(128,128,128,0.2)' }}>
        {['all', 'pending', 'resolved', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: 'transparent',
              color: filter === status ? 'var(--foreground)' : 'rgba(128,128,128,0.6)',
              borderBottom: filter === status ? '2px solid var(--foreground)' : '2px solid transparent',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: filter === status ? '600' : '400',
              textTransform: 'capitalize'
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Disputes List */}
      {disputes.length === 0 ? (
        <div style={{ 
          padding: '60px 20px', 
          textAlign: 'center', 
          background: 'rgba(128,128,128,0.05)',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '16px', opacity: 0.7 }}>
            No {filter !== 'all' ? filter : ''} disputes found
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {disputes.map((dispute) => (
            <div
              key={dispute._id}
              style={{
                padding: '20px',
                border: '1px solid rgba(128,128,128,0.2)',
                borderRadius: '8px',
                background: 'var(--background)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onClick={() => setSelectedDispute(dispute)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '600' }}>
                    {dispute.appraisalId?.employeeProfileId?.firstName || 'Unknown'}{' '}
                    {dispute.appraisalId?.employeeProfileId?.lastName || 'Employee'}
                  </h3>
                  <p style={{ margin: 0, fontSize: '13px', opacity: 0.6 }}>
                    Submitted {new Date(dispute.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  background: `${getStatusColor(dispute.status)}20`,
                  color: getStatusColor(dispute.status),
                  textTransform: 'capitalize'
                }}>
                  {dispute.status}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
                {dispute.reason.length > 150 ? dispute.reason.substring(0, 150) + '...' : dispute.reason}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Dispute Resolution Modal */}
      {selectedDispute && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--background)',
            borderRadius: '12px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            padding: '24px'
          }}>
            <h2 style={{ marginTop: 0 }}>Resolve Dispute</h2>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '15px', marginBottom: '8px' }}>Employee</h3>
              <p style={{ margin: 0, opacity: 0.8 }}>
                {selectedDispute.appraisalId?.employeeProfileId?.firstName || 'Unknown'}{' '}
                {selectedDispute.appraisalId?.employeeProfileId?.lastName || 'Employee'}
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '15px', marginBottom: '8px' }}>Reason for Dispute</h3>
              <p style={{ 
                margin: 0, 
                padding: '12px', 
                background: 'rgba(128,128,128,0.05)', 
                borderRadius: '8px',
                fontSize: '14px'
              }}>
                {selectedDispute.reason}
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Decision *
              </label>
              <select
                value={resolution.decision}
                onChange={(e) => setResolution({ ...resolution, decision: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--background)',
                  color: 'var(--foreground)',
                  fontSize: '14px'
                }}
              >
                <option value="APPROVED">Approve - Adjust Rating</option>
                <option value="REJECTED">Reject - Keep Original Rating</option>
                <option value="PARTIAL">Partial - Minor Adjustment</option>
              </select>
            </div>

            {resolution.decision !== 'REJECTED' && (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                  Adjusted Rating (optional)
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={resolution.adjustedRating}
                  onChange={(e) => setResolution({ ...resolution, adjustedRating: e.target.value })}
                  placeholder="e.g., 4.5"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(128,128,128,0.3)',
                    background: 'var(--background)',
                    color: 'var(--foreground)',
                    fontSize: '14px'
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                HR Comment *
              </label>
              <textarea
                value={resolution.hrComment}
                onChange={(e) => setResolution({ ...resolution, hrComment: e.target.value })}
                placeholder="Explain your decision..."
                required
                rows={4}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--background)',
                  color: 'var(--foreground)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleResolve}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--foreground)',
                  color: 'var(--background)',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600'
                }}
              >
                Submit Resolution
              </button>
              <button
                onClick={() => {
                  setSelectedDispute(null);
                  setResolution({ decision: 'APPROVED', hrComment: '', adjustedRating: '' });
                }}
                style={{
                  padding: '14px 24px',
                  borderRadius: '8px',
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'transparent',
                  color: 'var(--foreground)',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Back Button */}
      <button
        onClick={() => router.push('/hr/performance-appraisal')}
        style={{
          marginTop: '32px',
          padding: '12px 24px',
          borderRadius: '8px',
          border: '1px solid rgba(128,128,128,0.3)',
          background: 'transparent',
          color: 'var(--foreground)',
          cursor: 'pointer',
          fontSize: '15px',
          fontWeight: '500'
        }}
      >
        ← Back to Dashboard
      </button>
    </div>
  );
};

export default ReviewDisputes;