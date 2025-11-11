// Advanced Analytics Dashboard

let analyticsRange = 30; // Default 30 days
let analyticsCharts = {};

// Set analytics time range
function setAnalyticsRange(range) {
  analyticsRange = range;
  
  // Update button states
  document.querySelectorAll('.time-range-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
  
  // Reload analytics
  loadAnalytics();
}

// Load all analytics data
async function loadAnalytics() {
  try {
    showAnalyticsLoading();
    
    // Fetch all data in parallel
    const [checkins, measurements, habits, habitLogs] = await Promise.all([
      fetch('/api/client/dashboard').then(r => r.json()),
      fetch('/api/client/measurements').then(r => r.json()),
      fetch('/api/client/habits').then(r => r.json()),
      fetch(`/api/client/habit-logs?start_date=${getStartDate()}&end_date=${getTodayDate()}`).then(r => r.json())
    ]);
    
    // Process and display data
    displayKeyMetrics(checkins);
    renderWeightChart(checkins.recent_checkins || []);
    renderMetricsChart(measurements);
    renderAdherenceChart(checkins.recent_checkins || []);
    renderSleepChart(checkins.recent_checkins || []);
    renderHabitsChart(habits, habitLogs);
    renderWeeklyChart(checkins.recent_checkins || []);
    generateInsights(checkins, measurements, habits, habitLogs);
    displayDetailedStats(checkins, measurements);
    findCorrelations(checkins.recent_checkins || []);
    
  } catch (error) {
    console.error('Error loading analytics:', error);
    showAnalyticsError();
  }
}

function showAnalyticsLoading() {
  // Show loading states
}

function showAnalyticsError() {
  // Show error message
}

function getStartDate() {
  if (analyticsRange === 'all') {
    return '2020-01-01';
  }
  const date = new Date();
  date.setDate(date.getDate() - analyticsRange);
  return date.toISOString().split('T')[0];
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

// Display key metrics
function displayKeyMetrics(data) {
  const checkins = data.recent_checkins || [];
  
  if (checkins.length === 0) {
    document.getElementById('analytics-weight-change').textContent = 'No data';
    document.getElementById('analytics-adherence').textContent = 'No data';
    document.getElementById('analytics-energy').textContent = 'No data';
    document.getElementById('analytics-sleep').textContent = 'No data';
    return;
  }
  
  // Weight change
  const firstWeight = checkins[checkins.length - 1]?.weight;
  const lastWeight = checkins[0]?.weight;
  const weightChange = lastWeight - firstWeight;
  
  document.getElementById('analytics-weight-change').textContent = 
    `${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)} lbs`;
  document.getElementById('analytics-weight-trend').innerHTML = 
    weightChange < 0 ? '📉 Decreasing' : weightChange > 0 ? '📈 Increasing' : '➡️ Stable';
  document.getElementById('analytics-weight-trend').className = 
    `metric-trend ${weightChange < 0 ? 'positive' : weightChange > 0 ? 'negative' : 'neutral'}`;
  
  // Average adherence
  const avgAdherence = checkins.reduce((sum, c) => sum + (c.adherence || 0), 0) / checkins.length;
  document.getElementById('analytics-adherence').textContent = `${avgAdherence.toFixed(0)}%`;
  document.getElementById('analytics-adherence-trend').innerHTML = 
    avgAdherence >= 80 ? '✅ Excellent' : avgAdherence >= 60 ? '👍 Good' : '⚠️ Needs Work';
  document.getElementById('analytics-adherence-trend').className = 
    `metric-trend ${avgAdherence >= 80 ? 'positive' : avgAdherence >= 60 ? 'neutral' : 'negative'}`;
  
  // Average energy
  const avgEnergy = checkins.reduce((sum, c) => sum + (c.energy_level || 0), 0) / checkins.length;
  document.getElementById('analytics-energy').textContent = `${avgEnergy.toFixed(1)}/10`;
  document.getElementById('analytics-energy-trend').innerHTML = 
    avgEnergy >= 7 ? '⚡ High' : avgEnergy >= 5 ? '➡️ Moderate' : '🔋 Low';
  document.getElementById('analytics-energy-trend').className = 
    `metric-trend ${avgEnergy >= 7 ? 'positive' : avgEnergy >= 5 ? 'neutral' : 'negative'}`;
  
  // Average sleep
  const avgSleep = checkins.reduce((sum, c) => sum + (c.sleep_quality || 0), 0) / checkins.length;
  document.getElementById('analytics-sleep').textContent = `${avgSleep.toFixed(1)}/10`;
  document.getElementById('analytics-sleep-trend').innerHTML = 
    avgSleep >= 7 ? '😴 Great' : avgSleep >= 5 ? '😐 Fair' : '😫 Poor';
  document.getElementById('analytics-sleep-trend').className = 
    `metric-trend ${avgSleep >= 7 ? 'positive' : avgSleep >= 5 ? 'neutral' : 'negative'}`;
}

// Render weight progress chart
function renderWeightChart(checkins) {
  const ctx = document.getElementById('analytics-weight-chart').getContext('2d');
  
  if (analyticsCharts.weight) {
    analyticsCharts.weight.destroy();
  }
  
  const data = checkins.reverse();
  
  analyticsCharts.weight = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(c => new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        label: 'Weight (lbs)',
        data: data.map(c => c.weight),
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.parsed.y.toFixed(1)} lbs`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: (value) => value + ' lbs'
          }
        }
      }
    }
  });
}

// Render body metrics chart
function renderMetricsChart(measurements) {
  const ctx = document.getElementById('analytics-metrics-chart').getContext('2d');
  
  if (analyticsCharts.metrics) {
    analyticsCharts.metrics.destroy();
  }
  
  if (measurements.length === 0) {
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'center';
    ctx.fillText('No measurement data available', ctx.canvas.width / 2, ctx.canvas.height / 2);
    return;
  }
  
  const data = measurements.reverse();
  
  analyticsCharts.metrics = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(m => new Date(m.measurement_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Waist (in)',
          data: data.map(m => m.waist),
          borderColor: '#f093fb',
          backgroundColor: 'rgba(240, 147, 251, 0.1)',
          tension: 0.4,
          fill: false
        },
        {
          label: 'Chest (in)',
          data: data.map(m => m.chest),
          borderColor: '#4facfe',
          backgroundColor: 'rgba(79, 172, 254, 0.1)',
          tension: 0.4,
          fill: false
        },
        {
          label: 'Hips (in)',
          data: data.map(m => m.hips),
          borderColor: '#43e97b',
          backgroundColor: 'rgba(67, 233, 123, 0.1)',
          tension: 0.4,
          fill: false
        }
      ].filter(dataset => dataset.data.some(v => v != null))
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: true, position: 'top' }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: (value) => value + '"'
          }
        }
      }
    }
  });
}

// Render adherence and energy chart
function renderAdherenceChart(checkins) {
  const ctx = document.getElementById('analytics-adherence-chart').getContext('2d');
  
  if (analyticsCharts.adherence) {
    analyticsCharts.adherence.destroy();
  }
  
  const data = checkins.reverse();
  
  analyticsCharts.adherence = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map(c => new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Adherence (%)',
          data: data.map(c => c.adherence),
          backgroundColor: 'rgba(102, 126, 234, 0.7)',
          borderColor: '#667eea',
          borderWidth: 2,
          yAxisID: 'y'
        },
        {
          label: 'Energy Level',
          data: data.map(c => c.energy_level * 10),
          type: 'line',
          borderColor: '#f5576c',
          backgroundColor: 'rgba(245, 87, 108, 0.1)',
          tension: 0.4,
          fill: true,
          yAxisID: 'y'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: true, position: 'top' }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: (value) => value + '%'
          }
        }
      }
    }
  });
}

// Render sleep quality chart
function renderSleepChart(checkins) {
  const ctx = document.getElementById('analytics-sleep-chart').getContext('2d');
  
  if (analyticsCharts.sleep) {
    analyticsCharts.sleep.destroy();
  }
  
  const data = checkins.reverse();
  
  analyticsCharts.sleep = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(c => new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        label: 'Sleep Quality',
        data: data.map(c => c.sleep_quality),
        borderColor: '#43e97b',
        backgroundColor: 'rgba(67, 233, 123, 0.2)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 10,
          ticks: {
            stepSize: 1
          }
        }
      }
    }
  });
}

// Render habits completion chart
function renderHabitsChart(habits, logs) {
  const ctx = document.getElementById('analytics-habits-chart').getContext('2d');
  
  if (analyticsCharts.habits) {
    analyticsCharts.habits.destroy();
  }
  
  if (habits.length === 0) {
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'center';
    ctx.fillText('No habit data available', ctx.canvas.width / 2, ctx.canvas.height / 2);
    return;
  }
  
  // Calculate completion rate for each habit
  const habitData = habits.map(habit => {
    const habitLogs = logs.filter(l => l.habit_id === habit.id && l.completed);
    const totalDays = analyticsRange === 'all' ? 365 : analyticsRange;
    const completionRate = (habitLogs.length / totalDays) * 100;
    return {
      name: habit.habit_name,
      rate: Math.min(completionRate, 100)
    };
  });
  
  analyticsCharts.habits = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: habitData.map(h => h.name),
      datasets: [{
        data: habitData.map(h => h.rate),
        backgroundColor: [
          '#667eea',
          '#f093fb',
          '#4facfe',
          '#43e97b',
          '#f5576c',
          '#feca57'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: true, position: 'right' },
        tooltip: {
          callbacks: {
            label: (context) => `${context.label}: ${context.parsed.toFixed(0)}%`
          }
        }
      }
    }
  });
}

// Render weekly performance chart
function renderWeeklyChart(checkins) {
  const ctx = document.getElementById('analytics-weekly-chart').getContext('2d');
  
  if (analyticsCharts.weekly) {
    analyticsCharts.weekly.destroy();
  }
  
  // Group by week
  const weeklyData = {};
  checkins.forEach(c => {
    const date = new Date(c.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = {
        adherence: [],
        energy: [],
        sleep: []
      };
    }
    
    weeklyData[weekKey].adherence.push(c.adherence || 0);
    weeklyData[weekKey].energy.push(c.energy_level || 0);
    weeklyData[weekKey].sleep.push(c.sleep_quality || 0);
  });
  
  const weeks = Object.keys(weeklyData).sort();
  const avgAdherence = weeks.map(w => {
    const values = weeklyData[w].adherence;
    return values.reduce((a, b) => a + b, 0) / values.length;
  });
  const avgEnergy = weeks.map(w => {
    const values = weeklyData[w].energy;
    return (values.reduce((a, b) => a + b, 0) / values.length) * 10;
  });
  const avgSleep = weeks.map(w => {
    const values = weeklyData[w].sleep;
    return (values.reduce((a, b) => a + b, 0) / values.length) * 10;
  });
  
  analyticsCharts.weekly = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: weeks.map(w => new Date(w).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Adherence',
          data: avgAdherence,
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.2)',
          pointBackgroundColor: '#667eea'
        },
        {
          label: 'Energy',
          data: avgEnergy,
          borderColor: '#f5576c',
          backgroundColor: 'rgba(245, 87, 108, 0.2)',
          pointBackgroundColor: '#f5576c'
        },
        {
          label: 'Sleep',
          data: avgSleep,
          borderColor: '#43e97b',
          backgroundColor: 'rgba(67, 233, 123, 0.2)',
          pointBackgroundColor: '#43e97b'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: true, position: 'top' }
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });
}

// Generate AI-powered insights
function generateInsights(checkins, measurements, habits, habitLogs) {
  const container = document.getElementById('analytics-insights');
  const recentCheckins = checkins.recent_checkins || [];
  
  const insights = [];
  
  // Weight trend insight
  if (recentCheckins.length >= 2) {
    const firstWeight = recentCheckins[recentCheckins.length - 1].weight;
    const lastWeight = recentCheckins[0].weight;
    const weightChange = lastWeight - firstWeight;
    const weeklyRate = (weightChange / recentCheckins.length) * 7;
    
    if (Math.abs(weeklyRate) > 2) {
      insights.push({
        type: 'warning',
        icon: '⚠️',
        title: 'Rapid Weight Change',
        text: `You're ${weightChange < 0 ? 'losing' : 'gaining'} weight at ${Math.abs(weeklyRate).toFixed(1)} lbs/week. Consider adjusting your approach for sustainable results.`
      });
    } else if (weightChange < 0) {
      insights.push({
        type: 'positive',
        icon: '🎉',
        title: 'Great Progress!',
        text: `You've lost ${Math.abs(weightChange).toFixed(1)} lbs at a healthy rate of ${Math.abs(weeklyRate).toFixed(1)} lbs/week. Keep up the excellent work!`
      });
    }
  }
  
  // Adherence insight
  const avgAdherence = recentCheckins.reduce((sum, c) => sum + (c.adherence || 0), 0) / recentCheckins.length;
  if (avgAdherence >= 85) {
    insights.push({
      type: 'positive',
      icon: '💪',
      title: 'Excellent Adherence',
      text: `Your ${avgAdherence.toFixed(0)}% adherence rate is outstanding! This consistency is the key to long-term success.`
    });
  } else if (avgAdherence < 60) {
    insights.push({
      type: 'warning',
      icon: '📈',
      title: 'Adherence Opportunity',
      text: `Your adherence is at ${avgAdherence.toFixed(0)}%. Small improvements here can lead to big results. Try meal prepping or setting reminders.`
    });
  }
  
  // Energy and sleep correlation
  const avgEnergy = recentCheckins.reduce((sum, c) => sum + (c.energy_level || 0), 0) / recentCheckins.length;
  const avgSleep = recentCheckins.reduce((sum, c) => sum + (c.sleep_quality || 0), 0) / recentCheckins.length;
  
  if (avgEnergy < 5 && avgSleep < 6) {
    insights.push({
      type: 'info',
      icon: '😴',
      title: 'Sleep & Energy Connection',
      text: `Your low energy (${avgEnergy.toFixed(1)}/10) correlates with poor sleep (${avgSleep.toFixed(1)}/10). Prioritizing 7-9 hours of quality sleep could boost your energy levels.`
    });
  }
  
  // Habit completion insight
  if (habits.length > 0) {
    const completedLogs = habitLogs.filter(l => l.completed).length;
    const totalPossible = habits.length * (analyticsRange === 'all' ? 30 : Math.min(analyticsRange, 30));
    const completionRate = (completedLogs / totalPossible) * 100;
    
    if (completionRate >= 80) {
      insights.push({
        type: 'positive',
        icon: '🔥',
        title: 'Habit Master',
        text: `You're completing ${completionRate.toFixed(0)}% of your habits! This consistency is building lasting change.`
      });
    }
  }
  
  // Render insights
  if (insights.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 20px;">Keep tracking your progress to unlock personalized insights!</p>';
  } else {
    container.innerHTML = insights.map(insight => `
      <div class="insight-card ${insight.type}">
        <div class="insight-icon">${insight.icon}</div>
        <div class="insight-content">
          <div class="insight-title">${insight.title}</div>
          <div class="insight-text">${insight.text}</div>
        </div>
      </div>
    `).join('');
  }
}

