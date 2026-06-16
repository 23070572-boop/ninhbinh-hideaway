/**
 * Ninh Bình Hideaway - Core Application Logic & State Controller
 * INS3044 IT Project Management University Project Prototype
 */

class NinhBinhHideawayApp {
    constructor() {
        this.storageKey = 'nbh_hotel_db';
        this.db = null;
        
        // Navigation history to allow back buttons
        this.pageHistory = [];
        this.currentPage = 'page0';
        
        // Active selections
        this.selectedRoomType = 'Standard'; // Customer detail selection
        this.activeReservationId = null;    // Staff billing/service selection
        this.activeRoomId = null;           // Staff room matrix cell selection
        this.activeGuestId = null;          // Staff guest selection
        
        this.init();
    }

    // Initialize application state
    init() {
        this.loadDatabase();
        this.setupEventListeners();
        this.setDefaultDates();
        
        // Determine starting page
        this.navigateTo('page0');
        
        // Update reception dashboard timer
        this.updateTimeDisplay();
        setInterval(() => this.updateTimeDisplay(), 60000);
    }

    // Set checkin/checkout date pickers default values to today and tomorrow
    setDefaultDates() {
        const today = new Date('2026-06-16'); // Synced with local metadata time
        const tomorrow = new Date('2026-06-17');
        
        const formatDate = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        };

        const checkinElem = document.getElementById('search-checkin');
        const checkoutElem = document.getElementById('search-checkout');
        
