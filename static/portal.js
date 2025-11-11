// Client Portal JavaScript

// Navigation
function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll('.portal-section').forEach(section => {
    section.classList.remove('active');
  });
  
  // Remove active from all nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Show selected section
  document.getElementById(`${sectionName}-section`).classList.add('active');
  
  // Set active nav item
  event.target.closest('.nav-item').classList.add('active');
  
  // Load data for section
  loadSectionData(sectionName);
}

function loadSectionData(section) {
  switch(section) {
    case 'dashboard':
      loadDashboard();
      break;
    case 'nutrition':
      loadMealPlans();
      break;
    case 'workouts':
      loadWorkoutPlans();
      break;
    case 'progress':
      loadProgressChart();
      break;
    case 'messages':
      loadMessages();
      break;
  }
}

// Dashboard
async function loadDashboard() {
  try {
    const response = await fetch('/api/client/dashboard');
    const data = await response.json();
    
    document.getElementById('current-weight').textContent = 
      data.current_weight ? `${data.current_weight} lbs` : '-';
    document.getElementById('total-checkins').textContent = data.total_checkins;
    document.getElementById('streak').textContent = `${data.streak} weeks`;
    
    // Render recent check-ins
    const container = document.getElementById('recent-checkins');
    if (data.recent_checkins && data.recent_checkins.length > 0) {
      container.innerHTML = data.recent_checkins.map(checkin => `
        <div style="padding: 12px; background: var(--gray-50); border-radius: 8px; margin-bottom: 8px;">
          <div style="font-weight: 600; color: var(--gray-900);">${checkin.date}</div>
          <div style="font-size: 14px; color: var(--gray-600); margin-top: 4px;">
            Weight: ${checkin.weight} ${checkin.weight_unit} | 
            Energy: ${checkin.energy_level}/10 | 
            Adherence: ${checkin.adherence}%
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = '<p style="color: var(--gray-500);">No check-ins yet. Submit your first one!</p>';
    }
    
    // Show latest feedback
    const feedbackContainer = document.getElementById('latest-feedback');
    if (data.recent_checkins && data.recent_checkins[0] && data.recent_checkins[0].analysis) {
      feedbackContainer.innerHTML = `
        <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; line-height: 1.6;">
          ${data.recent_checkins[0].analysis.substring(0, 300)}...
        </div>
      `;
    } else {
      feedbackContainer.innerHTML = '<p style="color: var(--gray-500);">No feedback yet. Submit a check-in to get coach analysis!</p>';
    }
    
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

// Check-in Form
document.getElementById('checkin-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  
  // Convert numeric fields
  ['weight', 'energy_level', 'sleep_quality', 'adherence', 'hunger_levels'].forEach(field => {
    if (data[field]) data[field] = parseFloat(data[field]);
  });
  
  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Analyzing (10-15s)...';
  
  try {
    const response = await fetch('/api/client/submit-checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Session expired. Please login again.');
    }
    
    const result = await response.json();
    
    if (response.ok) {
      // Show success message - don't show analysis to client
      showNotification('Check-in submitted successfully! Your coach will review it soon. 🎉', 'success');
      
      // Show a friendly confirmation message
      document.getElementById('checkin-analysis').innerHTML = `
        <div style="text-align: center; padding: 40px;">
          <div style="font-size: 64px; margin-bottom: 16px;">✅</div>
          <h3 style="color: var(--success); margin-bottom: 12px;">Check-in Submitted!</h3>
          <p style="color: var(--gray-600); line-height: 1.6;">
            Thank you for submitting your check-in. Your coach has been notified and will review your progress soon.
            <br><br>
            Keep up the great work! 💪
          </p>
        </div>
      `;
      document.getElementById('checkin-result').style.display = 'block';
      document.getElementById('checkin-result').scrollIntoView({ behavior: 'smooth' });
      
      e.target.reset();
      
      // Set today's date
      const today = new Date().toISOString().split('T')[0];
      document.querySelector('[name="date"]').value = today;
      
      // Reload dashboard to show new check-in
      setTimeout(() => {
        showSection('dashboard');
        loadDashboard();
      }, 2000);
    } else {
      if (response.status === 401) {
        showNotification('Session expired. Redirecting to login...', 'error');
        setTimeout(() => window.location.href = '/client/login', 2000);
      } else {
        showNotification('Error: ' + result.error, 'error');
      }
    }
  } catch (error) {
    showNotification('Error submitting check-in: ' + error.message, 'error');
    if (error.message.includes('Session expired')) {
      setTimeout(() => window.location.href = '/client/login', 2000);
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Check-in';
  }
});

// Meal Plans
async function loadMealPlans() {
  try {
    const response = await fetch('/api/client/meal-plans');
    const plans = await response.json();
    
    const container = document.getElementById('meal-plans-list');
    
    if (plans.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px; color: var(--gray-500);">
          <div style="font-size: 48px; margin-bottom: 16px;">🥗</div>
          <h3>No meal plans yet</h3>
          <p>Your coach will create a personalized meal plan for you soon!</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = plans.map(plan => {
      const meals = typeof plan.meals === 'string' ? JSON.parse(plan.meals) : plan.meals;
      
      return `
        <div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); margin-bottom: 20px;">
          <h3 style="color: var(--gray-900); margin-bottom: 16px;">${plan.name}</h3>
          <div style="display: flex; gap: 16px; margin-bottom: 16px;">
            <div style="background: var(--gray-50); padding: 12px; border-radius: 8px; flex: 1; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600);">CALORIES</div>
              <div style="font-size: 24px; font-weight: 700; color: var(--primary);">${plan.calories}</div>
            </div>
            <div style="background: var(--gray-50); padding: 12px; border-radius: 8px; flex: 1; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600);">PROTEIN</div>
              <div style="font-size: 24px; font-weight: 700; color: var(--primary);">${plan.protein}g</div>
            </div>
            <div style="background: var(--gray-50); padding: 12px; border-radius: 8px; flex: 1; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600);">CARBS</div>
              <div style="font-size: 24px; font-weight: 700; color: var(--primary);">${plan.carbs}g</div>
            </div>
            <div style="background: var(--gray-50); padding: 12px; border-radius: 8px; flex: 1; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600);">FATS</div>
              <div style="font-size: 24px; font-weight: 700; color: var(--primary);">${plan.fats}g</div>
            </div>
          </div>
          <button onclick="viewMealPlan(${plan.id})" style="background: var(--primary); color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer;">View Full Plan</button>
        </div>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading meal plans:', error);
  }
}

// Workout Plans
async function loadWorkoutPlans() {
  try {
    const response = await fetch('/api/client/workout-plans');
    const plans = await response.json();
    
    const container = document.getElementById('workout-plans-list');
    
    if (plans.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px; color: var(--gray-500);">
          <div style="font-size: 48px; margin-bottom: 16px;">💪</div>
          <h3>No workout plans yet</h3>
          <p>Your coach will create a personalized workout program for you soon!</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = plans.map(plan => {
      const exercises = typeof plan.exercises === 'string' ? JSON.parse(plan.exercises) : plan.exercises;
      
      return `
        <div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); margin-bottom: 20px;">
          <h3 style="color: var(--gray-900); margin-bottom: 8px;">${plan.name}</h3>
          <p style="color: var(--gray-600); margin-bottom: 16px;">${plan.description || ''}</p>
          <button onclick="viewWorkoutPlan(${plan.id})" style="background: var(--primary); color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer;">View Full Program</button>
        </div>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading workout plans:', error);
  }
}

// Progress Chart
let progressChart = null;

async function loadProgressChart() {
  try {
    const response = await fetch('/api/client/progress');
    const data = await response.json();
    
    const ctx = document.getElementById('progress-chart').getContext('2d');
    
    if (progressChart) {
      progressChart.destroy();
    }
    
    progressChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.dates,
        datasets: [{
          label: 'Weight',
          data: data.weight,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          tension: 0.4,
          fill: true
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
    
  } catch (error) {
    console.error('Error loading progress chart:', error);
  }
}

// Messages
async function loadMessages() {
  try {
    const response = await fetch('/api/client/messages');
    const messages = await response.json();
    
    const container = document.getElementById('message-thread');
    
    if (messages.length === 0) {
      container.innerHTML = '<p style="color: var(--gray-500); text-align: center;">No messages yet. Send a message to your coach!</p>';
      return;
    }
    
    container.innerHTML = messages.reverse().map(msg => `
      <div style="margin-bottom: 16px; padding: 12px; background: ${msg.sender === 'coach' ? 'var(--gray-50)' : '#e0f2fe'}; border-radius: 8px;">
        <div style="font-weight: 600; color: var(--gray-900); margin-bottom: 4px;">
          ${msg.sender === 'coach' ? '👨‍⚕️ Your Coach' : '👤 You'}
        </div>
        <div style="color: var(--gray-700);">${msg.message}</div>
        <div style="font-size: 12px; color: var(--gray-500); margin-top: 4px;">
          ${new Date(msg.created_at).toLocaleString()}
        </div>
      </div>
    `).join('');
    
    container.scrollTop = container.scrollHeight;
    
  } catch (error) {
    console.error('Error loading messages:', error);
  }
}

// Message Form
document.getElementById('message-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const message = formData.get('message');
  
  try {
    const response = await fetch('/api/client/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    
    if (response.ok) {
      e.target.reset();
      await loadMessages();
      showNotification('Message sent!', 'success');
    }
  } catch (error) {
    showNotification('Error sending message: ' + error.message, 'error');
  }
});

// Notifications
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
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

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Set today's date in check-in form
  const today = new Date().toISOString().split('T')[0];
  document.querySelector('[name="date"]').value = today;
  
  // Load dashboard
  loadDashboard();
});


// View Full Meal Plan
function viewMealPlan(planId) {
  // Find the plan
  fetch('/api/client/meal-plans')
    .then(response => response.json())
    .then(plans => {
      const plan = plans.find(p => p.id === planId);
      if (!plan) return;
      
      const meals = typeof plan.meals === 'string' ? JSON.parse(plan.meals) : plan.meals;
      
      // Create modal or expanded view
      const modal = document.createElement('div');
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 20px;
        overflow-y: auto;
      `;
      
      let html = `
        <div style="background: white; border-radius: 16px; max-width: 900px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative;">
          <button onclick="this.closest('[style*=fixed]').remove()" style="position: absolute; top: 16px; right: 16px; background: var(--gray-200); border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 20px;">×</button>
          
          <h2 style="color: var(--gray-900); margin-bottom: 24px;">${plan.name}</h2>
          
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px;">
            <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600); margin-bottom: 4px;">CALORIES</div>
              <div style="font-size: 28px; font-weight: 700; color: var(--primary);">${plan.calories}</div>
            </div>
            <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600); margin-bottom: 4px;">PROTEIN</div>
              <div style="font-size: 28px; font-weight: 700; color: var(--primary);">${plan.protein}g</div>
            </div>
            <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600); margin-bottom: 4px;">CARBS</div>
              <div style="font-size: 28px; font-weight: 700; color: var(--primary);">${plan.carbs}g</div>
            </div>
            <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; text-align: center;">
              <div style="font-size: 12px; color: var(--gray-600); margin-bottom: 4px;">FATS</div>
              <div style="font-size: 28px; font-weight: 700; color: var(--primary);">${plan.fats}g</div>
            </div>
          </div>
      `;
      
      if (meals && meals.days) {
        meals.days.forEach(day => {
          html += `
            <div style="margin-bottom: 32px;">
              <h3 style="color: var(--primary); margin-bottom: 16px; font-size: 20px;">📅 Day ${day.day}</h3>
          `;
          
          day.meals.forEach(meal => {
            const mealIcon = {
              'breakfast': '🌅',
              'lunch': '☀️',
              'dinner': '🌙',
              'snack': '🍎'
            }[meal.type] || '🍽️';
            
            html += `
              <div style="background: var(--gray-50); padding: 16px; border-radius: 8px; margin-bottom: 12px;">
                <div style="font-weight: 700; color: var(--gray-900); margin-bottom: 8px; font-size: 16px;">
                  ${mealIcon} ${meal.type.charAt(0).toUpperCase() + meal.type.slice(1)}: ${meal.name}
                </div>
                <div style="display: flex; gap: 12px; margin-bottom: 8px; flex-wrap: wrap;">
                  <span style="background: white; padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600;">🔥 ${meal.calories} cal</span>
                  <span style="background: white; padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600;">💪 ${meal.protein}g P</span>
                  <span style="background: white; padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600;">🌾 ${meal.carbs}g C</span>
                  <span style="background: white; padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600;">🥑 ${meal.fats}g F</span>
                </div>
                <div style="color: var(--gray-600); font-size: 14px;">
                  ${meal.foods.join(' • ')}
                </div>
              </div>
            `;
          });
          
          html += `</div>`;
        });
        
        if (meals.shopping_list && meals.shopping_list.length > 0) {
          html += `
            <div style="background: var(--gray-50); padding: 24px; border-radius: 12px; margin-top: 32px;">
              <h3 style="color: var(--success); margin-bottom: 16px; font-size: 20px;">🛒 Shopping List</h3>
              <ul style="columns: 2; column-gap: 24px; list-style: none; padding: 0;">
                ${meals.shopping_list.map(item => `
                  <li style="margin-bottom: 10px; color: var(--gray-700); padding-left: 24px; position: relative;">
                    <span style="position: absolute; left: 0; color: var(--success);">✓</span>
                    ${item}
                  </li>
                `).join('')}
              </ul>
            </div>
          `;
        }
        
        if (meals.prep_tips && meals.prep_tips.length > 0) {
          html += `
            <div style="background: #fff3cd; padding: 24px; border-radius: 12px; margin-top: 24px; border-left: 4px solid var(--warning);">
              <h3 style="color: var(--warning); margin-bottom: 16px; font-size: 18px;">💡 Prep Tips</h3>
              <ul style="color: var(--gray-700); line-height: 1.8;">
                ${meals.prep_tips.map(tip => `<li>${tip}</li>`).join('')}
              </ul>
            </div>
          `;
        }
      }
      
      html += `</div>`;
      modal.innerHTML = html;
      document.body.appendChild(modal);
      
      // Close on background click
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.remove();
        }
      });
    })
    .catch(error => {
      console.error('Error loading meal plan:', error);
      showNotification('Error loading meal plan', 'error');
    });
}

