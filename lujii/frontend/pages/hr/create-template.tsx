import React, { useState } from 'react';
import { useRouter } from 'next/router';
import performanceService from '../../api/performance.service';

const CreateTemplate: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'ANNUAL',
    ratingScaleType: 'FIVE_POINT',
    criteria: [
      { key: '', title: '', description: '', weight: 0, isMandatory: true }
    ],
    isActive: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Validate total weight = 100
      const totalWeight = formData.criteria.reduce((sum, c) => sum + Number(c.weight), 0);
      if (totalWeight !== 100) {
        alert(`Total weight must equal 100%. Current total: ${totalWeight}%`);
        setLoading(false);
        return;
      }
      
      // Create the data object matching backend schema exactly
      const data = {
        name: formData.name,
        description: formData.description || undefined,
        templateType: formData.type,  // ← Changed from 'type' to 'templateType'
        ratingScale: formData.ratingScaleType,  // ← Changed from 'ratingScaleType' to 'ratingScale'
        criteria: formData.criteria
          .filter(c => c.key.trim() !== '' && c.title.trim() !== '')
          .map(c => ({
            key: c.key.toUpperCase().replace(/\s+/g, '_'),
            title: c.title,
            description: c.description || undefined,
            weight: Number(c.weight),
            isMandatory: c.isMandatory
          })),
        isActive: formData.isActive
      };
      
      await performanceService.createTemplate(data);
      alert('Template created successfully!');
      router.push('/hr/performance-appraisal');
    } catch (error: any) {
      console.error('Error creating template:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
      alert('Failed to create template: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const addCriteria = () => {
    setFormData({
      ...formData,
      criteria: [...formData.criteria, { key: '', title: '', description: '', weight: 0, isMandatory: true }]
    });
  };

  const updateCriteria = (index: number, field: string, value: any) => {
    const newCriteria = [...formData.criteria];
    newCriteria[index] = { ...newCriteria[index], [field]: value };
    setFormData({
      ...formData,
      criteria: newCriteria
    });
  };

  const removeCriteria = (index: number) => {
    const newCriteria = formData.criteria.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      criteria: newCriteria
    });
  };

  const totalWeight = formData.criteria.reduce((sum, c) => sum + Number(c.weight || 0), 0);

  return (
    <div style={{ 
      maxWidth: '900px', 
      margin: '0 auto', 
      padding: '24px',
      color: 'var(--foreground)'
    }}>
      <h1 style={{ marginBottom: '8px' }}>Create Appraisal Template</h1>
      <p style={{ marginBottom: '32px', opacity: 0.7 }}>
        Define a reusable template for employee performance evaluations
      </p>

      <form onSubmit={handleSubmit} style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '24px' 
      }}>
        {/* Template Name */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Template Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="e.g., Annual Performance Review 2024"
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
        </div>

        {/* Description */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of this template..."
            rows={3}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid rgba(128,128,128,0.3)',
              background: 'var(--background)',
              color: 'var(--foreground)',
              fontSize: '15px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Type & Rating Scale */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Template Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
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
              <option value="ANNUAL">Annual</option>
              <option value="SEMI_ANNUAL">Semi-Annual</option>
              <option value="QUARTERLY">Quarterly</option>
              <option value="PROBATIONARY">Probationary</option>
              <option value="PROJECT_BASED">Project-Based</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Rating Scale *
            </label>
            <select
              value={formData.ratingScaleType}
              onChange={(e) => setFormData({ ...formData, ratingScaleType: e.target.value })}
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
              <option value="FIVE_POINT">5-Point Scale (1-5)</option>
              <option value="TEN_POINT">10-Point Scale (1-10)</option>
              <option value="THREE_POINT">3-Point Scale (1-3)</option>
            </select>
          </div>
        </div>

        {/* Evaluation Criteria */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <label style={{ fontWeight: '600', fontSize: '16px' }}>
              Evaluation Criteria *
            </label>
            <div style={{ 
              padding: '6px 12px', 
              borderRadius: '6px', 
              background: totalWeight === 100 ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
              color: totalWeight === 100 ? '#4CAF50' : '#f44336',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Total Weight: {totalWeight}% {totalWeight === 100 ? '✓' : '(must be 100%)'}
            </div>
          </div>

          {formData.criteria.map((criterion, index) => (
            <div key={index} style={{ 
              padding: '16px', 
              marginBottom: '12px',
              border: '1px solid rgba(128,128,128,0.3)',
              borderRadius: '8px',
              background: 'rgba(128,128,128,0.03)'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 100px', gap: '12px', marginBottom: '12px' }}>
                <input
                  type="text"
                  value={criterion.title}
                  onChange={(e) => updateCriteria(index, 'title', e.target.value)}
                  placeholder="Criterion title (e.g., Communication Skills)"
                  required
                  style={{
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(128,128,128,0.3)',
                    background: 'var(--background)',
                    color: 'var(--foreground)',
                    fontSize: '14px'
                  }}
                />

                <input
                  type="text"
                  value={criterion.key}
                  onChange={(e) => updateCriteria(index, 'key', e.target.value)}
                  placeholder="Key (e.g., COMMUNICATION)"
                  required
                  style={{
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(128,128,128,0.3)',
                    background: 'var(--background)',
                    color: 'var(--foreground)',
                    fontSize: '14px'
                  }}
                />

                <input
                  type="number"
                  value={criterion.weight}
                  onChange={(e) => updateCriteria(index, 'weight', e.target.value)}
                  placeholder="Weight %"
                  min="0"
                  max="100"
                  required
                  style={{
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(128,128,128,0.3)',
                    background: 'var(--background)',
                    color: 'var(--foreground)',
                    fontSize: '14px'
                  }}
                />
              </div>

              <input
                type="text"
                value={criterion.description}
                onChange={(e) => updateCriteria(index, 'description', e.target.value)}
                placeholder="Description (optional)"
                style={{
                  width: '100%',
                  padding: '10px',
                  marginBottom: '12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--background)',
                  color: 'var(--foreground)',
                  fontSize: '14px'
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <input
                    type="checkbox"
                    checked={criterion.isMandatory}
                    onChange={(e) => updateCriteria(index, 'isMandatory', e.target.checked)}
                  />
                  Mandatory criterion
                </label>

                {formData.criteria.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCriteria(index)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      border: '1px solid rgba(244, 67, 54, 0.3)',
                      background: 'transparent',
                      color: '#f44336',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addCriteria}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px dashed rgba(128,128,128,0.4)',
              background: 'transparent',
              color: 'var(--foreground)',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            + Add Criterion
          </button>
        </div>

        {/* Active Status */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}>
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            />
            Set as active template
          </label>
        </div>

        {/* Submit Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            type="submit"
            disabled={loading || totalWeight !== 100}
            style={{
              flex: 1,
              padding: '16px',
              borderRadius: '8px',
              border: 'none',
              background: (loading || totalWeight !== 100) ? '#ccc' : 'var(--foreground)',
              color: (loading || totalWeight !== 100) ? '#666' : 'var(--background)',
              cursor: (loading || totalWeight !== 100) ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            {loading ? 'Creating...' : 'Create Template'}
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

export default CreateTemplate;