        if (checkinElem && checkoutElem) {
            checkinElem.value = formatDate(today);
            checkoutElem.value = formatDate(tomorrow);
            
            // Set min dates
            checkinElem.min = formatDate(today);
            checkoutElem.min = formatDate(today);
        }
    }

    // Load mock database from localStorage or initialize defaults
    loadDatabase() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                this.db = JSON.parse(stored);
                return;
            } catch (e) {
                console.error("Error parsing stored database, resetting to defaults", e);
            }
        }
        
        // Initialize default database structure
        this.db = {
            rooms: [
                // Floor 1 (Standard Rooms)
                { id: '101', number: 101, floor: 1, type: 'Standard', rate: 550000, capacity: 2, size: 22, status: 'Available', guestId: null, resId: null },
                { id: '102', number: 102, floor: 1, type: 'Standard', rate: 550000, capacity: 2, size: 22, status: 'Occupied', guestId: 'G003', resId: 'NBH-2026-0003' },
                { id: '103', number: 103, floor: 1, type: 'Standard', rate: 550000, capacity: 2, size: 22, status: 'Occupied', guestId: 'G006', resId: 'NBH-2026-0006' },
                { id: '104', number: 104, floor: 1, type: 'Standard', rate: 550000, capacity: 2, size: 22, status: 'Cleaning', guestId: null, resId: null },
                
                // Floor 2 (Deluxe Rooms)
                { id: '201', number: 201, floor: 2, type: 'Deluxe', rate: 780000, capacity: 2, size: 32, status: 'Occupied', guestId: 'G001', resId: 'NBH-2026-0001' },
                { id: '202', number: 202, floor: 2, type: 'Deluxe', rate: 780000, capacity: 2, size: 32, status: 'Occupied', guestId: 'G007', resId: 'NBH-2026-0007' },
                { id: '203', number: 203, floor: 2, type: 'Deluxe', rate: 780000, capacity: 2, size: 32, status: 'Occupied', guestId: 'G008', resId: 'NBH-2026-0008' },
                { id: '204', number: 204, floor: 2, type: 'Deluxe', rate: 780000, capacity: 2, size: 32, status: 'Reserved', guestId: 'G004', resId: 'NBH-2026-0004' },
                
                // Floor 3 (Deluxe & Family Rooms)
                { id: '301', number: 301, floor: 3, type: 'Deluxe', rate: 780000, capacity: 2, size: 32, status: 'Occupied', guestId: 'G005', resId: 'NBH-2026-0005' },
                { id: '302', number: 302, floor: 3, type: 'Deluxe', rate: 780000, capacity: 2, size: 32, status: 'Available', guestId: null, resId: null },
                { id: '303', number: 303, floor: 3, type: 'Family', rate: 1100000, capacity: 4, size: 45, status: 'Reserved', guestId: 'G002', resId: 'NBH-2026-0002' },
                { id: '304', number: 304, floor: 3, type: 'Family', rate: 1100000, capacity: 4, size: 45, status: 'Available', guestId: null, resId: null }
            ],
            guests: [
                { id: 'G001', name: 'Nguyễn Minh Tâm', phone: '0987 654 321', email: 'minhtam.nguyen@gmail.com', passport: 'ID-03829188', notes: 'Prefers mountain facing room, loves extra green tea bags.' },
                { id: 'G002', name: 'Trần Thị Hoa', phone: '0912 345 678', email: 'hoatran90@yahoo.com', passport: 'ID-02910398', notes: 'Traveling with elderly mother. Requested a quiet room near elevator.' },
                { id: 'G003', name: 'Lê Hoàng Nam', phone: '0905 111 222', email: 'nam.lehoang@gmail.com', passport: 'PP-B892019', notes: 'Late arrival expected. Requested extra bed.' },
                { id: 'G004', name: 'Phạm Minh Đức', phone: '0944 888 999', email: 'ducpm96@gmail.com', passport: 'ID-04729103', notes: '' },
                { id: 'G005', name: 'Vũ Hoàng Anh', phone: '0977 444 333', email: 'hoanganh.vu@gmail.com', passport: 'ID-09210394', notes: 'No gluten foods for breakfast.' },
                { id: 'G006', name: 'Ngô Hải Yến', phone: '0966 333 555', email: 'haiyen.ngo@gmail.com', passport: 'ID-02930291', notes: '' },
                { id: 'G007', name: 'Đặng Hoàng Giang', phone: '0988 555 111', email: 'giang.dh@gmail.com', passport: 'ID-08392019', notes: 'Renting motorbike for 2 days.' },
                { id: 'G008', name: 'Bùi Anh Tuấn', phone: '0915 222 666', email: 'tuan.buianh@gmail.com', passport: 'PP-A392012', notes: '' }
            ],
            reservations: [
                {
                    id: 'NBH-2026-0001',
                    guestId: 'G001',
                    roomType: 'Deluxe',
                    roomId: '201',
                    checkin: '2026-06-16',
                    checkout: '2026-06-18',
                    nights: 2,
                    rate: 780000,
                    status: 'Checked In',
                    services: {
                        breakfast: 2,     // 2 people * 65k = 130k
                        motorbike: 2,     // 2 days * 120k = 240k
                        musicbox: 0,
                        pool: 2,          // 2 people * 50k = 100k
                        minibar: 1,       // 1 restock * 85k = 85k
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 0
                    }
                },
                {
                    id: 'NBH-2026-0002',
                    guestId: 'G002',
                    roomType: 'Family',
                    roomId: '303',
                    checkin: '2026-06-18',
                    checkout: '2026-06-21',
                    nights: 3,
                    rate: 1100000,
                    status: 'Confirmed',
                    services: {
                        breakfast: 0,
                        motorbike: 0,
                        musicbox: 0,
                        pool: 0,
                        minibar: 0,
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 0
                    }
                },
                {
                    id: 'NBH-2026-0003',
                    guestId: 'G003',
                    roomType: 'Standard',
                    roomId: '102',
                    checkin: '2026-06-15',
                    checkout: '2026-06-17',
                    nights: 2,
                    rate: 550000,
                    status: 'Checked In',
                    services: {
                        breakfast: 2,
                        motorbike: 0,
                        musicbox: 0,
                        pool: 0,
                        minibar: 0,
                        laundry: 2,       // 2 pieces * 60k = 120k
                        extrabed: 2,      // 2 nights * 150k = 300k
                        latecheckout: 0
                    }
                },
                {
                    id: 'NBH-2026-0004',
                    guestId: 'G004',
                    roomType: 'Deluxe',
                    roomId: '204',
                    checkin: '2026-06-16',
                    checkout: '2026-06-19',
                    nights: 3,
                    rate: 780000,
                    status: 'Pending',
                    services: {
                        breakfast: 0,
                        motorbike: 0,
                        musicbox: 0,
                        pool: 0,
                        minibar: 0,
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 0
                    }
                },
                {
                    id: 'NBH-2026-0005',
                    guestId: 'G005',
                    roomType: 'Deluxe',
                    roomId: '301',
                    checkin: '2026-06-16',
                    checkout: '2026-06-18',
                    nights: 2,
                    rate: 780000,
                    status: 'Checked In',
                    services: {
                        breakfast: 4,
                        motorbike: 0,
                        musicbox: 2,      // 2 hours * 100k = 200k
                        pool: 0,
                        minibar: 0,
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 1   // 1 late checkout = 100k
                    }
                },
                {
                    id: 'NBH-2026-0006',
                    guestId: 'G006',
                    roomType: 'Standard',
                    roomId: '103',
                    checkin: '2026-06-14',
                    checkout: '2026-06-17',
                    nights: 3,
                    rate: 550000,
                    status: 'Checked In',
                    services: {
                        breakfast: 3,
                        motorbike: 1,
                        musicbox: 0,
                        pool: 0,
                        minibar: 1,
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 0
                    }
                },
                {
                    id: 'NBH-2026-0007',
                    guestId: 'G007',
                    roomType: 'Deluxe',
                    roomId: '202',
                    checkin: '2026-06-15',
                    checkout: '2026-06-19',
                    nights: 4,
                    rate: 780000,
                    status: 'Checked In',
                    services: {
                        breakfast: 0,
                        motorbike: 2,
                        musicbox: 0,
                        pool: 0,
                        minibar: 0,
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 0
                    }
                },
                {
                    id: 'NBH-2026-0008',
                    guestId: 'G008',
                    roomType: 'Deluxe',
                    roomId: '203',
                    checkin: '2026-06-16',
                    checkout: '2026-06-20',
                    nights: 4,
                    rate: 780000,
                    status: 'Checked In',
                    services: {
                        breakfast: 0,
                        motorbike: 0,
                        musicbox: 0,
                        pool: 0,
                        minibar: 0,
                        laundry: 0,
                        extrabed: 0,
                        latecheckout: 0
                    }
                }
            ],
            // Master prices for services
            serviceRates: {
                breakfast: 65000,
                motorbike: 12000, // wait! Motorbike is 120k/day, let's verify if 120000 or 12000. 120,000! Let's check prompt.
                // Motorbike Rental: 120,000 VND/day. Ah, yes! 120000.
                musicbox: 100000,
                pool: 50000,
                minibar: 85000,
                laundry: 60000,
                extrabed: 150000,
                latecheckout: 100000
            }
        };
        // Fix motorbike rate in initial DB
        this.db.serviceRates.motorbike = 120000;
        this.saveDatabase();
    }

    // Save database state to local storage
    saveDatabase() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.db));
    }

    // Setup DOM Event Listeners
    setupEventListeners() {
        // Toggle Login form click
        const btnToggleLogin = document.getElementById('btn-toggle-login');
        if (btnToggleLogin) {
            btnToggleLogin.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }
    }

    // Display formatted time on dashboard
    updateTimeDisplay() {
        const timeDisplay = document.getElementById('current-time-display');
        if (timeDisplay) {
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const now = new Date('2026-06-16T11:08:00+07:00'); // Fixed demo time matching prompt
            
            const dayName = days[now.getDay()];
            const monthName = months[now.getMonth()];
            const dateNum = now.getDate();
            const yearNum = now.getFullYear();
            
            timeDisplay.innerText = `${dayName}, ${monthName} ${dateNum}, ${yearNum}`;
        }
    }

    // Toggle showing username/password block on welcome screen
    toggleStaffLogin() {
        const loginContainer = document.getElementById('staff-login-form');
        const loginBtn = document.getElementById('btn-toggle-login');
        
        if (loginContainer.classList.contains('open')) {
            loginContainer.classList.remove('open');
            loginBtn.innerText = "Staff Login";
        } else {
            loginContainer.classList.add('open');
            loginBtn.innerText = "Close Login Form";
            document.getElementById('login-username').focus();
        }
    }

    // Perform staff login authentication
    login() {
        const userField = document.getElementById('login-username');
        const passField = document.getElementById('login-password');
        const errorMsg = document.getElementById('login-error-msg');
        
        // Defaults: admin / admin123
        if (userField.value.trim() === 'admin' && passField.value.trim() === 'admin123') {
            errorMsg.style.display = 'none';
            document.getElementById('staff-user-name').innerText = "Admin Receptionist";
            
            // Clean inputs
            userField.value = '';
            passField.value = '';
            
            // Toggle form state closed
            document.getElementById('staff-login-form').classList.remove('open');
            document.getElementById('btn-toggle-login').innerText = "Staff Login";
            
            this.navigateTo('page6');
        } else {
            errorMsg.style.display = 'block';
        }
    }

    // Logout staff user
    logout() {
        this.navigateTo('page0');
    }

    // Navigates between page views dynamically (SPA Router)
    navigateTo(pageId, data = null) {
        // Toggle view container visibilities
        const views = document.querySelectorAll('.page-view');
        views.forEach(view => {
            view.classList.remove('active');
        });

        const targetView = document.getElementById(pageId);
        if (targetView) {
            targetView.classList.add('active');
            this.currentPage = pageId;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Toggle Header visibility
        const custHeader = document.getElementById('customer-header');
        const staffHeader = document.getElementById('staff-header');
        
        // Pages 1, 2, 3, 4, 5 belong to customer. Pages 6, 7, 8, 9, 10, 11 belong to reception staff.
        // Page 0 belongs to login/welcome.
        if (pageId === 'page0') {
            custHeader.style.display = 'none';
            staffHeader.style.display = 'none';
        } else if (['page1', 'page2', 'page3', 'page4', 'page5'].includes(pageId)) {
            custHeader.style.display = 'block';
            staffHeader.style.display = 'none';
            
            // Update active menu link
            document.querySelectorAll('nav.nav-links a').forEach(a => a.classList.remove('active'));
            if (pageId === 'page1') document.getElementById('nav-link-home').classList.add('active');
            if (pageId === 'page2') document.getElementById('nav-link-search').classList.add('active');
        } else {
            custHeader.style.display = 'none';
            staffHeader.style.display = 'block';
        }

        // Render page contents dynamically
        this.onPageLoad(pageId, data);
    }

    // Dynamic renderer hook per page ID
    onPageLoad(pageId, data) {
        switch (pageId) {
            case 'page1':
                // Reset active customer wizard variables
                this.currentBooking = null;
                break;
            case 'page2':
                this.renderSearchResults(data);
                break;
            case 'page3':
                this.renderRoomDetails(data || this.selectedRoomType);
                break;
            case 'page4':
                this.renderBookingForm();
                break;
            case 'page5':
                this.renderBookingConfirmation(data);
                break;
            case 'page6':
                this.renderReceptionDashboard();
                break;
            case 'page7':
                this.renderRoomMatrix();
                break;
            case 'page8':
                this.renderGuestsTable();
                break;
            case 'page9':
                this.renderServiceManager(data);
                break;
            case 'page10':
                this.renderInvoice(data || this.activeReservationId);
                break;
            case 'page11':
                this.renderCheckoutComplete(data);
                break;
        }
    }

    // Format numbers with commas (e.g. 1,000,000 VND)
    formatVND(amount) {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' VND';
    }

    // Format dates cleanly (e.g. 16 Jun 2026)
    formatDateClean(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }

    // Parse checkin/checkout dates to count nights
    calculateNightsCount(inStr, outStr) {
        if (!inStr || !outStr) return 1;
        const checkin = new Date(inStr);
        const checkout = new Date(outStr);
        const diff = checkout.getTime() - checkin.getTime();
        return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
    }

    // ==========================================================================
    // CUSTOMER BOOKING FLOW CONTROLLERS
    // ==========================================================================

    // Handle homepage search button submission
    submitSearch() {
        const checkin = document.getElementById('search-checkin').value;
        const checkout = document.getElementById('search-checkout').value;
        const guests = parseInt(document.getElementById('search-guests').value);
        const roomType = document.getElementById('search-type').value;

        if (!checkin || !checkout) {
            alert('Please select check-in and check-out dates.');
            return;
        }

        if (new Date(checkout) <= new Date(checkin)) {
            alert('Check-out date must be after check-in date.');
            return;
        }

        // Navigate to search results with parameters
        this.navigateTo('page2', { checkin, checkout, guests, roomType });
    }

    // Render Room Search list dynamically
    renderSearchResults(params) {
        // Fallback params if accessed directly without search widget
        const checkin = params?.checkin || '2026-06-16';
        const checkout = params?.checkout || '2026-06-18';
        const guests = params?.guests || 2;
        const filterType = params?.roomType || 'All';

        // Keep temporary search parameters in active object
        this.currentSearch = { checkin, checkout, guests, filterType };

        // Render search title summary
        const titleSummary = document.getElementById('results-title-summary');
        if (titleSummary) {
            titleSummary.innerText = `Available Rooms · ${this.formatDateClean(checkin)} → ${this.formatDateClean(checkout)} · ${guests} Guests`;
        }

        // Filter tabs styling (if accessed via search submit)
        document.querySelectorAll('.filter-tab').forEach(btn => {
            btn.classList.remove('active');
            if (btn.innerText.includes(filterType) || (filterType === 'All' && btn.innerText.includes('All Rooms'))) {
                btn.classList.add('active');
            }
        });

        // Compute room category availability dynamically
        const resultsContainer = document.getElementById('search-results-container');
        resultsContainer.innerHTML = '';

        const categories = [
            {
                type: 'Standard',
                name: 'Standard Room',
                floor: 'Floor 1',
                size: 22,
                capacity: 2,
                rate: 550000,
                desc: 'Comfortable space on the ground floor with classic wooden furniture and a peaceful garden view. Ideal for budgeting nature lovers.',
                img: 'https://images.unsplash.com/photo-1611891405788-d17945d17521?auto=format&fit=crop&w=600&q=80',
                amenities: ['wifi', 'ac', 'tv', 'water']
            },
            {
                type: 'Deluxe',
                name: 'Deluxe Mountain View',
                floor: 'Floor 2 – 3',
                size: 32,
                capacity: 2,
                rate: 780000,
                desc: 'Fitted with a large cozy king-size bed and a panoramic window overlooking Ninh Bình\'s majestic limestone mountains.',
                img: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
                amenities: ['wifi', 'ac', 'tv', 'water', 'mountain', 'balcony']
            },
            {
                type: 'Family',
                name: 'Family Room',
                floor: 'Floor 3',
                size: 45,
                capacity: 4,
                rate: 1100000,
                desc: 'Spacious room designed for families or group travelers, offering absolute comfort, twin queen beds, and beautiful mountain scenery.',
                img: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80',
                amenities: ['wifi', 'ac', 'tv', 'water', 'mountain', 'balcony']
            }
        ];

        // Apply filters
        const filteredCats = categories.filter(c => filterType === 'All' || c.type === filterType);

        filteredCats.forEach(cat => {
            // Check if there are any available rooms of this type
            const hasAvailable = this.db.rooms.some(r => r.type === cat.type && r.status === 'Available');
            const statusBadge = hasAvailable 
                ? '<span class="badge badge-available"><span class="badge-dot badge-dot-available"></span>Available</span>' 
                : '<span class="badge badge-occupied"><span class="badge-dot badge-dot-occupied"></span>Full</span>';

            const amenitiesHTML = cat.amenities.map(aName => {
                const titleStr = aName === 'wifi' ? 'WiFi' : aName === 'ac' ? 'A/C' : aName === 'tv' ? 'TV' : aName === 'water' ? 'Hot Water' : aName === 'mountain' ? 'Mountain View' : 'Balcony';
                return `<div class="amenity-icon-item"><svg><use href="#icon-${aName}"></use></svg><span>${titleStr}</span></div>`;
            }).join('');

            const cardHTML = `
                <div class="result-card-horizontal hideaway-card">
                    <div class="result-card-img" style="background-image: url('${cat.img}');"></div>
                    <div class="result-card-details">
                        <div>
                            <div class="result-card-title-row">
                                <h3>${cat.name}</h3>
                                ${statusBadge}
                            </div>
                            <div class="result-meta">
                                <span>📍 ${cat.floor}</span>
                                <span>📐 ${cat.size} m²</span>
                                <span>👥 Up to ${cat.capacity} guests</span>
                            </div>
                            <p class="result-desc">${cat.desc}</p>
                            
                            <div class="result-amenities">
                                ${amenitiesHTML}
                            </div>
                        </div>

                        <div class="result-footer-row">
                            <div class="result-price-box">
                                <span class="rate">${this.formatVND(cat.rate)}</span>
                                <span class="unit">/ night (excluding tax)</span>
                            </div>
                            <div class="result-actions">
                                <button onclick="app.viewRoomDetail('${cat.type}')" class="btn btn-outline">View Details</button>
                                <button onclick="app.bookNowDirect('${cat.type}')" class="btn btn-primary" ${hasAvailable ? '' : 'disabled style="opacity: 0.5; cursor: not-allowed;"'}>Book Now</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            resultsContainer.innerHTML += cardHTML;
        });
    }

    // Filter Page 2 search results by tab click
    filterSearchResults(type, buttonElem) {
        // Toggle active styling
        document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
        buttonElem.classList.add('active');

        // Render search results matching tab selection
        if (this.currentSearch) {
            this.currentSearch.filterType = type;
            this.renderSearchResults({
                checkin: this.currentSearch.checkin,
                checkout: this.currentSearch.checkout,
                guests: this.currentSearch.guests,
                roomType: type
            });
        }
    }

    // Redirect to detail page for standard/deluxe/family room card click
    viewRoomDetail(type) {
        this.selectedRoomType = type;
        this.navigateTo('page3');
    }

    // Direct book button click on search list
    bookNowDirect(type) {
        this.selectedRoomType = type;
        
        // Construct booking object details
        const checkin = this.currentSearch?.checkin || '2026-06-16';
        const checkout = this.currentSearch?.checkout || '2026-06-18';
        const guests = this.currentSearch?.guests || 2;
        const nights = this.calculateNightsCount(checkin, checkout);
        
        const rate = type === 'Standard' ? 550000 : type === 'Deluxe' ? 780000 : 1100000;
        
        this.currentBooking = {
            roomType: type,
            checkin,
            checkout,
            guests,
            nights,
            rate
        };

        this.navigateTo('page4');
    }

    // Render detailed room views (Page 3)
    renderRoomDetails(type) {
        const details = {
            Standard: {
                name: 'Standard Cozy Room',
                rate: 550000,
                desc: 'Located on the ground floor of Ninh Bình Hideaway, our Standard Room provides a cozy, garden-facing sanctuary. Designed with classic, locally sourced bamboo and dark hardwood furniture, the room is equipped with a comfortable queen bed, modern bathroom with hot water, and a desk. Perfect for solo travelers or couples looking for a peaceful nature retreat without extra fluff.',
                imgs: [
                    'https://images.unsplash.com/photo-1611891405788-d17945d17521?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80',
                    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=400&q=80'
                ],
                mountain: false,
                balcony: false
            },
            Deluxe: {
                name: 'Deluxe Mountain View Room',
                rate: 780000,
                desc: 'Our Deluxe Mountain View Room, situated on Floors 2 and 3, offers gorgeous panoramic window views looking out onto the spectacular limestone karst peaks and lush green rice fields. Featuring a plush king-size bed, elegant local wooden styling, a private balcony, and cozy sitting layout, this room is perfect for couples seeking an elevated, peaceful escape. Enjoy the scenic sunrise lighting right from your bed.',
                imgs: [
                    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=400&q=80',
                    'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=400&q=80'
                ],
                mountain: true,
                balcony: true
            },
            Family: {
                name: 'Spacious Family Retreat',
                rate: 1100000,
                desc: 'Designed for family vacations or group getaways, the Spacious Family Retreat on Floor 3 offers comfortable double queen-size beds, a large lounge space, and a panoramic windows overlooking Ninh Bình\'s gorgeous countryside. Enjoy standard comforts, modern amenities, a private balcony, and plenty of space for up to 4 adults. Create unforgettable memories close to Hang Múa.',
                imgs: [
                    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=400&q=80',
                    'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=400&q=80'
                ],
                mountain: true,
                balcony: true
            }
        };

        const room = details[type];
        this.selectedRoomType = type;

        // Render gallery
        document.getElementById('detail-gallery-large').style.backgroundImage = `url('${room.imgs[0]}')`;
        document.getElementById('detail-gallery-small-1').style.backgroundImage = `url('${room.imgs[1]}')`;
        document.getElementById('detail-gallery-small-2').style.backgroundImage = `url('${room.imgs[2]}')`;

        // Render titles & description
        document.getElementById('detail-room-name').innerText = room.name;
        document.getElementById('detail-room-desc').innerText = room.desc;

        // Toggle specific view amenities
        document.getElementById('detail-amenity-mountain').style.display = room.mountain ? 'flex' : 'none';
        document.getElementById('detail-amenity-balcony').style.display = room.balcony ? 'flex' : 'none';

        // Update reservation summary sticky card details
        document.getElementById('detail-price-night').innerText = this.formatVND(room.rate);

        const checkin = this.currentSearch?.checkin || '2026-06-16';
        const checkout = this.currentSearch?.checkout || '2026-06-18';
        const guests = this.currentSearch?.guests || 2;
        const nights = this.calculateNightsCount(checkin, checkout);

        document.getElementById('detail-dates-summary').innerText = `${this.formatDateClean(checkin)} - ${this.formatDateClean(checkout)}`;
        document.getElementById('detail-guests-summary').innerText = `${guests} Guests`;

        // Dynamic Calculations
        const roomCharge = room.rate * nights;
        const tax = roomCharge * 0.10;
        const total = roomCharge + tax;

        document.getElementById('detail-calc-label').innerText = `${this.formatVND(room.rate)} × ${nights} night${nights > 1 ? 's' : ''}`;
        document.getElementById('detail-calc-room-charge').innerText = this.formatVND(roomCharge);
        document.getElementById('detail-calc-tax').innerText = this.formatVND(tax);
        document.getElementById('detail-calc-total').innerText = this.formatVND(total);

        // Keep active booking wizard state
        this.currentBooking = {
            roomType: type,
            checkin,
            checkout,
            guests,
            nights,
            rate: room.rate
        };
    }

    // Detail page "Book Now" click
    proceedToBooking() {
        this.navigateTo('page4');
    }

    // Render customer checkout booking form (Page 4)
    renderBookingForm() {
        if (!this.currentBooking) {
            this.currentBooking = {
                roomType: 'Standard',
                checkin: '2026-06-16',
                checkout: '2026-06-18',
                guests: 2,
                nights: 2,
                rate: 550000
            };
        }

        const b = this.currentBooking;
        const typeName = b.roomType === 'Standard' ? 'Standard Cozy Room' : b.roomType === 'Deluxe' ? 'Deluxe Mountain View' : 'Spacious Family Retreat';

        // Render right summary card values
        document.getElementById('booking-sum-room-type').innerText = typeName;
        document.getElementById('booking-sum-checkin').innerText = `${this.formatDateClean(b.checkin)} (14:00)`;
        document.getElementById('booking-sum-checkout').innerText = `${this.formatDateClean(b.checkout)} (12:00)`;
        document.getElementById('booking-sum-nights').innerText = `${b.nights} Night${b.nights > 1 ? 's' : ''}`;

        const roomCharge = b.rate * b.nights;
        const tax = roomCharge * 0.10;
        const total = roomCharge + tax;

        document.getElementById('booking-sum-rate-charge').innerText = this.formatVND(roomCharge);
        document.getElementById('booking-sum-tax').innerText = this.formatVND(tax);
        document.getElementById('booking-sum-total').innerText = this.formatVND(total);
        
        // Reset inputs on form load
        document.getElementById('guest-fullname').value = '';
        document.getElementById('guest-phone').value = '';
        document.getElementById('guest-email').value = '';
        document.getElementById('guest-passport').value = '';
        document.getElementById('guest-requests').value = '';
        document.getElementById('booking-form-error').style.display = 'none';
    }

    // Handle checkout registration submission
    confirmReservation() {
        const name = document.getElementById('guest-fullname').value.trim();
        const phone = document.getElementById('guest-phone').value.trim();
        const email = document.getElementById('guest-email').value.trim();
        const passport = document.getElementById('guest-passport').value.trim();
        const requests = document.getElementById('guest-requests').value.trim();

        if (!name || !phone || !email || !passport) {
            document.getElementById('booking-form-error').style.display = 'block';
            return;
        }

        // Auto-assign first available room cell of that type
        const targetType = this.currentBooking.roomType;
        const assignedRoom = this.db.rooms.find(r => r.type === targetType && r.status === 'Available');

        if (!assignedRoom) {
            alert(`We apologize! All rooms of type ${targetType} are occupied or reserved during this block. Please select a different room class.`);
            this.navigateTo('page2');
            return;
        }

        // Generate Guest Record
        const guestId = 'G' + String(this.db.guests.length + 1).padStart(3, '0');
        const newGuest = { id: guestId, name, phone, email, passport, notes: requests };
        this.db.guests.push(newGuest);

        // Generate Reservation Record
        const randomIDNum = Math.floor(1000 + Math.random() * 9000);
        const resId = `NBH-2026-${randomIDNum}`;
        const newReservation = {
            id: resId,
            guestId,
            roomType: targetType,
            roomId: assignedRoom.id,
            checkin: this.currentBooking.checkin,
            checkout: this.currentBooking.checkout,
            nights: this.currentBooking.nights,
            rate: this.currentBooking.rate,
            status: 'Confirmed', // Customer booking starts as confirmed
            services: {
                breakfast: 0,
                motorbike: 0,
                musicbox: 0,
                pool: 0,
                minibar: 0,
                laundry: 0,
                extrabed: 0,
                latecheckout: 0
            }
        };
        this.db.reservations.push(newReservation);

        // Update room status in database
        assignedRoom.status = 'Reserved';
        assignedRoom.guestId = guestId;
        assignedRoom.resId = resId;

        // Save
        this.saveDatabase();

        // Redirect to booking confirmation view (Page 5)
        this.navigateTo('page5', newReservation);
    }

    // Render receipt details on success checkmark view (Page 5)
    renderBookingConfirmation(res) {
        if (!res) return;

        const guest = this.db.guests.find(g => g.id === res.guestId);
        const room = this.db.rooms.find(r => r.id === res.roomId);

        document.getElementById('confirm-res-id').innerText = res.id;
        document.getElementById('confirm-guest-name').innerText = guest ? guest.name : '';
        document.getElementById('confirm-room-type').innerText = res.roomType === 'Standard' ? 'Standard Cozy Room' : res.roomType === 'Deluxe' ? 'Deluxe Mountain View' : 'Spacious Family Retreat';
        document.getElementById('confirm-room-floor').innerText = `Room ${room.number} (Floor ${room.floor})`;
        document.getElementById('confirm-checkin').innerText = `${this.formatDateClean(res.checkin)}, 14:00`;
        document.getElementById('confirm-checkout').innerText = `${this.formatDateClean(res.checkout)}, 12:00`;
        document.getElementById('confirm-nights').innerText = `${res.nights} Night${res.nights > 1 ? 's' : ''}`;

        const subtotal = res.rate * res.nights;
        const total = subtotal * 1.10;
        document.getElementById('confirm-total').innerText = this.formatVND(total);

        // Keep active ID for invoice redirect
        this.activeReservationId = res.id;
    }

    // Invoice button on confirmation view
    viewInvoiceFromConfirmation() {
        this.navigateTo('page10', this.activeReservationId);
    }


    // ==========================================================================
    // RECEPTION STAFF DASHBOARD CONTROLLERS (PAGES 6 - 11)
    // ==========================================================================

    // Render Page 6 (Dashboard stats and reservations table)
    renderReceptionDashboard() {
        // Compute statistics
        let availableCount = 0;
        let occupiedCount = 0;
        let reservedCount = 0;
        let cleaningCount = 0;

        this.db.rooms.forEach(r => {
            if (r.status === 'Available') availableCount++;
            else if (r.status === 'Occupied') occupiedCount++;
            else if (r.status === 'Reserved') reservedCount++;
            else if (r.status === 'Cleaning') cleaningCount++;
        });

        // Today's check-ins: Confirmed bookings with checkin date equal to today (2026-06-16)
        let todaysCheckins = 0;
        this.db.reservations.forEach(res => {
            if (res.checkin === '2026-06-16' && res.status === 'Confirmed') {
                todaysCheckins++;
            }
        });

        document.getElementById('stat-available').innerText = availableCount;
        document.getElementById('stat-occupied').innerText = occupiedCount;
        document.getElementById('stat-reserved').innerText = reservedCount;
        document.getElementById('stat-checkins').innerText = todaysCheckins;

        // Render Recent Reservations Table (5 rows)
        const tbody = document.getElementById('recent-reservations-tbody');
        tbody.innerHTML = '';

        // Sort reservations to show active ones first, limit 5
        const sortedReservations = [...this.db.reservations]
            .filter(r => r.status !== 'Checked Out')
            .slice(-5)
            .reverse();

        sortedReservations.forEach(res => {
            const guest = this.db.guests.find(g => g.id === res.guestId);
            const room = this.db.rooms.find(r => r.id === res.roomId);
            
            let badgeClass = 'badge-reserved';
            if (res.status === 'Checked In') badgeClass = 'badge-occupied';
            if (res.status === 'Pending') badgeClass = 'badge-cleaning';

            const nameStr = guest ? guest.name : 'Unknown Guest';
            const roomNumberStr = room ? `Room ${room.number}` : 'Unassigned';

            const rowHTML = `
                <tr>
                    <td style="font-weight: 600;">${res.id}</td>
                    <td>${nameStr}</td>
                    <td>${roomNumberStr}</td>
                    <td>${this.formatDateClean(res.checkin)}</td>
                    <td>${this.formatDateClean(res.checkout)}</td>
                    <td><span class="badge ${badgeClass}">${res.status}</span></td>
                    <td class="table-action-links">
                        ${res.status === 'Confirmed' ? `<span class="table-action-link" onclick="app.checkInFromDashboard('${res.id}')">Check In</span>` : ''}
                        ${res.status === 'Checked In' ? `<span class="table-action-link" onclick="app.addServicesFromDashboard('${res.id}')">Services</span>` : ''}
                        ${res.status === 'Checked In' ? `<span class="table-action-link" onclick="app.checkOutFromDashboard('${res.id}')">Check Out</span>` : ''}
                        <span class="table-action-link" onclick="app.viewInvoiceFromDashboard('${res.id}')">Bill</span>
                    </td>
                </tr>
            `;
            tbody.innerHTML += rowHTML;
        });
    }

    // Check in event from dashboard
    checkInFromDashboard(resId) {
        const res = this.db.reservations.find(r => r.id === resId);
        if (res) {
            res.status = 'Checked In';
            
            // Set room matrix status to Occupied
            const room = this.db.rooms.find(r => r.id === res.roomId);
            if (room) {
                room.status = 'Occupied';
                room.guestId = res.guestId;
                room.resId = res.id;
            }

            this.saveDatabase();
            this.renderReceptionDashboard();
            alert(`Guest checked into Room ${room ? room.number : ''} successfully!`);
        }
    }

    // Redirect to service page
    addServicesFromDashboard(resId) {
        this.navigateTo('page9', resId);
    }

    // Redirect to check out invoice
    checkOutFromDashboard(resId) {
        this.navigateTo('page10', resId);
    }

    // Redirect to invoice page
    viewInvoiceFromDashboard(resId) {
        this.navigateTo('page10', resId);
    }

    // Open add services quick dropdown selector
    openQuickServicePanel() {
        const checkedInReservations = this.db.reservations.filter(r => r.status === 'Checked In');
        
        if (checkedInReservations.length === 0) {
            alert("There are no currently Checked-In guests in the hotel to add services to.");
            return;
        }

        const dropdown = document.getElementById('quick-modal-guest-dropdown');
        dropdown.innerHTML = '';

        checkedInReservations.forEach(res => {
            const guest = this.db.guests.find(g => g.id === res.guestId);
            const room = this.db.rooms.find(r => r.id === res.roomId);
            const opt = document.createElement('option');
            opt.value = res.id;
            opt.innerText = `Room ${room ? room.number : ''} - ${guest ? guest.name : ''}`;
            dropdown.appendChild(opt);
        });

        document.getElementById('quick-modal-title').innerText = "Select Active Guest";
        document.getElementById('quick-modal-confirm-btn').onclick = () => {
            const selectedResId = dropdown.value;
            app.closeModal();
            app.navigateTo('page9', selectedResId);
        };

        document.getElementById('modal-backdrop').style.display = 'block';
        document.getElementById('quick-select-modal').style.display = 'block';
    }

    // Open invoice lookup dropdown
    openInvoiceList() {
        const activeRes = this.db.reservations.filter(r => r.status !== 'Checked Out');

        if (activeRes.length === 0) {
            alert("No active stays found.");
            return;
        }

        const dropdown = document.getElementById('quick-modal-guest-dropdown');
        dropdown.innerHTML = '';

        activeRes.forEach(res => {
            const guest = this.db.guests.find(g => g.id === res.guestId);
            const room = this.db.rooms.find(r => r.id === res.roomId);
            const opt = document.createElement('option');
            opt.value = res.id;
            opt.innerText = `Room ${room ? room.number : ''} - ${guest ? guest.name : ''} (${res.status})`;
            dropdown.appendChild(opt);
        });

        document.getElementById('quick-modal-title').innerText = "Select Invoice Bill";
        document.getElementById('quick-modal-confirm-btn').onclick = () => {
            const selectedResId = dropdown.value;
            app.closeModal();
            app.navigateTo('page10', selectedResId);
        };

        document.getElementById('modal-backdrop').style.display = 'block';
        document.getElementById('quick-select-modal').style.display = 'block';
    }

    // Modal Close
    closeModal() {
        document.getElementById('modal-backdrop').style.display = 'none';
        document.getElementById('quick-select-modal').style.display = 'none';
        document.getElementById('walkin-booking-modal').style.display = 'none';
    }

    // Open walkthrough modal helper to create a walk-in guest reservation
    openAddReservationModal() {
        const availableRooms = this.db.rooms.filter(r => r.status === 'Available');
        
        if (availableRooms.length === 0) {
            alert("Sorry, all 12 rooms are currently occupied or reserved.");
            return;
        }

        const select = document.getElementById('walkin-room');
        select.innerHTML = '';
        availableRooms.forEach(r => {
            const typeStr = r.type === 'Standard' ? 'Standard (550k)' : r.type === 'Deluxe' ? 'Deluxe (780k)' : 'Family (1,100k)';
            const opt = document.createElement('option');
            opt.value = r.id;
            opt.innerText = `Room ${r.number} - ${typeStr}`;
            select.appendChild(opt);
        });

        // Set date inputs to today and tomorrow
        const checkin = document.getElementById('search-checkin').value;
        const checkout = document.getElementById('search-checkout').value;
        
        document.getElementById('walkin-checkin').value = checkin;
        document.getElementById('walkin-checkout').value = checkout;

        // Reset details
        document.getElementById('walkin-name').value = '';
        document.getElementById('walkin-phone').value = '';
        document.getElementById('walkin-passport').value = '';

        document.getElementById('modal-backdrop').style.display = 'block';
        document.getElementById('walkin-booking-modal').style.display = 'block';
    }

    // Process walkin submit
    saveWalkinBooking() {
        const roomId = document.getElementById('walkin-room').value;
        const checkin = document.getElementById('walkin-checkin').value;
        const checkout = document.getElementById('walkin-checkout').value;
        const name = document.getElementById('walkin-name').value.trim();
        const phone = document.getElementById('walkin-phone').value.trim();
        const passport = document.getElementById('walkin-passport').value.trim();
        const initialStatus = document.getElementById('walkin-status').value;

        if (!name || !phone || !passport) {
            alert("Please fill in all guest information details.");
            return;
        }

        if (new Date(checkout) <= new Date(checkin)) {
            alert("Check-out date must be after check-in date.");
            return;
        }

        const room = this.db.rooms.find(r => r.id === roomId);
        const nights = this.calculateNightsCount(checkin, checkout);

        // Generate guest
        const guestId = 'G' + String(this.db.guests.length + 1).padStart(3, '0');
        const newGuest = { id: guestId, name, phone, email: `${guestId.toLowerCase()}@hotel.walkin`, passport, notes: 'Walk-in booking' };
        this.db.guests.push(newGuest);

        // Generate reservation
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const resId = `NBH-2026-${randomNum}`;
        const newRes = {
            id: resId,
            guestId,
            roomType: room.type,
            roomId: room.id,
            checkin,
            checkout,
            nights,
            rate: room.rate,
            status: initialStatus,
            services: {
                breakfast: 0,
                motorbike: 0,
                musicbox: 0,
                pool: 0,
                minibar: 0,
                laundry: 0,
                extrabed: 0,
                latecheckout: 0
            }
        };
        this.db.reservations.push(newRes);

        // Update Room State
        room.status = initialStatus === 'Checked In' ? 'Occupied' : 'Reserved';
        room.guestId = guestId;
        room.resId = resId;

        this.saveDatabase();
        this.closeModal();
        this.renderReceptionDashboard();
        alert(`Walk-In Stay created successfully for Room ${room.number}!`);
    }

    // ==========================================================================
    // PAGE 7: ROOM MATRIX CONTROLLERS
    // ==========================================================================

    // Render Page 7 visual matrix board
    renderRoomMatrix() {
        const floor1Grid = document.getElementById('floor-1-grid');
        const floor2Grid = document.getElementById('floor-2-grid');
        const floor3Grid = document.getElementById('floor-3-grid');

        floor1Grid.innerHTML = '';
        floor2Grid.innerHTML = '';
        floor3Grid.innerHTML = '';

        // Counts
        let counts = { Available: 0, Occupied: 0, Reserved: 0, Cleaning: 0 };

        this.db.rooms.forEach(r => {
            counts[r.status]++;
            
            const guest = r.guestId ? this.db.guests.find(g => g.id === r.guestId) : null;
            const res = r.resId ? this.db.reservations.find(re => re.id === r.resId) : null;

            let badgeText = r.status;
            if (r.status === 'Available') badgeText = 'Available';
            if (r.status === 'Occupied') badgeText = 'Checked In';
            if (r.status === 'Reserved') badgeText = 'Reserved';
            if (r.status === 'Cleaning') badgeText = 'Cleaning';

            const typeLabel = r.type === 'Standard' ? 'Std' : r.type === 'Deluxe' ? 'Dlx' : 'Fam';

            const cellHTML = `
                <div class="matrix-room-cell ${r.status.toLowerCase()}" onclick="app.openRoomDrawer('${r.id}')">
                    <div class="cell-header">
                        <h4>Room ${r.number}</h4>
                        <span class="cell-type">${typeLabel}</span>
                    </div>
                    ${guest ? `<div class="cell-guest">${guest.name}</div>` : ''}
                    ${res ? `<div class="cell-dates">${res.checkin} → ${res.checkout}</div>` : `<div class="cell-guest" style="color: var(--text-muted); font-weight:normal; font-style:italic;">${badgeText}</div>`}
                </div>
            `;

            if (r.floor === 1) floor1Grid.innerHTML += cellHTML;
            else if (r.floor === 2) floor2Grid.innerHTML += cellHTML;
            else if (r.floor === 3) floor3Grid.innerHTML += cellHTML;
        });

        // Set summary count badges
        document.getElementById('matrix-count-available').innerText = counts.Available;
        document.getElementById('matrix-count-occupied').innerText = counts.Occupied;
        document.getElementById('matrix-count-reserved').innerText = counts.Reserved;
        document.getElementById('matrix-count-cleaning').innerText = counts.Cleaning;
    }

    // Open Room Matrix detail sidebar drawer
    openRoomDrawer(roomId) {
        const room = this.db.rooms.find(r => r.id === roomId);
        if (!room) return;

        this.activeRoomId = roomId;

        document.getElementById('drawer-room-title').innerText = `Room ${room.number}`;
        document.getElementById('drawer-room-type').innerText = room.type === 'Standard' ? 'Standard Cozy Room' : room.type === 'Deluxe' ? 'Deluxe Mountain View Room' : 'Spacious Family Retreat';
        
        // Render room status badge
        const badgeContainer = document.getElementById('drawer-room-status-badge');
        let badgeClass = 'badge-available';
        if (room.status === 'Occupied') badgeClass = 'badge-occupied';
        if (room.status === 'Reserved') badgeClass = 'badge-reserved';
        if (room.status === 'Cleaning') badgeClass = 'badge-cleaning';
        badgeContainer.innerHTML = `<span class="badge ${badgeClass}">${room.status}</span>`;

        // Render guest section
        const guestSection = document.getElementById('drawer-room-guest-info');
        const footerActions = document.getElementById('drawer-matrix-actions');
        
        footerActions.innerHTML = ''; // Reset buttons

        if (room.status === 'Occupied' || room.status === 'Reserved') {
            guestSection.style.display = 'block';
            
            const guest = this.db.guests.find(g => g.id === room.guestId);
            const res = this.db.reservations.find(re => re.id === room.resId);

            document.getElementById('drawer-guest-name').innerText = guest ? guest.name : 'Unknown';
            document.getElementById('drawer-guest-contact').innerText = guest ? `Phone: ${guest.phone} | Email: ${guest.email}` : '';
            document.getElementById('drawer-res-id').innerText = room.resId || 'N/A';
            
            if (res) {
                document.getElementById('drawer-stay-dates').innerText = `${res.checkin} → ${res.checkout}`;
                document.getElementById('drawer-stay-nights').innerText = `${res.nights} Night${res.nights > 1 ? 's' : ''}`;
            }

            // Status action buttons
            if (room.status === 'Reserved') {
                footerActions.innerHTML += `<button onclick="app.checkInFromDrawer('${room.id}')" class="btn btn-primary btn-full">Check Guest In</button>`;
            } else if (room.status === 'Occupied') {
                footerActions.innerHTML += `<button onclick="app.addServicesFromDrawer('${room.resId}')" class="btn btn-accent btn-full">Add Services</button>`;
                footerActions.innerHTML += `<button onclick="app.checkOutFromDrawer('${room.resId}')" class="btn btn-primary btn-full">Checkout / Invoice</button>`;
            }
        } else {
            guestSection.style.display = 'none';

            if (room.status === 'Cleaning') {
                footerActions.innerHTML += `<button onclick="app.changeRoomStatus('${room.id}', 'Available')" class="btn btn-primary btn-full">Mark as Available (Ready)</button>`;
            } else if (room.status === 'Available') {
                footerActions.innerHTML += `<button onclick="app.changeRoomStatus('${room.id}', 'Cleaning')" class="btn btn-outline btn-full">Mark as Cleaning</button>`;
            }
        }

        // Open drawer visual sliding animation
        document.getElementById('drawer-backdrop').classList.add('open');
        document.getElementById('room-matrix-drawer').classList.add('open');
    }

    // Close any sliding drawers
    closeDrawer() {
        document.getElementById('drawer-backdrop').classList.remove('open');
        document.getElementById('room-matrix-drawer').classList.remove('open');
        document.getElementById('guest-profile-drawer').classList.remove('open');
        
        this.activeRoomId = null;
        this.activeGuestId = null;
    }

    // Toggle Room Status directly from matrix details
    changeRoomStatus(roomId, newStatus) {
        const room = this.db.rooms.find(r => r.id === roomId);
        if (room) {
            room.status = newStatus;
            
            // Clean up guest refs if moving to available or cleaning
            if (['Available', 'Cleaning'].includes(newStatus)) {
                room.guestId = null;
                room.resId = null;
            }

            this.saveDatabase();
            this.closeDrawer();
            this.renderRoomMatrix();
        }
    }

    // Check in event from sidebar drawer
    checkInFromDrawer(roomId) {
        const room = this.db.rooms.find(r => r.id === roomId);
        if (room && room.resId) {
            const res = this.db.reservations.find(re => re.id === room.resId);
            if (res) {
                res.status = 'Checked In';
                room.status = 'Occupied';
                this.saveDatabase();
                this.closeDrawer();
                this.renderRoomMatrix();
                alert(`Checked in guest for Room ${room.number}!`);
            }
        }
    }

    // Go to add services from matrix drawer
    addServicesFromDrawer(resId) {
        this.closeDrawer();
        this.navigateTo('page9', resId);
    }

    // Check out event from matrix drawer (directs to Page 10 Invoice)
    checkOutFromDrawer(resId) {
        this.closeDrawer();
        this.navigateTo('page10', resId);
    }

    // ==========================================================================
    // PAGE 8: GUEST DIRECTORY CONTROLLERS
    // ==========================================================================

    // Renders active guest lists (Page 8)
    renderGuestsTable() {
        const tbody = document.getElementById('guests-list-tbody');
        tbody.innerHTML = '';

        const searchQuery = document.getElementById('guest-search-input').value.toLowerCase().trim();

        this.db.guests.forEach(guest => {
            // Find active stay details
            const activeRes = this.db.reservations.find(r => r.guestId === guest.id && r.status !== 'Checked Out');
            const room = activeRes ? this.db.rooms.find(r => r.id === activeRes.roomId) : null;
            
            const stayText = room ? `Room ${room.number}` : 'No active stay';
            const checkinText = activeRes ? activeRes.checkin : '-';
            const checkoutText = activeRes ? activeRes.checkout : '-';
            const statusLabel = activeRes ? activeRes.status : 'Previous Guest';

            let badgeClass = 'badge-cleaning'; // Gray fallback
            if (activeRes?.status === 'Checked In') badgeClass = 'badge-occupied';
            if (activeRes?.status === 'Confirmed') badgeClass = 'badge-reserved';

            // Filter logic
            const matchName = guest.name.toLowerCase().includes(searchQuery);
            const matchPhone = guest.phone.includes(searchQuery);
            const matchRes = activeRes ? activeRes.id.toLowerCase().includes(searchQuery) : false;

            if (searchQuery === '' || matchName || matchPhone || matchRes) {
                const trHTML = `
                    <tr onclick="app.openGuestProfile('${guest.id}')" style="cursor: pointer;">
                        <td style="font-weight: 600;">${guest.name}</td>
                        <td>${guest.phone}</td>
                        <td style="font-weight: 600; color: var(--primary);">${stayText}</td>
                        <td>${this.formatDateClean(checkinText)}</td>
                        <td>${this.formatDateClean(checkoutText)}</td>
                        <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
                        <td><span class="table-action-link">Open Profile</span></td>
                    </tr>
                `;
                tbody.innerHTML += trHTML;
            }
        });
    }

    // guest search input trigger
    filterGuestsTable() {
        this.renderGuestsTable();
    }

    // Open guest detail sliding side drawer profile
    openGuestProfile(guestId) {
        const guest = this.db.guests.find(g => g.id === guestId);
        if (!guest) return;

        this.activeGuestId = guestId;

        document.getElementById('guest-prof-name').innerText = guest.name;
        document.getElementById('guest-prof-phone').innerText = `Phone: ${guest.phone}`;
        document.getElementById('guest-prof-email').innerText = `Email: ${guest.email}`;
        document.getElementById('guest-prof-passport').innerText = `Passport/ID: ${guest.passport}`;
        document.getElementById('guest-prof-notes').value = guest.notes || '';

        // Active stay logic
        const activeRes = this.db.reservations.find(r => r.guestId === guest.id && r.status !== 'Checked Out');
        const activeSec = document.getElementById('guest-prof-active-details');
        const footerActions = document.getElementById('guest-prof-footer-actions');

        footerActions.innerHTML = '';

        if (activeRes) {
            const room = this.db.rooms.find(r => r.id === activeRes.roomId);
            const rTypeStr = room?.type === 'Standard' ? 'Standard Cozy Room' : room?.type === 'Deluxe' ? 'Deluxe Mountain View' : 'Spacious Family Retreat';
            
            let badgeClass = 'badge-reserved';
            if (activeRes.status === 'Checked In') badgeClass = 'badge-occupied';

            activeSec.innerHTML = `
                <p>Room ${room?.number || ''} (${rTypeStr})</p>
                <span class="val-label">${this.formatDateClean(activeRes.checkin)} - ${this.formatDateClean(activeRes.checkout)} (${activeRes.nights} Nights)</span>
                <span class="badge ${badgeClass}" style="margin-top: 8px;">${activeRes.status}</span>
            `;

            // Setup buttons
            if (activeRes.status === 'Checked In') {
                footerActions.innerHTML += `<button onclick="app.addServicesFromGuestProfile('${activeRes.id}')" class="btn btn-accent btn-full">Add Service</button>`;
                footerActions.innerHTML += `<button onclick="app.viewInvoiceFromGuestProfile('${activeRes.id}')" class="btn btn-primary btn-full">View Invoice</button>`;
            } else if (activeRes.status === 'Confirmed') {
                footerActions.innerHTML += `<button onclick="app.checkInFromGuestProfile('${activeRes.id}')" class="btn btn-primary btn-full">Check Guest In</button>`;
            }
        } else {
            activeSec.innerHTML = `<p style="font-style: italic; color: var(--text-muted);">No active stay at the hotel.</p>`;
        }

        // Render stay history
        const historyList = document.getElementById('guest-prof-history');
        historyList.innerHTML = '';

        const pastRes = this.db.reservations.filter(r => r.guestId === guest.id && r.status === 'Checked Out');
        
        if (pastRes.length === 0) {
            historyList.innerHTML = `<p style="font-size:12px; color: var(--text-muted); font-style:italic;">No past stay history found.</p>`;
        } else {
            pastRes.forEach(r => {
                const room = this.db.rooms.find(ro => ro.id === r.roomId);
                const roomNum = room ? room.number : '';
                
                // Calculate past reservation cost
                const roomCost = r.rate * r.nights;
                let servicesCost = 0;
                for (const key in r.services) {
                    servicesCost += r.services[key] * (this.db.serviceRates[key] || 0);
                }
                const total = (roomCost + servicesCost) * 1.10;

                const histHTML = `
                    <div class="stay-history-item">
                        <div class="stay-header">
                            <span>Room ${roomNum} (${r.roomType})</span>
                            <span style="color: var(--text-muted);">${this.formatDateClean(r.checkin)}</span>
                        </div>
                        <p>${r.nights} Nights · Total: ${this.formatVND(total)} (Paid)</p>
                    </div>
                `;
                historyList.innerHTML += histHTML;
            });
        }

        // Open sliding drawer
        document.getElementById('drawer-backdrop').classList.add('open');
        document.getElementById('guest-profile-drawer').classList.add('open');
    }

    // Save profile preferences notes
    saveGuestNotes() {
        const guestId = this.activeGuestId;
        const notesValue = document.getElementById('guest-prof-notes').value.trim();
        
        const guest = this.db.guests.find(g => g.id === guestId);
        if (guest) {
            guest.notes = notesValue;
            this.saveDatabase();
            alert("Guest notes saved successfully!");
        }
    }

    // guest actions links redirects
    addServicesFromGuestProfile(resId) {
        this.closeDrawer();
        this.navigateTo('page9', resId);
    }

    viewInvoiceFromGuestProfile(resId) {
        this.closeDrawer();
        this.navigateTo('page10', resId);
    }

    checkInFromGuestProfile(resId) {
        const res = this.db.reservations.find(r => r.id === resId);
        if (res) {
            res.status = 'Checked In';
            const room = this.db.rooms.find(r => r.id === res.roomId);
            if (room) {
                room.status = 'Occupied';
                room.guestId = res.guestId;
                room.resId = res.id;
            }
            this.saveDatabase();
            this.closeDrawer();
            this.renderGuestsTable();
            alert("Guest checked in successfully!");
        }
    }


    // ==========================================================================
    // PAGE 9: SERVICE MANAGEMENT CONTROLLERS
    // ==========================================================================

    // Render Page 9 Service Manager
    renderServiceManager(resId) {
        const res = this.db.reservations.find(r => r.id === resId);
        if (!res) return;

        this.activeReservationId = resId;

        const guest = this.db.guests.find(g => g.id === res.guestId);
        const room = this.db.rooms.find(r => r.id === res.roomId);

        // Update Title details
        document.getElementById('service-page-heading').innerText = `Add Services · Room ${room ? room.number : ''} · ${guest ? guest.name : 'Unknown Guest'}`;

        // Reset inputs from DB reservation values
        const serviceKeys = ['breakfast', 'motorbike', 'musicbox', 'pool', 'minibar', 'laundry', 'extrabed', 'latecheckout'];
        
        serviceKeys.forEach(key => {
            const qty = res.services[key] || 0;
            document.getElementById(`qty-${key}`).innerText = qty;
        });

        // Trigger item lists summary render
        this.updateServicesSummaryList();
    }

    // Handles +/- buttons on service view
    updateServiceQty(key, change) {
        const res = this.db.reservations.find(r => r.id === this.activeReservationId);
        if (!res) return;

        let currentQty = res.services[key] || 0;
        currentQty = Math.max(0, currentQty + change);
        
        res.services[key] = currentQty;
        document.getElementById(`qty-${key}`).innerText = currentQty;

        // Render summary totals update
        this.updateServicesSummaryList();
    }

    // Dynamically calculate subtotals on sidebar (Page 9)
    updateServicesSummaryList() {
        const res = this.db.reservations.find(r => r.id === this.activeReservationId);
        if (!res) return;

        const container = document.getElementById('added-services-tbody');
        container.innerHTML = '';

        const keys = [
            { key: 'breakfast', label: 'Breakfast (Extra)', unit: 'person' },
            { key: 'motorbike', label: 'Motorbike Rental', unit: 'day' },
            { key: 'musicbox', label: 'Music Box Room', unit: 'hour' },
            { key: 'pool', label: 'Rooftop Pool Access', unit: 'person' },
            { key: 'minibar', label: 'Minibar Restock', unit: 'restock' },
            { key: 'laundry', label: 'Laundry Service', unit: 'piece' },
            { key: 'extrabed', label: 'Extra Bed Added', unit: 'night' },
            { key: 'latecheckout', label: 'Late Checkout (+2h)', unit: 'fee' }
        ];

        let grandServicesTotal = 0;
        let count = 0;

        keys.forEach(item => {
            const qty = res.services[item.key] || 0;
            if (qty > 0) {
                count++;
                const rate = this.db.serviceRates[item.key];
                const total = rate * qty;
                grandServicesTotal += total;

                const itemHTML = `
                    <div class="added-service-item">
                        <div>
                            <div class="title">${item.label}</div>
                            <div class="sub">${qty} × ${this.formatVND(rate)} / ${item.unit}</div>
                        </div>
                        <div class="added-service-price">${this.formatVND(total)}</div>
                    </div>
                `;
                container.innerHTML += itemHTML;
            }
        });

        if (count === 0) {
            container.innerHTML = `<p class="empty-services-text">No extra services selected yet.</p>`;
        }

        document.getElementById('services-summary-total').innerText = this.formatVND(grandServicesTotal);
    }

    // Save changes to localStorage and go to invoice
    saveServices() {
        this.saveDatabase();
        this.navigateTo('page10', this.activeReservationId);
    }


    // ==========================================================================
    // PAGE 10 & 11: BILLING & CHECKOUT CONTROLLERS
    // ==========================================================================

    // Render Invoice paper sheet (Page 10)
    renderInvoice(resId) {
        const res = this.db.reservations.find(r => r.id === resId);
        if (!res) return;

        this.activeReservationId = resId;

        const guest = this.db.guests.find(g => g.id === res.guestId);
        const room = this.db.rooms.find(r => r.id === res.roomId);

        // Render ID and Dates
        // Invoice number format e.g. INV-2026-XXXX
        const cleanInvNum = res.id.replace('NBH', 'INV');
        document.getElementById('inv-id-display').innerText = cleanInvNum;
        document.getElementById('invoice-payment-ref').innerText = cleanInvNum;
        document.getElementById('inv-date-display').innerText = this.formatDateClean('2026-06-16'); // Today

        // Guest info
        document.getElementById('inv-guest-name').innerText = guest ? guest.name : 'Unknown Guest';
        document.getElementById('inv-guest-phone').innerText = guest ? guest.phone : '-';
        document.getElementById('inv-guest-email').innerText = guest ? guest.email : '-';
        document.getElementById('inv-guest-passport').innerText = guest ? guest.passport : '-';

        // Stay Summary info
        document.getElementById('inv-res-id').innerText = res.id;
        document.getElementById('inv-room-number').innerText = room ? `Room ${room.number}` : '-';
        document.getElementById('inv-room-type').innerText = res.roomType === 'Standard' ? 'Standard Cozy Room' : res.roomType === 'Deluxe' ? 'Deluxe Mountain View' : 'Spacious Family Retreat';
        document.getElementById('inv-nights-count').innerText = `${res.nights} Night${res.nights > 1 ? 's' : ''}`;
        document.getElementById('inv-dates-range').innerText = `${this.formatDateClean(res.checkin)} - ${this.formatDateClean(res.checkout)}`;

        // Invoice table items rendering
        const tbody = document.getElementById('invoice-items-tbody');
        tbody.innerHTML = '';

        // Add Room item
        const roomChargeTotal = res.rate * res.nights;
        const roomTypeName = res.roomType === 'Standard' ? 'Standard Cozy Room' : res.roomType === 'Deluxe' ? 'Deluxe Mountain View' : 'Spacious Family Retreat';
        let subtotalAccumulator = roomChargeTotal;

        tbody.innerHTML += `
            <tr>
                <td><strong>Accommodation Room Charge</strong><br><span style="font-size:12px; color: var(--text-muted);">${roomTypeName}</span></td>
                <td class="num">${this.formatVND(res.rate)}</td>
                <td style="text-align:center;">${res.nights}</td>
                <td class="num">${this.formatVND(roomChargeTotal)}</td>
            </tr>
        `;

        // Services mapping list
        const serviceMap = [
            { key: 'breakfast', label: 'Breakfast (Extra)', rate: this.db.serviceRates.breakfast },
            { key: 'motorbike', label: 'Motorbike Rental', rate: this.db.serviceRates.motorbike },
            { key: 'musicbox', label: 'Music Box Room', rate: this.db.serviceRates.musicbox },
            { key: 'pool', label: 'Rooftop Pool Access', rate: this.db.serviceRates.pool },
            { key: 'minibar', label: 'Minibar Restock', rate: this.db.serviceRates.minibar },
            { key: 'laundry', label: 'Laundry Service', rate: this.db.serviceRates.laundry },
            { key: 'extrabed', label: 'Extra Bed Added', rate: this.db.serviceRates.extrabed },
            { key: 'latecheckout', label: 'Late Checkout (+2h)', rate: this.db.serviceRates.latecheckout }
        ];

        serviceMap.forEach(item => {
            const qty = res.services[item.key] || 0;
            if (qty > 0) {
                const total = item.rate * qty;
                subtotalAccumulator += total;
                tbody.innerHTML += `
                    <tr>
                        <td><strong>${item.label}</strong><br><span style="font-size:12px; color: var(--text-muted);">Extra hotel service addition</span></td>
                        <td class="num">${this.formatVND(item.rate)}</td>
                        <td style="text-align:center;">${qty}</td>
                        <td class="num">${this.formatVND(total)}</td>
                    </tr>
                `;
            }
        });

        // Totals calculations
        const taxTotal = subtotalAccumulator * 0.10;
        const grandTotalDue = subtotalAccumulator + taxTotal;

        document.getElementById('invoice-subtotal').innerText = this.formatVND(subtotalAccumulator);
        document.getElementById('invoice-tax').innerText = this.formatVND(taxTotal);
        document.getElementById('invoice-total-due').innerText = this.formatVND(grandTotalDue);

        // Handle Check-Out Button toggle depending on current checkout state
        const btnCheckout = document.getElementById('btn-complete-checkout');
        if (res.status === 'Checked Out') {
            btnCheckout.disabled = true;
            btnCheckout.innerText = "Checked Out (Settled)";
            btnCheckout.style.opacity = '0.5';
            btnCheckout.style.cursor = 'not-allowed';
        } else {
            btnCheckout.disabled = false;
            btnCheckout.innerText = "Complete Check-Out";
            btnCheckout.style.opacity = '1';
            btnCheckout.style.cursor = 'pointer';
        }
    }

    // Go back depending on staff context
    navigateBackFromInvoice() {
        // Find if guest profile or matrix is parent
        this.navigateTo('page6');
    }

    // Process payment, checkout room and update matrix status to cleaning
    completeCheckOut() {
        const res = this.db.reservations.find(r => r.id === this.activeReservationId);
        if (!res) return;

        // Confirm
        const confirmCheck = confirm(`Are you sure you want to complete check-out for guest: ${this.db.guests.find(g => g.id === res.guestId).name}? This will settle the payment.`);
        if (!confirmCheck) return;

        res.status = 'Checked Out';

        // Update Room State to Cleaning
        const room = this.db.rooms.find(r => r.id === res.roomId);
        if (room) {
            room.status = 'Cleaning';
            room.guestId = null;
            room.resId = null;
        }

        this.saveDatabase();

        // Redirect to success complete screen (Page 11)
        this.navigateTo('page11', res);
    }

    // Render complete screen details (Page 11)
    renderCheckoutComplete(res) {
        if (!res) return;

        const guest = this.db.guests.find(g => g.id === res.guestId);
        const room = this.db.rooms.find(r => r.id === res.roomId);

        document.getElementById('checkout-guest-name').innerText = guest ? guest.name : '';
        document.getElementById('checkout-room-info').innerText = room ? `Room ${room.number} · ${room.type === 'Standard' ? 'Standard Cozy' : room.type === 'Deluxe' ? 'Deluxe Mountain View' : 'Family Retreat'}` : '';
        document.getElementById('checkout-checkin').innerText = this.formatDateClean(res.checkin);
        document.getElementById('checkout-checkout').innerText = this.formatDateClean(res.checkout);

        // Recalculate cost
        const roomCharge = res.rate * res.nights;
        let servicesCharge = 0;
        for (const key in res.services) {
            servicesCharge += res.services[key] * (this.db.serviceRates[key] || 0);
        }
        const total = (roomCharge + servicesCharge) * 1.10;
        document.getElementById('checkout-total-paid').innerText = this.formatVND(total);
    }
}

// Instantiate global app instance
const app = new NinhBinhHideawayApp();
window.app = app;