// View Full Workout Plan
function viewWorkoutPlan(planId) {
  fetch('/api/client/workout-plans')
    .then(response => response.json())
    .then(plans => {
      const plan = plans.find(p => p.id === planId);
      if (!plan) return;
      
      const exercises = typeof plan.exercises === 'string' ? JSON.parse(plan.exercises) : plan.exercises;
      
      // Create modal
      const modal = document.createElement('div');
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 20px;
        overflow-y: auto;
      `;
      
      let html = `
        <div style="background: white; border-radius: 16px; max-width: 900px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative;">
          <button onclick="this.closest('[style*=fixed]').remove()" style="position: absolute; top: 16px; right: 16px; background: var(--gray-200); border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 20px;">×</button>
          
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 24px; border-radius: 12px; color: white; margin-bottom: 24px;">
            <h2 style="margin: 0; font-size: 28px;">${plan.name}</h2>
            <p style="margin: 8px 0 0 0; opacity: 0.9;">${plan.description || ''}</p>
          </div>
      `;
      
      if (exercises && exercises.weeks) {
        exercises.weeks.forEach(week => {
          html += `
            <div style="margin-bottom: 32px;">
              <h3 style="color: var(--primary); margin-bottom: 16px; font-size: 20px;">📅 Week ${week.week} - ${week.focus}</h3>
          `;
          
          week.workouts.forEach(workout => {
            html += `
              <div style="background: var(--gray-50); padding: 20px; border-radius: 12px; margin-bottom: 16px;">
                <div style="font-weight: 700; color: var(--gray-900); font-size: 18px; margin-bottom: 16px;">
                  ${workout.day}: ${workout.name}
                </div>
            `;
            
            workout.exercises.forEach((ex, idx) => {
              html += `
                <div style="background: white; padding: 16px; border-radius: 8px; margin-bottom: 12px;">
                  <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                    <div style="flex: 1;">
                      <span style="background: var(--primary); color: white; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: 700; margin-right: 12px;">${idx + 1}</span>
                      <span style="font-weight: 600; color: var(--gray-900); font-size: 15px;">${ex.name}</span>
                    </div>
                    <div style="text-align: right; font-weight: 700; color: var(--primary); font-size: 18px;">${ex.sets}×${ex.reps}</div>
                  </div>
                  ${ex.rest ? `<div style="font-size: 13px; color: var(--gray-600); margin-left: 42px;">⏱️ Rest: ${ex.rest}</div>` : ''}
                  ${ex.notes ? `<div style="font-size: 13px; color: var(--gray-600); margin-top: 6px; margin-left: 42px; font-style: italic;">💡 ${ex.notes}</div>` : ''}
                </div>
              `;
            });
            
            html += `</div>`;
          });
          
          html += `</div>`;
        });
        
        if (exercises.progression_notes) {
          html += `
            <div style="background: #fff3cd; padding: 24px; border-radius: 12px; border-left: 4px solid var(--warning);">
              <h3 style="color: var(--warning); margin-bottom: 12px; font-size: 18px;">📈 Progression Strategy</h3>
              <p style="color: var(--gray-700); line-height: 1.6; margin: 0;">${exercises.progression_notes}</p>
            </div>
          `;
        }
      }
      
      html += `</div>`;
      modal.innerHTML = html;
      document.body.appendChild(modal);
      
      // Close on background click
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.remove();
        }
      });
    })
    .catch(error => {
      console.error('Error loading workout plan:', error);
      showNotification('Error loading workout plan', 'error');
    });
}


// Progress Photos
async function loadPhotos() {
  try {
    const response = await fetch('/api/client/photos');
    const photos = await response.json();
    
    const container = document.getElementById('photos-gallery');
    
    if (photos.length === 0) {
      container.innerHTML = '<p style="color: var(--gray-500); text-align: center; padding: 40px;">No photos yet. Upload your first progress photo!</p>';
      return;
    }
    
    container.innerHTML = photos.map(photo => `
      <div class="photo-item" onclick="viewPhoto('${photo.photo_path}', '${photo.upload_date}', '${photo.photo_type}')">
        <img src="/${photo.photo_path}" alt="${photo.photo_type} photo">
        <button class="photo-delete" onclick="event.stopPropagation(); deletePhoto(${photo.id})">×</button>
        <div class="photo-info">
          <div class="photo-date">${photo.upload_date}</div>
          <div class="photo-type">${photo.photo_type.charAt(0).toUpperCase() + photo.photo_type.slice(1)}</div>
        </div>
      </div>
    `).join('');
    
  } catch (error) {
    console.error('Error loading photos:', error);
  }
}

function viewPhoto(photoPath, date, type) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  `;
  
  modal.innerHTML = `
    <div style="max-width: 90%; max-height: 90%; position: relative;">
      <button onclick="this.closest('[style*=fixed]').remove()" style="position: absolute; top: -40px; right: 0; background: white; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 20px;">×</button>
      <img src="/${photoPath}" style="max-width: 100%; max-height: 80vh; border-radius: 8px;">
      <div style="color: white; text-align: center; margin-top: 16px;">
        <div style="font-size: 18px; font-weight: 600;">${date}</div>
        <div style="font-size: 14px; opacity: 0.8; margin-top: 4px;">${type.charAt(0).toUpperCase() + type.slice(1)} View</div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
}

async function deletePhoto(photoId) {
  if (!confirm('Are you sure you want to delete this photo?')) return;
  
  try {
    const response = await fetch(`/api/client/photos/${photoId}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      showNotification('Photo deleted', 'success');
      loadPhotos();
    }
  } catch (error) {
    showNotification('Error deleting photo: ' + error.message, 'error');
  }
}

