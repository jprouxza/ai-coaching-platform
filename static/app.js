let clients = [];
let filteredClients = [];
let currentFilter = 'all';

async function loadClients() {
  const response = await fetch('/api/clients');
  clients = await response.json();
  filteredClients = clients;
  renderClientList();
  updateClientSelect();
  updateHeaderStats();
}

function updateHeaderStats() {
  document.getElementById('total-clients').textContent = clients.length;
  
  // Count total check-ins
  let totalCheckins = 0;
  clients.forEach(async (client) => {
    const response = await fetch(`/api/clients/${client.id}/checkins`);
    const checkins = await response.json();
    totalCheckins += checkins.length;
    document.getElementById('total-checkins').textContent = totalCheckins;
  });
}

function filterClients() {
  const searchTerm = document.getElementById('client-search').value.toLowerCase();
  filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm) ||
    (client.goal && client.goal.toLowerCase().includes(searchTerm))
  );
  
  if (currentFilter !== 'all') {
    filteredClients = filteredClients.filter(client =>
      client.goal && client.goal.toLowerCase().includes(currentFilter)
    );
  }
  
  renderClientList();
}

function filterByGoal(goal) {
  currentFilter = goal;
  
  // Update chip styles
  document.querySelectorAll('.filter-chips .chip').forEach(chip => {
    chip.classList.remove('active');
  });
  event.target.classList.add('active');
  
  filterClients();
}

function renderClientList() {
  const container = document.getElementById('client-list');
  
  if (filteredClients.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${clients.length === 0 ? '👥' : '🔍'}</div>
        <h3>${clients.length === 0 ? 'No clients yet' : 'No clients found'}</h3>
        <p>${clients.length === 0 ? 'Add your first client to get started!' : 'Try adjusting your search or filters'}</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = filteredClients.map(client => `
    <div class="client-item" onclick="viewClient(${client.id})">
      <div class="client-name">${client.name}</div>
      <div class="client-goal">${client.goal || 'No goal set'}</div>
    </div>
  `).join('');
}

function updateClientSelect() {
  const selects = [
    'client-select',
    'nutrition-client-select',
    'workout-client-select',
    'message-client-select'
  ];
  
  selects.forEach(selectId => {
    const select = document.getElementById(selectId);
    if (select) {
      select.innerHTML = '<option value="">Select a client...</option>' +
        clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
  });
}

async function viewClient(clientId) {
  const response = await fetch(`/api/clients/${clientId}/checkins`);
  const checkins = await response.json();
  
  const client = clients.find(c => c.id === clientId);
  
  const container = document.getElementById('client-list');
  container.innerHTML = `
    <button onclick="loadClients()" style="margin-bottom: 20px;">← Back to Clients</button>
    <h2>${client.name}</h2>
    <p style="color: #666; margin-bottom: 20px;">${client.goal || 'No goal set'}</p>
    
    <div style="display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap;">
      <button onclick="showProgressCharts(${clientId})" class="btn-success">📊 View Progress Charts</button>
      <a href="/api/clients/${clientId}/report" style="padding: 12px 28px; background: var(--gray-600); color: white; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; transition: all 0.2s;" onmouseover="this.style.background='var(--gray-700)'" onmouseout="this.style.background='var(--gray-600)'">📄 Download Report</a>
    </div>
    
    <h3 style="margin-bottom: 15px; margin-top: 20px;">Check-in History</h3>
    ${checkins.length === 0 ? '<p style="color: #666;">No check-ins yet.</p>' : 
      checkins.map(checkin => `
        <div class="checkin-item">
          <div class="checkin-date">${checkin.date}</div>
          <div class="checkin-metrics">
            <div class="metric">
              <div class="metric-label">Weight</div>
              <div class="metric-value">${checkin.weight} ${checkin.weight_unit}</div>
            </div>
            ${checkin.energy_level ? `
            <div class="metric">
              <div class="metric-label">Energy</div>
              <div class="metric-value">${checkin.energy_level}/10</div>
            </div>` : ''}
            ${checkin.adherence ? `
            <div class="metric">
              <div class="metric-label">Adherence</div>
              <div class="metric-value">${checkin.adherence}%</div>
            </div>` : ''}
            ${checkin.sleep_quality ? `
            <div class="metric">
              <div class="metric-label">Sleep</div>
              <div class="metric-value">${checkin.sleep_quality}/10</div>
            </div>` : ''}
          </div>
          ${checkin.notes ? `<p style="margin-top: 10px; color: #666;"><strong>Notes:</strong> ${checkin.notes}</p>` : ''}
          ${checkin.analysis ? `<div class="analysis"><strong>AI Analysis:</strong><br><br>${checkin.analysis}</div>` : ''}
        </div>
      `).join('')
    }
  `;
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  
  document.querySelector(`[onclick="switchTab('${tabName}')"]`).classList.add('active');
  document.getElementById(`${tabName}-tab`).classList.add('active');
  
  if (tabName === 'new-checkin') {
    document.getElementById('checkin-form').reset();
    document.getElementById('analysis-result').style.display = 'none';
    const today = new Date().toISOString().split('T')[0];
    document.querySelector('[name="date"]').value = today;
  }
}

document.getElementById('client-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  
  try {
    const response = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      showNotification('Client added successfully! 🎉', 'success');
      e.target.reset();
      await loadClients();
      switchTab('clients');
    } else {
      showNotification('Error adding client', 'error');
    }
  } catch (error) {
    showNotification('Error: ' + error.message, 'error');
  }
});

