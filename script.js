// Student Attendance Management System JavaScript

class AttendanceSystem {
    constructor() {
        this.students = [];
        this.attendance = [];
        this.currentTab = 'dashboard';
        this.editingStudent = null;
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.setDefaultDate();
        this.updateDashboard();
        this.renderStudents();
    }

    // Data Management
    loadData() {
        const savedStudents = localStorage.getItem('students');
        const savedAttendance = localStorage.getItem('attendance');
        
        this.students = savedStudents ? JSON.parse(savedStudents) : this.getDefaultStudents();
        this.attendance = savedAttendance ? JSON.parse(savedAttendance) : [];
    }

    saveData() {
        localStorage.setItem('students', JSON.stringify(this.students));
        localStorage.setItem('attendance', JSON.stringify(this.attendance));
    }

    getDefaultStudents() {
        return [
            { id: 'STU001', name: 'John Doe', email: 'john@example.com', class: 'A' },
            { id: 'STU002', name: 'Jane Smith', email: 'jane@example.com', class: 'B' },
            { id: 'STU003', name: 'Mike Johnson', email: 'mike@example.com', class: 'A' },
            { id: 'STU004', name: 'Sarah Williams', email: 'sarah@example.com', class: 'C' },
            { id: 'STU005', name: 'Tom Brown', email: 'tom@example.com', class: 'B' }
        ];
    }

    // Event Listeners
    setupEventListeners() {
        // Tab Navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Export Data
        document.getElementById('exportData').addEventListener('click', () => this.exportData());

        // Student Management
        document.getElementById('addStudentBtn').addEventListener('click', () => this.openStudentModal());
        document.getElementById('studentForm').addEventListener('click', (e) => this.handleStudentSubmit(e));
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeStudentModal());
        document.querySelector('.close').addEventListener('click', () => this.closeStudentModal());

        // Search and Filter
        document.getElementById('studentSearch').addEventListener('input', (e) => this.filterStudents(e.target.value));
        document.getElementById('classFilter').addEventListener('change', (e) => this.filterStudentsByClass(e.target.value));

        // Attendance
        document.getElementById('loadStudentsBtn').addEventListener('click', () => this.loadAttendanceStudents());
        document.getElementById('markAllPresent').addEventListener('click', () => this.markAllAttendance('present'));
        document.getElementById('markAllAbsent').addEventListener('click', () => this.markAllAttendance('absent'));
        document.getElementById('saveAttendance').addEventListener('click', () => this.saveAttendanceData());
        document.getElementById('selectAll').addEventListener('change', (e) => this.selectAllAttendance(e.target.checked));

        // Reports
        document.getElementById('generateReport').addEventListener('click', () => this.generateReport());