// Photo Upload Form
document.getElementById('photo-upload-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const submitBtn = e.target.querySelector('button[type="submit"]');
  
  submitBtn.disabled = true;
  submitBtn.textContent = 'Uploading...';
  
  try {
    const response = await fetch('/api/client/photos', {
      method: 'POST',
      body: formData
    });
    
    if (response.ok) {
      showNotification('Photo uploaded successfully! 📸', 'success');
      e.target.reset();
      loadPhotos();
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error uploading photo: ' + error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Upload Photo';
  }
});

// Body Measurements
async function loadMeasurements() {
  try {
    const response = await fetch('/api/client/measurements');
    const measurements = await response.json();
    
    const container = document.getElementById('measurements-history');
    
    if (measurements.length === 0) {
      container.innerHTML = '<p style="color: var(--gray-500); text-align: center; padding: 40px;">No measurements yet. Add your first measurements!</p>';
      return;
    }
    
    container.innerHTML = measurements.map(m => {
      const fields = [];
      if (m.neck) fields.push({ label: 'Neck', value: m.neck });
      if (m.shoulders) fields.push({ label: 'Shoulders', value: m.shoulders });
      if (m.chest) fields.push({ label: 'Chest', value: m.chest });
      if (m.waist) fields.push({ label: 'Waist', value: m.waist });
      if (m.hips) fields.push({ label: 'Hips', value: m.hips });
      if (m.bicep_left) fields.push({ label: 'L Bicep', value: m.bicep_left });
      if (m.bicep_right) fields.push({ label: 'R Bicep', value: m.bicep_right });
      if (m.thigh_left) fields.push({ label: 'L Thigh', value: m.thigh_left });
      if (m.thigh_right) fields.push({ label: 'R Thigh', value: m.thigh_right });
      if (m.body_fat_percentage) fields.push({ label: 'Body Fat', value: m.body_fat_percentage + '%' });
      if (m.muscle_mass) fields.push({ label: 'Muscle Mass', value: m.muscle_mass + ' lbs' });
      
      return `
        <div class="measurement-item">
          <div class="measurement-date">📅 ${m.measurement_date}</div>
          <div class="measurement-grid">
            ${fields.map(f => `
              <div class="measurement-value">
                <div class="measurement-label">${f.label}</div>
                <div class="measurement-number">${f.value}"</div>
              </div>
            `).join('')}
          </div>
          ${m.notes ? `<div style="margin-top: 12px; color: var(--gray-600); font-size: 13px;">${m.notes}</div>` : ''}
        </div>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading measurements:', error);
  }
}

// Measurements Form
document.getElementById('measurements-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const data = {
    measurement_date: formData.get('measurement_date'),
    measurements: {},
    notes: formData.get('notes')
  };
  
  // Collect all measurements
  const fields = ['neck', 'shoulders', 'chest', 'waist', 'hips',
                  'thigh_left', 'thigh_right', 'calf_left', 'calf_right',
                  'bicep_left', 'bicep_right', 'forearm_left', 'forearm_right',
                  'body_fat_percentage', 'muscle_mass'];
  
  fields.forEach(field => {
    const value = formData.get(field);
    if (value) {
      data.measurements[field] = parseFloat(value);
    }
  });
  
  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';
  
  try {
    const response = await fetch('/api/client/measurements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      showNotification('Measurements saved successfully! 📏', 'success');
      e.target.reset();
      const today = new Date().toISOString().split('T')[0];
      document.querySelector('[name="measurement_date"]').value = today;
      loadMeasurements();
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error saving measurements: ' + error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Measurements';
  }
});

// Update loadSectionData to include new sections
const originalLoadSectionData = loadSectionData;
loadSectionData = function(section) {
  originalLoadSectionData(section);
  
  if (section === 'photos') {
    loadPhotos();
  } else if (section === 'measurements') {
    loadMeasurements();
    // Set today's date
    const today = new Date().toISOString().split('T')[0];
    document.querySelector('[name="measurement_date"]').value = today;
  }
};


// Photo Session Wizard
let photoSessionData = {
  front: null,
  side: null,
  back: null
};

function startPhotoSession() {
  document.getElementById('photo-session-start').style.display = 'none';
  document.getElementById('photo-session-wizard').style.display = 'block';
  photoSessionData = { front: null, side: null, back: null };
}

function cancelPhotoSession() {
  if (confirm('Cancel photo session? Your photos will not be saved.')) {
    document.getElementById('photo-session-start').style.display = 'block';
    document.getElementById('photo-session-wizard').style.display = 'none';
    photoSessionData = { front: null, side: null, back: null };
    
    // Reset wizard
    document.querySelectorAll('.wizard-step').forEach(step => {
      step.classList.remove('active', 'completed');
    });
    document.querySelector('.wizard-step[data-step="1"]').classList.add('active');
    
    document.querySelectorAll('.wizard-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById('wizard-step-1').classList.add('active');
    
    // Clear previews
    ['front', 'side', 'back'].forEach(type => {
      document.getElementById(`preview-${type}`).innerHTML = `
        <div class="preview-placeholder">
          <span style="font-size: 48px;">📸</span>
          <p>No photo yet</p>
        </div>
      `;
    });
  }
}

function nextStep(step) {
  // Hide current step
  document.querySelectorAll('.wizard-content').forEach(content => {
    content.classList.remove('active');
  });
  
  // Show next step
  document.getElementById(`wizard-step-${step}`).classList.add('active');
  
  // Update step indicators
  document.querySelectorAll('.wizard-step').forEach(stepEl => {
    const stepNum = parseInt(stepEl.dataset.step);
    stepEl.classList.remove('active');
    if (stepNum < step) {
      stepEl.classList.add('completed');
    } else if (stepNum === step) {
      stepEl.classList.add('active');
    }
  });
}

function prevStep(step) {
  nextStep(step);
}

// Handle photo selection for each type
['front', 'side', 'back'].forEach(type => {
  document.getElementById(`photo-${type}`).addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Store the file
    photoSessionData[type] = file;
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(event) {
      document.getElementById(`preview-${type}`).innerHTML = `
        <img src="${event.target.result}" alt="${type} view">
      `;
    };
    reader.readAsDataURL(file);
    
    // Enable next/submit button
    if (type === 'front') {
      document.getElementById('next-1').disabled = false;
    } else if (type === 'side') {
      document.getElementById('next-2').disabled = false;
    } else if (type === 'back') {
      document.getElementById('submit-photos').disabled = false;
    }
  });
});

async function submitPhotoSession() {
  const submitBtn = document.getElementById('submit-photos');
  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Uploading...';
  
  try {
    let uploadedCount = 0;
    
    // Upload each photo
    for (const [type, file] of Object.entries(photoSessionData)) {
      if (!file) continue;
      
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('photo_type', type);
      formData.append('notes', `Progress photo - ${type} view`);
      
      const response = await fetch('/api/client/photos', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        uploadedCount++;
      }
    }
    
    if (uploadedCount === 3) {
      showNotification('All 3 photos uploaded successfully! 🎉', 'success');
      
      // Reset and close wizard
      document.getElementById('photo-session-start').style.display = 'block';
      document.getElementById('photo-session-wizard').style.display = 'none';
      
      // Reload photos
      loadPhotos();
    } else {
      showNotification(`Uploaded ${uploadedCount} of 3 photos`, 'warning');
    }
    
  } catch (error) {
    showNotification('Error uploading photos: ' + error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '✅ Upload All Photos';
  }
}


// Habits
async function loadHabits() {
  try {
    const response = await fetch('/api/client/habits');
    const habits = await response.json();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('today-date').textContent = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    const container = document.getElementById('today-habits-list');
    
    if (habits.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; color: var(--gray-500);">
          <div style="font-size: 48px; margin-bottom: 16px;">✅</div>
          <h4>No habits yet</h4>
          <p>Add your first habit to start building consistency!</p>
        </div>
      `;
      return;
    }
    
    // Get today's logs
    const logsResponse = await fetch(`/api/client/habit-logs?start_date=${today}&end_date=${today}`);
    const logs = await logsResponse.json();
    
    container.innerHTML = habits.map(habit => {
      const log = logs.find(l => l.habit_id === habit.id && l.log_date === today);
      const completed = log ? log.completed : 0;
      const value = log ? log.value : '';
      
      if (habit.habit_type === 'boolean') {
        return `
          <div class="habit-item">
            <div class="habit-checkbox ${completed ? 'completed' : ''}" 
                 onclick="toggleHabit(${habit.id}, '${today}', ${completed ? 0 : 1})">
              ${completed ? '✓' : ''}
            </div>
            <div class="habit-info">
              <div class="habit-name">${habit.habit_name}</div>
              <div class="habit-target">${habit.frequency}</div>
            </div>
            <div class="habit-streak">🔥 0 day streak</div>
            <button class="habit-delete" onclick="deleteHabit(${habit.id})">×</button>
          </div>
        `;
      } else {
        return `
          <div class="habit-item">
            <div class="habit-info">
              <div class="habit-name">${habit.habit_name}</div>
              <div class="habit-target">Target: ${habit.target_value} ${habit.target_unit}</div>
            </div>
            <input type="number" 
                   class="habit-numeric-input" 
                   value="${value || ''}" 
                   placeholder="0"
                   onchange="logNumericHabit(${habit.id}, '${today}', this.value)">
            <span style="color: var(--gray-600); font-size: 14px;">${habit.target_unit}</span>
            <button class="habit-delete" onclick="deleteHabit(${habit.id})">×</button>
          </div>
        `;
      }
    }).join('');
    
    loadHabitHistory();
    
  } catch (error) {
    console.error('Error loading habits:', error);
  }
}

async function toggleHabit(habitId, date, completed) {
  try {
    const response = await fetch('/api/client/habit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        habit_id: habitId,
        log_date: date,
        completed: completed
      })
    });
    
    if (response.ok) {
      loadHabits();
      if (completed) {
        showNotification('Habit completed! 🎉', 'success');
      }
    }
  } catch (error) {
    showNotification('Error logging habit: ' + error.message, 'error');
  }
}