document.getElementById('checkin-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const submitBtn = document.getElementById('submit-btn');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Analyzing (10-15s)...';
  
  showNotification('Analyzing check-in... Please wait', 'info');
  
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  
  // Convert numeric fields
  ['weight', 'energy_level', 'sleep_quality', 'adherence', 'hunger_levels'].forEach(field => {
    if (data[field]) data[field] = parseFloat(data[field]);
  });
  
  // Convert client_id to integer
  data.client_id = parseInt(data.client_id);
  
  try {
    const response = await fetch('/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      const result = await response.json();
      
      document.getElementById('analysis-content').textContent = result.analysis;
      document.getElementById('analysis-result').style.display = 'block';
      document.getElementById('analysis-result').scrollIntoView({ behavior: 'smooth' });
      
      showNotification('Check-in analyzed successfully! 🎉', 'success');
      
      e.target.reset();
      const today = new Date().toISOString().split('T')[0];
      document.querySelector('[name="date"]').value = today;
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error: ' + error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
});

// Initialize
loadClients();
const today = new Date().toISOString().split('T')[0];
document.querySelector('[name="date"]').value = today;


// Progress Charts
let weightChart = null;

async function showProgressCharts(clientId) {
  const response = await fetch(`/api/clients/${clientId}/progress-data`);
  const data = await response.json();
  
  const chartHtml = `
    <div style="background: white; padding: 20px; border-radius: 8px; margin-top: 20px;">
      <h3>Progress Charts</h3>
      <canvas id="weight-chart" style="max-height: 300px;"></canvas>
    </div>
  `;
  
  const container = document.getElementById('client-list');
  container.insertAdjacentHTML('beforeend', chartHtml);
  
  const ctx = document.getElementById('weight-chart').getContext('2d');
  
  if (weightChart) {
    weightChart.destroy();
  }
  
  weightChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.dates,
      datasets: [{
        label: 'Weight',
        data: data.weight,
        borderColor: '#007bff',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true
        }
      },
      scales: {
        y: {
          beginAtZero: false
        }
      }
    }
  });
}

// Nutrition Functions
let currentMacros = null;