// Display detailed statistics table
function displayDetailedStats(checkins, measurements) {
  const tbody = document.getElementById('analytics-stats-table');
  const recentCheckins = checkins.recent_checkins || [];
  
  if (recentCheckins.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px; color: var(--gray-500);">No data available</td></tr>';
    return;
  }
  
  const stats = [
    {
      metric: 'Weight',
      current: recentCheckins[0].weight + ' lbs',
      average: (recentCheckins.reduce((sum, c) => sum + c.weight, 0) / recentCheckins.length).toFixed(1) + ' lbs',
      best: Math.min(...recentCheckins.map(c => c.weight)).toFixed(1) + ' lbs',
      trend: recentCheckins[0].weight < recentCheckins[recentCheckins.length - 1].weight ? '↓' : '↑'
    },
    {
      metric: 'Adherence',
      current: recentCheckins[0].adherence + '%',
      average: (recentCheckins.reduce((sum, c) => sum + c.adherence, 0) / recentCheckins.length).toFixed(0) + '%',
      best: Math.max(...recentCheckins.map(c => c.adherence)) + '%',
      trend: recentCheckins[0].adherence >= 80 ? '↑' : '→'
    },
    {
      metric: 'Energy Level',
      current: recentCheckins[0].energy_level + '/10',
      average: (recentCheckins.reduce((sum, c) => sum + c.energy_level, 0) / recentCheckins.length).toFixed(1) + '/10',
      best: Math.max(...recentCheckins.map(c => c.energy_level)) + '/10',
      trend: recentCheckins[0].energy_level >= 7 ? '↑' : '→'
    },
    {
      metric: 'Sleep Quality',
      current: recentCheckins[0].sleep_quality + '/10',
      average: (recentCheckins.reduce((sum, c) => sum + c.sleep_quality, 0) / recentCheckins.length).toFixed(1) + '/10',
      best: Math.max(...recentCheckins.map(c => c.sleep_quality)) + '/10',
      trend: recentCheckins[0].sleep_quality >= 7 ? '↑' : '→'
    }
  ];
  
  tbody.innerHTML = stats.map(stat => `
    <tr>
      <td style="font-weight: 600;">${stat.metric}</td>
      <td>${stat.current}</td>
      <td>${stat.average}</td>
      <td>${stat.best}</td>
      <td class="trend-${stat.trend === '↑' ? 'up' : stat.trend === '↓' ? 'down' : 'stable'}">${stat.trend}</td>
    </tr>
  `).join('');
}

