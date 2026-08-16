document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements - Navigation & Views
  const navItems = document.querySelectorAll('.nav-item, .mobile-nav-item');
  const tabViews = document.querySelectorAll('.tab-content');
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleMobile = document.getElementById('themeToggleMobile');
  const sidebarClock = document.getElementById('sidebarClock');

  // DOM Elements - Form
  const scheduleForm = document.getElementById('scheduleForm');
  const dateInput = document.getElementById('dateInput');
  const dateInputLabel = document.getElementById('dateInputLabel');
  const startTimeInput = document.getElementById('startTimeInput');
  const endTimeInput = document.getElementById('endTimeInput');
  const titleSelect = document.getElementById('titleSelect');
  const customTitleWrapper = document.getElementById('customTitleWrapper');
  const customTitleInput = document.getElementById('customTitleInput');
  const descInput = document.getElementById('descInput');
  
  // Weekly Scheduler Inputs
  const scheduleTypeInputs = document.querySelectorAll('input[name="scheduleType"]');
  const daysSelectorGroup = document.getElementById('daysSelectorGroup');
  const dayCheckboxes = document.querySelectorAll('input[name="weeklyDays"]');

  // DOM Elements - Views Containers & Empty States
  const itemsContainer = document.getElementById('itemsContainer');
  const emptyState = document.getElementById('emptyState');
  const todayItemsContainer = document.getElementById('todayItemsContainer');
  const todayEmptyState = document.getElementById('todayEmptyState');
  const exportBtn = document.getElementById('exportBtn');
  
  // Stats Elements
  const statTotal = document.getElementById('statTotal');
  const statPending = document.getElementById('statPending');
  const statSuccess = document.getElementById('statSuccess');
  const statPercent = document.getElementById('statPercent');
  const progressBarFill = document.getElementById('progressBarFill');

  // Search & Filter
  const searchInput = document.getElementById('searchInput');
  const filterBtns = document.querySelectorAll('.filter-btn');

  // Confirm Modal
  const confirmModal = document.getElementById('confirmModal');
  const modalConfirmBtn = document.getElementById('modalConfirmBtn');
  const modalCancelBtn = document.getElementById('modalCancelBtn');

  // App State
  let schedules = JSON.parse(localStorage.getItem('taskflow_schedules')) || [];
  let currentFilter = 'all';
  let searchQuery = '';
  let scheduleToDelete = null;

  // Initialize App
  initClock();
  initTheme();
  initNavigation();
  initFormControls();
  renderAll();

  /* ==========================================================================
     THEME SYSTEM
     ========================================================================== */
  function initTheme() {
    const savedTheme = localStorage.getItem('taskflow_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const toggleTheme = () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('taskflow_theme', newTheme);
      showToast(
        'Tema Diubah', 
        `Berhasil beralih ke Mode ${newTheme === 'dark' ? 'Gelap' : 'Terang'}.`, 
        'primary'
      );
    };

    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);
  }

  /* ==========================================================================
     LIVE DIGITAL CLOCK
     ========================================================================== */
  function initClock() {
    function updateClock() {
      const clockTime = document.querySelector('#sidebarClock .clock-time');
      const clockDate = document.querySelector('#sidebarClock .clock-date');
      const dashboardSubDate = document.getElementById('dashboardSubDate');
      
      const now = new Date();
      
      // Time format (HH:MM:SS)
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      
      if (clockTime) clockTime.textContent = `${hh}:${mm}:${ss}`;
      
      // Date format (Indonesian local style)
      const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
      const dateText = now.toLocaleDateString('id-ID', options);
      
      if (clockDate) clockDate.textContent = dateText;
      if (dashboardSubDate) {
        dashboardSubDate.textContent = `Hari ini: ${now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`;
      }
    }
    
    setInterval(updateClock, 1000);
    updateClock(); // Initial tick
  }

  /* ==========================================================================
     NAVIGATION SYSTEM (Tab views switching)
     ========================================================================== */
  function initNavigation() {
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const targetTab = item.getAttribute('data-tab');
        
        // Update active nav links in both sidebar & mobile bottom bar
        navItems.forEach(nav => {
          if (nav.getAttribute('data-tab') === targetTab) {
            nav.classList.add('active');
          } else {
            nav.classList.remove('active');
          }
        });

        // Toggle active views
        tabViews.forEach(view => {
          if (view.id === `${targetTab}View`) {
            view.classList.add('active');
          } else {
            view.classList.remove('active');
          }
        });

        // Rerender lists upon switching view just in case
        renderAll();
      });
    });
  }

  /* ==========================================================================
     FORM CONTROLS (Toggles & Dropdowns)
     ========================================================================== */
  function initFormControls() {
    // 1. Toggle custom activity input based on dropdown selection
    titleSelect.addEventListener('change', () => {
      if (titleSelect.value === 'Lainnya') {
        customTitleWrapper.style.display = 'block';
        customTitleInput.setAttribute('required', 'true');
        customTitleInput.focus();
      } else {
        customTitleWrapper.style.display = 'none';
        customTitleInput.removeAttribute('required');
        customTitleInput.value = '';
      }
    });

    // 2. Toggle schedule type (Single Day vs Weekly Repeat)
    scheduleTypeInputs.forEach(input => {
      input.addEventListener('change', () => {
        // Toggle active class on option labels
        document.querySelectorAll('.type-option').forEach(opt => opt.classList.remove('active'));
        input.closest('.type-option').classList.add('active');

        if (input.value === 'weekly') {
          daysSelectorGroup.style.display = 'block';
          dateInputLabel.textContent = 'Tanggal Acuan Minggu';
          showToast('Mode Mingguan Aktif', 'Pilih hari dan tanggal acuan untuk membuat jadwal mingguan sekaligus.', 'primary');
        } else {
          daysSelectorGroup.style.display = 'none';
          dateInputLabel.textContent = 'Tanggal';
          // Clear checked days
          dayCheckboxes.forEach(cb => cb.checked = false);
        }
      });
    });
  }

  /* ==========================================================================
     TOAST NOTIFICATIONS
     ========================================================================== */
  function showToast(title, message, type = 'primary') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'warning') icon = '⚠️';
    if (type === 'danger') icon = '🚨';
    
    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
    `;
    
    container.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 50);
    
    // Auto remove
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  /* ==========================================================================
     LOCAL STORAGE PERSISTENCE
     ========================================================================== */
  function saveSchedules() {
    localStorage.setItem('taskflow_schedules', JSON.stringify(schedules));
  }

  /* ==========================================================================
     STATS UPDATE
     ========================================================================== */
  function updateStats() {
    const total = schedules.length;
    const completed = schedules.filter(s => s.status === 'Terlaksana').length;
    const pending = schedules.filter(s => s.status === 'Belum Selesai').length;
    
    statTotal.textContent = total;
    statPending.textContent = pending;
    statSuccess.textContent = completed;
    
    // Percentage
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    statPercent.textContent = `${percentage}%`;
    progressBarFill.style.width = `${percentage}%`;
  }

  /* ==========================================================================
     SUBMIT FORM HANDLER (Single & Batch Weekly Creation)
     ========================================================================== */
  // Helper to convert time "HH:MM" to minutes
  const timeToMinutes = (t) => {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  // Helper to get date of targetDayIndex (0 = Sun, 1 = Mon, ..., 6 = Sat) in the same week as refDateString
  const getDayDate = (refDateString, targetDayIndex) => {
    const ref = new Date(refDateString);
    const refDay = ref.getDay(); // 0 = Sun, 1 = Mon, etc.
    
    const diff = targetDayIndex - refDay;
    const result = new Date(ref);
    result.setDate(ref.getDate() + diff);
    
    const yyyy = result.getFullYear();
    const mm = String(result.getMonth() + 1).padStart(2, '0');
    const dd = String(result.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Name Day Helper
  const getDayNameIndo = (dayIndex) => {
    const names = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return names[dayIndex] || '';
  };

  scheduleForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const dateVal = dateInput.value;
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;
    let title = titleSelect.value;
    const desc = descInput.value.trim();
    const scheduleType = document.querySelector('input[name="scheduleType"]:checked').value;

    if (!dateVal || !startTime || !endTime || !title) {
      showToast('Formulir Belum Lengkap', 'Silakan isi semua bidang wajib.', 'warning');
      return;
    }

    if (title === 'Lainnya') {
      title = customTitleInput.value.trim();
      if (!title) {
        showToast('Formulir Belum Lengkap', 'Silakan isi nama kegiatan kustom Anda.', 'warning');
        return;
      }
    }

    // Validate Start Time < End Time
    const startMin = timeToMinutes(startTime);
    const endMin = timeToMinutes(endTime);

    if (startMin >= endMin) {
      showToast('Waktu Tidak Valid', 'Jam Selesai harus setelah Jam Mulai.', 'warning');
      return;
    }

    if (scheduleType === 'single') {
      // ----------------- SINGLE DAY CREATION -----------------
      // Check for overlap conflict on same date
      const isConflict = schedules.some(item => {
        if (item.date !== dateVal) return false;
        const existingStart = timeToMinutes(item.startTime || item.time);
        const existingEnd = timeToMinutes(item.endTime || item.time);
        return startMin < existingEnd && existingStart < endMin;
      });

      if (isConflict) {
        showToast(
          'Bentrok Jadwal!', 
          `Waktu ${startTime} - ${endTime} pada tanggal ${formatDateShort(dateVal)} bertabrakan dengan jadwal lain.`, 
          'warning'
        );
        return;
      }

      // Add single item
      schedules.push({
        id: Date.now(),
        date: dateVal,
        startTime,
        endTime,
        title,
        desc: desc || '-',
        status: 'Belum Selesai'
      });

      showToast('Berhasil disimpan', `Jadwal "${title}" telah ditambahkan.`, 'success');

    } else {
      // ----------------- WEEKLY BATCH CREATION -----------------
      const checkedDays = Array.from(document.querySelectorAll('input[name="weeklyDays"]:checked')).map(el => Number(el.value));

      if (checkedDays.length === 0) {
        showToast('Hari Belum Dipilih', 'Pilih minimal satu hari kegiatan untuk mode mingguan.', 'warning');
        return;
      }

      let successCount = 0;
      let conflictDays = [];

      checkedDays.forEach((dayIndex, index) => {
        const targetDate = getDayDate(dateVal, dayIndex);

        // Check for overlap conflict on target date
        const isConflict = schedules.some(item => {
          if (item.date !== targetDate) return false;
          const existingStart = timeToMinutes(item.startTime || item.time);
          const existingEnd = timeToMinutes(item.endTime || item.time);
          return startMin < existingEnd && existingStart < endMin;
        });

        if (isConflict) {
          conflictDays.push(getDayNameIndo(dayIndex));
        } else {
          // Add schedule item
          schedules.push({
            id: Date.now() + index, // unique ID increments
            date: targetDate,
            startTime,
            endTime,
            title,
            desc: desc || '-',
            status: 'Belum Selesai'
          });
          successCount++;
        }
      });

      // Show summary reports
      if (successCount > 0) {
        showToast(
          'Jadwal Mingguan Disimpan', 
          `Berhasil membuat ${successCount} jadwal kegiatan.`, 
          'success'
        );
      }
      
      if (conflictDays.length > 0) {
        showToast(
          'Bentrok Ditemukan!', 
          `Gagal membuat jadwal di hari: ${conflictDays.join(', ')} karena sudah terisi.`, 
          'warning'
        );
      }
    }

    // Sort schedules chronologically by date and time
    schedules.sort((a, b) => new Date(`${a.date}T${a.startTime || a.time}`) - new Date(`${b.date}T${b.startTime || b.time}`));

    saveSchedules();
    renderAll();
    
    // Reset Form
    scheduleForm.reset();
    customTitleWrapper.style.display = 'none';
    customTitleInput.removeAttribute('required');
    
    // Reset weekly UI states
    daysSelectorGroup.style.display = 'none';
    dateInputLabel.textContent = 'Tanggal';
    document.querySelectorAll('.type-option').forEach(opt => opt.classList.remove('active'));
    document.getElementById('typeSingleLabel').classList.add('active');

    // Switch view back to list tab to see results
    setTimeout(() => {
      const listTabItem = document.querySelector('.nav-item[data-tab="list"], .mobile-nav-item[data-tab="list"]');
      if (listTabItem) listTabItem.click();
    }, 1200);
  });

  /* ==========================================================================
     RENDER VIEWS (Dashboard Summary & Full Schedule List)
     ========================================================================== */
  function renderAll() {
    updateStats();
    renderMainList();
    renderTodayList();
  }

  // View 3: Render All Schedules List Tab (Grouped & Sorted by Date/Day)
  function renderMainList() {
    itemsContainer.innerHTML = '';

    // Apply Search Query & Status Filter
    const filtered = schedules.filter(item => {
      const matchesSearch = 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.desc.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = currentFilter === 'all' || item.status === currentFilter;
      
      return matchesSearch && matchesFilter;
    });

    if (filtered.length === 0) {
      emptyState.style.display = 'block';
      if (schedules.length > 0) {
        emptyState.querySelector('h3').textContent = 'Hasil pencarian nihil';
        emptyState.querySelector('p').textContent = 'Cobalah kata kunci lain atau ubah filter status.';
      } else {
        emptyState.querySelector('h3').textContent = 'Belum ada kegiatan';
        emptyState.querySelector('p').textContent = 'Tambahkan kegiatan baru di tab "Tambah Jadwal" untuk memulai.';
      }
      return;
    }

    emptyState.style.display = 'none';

    // Group items by date
    const grouped = {};
    filtered.forEach(item => {
      if (!grouped[item.date]) {
        grouped[item.date] = [];
      }
      grouped[item.date].push(item);
    });

    // Sort dates chronologically
    const sortedDates = Object.keys(grouped).sort((a, b) => new Date(a) - new Date(b));

    // Render each date group
    sortedDates.forEach(dateStr => {
      const dateGroup = document.createElement('div');
      dateGroup.className = 'date-group';

      const header = document.createElement('div');
      header.className = 'date-group-header';
      header.innerHTML = `<h3>📅 ${formatDateIndo(dateStr)}</h3>`;
      dateGroup.appendChild(header);

      const itemsList = document.createElement('div');
      itemsList.className = 'date-group-items';

      grouped[dateStr].forEach(item => {
        const card = document.createElement('div');
        card.className = `schedule-card ${item.status === 'Terlaksana' ? 'completed' : ''}`;

        card.innerHTML = `
          <div class="card-top">
            <div class="card-title-block">
              <h3 class="card-title">${escapeHtml(item.title)}</h3>
              <p class="card-desc">${escapeHtml(item.desc)}</p>
            </div>
            <button class="btn-delete" onclick="deleteSchedule(${item.id})" aria-label="Hapus Jadwal">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
          <div class="card-meta-row">
            <span class="meta-badge time">
              ⏰ ${item.startTime && item.endTime ? `${item.startTime} - ${item.endTime}` : item.time || ''}
            </span>
          </div>
          <div class="card-footer">
            <div class="status-wrapper">
              <select class="status-badge-select ${getStatusClass(item.status)}" onchange="updateStatus(${item.id}, this.value)">
                <option value="Belum Selesai" ${item.status === 'Belum Selesai' ? 'selected' : ''}>⏳ Belum Selesai</option>
                <option value="Terlaksana" ${item.status === 'Terlaksana' ? 'selected' : ''}>✅ Terlaksana</option>
                <option value="Tidak Terlaksana" ${item.status === 'Tidak Terlaksana' ? 'selected' : ''}>❌ Tidak Terlaksana</option>
              </select>
            </div>
          </div>
        `;
        itemsList.appendChild(card);
      });

      dateGroup.appendChild(itemsList);
      itemsContainer.appendChild(dateGroup);
    });
  }

  // View 1: Render Today's Schedules List on Dashboard Tab
  function renderTodayList() {
    todayItemsContainer.innerHTML = '';

    // Calculate today's date formatted as YYYY-MM-DD in local time
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayDateString = `${yyyy}-${mm}-${dd}`;

    const todaySchedules = schedules.filter(item => item.date === todayDateString);

    if (todaySchedules.length === 0) {
      todayEmptyState.style.display = 'block';
      return;
    }

    todayEmptyState.style.display = 'none';

    todaySchedules.forEach((item) => {
      const card = document.createElement('div');
      card.className = `schedule-card ${item.status === 'Terlaksana' ? 'completed' : ''}`;

      card.innerHTML = `
        <div class="card-top">
          <div class="card-title-block">
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
            <p class="card-desc">${escapeHtml(item.desc)}</p>
          </div>
          <button class="btn-delete" onclick="deleteSchedule(${item.id})" aria-label="Hapus Jadwal">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
        <div class="card-meta-row">
          <span class="meta-badge date">
            📅 Hari Ini
          </span>
          <span class="meta-badge time">
            ⏰ ${item.startTime && item.endTime ? `${item.startTime} - ${item.endTime}` : item.time || ''}
          </span>
        </div>
        <div class="card-footer">
          <div class="status-wrapper">
            <select class="status-badge-select ${getStatusClass(item.status)}" onchange="updateStatus(${item.id}, this.value)">
              <option value="Belum Selesai" ${item.status === 'Belum Selesai' ? 'selected' : ''}>⏳ Belum Selesai</option>
              <option value="Terlaksana" ${item.status === 'Terlaksana' ? 'selected' : ''}>✅ Terlaksana</option>
              <option value="Tidak Terlaksana" ${item.status === 'Tidak Terlaksana' ? 'selected' : ''}>❌ Tidak Terlaksana</option>
            </select>
          </div>
        </div>
      `;

      todayItemsContainer.appendChild(card);
    });
  }

  /* ==========================================================================
     GLOBAL HOOKS FOR ACTIONS (Status edits & deletes)
     ========================================================================== */
  // Update Status
  window.updateStatus = function(id, newStatus) {
    const item = schedules.find(s => s.id === id);
    if (item) {
      item.status = newStatus;
      saveSchedules();
      renderAll();
      
      let toastType = 'primary';
      if (newStatus === 'Terlaksana') toastType = 'success';
      if (newStatus === 'Tidak Terlaksana') toastType = 'danger';
      if (newStatus === 'Belum Selesai') toastType = 'warning';

      showToast(
        'Status Diperbarui', 
        `Jadwal "${item.title}" sekarang: ${newStatus}`, 
        toastType
      );
    }
  };

  // Custom Delete Trigger
  window.deleteSchedule = function(id) {
    scheduleToDelete = id;
    const item = schedules.find(s => s.id === id);
    if (item) {
      document.getElementById('modalMessage').textContent = `Apakah Anda yakin ingin menghapus jadwal "${item.title}"? Tindakan ini tidak dapat dibatalkan.`;
      confirmModal.classList.add('show');
    }
  };

  // Modal Action Listeners
  modalConfirmBtn.addEventListener('click', () => {
    if (scheduleToDelete) {
      const item = schedules.find(s => s.id === scheduleToDelete);
      const title = item ? item.title : '';
      
      schedules = schedules.filter(s => s.id !== scheduleToDelete);
      saveSchedules();
      renderAll();
      showToast('Jadwal Dihapus', `Jadwal "${title}" telah dihapus secara permanen.`, 'danger');
    }
    confirmModal.classList.remove('show');
    scheduleToDelete = null;
  });

  modalCancelBtn.addEventListener('click', () => {
    confirmModal.classList.remove('show');
    scheduleToDelete = null;
  });

  // Close modal when clicking on backdrop
  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
      confirmModal.classList.remove('show');
      scheduleToDelete = null;
    }
  });

  /* ==========================================================================
     SEARCH & FILTERS CONTROL
     ========================================================================== */
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderMainList();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter');
      renderMainList();
    });
  });

  /* ==========================================================================
     CSV EXPORT
     ========================================================================== */
  exportBtn.addEventListener('click', () => {
    if (schedules.length === 0) {
      showToast('Unduhan Gagal', 'Tidak ada data jadwal untuk diekspor.', 'warning');
      return;
    }

    // Format CSV Content with BOM for MS Excel UTF-8 compatibility
    let csvContent = "\uFEFF"; 
    csvContent += "Tanggal,Jam Mulai,Jam Selesai,Nama Kegiatan,Keterangan,Status Pelaksanaan\n";

    schedules.forEach(row => {
      const cleanTitle = `"${row.title.replace(/"/g, '""')}"`;
      const cleanDesc = `"${row.desc.replace(/"/g, '""')}"`;
      csvContent += `${row.date},${row.startTime || row.time},${row.endTime || row.time},${cleanTitle},${cleanDesc},${row.status}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TaskFlow_Jadwal_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Ekspor Berhasil', 'File spreadsheet CSV berhasil diunduh.', 'success');
  });

  /* ==========================================================================
     HELPERS
     ========================================================================== */
  function getStatusClass(status) {
    if (status === 'Terlaksana') return 'status-success';
    if (status === 'Tidak Terlaksana') return 'status-failed';
    return 'status-pending';
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }

  function formatDateShort(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  }

  function formatDateIndo(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
});