async function calculateMacros() {
  const clientId = document.getElementById('nutrition-client-select').value;
  if (!clientId) {
    showNotification('Please select a client', 'warning');
    return;
  }
  
  const btn = event.target;
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = '⏳ Calculating...';
  
  try {
    const response = await fetch(`/api/clients/${clientId}/macros`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    
    const macros = await response.json();
    currentMacros = macros;
    
    document.getElementById('macro-calories').textContent = macros.calories;
    document.getElementById('macro-protein').textContent = macros.protein + 'g';
    document.getElementById('macro-carbs').textContent = macros.carbs + 'g';
    document.getElementById('macro-fats').textContent = macros.fats + 'g';
    document.getElementById('macro-rationale').textContent = macros.rationale;
    
    document.getElementById('macro-results').style.display = 'block';
    document.getElementById('macro-results').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showNotification('Macros calculated successfully!', 'success');
  } catch (error) {
    showNotification('Error calculating macros: ' + error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    font-weight: 600;
    animation: slideIn 0.3s ease-out;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);

async function generateMealPlan() {
  const clientId = document.getElementById('nutrition-client-select').value;
  if (!clientId || !currentMacros) {
    showNotification('Please calculate macros first', 'warning');
    return;
  }
  
  const btn = event.target;
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = '⏳ Generating (20-30s)...';
  
  showNotification('Generating meal plan... This may take 20-30 seconds', 'info');
  
  try {
    const response = await fetch(`/api/clients/${clientId}/meal-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ macros: currentMacros, days: 7 })
    });
    
    const result = await response.json();
    
    if (result.plan && result.plan.days) {
      let html = '<div class="timeline">';
      
      result.plan.days.forEach(day => {
        html += `<div class="timeline-item">`;
        html += `<h4 style="color: var(--primary); margin-bottom: 12px; font-size: 18px;">📅 Day ${day.day}</h4>`;
        
        day.meals.forEach(meal => {
          const mealIcon = {
            'breakfast': '🌅',
            'lunch': '☀️',
            'dinner': '🌙',
            'snack': '🍎'
          }[meal.type] || '🍽️';
          
          html += `<div class="meal-card">`;
          html += `<div class="meal-header">`;
          html += `<div class="meal-type">${mealIcon} ${meal.type.charAt(0).toUpperCase() + meal.type.slice(1)}: ${meal.name}</div>`;
          html += `</div>`;
          html += `<div class="meal-macros">`;
          html += `<span class="macro-badge">🔥 ${meal.calories} cal</span>`;
          html += `<span class="macro-badge">💪 ${meal.protein}g P</span>`;
          html += `<span class="macro-badge">🌾 ${meal.carbs}g C</span>`;
          html += `<span class="macro-badge">🥑 ${meal.fats}g F</span>`;
          html += `</div>`;
          html += `<div style="color: var(--gray-600); margin-top: 8px; font-size: 14px;">${meal.foods.join(' • ')}</div>`;
          html += `</div>`;
        });
        
        html += `</div>`;
      });
      
      html += '</div>';
      
      if (result.plan.shopping_list) {
        html += `<div style="margin-top: 32px; padding: 20px; background: white; border-radius: 10px; border: 2px solid var(--success);">`;
        html += `<h4 style="color: var(--success); margin-bottom: 16px; font-size: 18px;">🛒 Shopping List</h4>`;
        html += `<ul style="columns: 2; column-gap: 24px; list-style: none; padding: 0;">${result.plan.shopping_list.map(item => `<li style="margin-bottom: 10px; color: var(--gray-700); padding-left: 24px; position: relative;"><span style="position: absolute; left: 0;">✓</span>${item}</li>`).join('')}</ul>`;
        html += `</div>`;
      }
      
      document.getElementById('meal-plan-content').innerHTML = html;
      document.getElementById('meal-plan-results').style.display = 'block';
      document.getElementById('meal-plan-results').scrollIntoView({ behavior: 'smooth' });
    }
    
    showNotification('Meal plan generated successfully! 🎉', 'success');
  } catch (error) {
    showNotification('Error generating meal plan: ' + error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

// Workout Functions
async function generateWorkoutPlan() {
  const clientId = document.getElementById('workout-client-select').value;
  if (!clientId) {
    alert('Please select a client');
    return;
  }
  
  const btn = event.target;
  btn.disabled = true;
  btn.textContent = 'Generating...';
  
  try {
    const data = {
      training_days: document.getElementById('training-days').value,
      equipment: document.getElementById('equipment').value,
      weeks: document.getElementById('program-weeks').value
    };
    
    const response = await fetch(`/api/clients/${clientId}/workout-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.plan && result.plan.weeks) {
      let html = '<div style="background: #f9f9f9; padding: 15px; border-radius: 6px;">';
      html += `<h3>${result.plan.program_name}</h3>`;
      html += `<p>${result.plan.overview}</p>`;
      
      result.plan.weeks.forEach(week => {
        html += `<h4>Week ${week.week} - ${week.focus}</h4>`;
        week.workouts.forEach(workout => {
          html += `<div style="margin: 10px 0; padding: 10px; background: white; border-radius: 4px;">`;
          html += `<strong>${workout.day}: ${workout.name}</strong><br>`;
          workout.exercises.forEach(ex => {
            html += `<div style="margin: 5px 0; padding-left: 10px;">`;
            html += `• ${ex.name} - ${ex.sets}x${ex.reps} (${ex.rest})<br>`;
            if (ex.notes) html += `<small style="color: #666;">${ex.notes}</small><br>`;
            html += `</div>`;
          });
          html += `</div>`;
        });
      });
      
      html += '</div>';
      
      document.getElementById('workout-plan-content').innerHTML = html;
      document.getElementById('workout-plan-results').style.display = 'block';
    }
    
    alert('Workout plan generated successfully!');
  } catch (error) {
    alert('Error generating workout plan: ' + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Generate Workout Plan';
  }
}

// Messaging Functions
let currentMessageClientId = null;

document.getElementById('message-client-select')?.addEventListener('change', async (e) => {
  currentMessageClientId = e.target.value;
  if (currentMessageClientId) {
    await loadMessages(currentMessageClientId);
  }
});

async function loadMessages(clientId) {
  const response = await fetch(`/api/clients/${clientId}/messages`);
  const messages = await response.json();
  
  const container = document.getElementById('message-thread');
  
  if (messages.length === 0) {
    container.innerHTML = '<p style="color: #666;">No messages yet</p>';
    return;
  }
  
  container.innerHTML = messages.reverse().map(msg => `
    <div style="margin: 10px 0; padding: 10px; background: ${msg.sender === 'coach' ? '#e3f2fd' : 'white'}; border-radius: 6px;">
      <strong>${msg.sender === 'coach' ? 'You' : 'Client'}:</strong> ${msg.message}
      <br><small style="color: #666;">${new Date(msg.created_at).toLocaleString()}</small>
    </div>
  `).join('');
  
  container.scrollTop = container.scrollHeight;
}

async function sendMessage() {
  if (!currentMessageClientId) {
    alert('Please select a client');
    return;
  }
  
  const message = document.getElementById('new-message').value;
  if (!message) {
    alert('Please enter a message');
    return;
  }
  
  try {
    await fetch(`/api/clients/${currentMessageClientId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: 'coach', message })
    });
    
    document.getElementById('new-message').value = '';
    await loadMessages(currentMessageClientId);
  } catch (error) {
    alert('Error sending message: ' + error.message);
  }
}

async function generateAIMessage() {
  if (!currentMessageClientId) {
    alert('Please select a client');
    return;
  }
  
  const client = clients.find(c => c.id == currentMessageClientId);
  
  try {
    const response = await fetch('/api/messages/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'general',
        context: {
          client_name: client.name,
          client_message: 'Generate a motivational check-in message'
        }
      })
    });
    
    const result = await response.json();
    document.getElementById('new-message').value = result.message;
  } catch (error) {
    alert('Error generating message: ' + error.message);
  }
}

async function sendCheckinReminder() {
  if (!currentMessageClientId) {
    alert('Please select a client');
    return;
  }
  
  const client = clients.find(c => c.id == currentMessageClientId);
  
  try {
    const response = await fetch('/api/messages/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'checkin_reminder',
        context: { client_name: client.name }
      })
    });
    
    const result = await response.json();
    document.getElementById('new-message').value = result.message;
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function sendMotivation() {
  if (!currentMessageClientId) {
    alert('Please select a client');
    return;
  }
  
  const client = clients.find(c => c.id == currentMessageClientId);
  
  try {
    const response = await fetch('/api/messages/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'motivation',
        context: {
          client_name: client.name,
          situation: 'Weekly motivation message'
        }
      })
    });
    
    const result = await response.json();
    document.getElementById('new-message').value = result.message;
  } catch (error) {
    alert('Error: ' + error.message);
  }
}


// Workout Functions
async function generateWorkoutPlan() {
  const clientId = document.getElementById('workout-client-select').value;
  if (!clientId) {
    showNotification('Please select a client', 'warning');
    return;
  }
  
  const btn = event.target;
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = '⏳ Generating (20-30s)...';
  
  showNotification('Generating workout plan... This may take 20-30 seconds', 'info');
  
  try {
    const data = {
      training_days: document.getElementById('training-days').value,
      equipment: document.getElementById('equipment').value,
      weeks: document.getElementById('program-weeks').value
    };
    
    const response = await fetch(`/api/clients/${clientId}/workout-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.plan && result.plan.weeks) {
      let html = '<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 24px; border-radius: 12px; color: white; margin-bottom: 24px;">';
      html += `<h3 style="margin: 0; font-size: 24px;">${result.plan.program_name}</h3>`;
      html += `<p style="margin: 8px 0 0 0; opacity: 0.9;">${result.plan.overview}</p>`;
      html += `</div>`;
      
      html += '<div class="timeline">';
      
      result.plan.weeks.forEach(week => {
        html += `<div class="timeline-item">`;
        html += `<h4 style="color: var(--primary); margin-bottom: 12px; font-size: 18px;">📅 Week ${week.week} - ${week.focus}</h4>`;
        
        week.workouts.forEach(workout => {
          html += `<div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 16px; border-left: 4px solid var(--primary);">`;
          html += `<div style="font-weight: 700; color: var(--gray-900); font-size: 16px; margin-bottom: 12px;">${workout.day}: ${workout.name}</div>`;
          
          workout.exercises.forEach((ex, idx) => {
            html += `<div style="padding: 12px; background: var(--gray-50); border-radius: 6px; margin-bottom: 8px;">`;
            html += `<div style="display: flex; justify-content: space-between; align-items: start;">`;
            html += `<div style="flex: 1;">`;
            html += `<span style="background: var(--primary); color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 700; margin-right: 8px;">${idx + 1}</span>`;
            html += `<span style="font-weight: 600; color: var(--gray-900);">${ex.name}</span>`;
            html += `</div>`;
            html += `<div style="text-align: right; font-weight: 700; color: var(--primary);">${ex.sets}×${ex.reps}</div>`;
            html += `</div>`;
            if (ex.rest) html += `<div style="font-size: 12px; color: var(--gray-600); margin-top: 4px; margin-left: 32px;">⏱️ Rest: ${ex.rest}</div>`;
            if (ex.notes) html += `<div style="font-size: 13px; color: var(--gray-600); margin-top: 6px; margin-left: 32px; font-style: italic;">💡 ${ex.notes}</div>`;
            html += `</div>`;
          });
          
          html += `</div>`;
        });
        
        html += `</div>`;
      });
      
      html += '</div>';
      
      if (result.plan.progression_notes) {
        html += `<div style="background: var(--gray-50); padding: 20px; border-radius: 10px; border-left: 4px solid var(--warning); margin-top: 24px;">`;
        html += `<h4 style="color: var(--warning); margin-bottom: 12px;">📈 Progression Strategy</h4>`;
        html += `<p style="color: var(--gray-700); line-height: 1.6;">${result.plan.progression_notes}</p>`;
        html += `</div>`;
      }
      
      document.getElementById('workout-plan-content').innerHTML = html;
      document.getElementById('workout-plan-results').style.display = 'block';
      document.getElementById('workout-plan-results').scrollIntoView({ behavior: 'smooth' });
    }
    
    showNotification('Workout plan generated successfully! 🎉', 'success');
  } catch (error) {
    showNotification('Error generating workout plan: ' + error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}
