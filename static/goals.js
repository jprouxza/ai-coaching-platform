// Goals Management JavaScript

let currentWizardStep = 1;
let selectedGoalType = null;

// Load goals when section is shown
async function loadGoals() {
  try {
    // Load statistics
    const statsResponse = await fetch('/api/client/goal-statistics');
    const stats = await statsResponse.json();
    
    document.getElementById('active-goals-count').textContent = stats.active_goals;
    document.getElementById('completed-goals-count').textContent = stats.completed_goals;
    document.getElementById('avg-progress').textContent = stats.average_progress.toFixed(0) + '%';
    document.getElementById('milestones-achieved').textContent = 
      `${stats.milestones_achieved}/${stats.total_milestones}`;
    
    // Load active goals
    const activeResponse = await fetch('/api/client/goals?status=active');
    const activeGoals = await activeResponse.json();
    renderGoals(activeGoals, 'active-goals-list');
    
    // Load completed goals
    const completedResponse = await fetch('/api/client/goals?status=completed');
    const completedGoals = await completedResponse.json();
    renderGoals(completedGoals, 'completed-goals-list', true);
    
  } catch (error) {
    console.error('Error loading goals:', error);
    showNotification('Error loading goals', 'error');
  }
}

// Render goals list
function renderGoals(goals, containerId, isCompleted = false) {
  const container = document.getElementById(containerId);
  
  if (goals.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px; color: var(--gray-500);">
        <div style="font-size: 48px; margin-bottom: 16px;">${isCompleted ? '🎉' : '🎯'}</div>
        <p>${isCompleted ? 'No completed goals yet' : 'No active goals. Create your first goal!'}</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = goals.map(goal => {
    const progress = goal.current_value && goal.target_value 
      ? (goal.current_value / goal.target_value) * 100 
      : 0;
    const progressCapped = Math.min(progress, 100);
    
    const daysLeft = goal.target_date 
      ? Math.ceil((new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24))
      : 0;
    
    return `
      <div class="goal-card ${isCompleted ? 'completed' : ''}">
        <div class="goal-header">
          <div>
            <div class="goal-title">${goal.title}</div>
            ${goal.description ? `<div class="goal-description">${goal.description}</div>` : ''}
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: var(--gray-600); text-transform: uppercase;">
              ${goal.priority} Priority
            </div>
          </div>
        </div>
        
        <div class="goal-meta">
          <div class="goal-meta-item">
            <span>🎯</span>
            <span>Target: ${goal.target_value} ${goal.unit}</span>
          </div>
          <div class="goal-meta-item">
            <span>📅</span>
            <span>${daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}</span>
          </div>
          <div class="goal-meta-item">
            <span>📊</span>
            <span>${goal.goal_type.replace('_', ' ')}</span>
          </div>
        </div>
        
        <div class="goal-progress-section">
          <div class="progress-bar-container">
            <div class="progress-bar-fill ${isCompleted ? 'completed' : ''}" style="width: ${progressCapped}%">
              ${progressCapped.toFixed(0)}%
            </div>
          </div>
          <div class="progress-info">
            <span>Current: ${goal.current_value || 0} ${goal.unit}</span>
            <span>Target: ${goal.target_value} ${goal.unit}</span>
          </div>
        </div>
        
        <div class="goal-actions">
          ${!isCompleted ? `
            <button class="btn-update" onclick="showUpdateProgress(${goal.id})">
              Update Progress
            </button>
          ` : ''}
          <button class="btn-view" onclick="viewGoalDetail(${goal.id})">
            View Details
          </button>
          ${!isCompleted ? `
            <button class="btn-delete" onclick="deleteGoal(${goal.id})">
              Delete
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// Show goal creation wizard
function showGoalWizard() {
  const modal = document.getElementById('goal-wizard-modal');
  if (!modal) {
    console.error('Goal wizard modal not found');
    return;
  }
  
  modal.style.display = 'flex';
  currentWizardStep = 1;
  selectedGoalType = null;
  
  const form = document.getElementById('goal-wizard-form');
  if (form) {
    form.reset();
  }
  
  updateWizardStep();
  
  // Set default dates
  const today = new Date().toISOString().split('T')[0];
  const threeMonths = new Date();
  threeMonths.setMonth(threeMonths.getMonth() + 3);
  
  const startDateInput = document.querySelector('[name="start_date"]');
  const targetDateInput = document.querySelector('[name="target_date"]');
  
  if (startDateInput) startDateInput.value = today;
  if (targetDateInput) targetDateInput.value = threeMonths.toISOString().split('T')[0];
  
  console.log('Goal wizard opened, step:', currentWizardStep);
}

// Close goal wizard
function closeGoalWizard() {
  document.getElementById('goal-wizard-modal').style.display = 'none';
}

// Select goal type
function selectGoalType(type, element) {
  console.log('Selecting goal type:', type);
  selectedGoalType = type;
  
  const input = document.getElementById('goal-type-input');
  if (input) {
    input.value = type;
  }
  
  // Update UI
  document.querySelectorAll('.goal-type-card').forEach(card => {
    card.classList.remove('selected');
  });
  
  // Find and select the card
  if (element) {
    element.classList.add('selected');
  }
  
  console.log('Goal type selected:', selectedGoalType);
}

// Wizard navigation
function nextWizardStep() {
  // Validate current step
  if (currentWizardStep === 1 && !selectedGoalType) {
    showNotification('Please select a goal type', 'warning');
    return;
  }
  
  if (currentWizardStep < 4) {
    currentWizardStep++;
    updateWizardStep();
    
    if (currentWizardStep === 4) {
      updateGoalPreview();
    }
  }
}

function previousWizardStep() {
  if (currentWizardStep > 1) {
    currentWizardStep--;
    updateWizardStep();
  }
}

function updateWizardStep() {
  console.log('Updating wizard to step:', currentWizardStep);
  
  // Update step indicators
  document.querySelectorAll('.wizard-step').forEach((step, index) => {
    step.classList.remove('active', 'completed');
    if (index + 1 < currentWizardStep) {
      step.classList.add('completed');
    } else if (index + 1 === currentWizardStep) {
      step.classList.add('active');
    }
  });
  
  // Update content - show/hide based on data-step attribute
  document.querySelectorAll('.wizard-content').forEach((content) => {
    const stepNum = parseInt(content.getAttribute('data-step'));
    if (stepNum === currentWizardStep) {
      content.classList.add('active');
      content.style.display = 'block';
    } else {
      content.classList.remove('active');
      content.style.display = 'none';
    }
  });
  
  // Update buttons
  const prevBtn = document.getElementById('wizard-prev-btn');
  const nextBtn = document.getElementById('wizard-next-btn');
  const submitBtn = document.getElementById('wizard-submit-btn');
  
  if (prevBtn) prevBtn.style.display = currentWizardStep > 1 ? 'block' : 'none';
  if (nextBtn) nextBtn.style.display = currentWizardStep < 4 ? 'block' : 'none';
  if (submitBtn) submitBtn.style.display = currentWizardStep === 4 ? 'block' : 'none';
  
  console.log('Wizard step updated. Active step:', currentWizardStep);
}

function updateGoalPreview() {
  const form = document.getElementById('goal-wizard-form');
  const formData = new FormData(form);
  
  const preview = `
    <div style="line-height: 1.8;">
      <p><strong>Goal:</strong> ${formData.get('title')}</p>
      <p><strong>Target:</strong> ${formData.get('target_value')} ${formData.get('unit')}</p>
      <p><strong>Timeline:</strong> ${formData.get('start_date')} to ${formData.get('target_date')}</p>
      <p><strong>Priority:</strong> ${formData.get('priority')}</p>
      ${formData.get('description') ? `<p><strong>Why:</strong> ${formData.get('description')}</p>` : ''}
    </div>
  `;
  
  document.getElementById('preview-content').innerHTML = preview;
}

// Submit goal
document.getElementById('goal-wizard-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const data = {
    goal_type: formData.get('goal_type'),
    title: formData.get('title'),
    description: formData.get('description'),
    target_value: parseFloat(formData.get('target_value')),
    unit: formData.get('unit'),
    start_date: formData.get('start_date'),
    target_date: formData.get('target_date'),
    priority: formData.get('priority'),
    specific: formData.get('specific'),
    measurable: formData.get('measurable'),
    achievable: formData.get('achievable'),
    relevant: formData.get('relevant'),
    time_bound: formData.get('time_bound')
  };
  
  try {
    const response = await fetch('/api/client/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      showNotification('Goal created successfully! 🎯', 'success');
      closeGoalWizard();
      loadGoals();
      celebrateGoalCreation();
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error creating goal: ' + error.message, 'error');
  }
});

// Show update progress modal
function showUpdateProgress(goalId) {
  const value = prompt('Enter your current progress value:');
  if (value !== null && value !== '') {
    updateGoalProgress(goalId, parseFloat(value));
  }
}

// Update goal progress
async function updateGoalProgress(goalId, value) {
  try {
    const response = await fetch(`/api/client/goals/${goalId}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value })
    });
    
    if (response.ok) {
      showNotification('Progress updated! 📈', 'success');
      loadGoals();
      
      // Check if milestone achieved
      checkMilestoneAchievement(goalId);
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error updating progress: ' + error.message, 'error');
  }
}

// View goal detail
async function viewGoalDetail(goalId) {
  try {
    const response = await fetch(`/api/client/goals/${goalId}`);
    const data = await response.json();
    
    const goal = data.goal;
    const milestones = data.milestones;
    const progress = data.progress_history;
    
    const content = `
      <div style="padding: 24px;">
        <div style="margin-bottom: 24px;">
          <h3>${goal.title}</h3>
          <p style="color: var(--gray-600);">${goal.description || ''}</p>
        </div>
        
        <div style="margin-bottom: 24px;">
          <h4>Progress</h4>
          <div class="progress-bar-container">
            <div class="progress-bar-fill" style="width: ${Math.min((goal.current_value / goal.target_value) * 100, 100)}%">
              ${Math.min((goal.current_value / goal.target_value) * 100, 100).toFixed(0)}%
            </div>
          </div>
          <div class="progress-info">
            <span>Current: ${goal.current_value || 0} ${goal.unit}</span>
            <span>Target: ${goal.target_value} ${goal.unit}</span>
          </div>
        </div>
        
        <div style="margin-bottom: 24px;">
          <h4>Milestones</h4>
          <div class="milestones-grid">
            ${milestones.map(m => `
              <div class="milestone-badge ${m.achieved ? 'achieved' : ''}">
                <div class="milestone-percentage">${m.percentage}%</div>
                <div class="milestone-label">${m.milestone_name}</div>
                ${m.achieved ? '<div style="margin-top: 4px;">✅</div>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
        
        ${goal.specific || goal.measurable || goal.achievable || goal.relevant || goal.time_bound ? `
          <div style="margin-bottom: 24px;">
            <h4>SMART Criteria</h4>
            <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; line-height: 1.8;">
              ${goal.specific ? `<p><strong>Specific:</strong> ${goal.specific}</p>` : ''}
              ${goal.measurable ? `<p><strong>Measurable:</strong> ${goal.measurable}</p>` : ''}
              ${goal.achievable ? `<p><strong>Achievable:</strong> ${goal.achievable}</p>` : ''}
              ${goal.relevant ? `<p><strong>Relevant:</strong> ${goal.relevant}</p>` : ''}
              ${goal.time_bound ? `<p><strong>Time-bound:</strong> ${goal.time_bound}</p>` : ''}
            </div>
          </div>
        ` : ''}
        
        ${progress.length > 0 ? `
          <div>
            <h4>Progress History</h4>
            <div style="max-height: 200px; overflow-y: auto;">
              ${progress.map(p => `
                <div style="padding: 8px; border-bottom: 1px solid var(--gray-100);">
                  <strong>${p.progress_date}</strong>: ${p.value} ${goal.unit}
                  ${p.notes ? `<br><span style="color: var(--gray-600); font-size: 13px;">${p.notes}</span>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    
    document.getElementById('goal-detail-title').textContent = goal.title;
    document.getElementById('goal-detail-content').innerHTML = content;
    document.getElementById('goal-detail-modal').style.display = 'flex';
    
  } catch (error) {
    showNotification('Error loading goal details: ' + error.message, 'error');
  }
}

// Close goal detail
function closeGoalDetail() {
  document.getElementById('goal-detail-modal').style.display = 'none';
}

// Delete goal
async function deleteGoal(goalId) {
  if (!confirm('Are you sure you want to delete this goal?')) return;
  
  try {
    const response = await fetch(`/api/client/goals/${goalId}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      showNotification('Goal deleted', 'success');
      loadGoals();
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error deleting goal: ' + error.message, 'error');
  }
}

// Check milestone achievement
async function checkMilestoneAchievement(goalId) {
  try {
    const response = await fetch(`/api/client/goals/${goalId}`);
    const data = await response.json();
    
    const newlyAchieved = data.milestones.filter(m => m.achieved && !m.celebrated);
    
    if (newlyAchieved.length > 0) {
      celebrateMilestone(newlyAchieved[0]);
    }
  } catch (error) {
    console.error('Error checking milestones:', error);
  }
}

// Celebration animations
function celebrateGoalCreation() {
  showNotification('🎉 Goal created! Let\'s achieve it together!', 'success');
}

function celebrateMilestone(milestone) {
  // Show celebration notification
  showNotification(`🎉 Milestone achieved: ${milestone.milestone_name}!`, 'success');
  
  // Create confetti
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      createConfetti();
    }, i * 30);
  }
}

function createConfetti() {
  const confetti = document.createElement('div');
  confetti.className = 'confetti';
  confetti.style.left = Math.random() * 100 + '%';
  confetti.style.background = ['#667eea', '#764ba2', '#43e97b', '#f5576c', '#4facfe'][Math.floor(Math.random() * 5)];
  confetti.style.animationDelay = Math.random() * 0.5 + 's';
  document.body.appendChild(confetti);
  
  setTimeout(() => confetti.remove(), 3000);
}

// Update loadSectionData to include goals
const originalLoadSectionData4 = loadSectionData;
loadSectionData = function(section) {
  if (typeof originalLoadSectionData4 === 'function') {
    originalLoadSectionData4(section);
  }
  
  if (section === 'goals') {
    loadGoals();
  }
};

// Close modals on background click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.style.display = 'none';
  }
});