async function logNumericHabit(habitId, date, value) {
  if (!value) return;
  
  try {
    const response = await fetch('/api/client/habit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        habit_id: habitId,
        log_date: date,
        completed: 1,
        value: parseFloat(value)
      })
    });
    
    if (response.ok) {
      showNotification('Habit logged! ✅', 'success');
      loadHabitHistory();
    }
  } catch (error) {
    showNotification('Error logging habit: ' + error.message, 'error');
  }
}

function showAddHabitForm() {
  document.getElementById('add-habit-form').style.display = 'block';
  document.getElementById('add-habit-form').scrollIntoView({ behavior: 'smooth' });
}

function hideAddHabitForm() {
  document.getElementById('add-habit-form').style.display = 'none';
  document.getElementById('habit-form').reset();
}

function toggleHabitTarget(type) {
  document.getElementById('numeric-target').style.display = 
    type === 'numeric' ? 'block' : 'none';
}

// Habit Form Submit
document.getElementById('habit-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const data = {
    habit_name: formData.get('habit_name'),
    habit_type: formData.get('habit_type'),
    frequency: formData.get('frequency')
  };
  
  if (data.habit_type === 'numeric') {
    data.target_value = parseFloat(formData.get('target_value'));
    data.target_unit = formData.get('target_unit');
  }
  
  try {
    const response = await fetch('/api/client/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      showNotification('Habit added successfully! ✅', 'success');
      hideAddHabitForm();
      loadHabits();
    } else {
      const error = await response.json();
      showNotification('Error: ' + error.error, 'error');
    }
  } catch (error) {
    showNotification('Error adding habit: ' + error.message, 'error');
  }
});