// Find correlations and patterns
function findCorrelations(checkins) {
  const container = document.getElementById('analytics-correlations');
  
  if (checkins.length < 5) {
    container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 20px;">Need more data to find patterns (minimum 5 check-ins)</p>';
    return;
  }
  
  const correlations = [];
  
  // Sleep vs Energy correlation
  const sleepEnergyCorr = calculateCorrelation(
    checkins.map(c => c.sleep_quality),
    checkins.map(c => c.energy_level)
  );
  
  if (Math.abs(sleepEnergyCorr) > 0.5) {
    correlations.push({
      strength: Math.abs(sleepEnergyCorr) > 0.7 ? 'strong' : 'moderate',
      title: 'Sleep → Energy',
      description: `${sleepEnergyCorr > 0 ? 'Better' : 'Worse'} sleep quality is ${Math.abs(sleepEnergyCorr) > 0.7 ? 'strongly' : 'moderately'} associated with ${sleepEnergyCorr > 0 ? 'higher' : 'lower'} energy levels.`
    });
  }
  
  // Adherence vs Weight correlation
  const adherenceWeightCorr = calculateCorrelation(
    checkins.map(c => c.adherence),
    checkins.map(c => -c.weight) // Negative because we want weight loss
  );
  
  if (Math.abs(adherenceWeightCorr) > 0.4) {
    correlations.push({
      strength: Math.abs(adherenceWeightCorr) > 0.6 ? 'strong' : 'moderate',
      title: 'Adherence → Weight Loss',
      description: `Higher adherence is ${Math.abs(adherenceWeightCorr) > 0.6 ? 'strongly' : 'moderately'} correlated with weight loss. Stay consistent!`
    });
  }
  
  // Energy vs Adherence correlation
  const energyAdherenceCorr = calculateCorrelation(
    checkins.map(c => c.energy_level),
    checkins.map(c => c.adherence)
  );
  
  if (Math.abs(energyAdherenceCorr) > 0.4) {
    correlations.push({
      strength: Math.abs(energyAdherenceCorr) > 0.6 ? 'strong' : 'moderate',
      title: 'Energy → Adherence',
      description: `${energyAdherenceCorr > 0 ? 'Higher' : 'Lower'} energy levels are linked to ${energyAdherenceCorr > 0 ? 'better' : 'worse'} adherence. Focus on energy management!`
    });
  }
  
  if (correlations.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 20px;">No strong correlations found yet. Keep tracking!</p>';
  } else {
    container.innerHTML = correlations.map(corr => `
      <div class="correlation-card ${corr.strength}">
        <div class="correlation-header">
          <div class="correlation-title">${corr.title}</div>
          <div class="correlation-strength ${corr.strength}">${corr.strength.toUpperCase()}</div>
        </div>
        <div class="correlation-description">${corr.description}</div>
      </div>
    `).join('');
  }
}

// Calculate Pearson correlation coefficient
function calculateCorrelation(x, y) {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
}

// Update loadSectionData to include analytics
const originalLoadSectionData3 = loadSectionData;
loadSectionData = function(section) {
  if (typeof originalLoadSectionData3 === 'function') {
    originalLoadSectionData3(section);
  }
  
  if (section === 'analytics') {
    loadAnalytics();
  }
};