        // Modal close on outside click
        document.getElementById('studentModal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) this.closeStudentModal();
        });
    }

    // Tab Management
    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');
        
        this.currentTab = tabName;
        
        if (tabName === 'dashboard') {
            this.updateDashboard();
            this.renderChart();
        } else if (tabName === 'students') {
            this.renderStudents();
        }
    }

    // Theme Management
    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        const themeBtn = document.getElementById('themeToggle');
        themeBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i> Light Mode' : '<i class="fas fa-moon"></i> Dark Mode';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }

    // Dashboard
    updateDashboard() {
        const totalStudents = this.students.length;
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = this.attendance.filter(a => a.date === today);
        const presentCount = todayAttendance.filter(a => a.status === 'present').length;
        const absentCount = todayAttendance.filter(a => a.status === 'absent').length;
        const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

        document.getElementById('totalStudents').textContent = totalStudents;
        document.getElementById('todayPresent').textContent = presentCount;
        document.getElementById('todayAbsent').textContent = absentCount;
        document.getElementById('attendanceRate').textContent = attendanceRate + '%';
    }

    renderChart() {
        const canvas = document.getElementById('attendanceChart');
        const ctx = canvas.getContext('2d');
        
        // Get last 7 days data
        const last7Days = [];
        const attendanceData = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            last7Days.push(dayName);
            
            const dayAttendance = this.attendance.filter(a => a.date === dateStr);
            const presentCount = dayAttendance.filter(a => a.status === 'present').length;
            const totalCount = this.students.length;
            attendanceData.push(totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0);
        }

        // Simple bar chart
        this.drawBarChart(ctx, last7Days, attendanceData);
    }

    drawBarChart(ctx, labels, data) {
        const canvas = ctx.canvas;
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = 300;
        
        ctx.clearRect(0, 0, width, height);
        
        const padding = 40;
        const barWidth = (width - padding * 2) / labels.length * 0.6;
        const maxValue = Math.max(...data, 100);
        const scale = (height - padding * 2) / maxValue;
        
        // Draw bars
        labels.forEach((label, i) => {
            const x = padding + (width - padding * 2) / labels.length * i + barWidth / 2;
            const barHeight = data[i] * scale;
            const y = height - padding - barHeight;
            
            // Bar
            ctx.fillStyle = '#4f46e5';
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Label
            ctx.fillStyle = document.body.classList.contains('dark-mode') ? '#f9fafb' : '#111827';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(label, x + barWidth / 2, height - padding + 20);
            
            // Value
            ctx.fillText(data[i] + '%', x + barWidth / 2, y - 5);
        });
    }

    // Student Management
    renderStudents() {
        const tbody = document.getElementById('studentsTableBody');
        tbody.innerHTML = '';
        
        this.students.forEach(student => {
            const attendance = this.calculateStudentAttendance(student.id);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.class}</td>
                <td>
                    <div class="progress-bar">
                        <span>${attendance}%</span>
                        <div class="progress-fill" style="width: ${attendance}%"></div>
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-edit btn-icon" onclick="attendanceSystem.editStudent('${student.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-delete btn-icon" onclick="attendanceSystem.deleteStudent('${student.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    calculateStudentAttendance(studentId) {
        const studentAttendance = this.attendance.filter(a => a.studentId === studentId);
        const presentCount = studentAttendance.filter(a => a.status === 'present').length;
        return studentAttendance.length > 0 ? Math.round((presentCount / studentAttendance.length) * 100) : 0;
    }

    openStudentModal(student = null) {
        this.editingStudent = student;
        const modal = document.getElementById('studentModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('studentForm');
        
        if (student) {
            title.textContent = 'Edit Student';
            document.getElementById('studentId').value = student.id;
            document.getElementById('studentName').value = student.name;
            document.getElementById('studentEmail').value = student.email;
            document.getElementById('studentClass').value = student.class;
            document.getElementById('studentId').disabled = true;
        } else {
            title.textContent = 'Add Student';
            form.reset();
            document.getElementById('studentId').disabled = false;
        }
        
        modal.classList.add('show');
    }

    closeStudentModal() {
        document.getElementById('studentModal').classList.remove('show');
        this.editingStudent = null;
    }

    handleStudentSubmit(e) {
        e.preventDefault();
        
        const studentData = {
            id: document.getElementById('studentId').value,
            name: document.getElementById('studentName').value,
            email: document.getElementById('studentEmail').value,
            class: document.getElementById('studentClass').value
        };
        
        if (this.editingStudent) {
            const index = this.students.findIndex(s => s.id === this.editingStudent.id);
            this.students[index] = studentData;
            this.showToast('Student updated successfully', 'success');
        } else {
            if (this.students.some(s => s.id === studentData.id)) {
                this.showToast('Student ID already exists', 'error');
                return;
            }
            this.students.push(studentData);
            this.showToast('Student added successfully', 'success');
        }
        
        this.saveData();
        this.renderStudents();
        this.updateDashboard();
        this.closeStudentModal();
    }

    editStudent(studentId) {
        const student = this.students.find(s => s.id === studentId);
        if (student) {
            this.openStudentModal(student);
        }
    }

    deleteStudent(studentId) {
        if (confirm('Are you sure you want to delete this student?')) {
            this.students = this.students.filter(s => s.id !== studentId);
            this.attendance = this.attendance.filter(a => a.studentId !== studentId);
            this.saveData();
            this.renderStudents();
            this.updateDashboard();
            this.showToast('Student deleted successfully', 'success');
        }
    }

    filterStudents(searchTerm) {
        const filtered = this.students.filter(student => 
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderFilteredStudents(filtered);
    }

    filterStudentsByClass(className) {
        const filtered = className ? 
            this.students.filter(s => s.class === className) : 
            this.students;
        this.renderFilteredStudents(filtered);
    }

    renderFilteredStudents(students) {
        const tbody = document.getElementById('studentsTableBody');
        tbody.innerHTML = '';
        
        students.forEach(student => {
            const attendance = this.calculateStudentAttendance(student.id);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.class}</td>
                <td>
                    <div class="progress-bar">
                        <span>${attendance}%</span>
                        <div class="progress-fill" style="width: ${attendance}%"></div>
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-edit btn-icon" onclick="attendanceSystem.editStudent('${student.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-delete btn-icon" onclick="attendanceSystem.deleteStudent('${student.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Attendance Management
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('attendanceDate').value = today;
        document.getElementById('reportStartDate').value = today;
        document.getElementById('reportEndDate').value = today;
    }

    loadAttendanceStudents() {
        const selectedClass = document.getElementById('classSelect').value;
        const date = document.getElementById('attendanceDate').value;
        
        if (!selectedClass || !date) {
            this.showToast('Please select class and date', 'warning');
            return;
        }
        
        const filteredStudents = selectedClass ? 
            this.students.filter(s => s.class === selectedClass) : 
            this.students;
        
        this.renderAttendanceTable(filteredStudents, date);
    }

    renderAttendanceTable(students, date) {
        const tbody = document.getElementById('attendanceTableBody');
        tbody.innerHTML = '';
        
        students.forEach(student => {
            const existingAttendance = this.attendance.find(a => 
                a.studentId === student.id && a.date === date
            );
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <input type="checkbox" class="student-checkbox" data-student-id="${student.id}">
                </td>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>
                    <select class="attendance-status" data-student-id="${student.id}">
                        <option value="">Select Status</option>
                        <option value="present" ${existingAttendance?.status === 'present' ? 'selected' : ''}>Present</option>
                        <option value="absent" ${existingAttendance?.status === 'absent' ? 'selected' : ''}>Absent</option>
                        <option value="late" ${existingAttendance?.status === 'late' ? 'selected' : ''}>Late</option>
                    </select>
                </td>
                <td>
                    <textarea class="notes-input" data-student-id="${student.id}" placeholder="Add notes...">${existingAttendance?.notes || ''}</textarea>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    selectAllAttendance(checked) {
        document.querySelectorAll('.student-checkbox').forEach(checkbox => {
            checkbox.checked = checked;
        });
    }

    markAllAttendance(status) {
        document.querySelectorAll('.attendance-status').forEach(select => {
            select.value = status;
        });
    }

    saveAttendanceData() {
        const date = document.getElementById('attendanceDate').value;
        const classSelected = document.getElementById('classSelect').value;
        
        if (!date || !classSelected) {
            this.showToast('Please select class and date', 'warning');
            return;
        }
        
        const attendanceData = [];
        
        document.querySelectorAll('.attendance-status').forEach(select => {
            const studentId = select.dataset.studentId;
            const status = select.value;
            const notes = document.querySelector(`.notes-input[data-student-id="${studentId}"]`).value;
            
            if (status) {
                // Remove existing attendance for this student and date
                this.attendance = this.attendance.filter(a => !(a.studentId === studentId && a.date === date));
                
                // Add new attendance record
                this.attendance.push({
                    studentId,
                    date,
                    status,
                    notes: notes || '',
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        this.saveData();
        this.updateDashboard();
        this.showToast('Attendance saved successfully', 'success');
    }

    // Reports
    generateReport() {
        const startDate = document.getElementById('reportStartDate').value;
        const endDate = document.getElementById('reportEndDate').value;
        const selectedClass = document.getElementById('reportClass').value;
        
        if (!startDate || !endDate) {
            this.showToast('Please select date range', 'warning');
            return;
        }
        
        const filteredStudents = selectedClass ? 
            this.students.filter(s => s.class === selectedClass) : 
            this.students;
        
        const reportData = filteredStudents.map(student => {
            const studentAttendance = this.attendance.filter(a => 
                a.studentId === student.id && 
                a.date >= startDate && 
                a.date <= endDate
            );
            
            const presentCount = studentAttendance.filter(a => a.status === 'present').length;
            const absentCount = studentAttendance.filter(a => a.status === 'absent').length;
            const totalDays = studentAttendance.length;
            const attendancePercentage = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;
            
            return {
                ...student,
                presentCount,
                absentCount,
                totalDays,
                attendancePercentage
            };
        });
        
        this.renderReport(reportData);
        this.updateReportSummary(reportData);
    }

    renderReport(data) {
        const tbody = document.getElementById('reportsTableBody');
        tbody.innerHTML = '';
        
        data.sort((a, b) => b.attendancePercentage - a.attendancePercentage);
        
        data.forEach(student => {
            const statusClass = student.attendancePercentage >= 75 ? 'status-present' : 
                              student.attendancePercentage >= 50 ? 'status-late' : 'status-absent';
            const statusText = student.attendancePercentage >= 75 ? 'Good' : 
                             student.attendancePercentage >= 50 ? 'Average' : 'Poor';
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>${student.presentCount}</td>
                <td>${student.absentCount}</td>
                <td>${student.attendancePercentage}%</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            `;
            tbody.appendChild(row);
        });
    }

    updateReportSummary(data) {
        const totalDays = Math.max(...data.map(d => d.totalDays));
        const avgAttendance = data.length > 0 ? 
            Math.round(data.reduce((sum, d) => sum + d.attendancePercentage, 0) / data.length) : 0;
        
        const mostAbsent = data.length > 0 ? 
            data.reduce((min, d) => d.attendancePercentage < min.attendancePercentage ? d : min).name : '-';
        const mostPresent = data.length > 0 ? 
            data.reduce((max, d) => d.attendancePercentage > max.attendancePercentage ? d : max).name : '-';
        
        document.getElementById('reportTotalDays').textContent = totalDays;
        document.getElementById('reportAvgAttendance').textContent = avgAttendance + '%';
        document.getElementById('reportMostAbsent').textContent = mostAbsent;
        document.getElementById('reportMostPresent').textContent = mostPresent;
    }

    // Export Data
    exportData() {
        const data = {
            students: this.students,
            attendance: this.attendance,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_data_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Data exported successfully', 'success');
    }

    // Toast Notifications
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialize the system
let attendanceSystem;

document.addEventListener('DOMContentLoaded', () => {
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        document.getElementById('themeToggle').innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    }
    
    attendanceSystem = new AttendanceSystem();
});

// Add progress bar styles dynamically
const style = document.createElement('style');
style.textContent = `
    .progress-bar {
        position: relative;
        background: #e5e7eb;
        height: 20px;
        border-radius: 10px;
        overflow: hidden;
        min-width: 60px;
    }
    
    .progress-bar span {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 0.8rem;
        font-weight: 500;
        z-index: 1;
    }
    
    .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #4f46e5, #6366f1);
        transition: width 0.3s ease;
    }
    
    body.dark-mode .progress-bar {
        background: #374151;
    }
`;
document.head.appendChild(style);