async function deleteHabit(habitId) {
  if (!confirm('Delete this habit? Your history will be preserved.')) return;
  
  try {
    const response = await fetch(`/api/client/habits/${habitId}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      showNotification('Habit deleted', 'success');
      loadHabits();
    }
  } catch (error) {
    showNotification('Error deleting habit: ' + error.message, 'error');
  }
}

async function loadHabitHistory() {
  try {
    const response = await fetch('/api/client/habits');
    const habits = await response.json();
    
    if (habits.length === 0) return;
    
    // Get last 30 days of logs
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const logsResponse = await fetch(`/api/client/habit-logs?start_date=${startDate}&end_date=${endDate}`);
    const logs = await logsResponse.json();
    
    const container = document.getElementById('habit-history');
    
    container.innerHTML = habits.map(habit => {
      const habitLogs = logs.filter(l => l.habit_id === habit.id);
      
      // Calculate streak
      let streak = 0;
      const today = new Date();
      for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const log = habitLogs.find(l => l.log_date === checkDate);
        if (log && log.completed) {
          streak++;
        } else {
          break;
        }
      }
      
      // Last 7 days calendar
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const log = habitLogs.find(l => l.log_date === dateStr);
        const isToday = i === 0;
        
        last7Days.push({
          day: date.toLocaleDateString('en-US', { weekday: 'short' })[0],
          completed: log && log.completed,
          isToday: isToday
        });
      }
      
      return `
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 16px; border-left: 4px solid ${streak > 0 ? 'var(--success)' : 'var(--gray-300)'};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div>
              <div style="font-weight: 700; color: var(--gray-900); font-size: 16px;">${habit.habit_name}</div>
              <div style="font-size: 13px; color: var(--gray-600); margin-top: 4px;">
                ${habit.habit_type === 'numeric' ? `Target: ${habit.target_value} ${habit.target_unit}` : 'Daily completion'}
              </div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 28px; font-weight: 700; color: ${streak > 0 ? 'var(--success)' : 'var(--gray-400)'};">
                ${streak}
              </div>
              <div style="font-size: 12px; color: var(--gray-600);">day streak</div>
            </div>
          </div>
          
          <div class="habit-calendar">
            ${last7Days.map(day => `
              <div class="calendar-day ${day.completed ? 'completed' : 'missed'} ${day.isToday ? 'today' : ''}">
                ${day.day}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading habit history:', error);
  }
}

// Update loadSectionData
const originalLoadSectionData2 = loadSectionData;
loadSectionData = function(section) {
  if (typeof originalLoadSectionData2 === 'function') {
    originalLoadSectionData2(section);
  }
  
  if (section === 'habits') {
    loadHabits();
  }
};
