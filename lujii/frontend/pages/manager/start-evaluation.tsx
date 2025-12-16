import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import performanceService from '../../api/performance.service';

interface Template {
  _id: string;
  name: string;
  type: string;
  ratingScaleType: string;
  criteria: Array<{
    key: string;
    title: string;
    description?: string;
    weight: number;
    isMandatory: boolean;
  }>;
}

interface Cycle {
  _id: string;
  cycleName: string;
  status: string;
}

const StartEvaluation: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [formData, setFormData] = useState({
    employeeProfileId: '',
    cycleId: '',
    templateId: '',
    ratings: {} as Record<string, number>,
    comments: {} as Record<string, string>,
    overallComment: '',
    developmentGoals: '',
    strengths: '',
    areasForImprovement: ''
  });
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (formData.templateId) {
      const template = templates.find(t => t._id === formData.templateId);
      setSelectedTemplate(template || null);
      
      // Initialize ratings for all criteria
      if (template) {
        const initialRatings: Record<string, number> = {};
        const initialComments: Record<string, string> = {};
        template.criteria.forEach(criterion => {
          initialRatings[criterion.key] = 0;
          initialComments[criterion.key] = '';
        });
        setFormData({
          ...formData,
          ratings: initialRatings,
          comments: initialComments
        });
      }
    }
  }, [formData.templateId, templates]);

  async function loadData() {
    try {
      const [templatesData, cyclesData] = await Promise.all([
        performanceService.getTemplates(),
        performanceService.getCycles()
      ]);
      setTemplates(templatesData);
      setCycles(cyclesData.filter((c: Cycle) => c.status === 'active'));
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load templates and cycles');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!formData.employeeProfileId || !formData.cycleId || !formData.templateId) {
      alert('Please fill in all required fields');
      return;
    }

    // Validate all ratings are filled
    if (selectedTemplate) {
      const missingRatings = selectedTemplate.criteria.filter(
        criterion => !formData.ratings[criterion.key] || formData.ratings[criterion.key] === 0
      );
      
      if (missingRatings.length > 0) {
        alert(`Please rate all criteria: ${missingRatings.map(c => c.title).join(', ')}`);
        return;
      }
    }

    try {
      setLoading(true);
      
      const data = {
        employeeProfileId: formData.employeeProfileId,
        cycleId: formData.cycleId,
        templateId: formData.templateId,
        criteriaRatings: Object.entries(formData.ratings).map(([key, rating]) => ({
          criterionKey: key,
          rating: Number(rating),
          comment: formData.comments[key] || ''
        })),
        managerOverallComment: formData.overallComment,
        developmentGoals: formData.developmentGoals || undefined,
        strengths: formData.strengths || undefined,
        areasForImprovement: formData.areasForImprovement || undefined
      };
      
      await performanceService.createAppraisal(data);
      alert('Evaluation created successfully!');
      router.push('/hr/performance-appraisal');
    } catch (error: any) {
      console.error('Error creating evaluation:', error);
      alert('Failed to create evaluation: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  }

  const updateRating = (key: string, value: number) => {
    setFormData({
      ...formData,
      ratings: { ...formData.ratings, [key]: value }
    });
  };

  const updateComment = (key: string, value: string) => {
    setFormData({
      ...formData,
      comments: { ...formData.comments, [key]: value }
    });
  };

  return (
    <div style={{ 
      maxWidth: '900px', 
      margin: '0 auto', 
      padding: '24px',
      color: 'var(--foreground)'
    }}>
      <h1 style={{ marginBottom: '8px' }}>Start New Evaluation</h1>
      <p style={{ marginBottom: '32px', opacity: 0.7 }}>
        Evaluate an employee's performance for the current appraisal cycle
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Employee ID */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Employee ID *
          </label>
          <input
            type="text"
            value={formData.employeeProfileId}
            onChange={(e) => setFormData({ ...formData, employeeProfileId: e.target.value })}
            placeholder="Enter employee profile ID"
            required
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid rgba(128,128,128,0.3)',
              background: 'var(--background)',
              color: 'var(--foreground)',
              fontSize: '15px'
            }}
          />
          <small style={{ opacity: 0.6, fontSize: '13px' }}>
            Tip: Get this from the employee profile page
          </small>
        </div>

        {/* Cycle & Template */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Appraisal Cycle *
            </label>
            <select
              value={formData.cycleId}
              onChange={(e) => setFormData({ ...formData, cycleId: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(128,128,128,0.3)',
                background: 'var(--background)',
                color: 'var(--foreground)',
                fontSize: '15px'
              }}
            >
              <option value="">Select cycle</option>
              {cycles.map((cycle) => (
                <option key={cycle._id} value={cycle._id}>
                  {cycle.cycleName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Template *
            </label>
            <select
              value={formData.templateId}
              onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(128,128,128,0.3)',
                background: 'var(--background)',
                color: 'var(--foreground)',
                fontSize: '15px'
              }}
            >
              <option value="">Select template</option>
              {templates.map((template) => (
                <option key={template._id} value={template._id}>
                  {template.name} ({template.type})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Criteria Ratings */}
        {selectedTemplate && (
          <div>
            <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Rate Performance Criteria</h2>
            {selectedTemplate.criteria.map((criterion) => (
              <div 
                key={criterion.key}
                style={{
                  padding: '20px',
                  marginBottom: '16px',
                  border: '1px solid rgba(128,128,128,0.2)',
                  borderRadius: '8px',
                  background: 'rgba(128,128,128,0.03)'
                }}
              >
                <div style={{ marginBottom: '12px' }}>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '600' }}>
                    {criterion.title}
                    {criterion.isMandatory && (
                      <span style={{ color: '#f44336', marginLeft: '4px' }}>*</span>
                    )}
                    <span style={{ 
                      marginLeft: '8px', 
                      fontSize: '13px', 
                      fontWeight: '400',
                      opacity: 0.6 
                    }}>
                      ({criterion.weight}%)
                    </span>
                  </h3>
                  {criterion.description && (
                    <p style={{ margin: '4px 0 0 0', fontSize: '14px', opacity: 0.7 }}>
                      {criterion.description}
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                    Rating (1-5)
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => updateRating(criterion.key, rating)}
                        style={{
                          flex: 1,
                          padding: '12px',
                          borderRadius: '8px',
                          border: formData.ratings[criterion.key] === rating 
                            ? '2px solid var(--foreground)' 
                            : '1px solid rgba(128,128,128,0.3)',
                          background: formData.ratings[criterion.key] === rating 
                            ? 'var(--foreground)' 
                            : 'var(--background)',
                          color: formData.ratings[criterion.key] === rating 
                            ? 'var(--background)' 
                            : 'var(--foreground)',
                          cursor: 'pointer',
                          fontSize: '16px',
                          fontWeight: '600'
                        }}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                    Comment (optional)
                  </label>
                  <textarea
                    value={formData.comments[criterion.key] || ''}
                    onChange={(e) => updateComment(criterion.key, e.target.value)}
                    placeholder="Provide specific feedback for this criterion..."
                    rows={2}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '6px',
                      border: '1px solid rgba(128,128,128,0.3)',
                      background: 'var(--background)',
                      color: 'var(--foreground)',
                      fontSize: '14px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Overall Assessment */}
        {selectedTemplate && (
          <div>
            <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Overall Assessment</h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Overall Comment *
              </label>
              <textarea
                value={formData.overallComment}
                onChange={(e) => setFormData({ ...formData, overallComment: e.target.value })}
                placeholder="Provide your overall assessment of the employee's performance..."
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

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Key Strengths
              </label>
              <textarea
                value={formData.strengths}
                onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
                placeholder="What does this employee do particularly well?"
                rows={3}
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

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Areas for Improvement
              </label>
              <textarea
                value={formData.areasForImprovement}
                onChange={(e) => setFormData({ ...formData, areasForImprovement: e.target.value })}
                placeholder="What areas should this employee focus on developing?"
                rows={3}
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

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Development Goals
              </label>
              <textarea
                value={formData.developmentGoals}
                onChange={(e) => setFormData({ ...formData, developmentGoals: e.target.value })}
                placeholder="Set goals for the employee's continued development..."
                rows={3}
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
          </div>
        )}

        {/* Submit Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            type="submit"
            disabled={loading || !selectedTemplate}
            style={{
              flex: 1,
              padding: '16px',
              borderRadius: '8px',
              border: 'none',
              background: (loading || !selectedTemplate) ? '#ccc' : 'var(--foreground)',
              color: (loading || !selectedTemplate) ? '#666' : 'var(--background)',
              cursor: (loading || !selectedTemplate) ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            {loading ? 'Submitting...' : 'Submit Evaluation'}
          </button>

          <button
            type="button"
            onClick={() => router.push('/hr/performance-appraisal')}
            disabled={loading}
            style={{
              padding: '16px 32px',
              borderRadius: '8px',
              border: '1px solid rgba(128,128,128,0.3)',
              background: 'transparent',
              color: 'var(--foreground)',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: '500'
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default StartEvaluation;