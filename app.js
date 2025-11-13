// ---------------------- LocalStorage Helpers ----------------------
function lsGet(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    return fallback;
  }
}

function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------------------- Default Data ----------------------
const DEFAULT_PACKAGES = [
  { id: 1, title: 'Paris', price: 999, days: 5, image: 'image/paris.avif' },
  { id: 2, title: 'Maldives', price: 799, days: 4, image: 'image/maldives.avif' },
  { id: 3, title: 'Goa', price: 1099, days: 3, image: 'image/goa.avif' },
  { id: 4, title: 'Tokyo', price: 1200, days: 6, image: 'image/tokyo.avif' },
  { id: 5, title: 'Bali', price: 850, days: 4, image: 'image/bali.avif' },
  { id: 6, title: 'London', price: 950, days: 5, image: 'image/london.avif' },
  { id: 7, title: 'Rome', price: 990, days: 4, image: 'image/rome.avif' },
  { id: 8, title: 'Sydney', price: 1300, days: 6, image: 'image/sydney.avif' },
  { id: 9, title: 'Dubai', price: 1400, days: 5, image: 'image/dubai.avif' },
  { id: 10, title: 'Lal Kila', price: 1359, days: 6, image: 'image/lal.avif' },
  { id: 11, title: 'Taj Mahal', price: 1799, days: 5, image: 'image/taj.avif' },
  { id: 12, title: 'Bara Imambara', price: 1190, days: 4, image: 'image/bara.jpg' }
];

// Initialize default data
lsSet('packages', DEFAULT_PACKAGES);
if (!lsGet('users', null)) lsSet('users', [{ id: 1, name: 'Admin', email: 'admin@wander.com', password: 'arun123', role: 'admin' }]);
if (!lsGet('bookings', null)) lsSet('bookings', []);

const views = ['home', 'destinations', 'packages', 'package-details', 'payment', 'signup', 'login', 'bookings', 'travelvan', 'admin'];

// ---------------------- View Switching ----------------------
function showView(name) {
  views.forEach(v => {
    const el = document.getElementById('view-' + v);
    if (el) el.classList.toggle('hidden', v !== name);
  });

  document.querySelectorAll('.navlink').forEach(a => {
    a.style.opacity = a.dataset.view === name ? '1' : '0.85';
  });

  updateUserUI();

  if (name === 'home') renderTopDest();
  else if (name === 'destinations') renderDest();
  else if (name === 'packages') renderPacks();
  else if (name === 'bookings') renderBookings();
  else if (name === 'admin') renderAdmin();
}

document.querySelectorAll('.navlink').forEach(a =>
  a.addEventListener('click', e => { e.preventDefault(); showView(a.dataset.view); })
);

// ---------------------- Auth ----------------------
function signup() {
  const name = su_name.value.trim();
  const email = su_email.value.trim().toLowerCase();
  const pass = su_password.value;
  const role = su_role.value;

  if (!name || !email || !pass) return signupMsg.textContent = "Fill all fields";

  let users = lsGet('users', []);
  if (users.some(u => u.email === email)) return signupMsg.textContent = "Email exists";

  users.push({ id: Date.now(), name, email, password: pass, role });
  lsSet('users', users);

  signupMsg.textContent = "Account created ✅";
  setTimeout(() => showView('login'), 800);
}

function login() {
  loginMsg.textContent = "";

  const email = li_email.value.trim().toLowerCase();
  const pass = li_password.value.trim();

  if (!email || !pass) return loginMsg.textContent = "Enter email & password";

  const users = lsGet('users', []);
  const u = users.find(x => x.email === email && x.password === pass);

  if (!u) return loginMsg.textContent = "Invalid email or password";

  lsSet('currentUser', u);
  loginMsg.textContent = "Login successful";

  setTimeout(() => { showView('home'); updateUserUI(); }, 600);
}

function logout() {
  localStorage.removeItem('currentUser');
  updateUserUI();
  showView('home');
}

function getUser() {
  return lsGet('currentUser', null);
}

function updateUserUI() {
  const u = getUser();
  userInfo.innerHTML = u
    ? `<strong>${u.name}</strong> (${u.role}) — <a href='#' style='color:#fff;text-decoration:underline;margin-left:8px' onclick='logout()'>Logout</a>`
    : `Not signed in — <a href='#' style='color:#fff;text-decoration:underline;margin-left:8px' onclick="showView('login')">Login</a>`;
}

// ---------------------- Home ----------------------
function renderTopDest() {
  const packages = lsGet('packages', []);
  const topThree = packages.slice(0, 3);
  topDestinations.innerHTML = topThree.map(p => `
    <li>${p.title} — <span class='muted'>${p.price}</span></li>
  `).join('');
}

// ---------------------- Destinations ----------------------
function renderDest() {
  const packages = lsGet('packages', []);
  destGrid.innerHTML = packages.map(p => `
    <div class='card'>
      <img src='${p.image}' style='width:100%;height:120px;object-fit:cover;border-radius:8px'>
      <h4>${p.title}</h4>
      <div class='muted'>${p.days} days • $${p.price}</div>
    </div>
  `).join('');
}

// ---------------------- Packages ----------------------
function renderPacks() {
  packagesList.innerHTML = lsGet('packages', []).map(p => `
    <div class='card'>
      <img src='${p.image}' style='width:100%;height:140px;object-fit:cover;border-radius:6px'>
      <h3>${p.title}</h3>
      <p class='muted'>${p.days} days • $${p.price}</p>
      <div>
        <button onclick='showPkg(${p.id})'>View</button>
        <button onclick='startBooking(${p.id})' style='background:#2b8a47'>Book</button>
      </div>
    </div>
  `).join('');
}

// ---------------------- Package Details ----------------------
function showPkg(id) {
  const pkg = lsGet('packages', []).find(p => p.id === id);
  if (!pkg) return;
  packageDetailsCard.innerHTML = `
    <div style="display:flex; gap:12px; flex-wrap:wrap">
      <img src="${pkg.image}" style="width:220px; height:140px; border-radius:8px">
      <div>
        <h2>${pkg.title}</h2>
        <p>${pkg.days} days • $${pkg.price}</p>
        <button onclick="startBooking(${pkg.id})">Book Now</button>
      </div>
    </div>`;
  showView('package-details');
}

// ---------------------- Payment ----------------------
let pendingBooking = null;

function startBooking(id) {
  const user = getUser();
  if (!user) return alert("Login first"), showView('login');

  const pkg = lsGet('packages', []).find(p => p.id === id);
  if (!pkg) return alert("Package not found!");

  pendingBooking = {
    id: Date.now(),
    packageId: id,
    packageTitle: pkg.title,
    packagePrice: pkg.price,
    packageDays: pkg.days,
    packageImage: pkg.image,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  payPkgName.textContent = pkg.title;
  payAmount.textContent = "$" + pkg.price;
  showView('payment');
}

function completePayment() {
  if (!pendingBooking) return alert("No pending booking found!");
  
  const name = payName.value.trim();
  const mobile = payMobile.value.trim();
  const ref = payRef.value.trim();
  
  if (!name) return alert("Enter your name");
  if (!mobile) return alert("Enter mobile number");
  if (!ref) return alert("Enter Payment Reference");

  const bookings = lsGet('bookings', []);
  pendingBooking.status = 'confirmed';
  pendingBooking.customerName = name;
  pendingBooking.customerMobile = mobile;
  pendingBooking.paymentRef = ref;
  pendingBooking.paymentMethod = payMethod.value;
  pendingBooking.paidAt = new Date().toISOString();
  bookings.push(pendingBooking);
  lsSet('bookings', bookings);

  alert("Payment successful");
  payName.value = payMobile.value = payRef.value = '';
  pendingBooking = null;
  showView('bookings');
  renderBookings();
}

// ---------------------- Bookings ----------------------
function renderBookings() {
  const user = getUser();
  if (!user) return bookingsArea.innerHTML = '<p class="muted">Login to see bookings</p>';

  const bookings = lsGet('bookings', []).filter(b => b.userId === user.id);
  if (!bookings.length) return bookingsArea.innerHTML = '<p class="muted">No bookings yet</p>';

  bookingsArea.innerHTML = bookings.map(b => {
    const isCarBooking = b.type === 'car' || b.carName;
    const title = isCarBooking ? (b.carName || 'Car Booking') : (b.packageTitle || 'Package Deleted');
    
    const defaultCarImages = {
      'Range Rover': 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80',
      'BMW': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80',
      'Audi': 'https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?auto=format&fit=crop&w=1200&q=90',
      'Mercedes-Benz': 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80',
      'Tesla Model S': 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
      'Toyota Fortuner': 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80'
    };
    
    let image = isCarBooking ? (b.carImage || defaultCarImages[b.carName] || 'https://via.placeholder.com/120x80?text=Car') : b.packageImage;
    const days = isCarBooking ? (b.carDays || b.days) : b.packageDays;
    const price = isCarBooking ? (b.carPrice || b.price) : b.packagePrice;
    const total = isCarBooking ? (b.totalPrice || price) : price;
    
    return `
      <div class='card'>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <img src="${image || 'https://via.placeholder.com/120x80?text=No+Image'}" 
               style="width:120px;height:80px;object-fit:cover;border-radius:6px"
               onerror="this.src='https://via.placeholder.com/120x80?text=No+Image'">
          <div style="flex:1">
            <h4>${title} ${isCarBooking ? '🚗':'  '}</h4>
            <p class='muted'>${days} days • $${price ? price.toLocaleString() : 'N/A'}</p>
            ${isCarBooking && total ? `<p class='muted'><strong>Total:</strong> $${total.toLocaleString()}</p>` : ''}
            ${b.customerName ? `<p class='muted'><strong>Name:</strong> ${b.customerName}</p>` : ''}
            ${b.customerMobile ? `<p class='muted'><strong>Mobile:</strong> ${b.customerMobile}</p>` : ''}
            <p class='muted'><strong>Status:</strong> ${b.status}</p>
            <p class='muted'><strong>Booked:</strong> ${new Date(b.createdAt).toLocaleString()}</p>
            ${b.paymentRef ? `<p class='muted'><strong>Payment:</strong> ${b.paymentMethod} - ${b.paymentRef}</p>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');
}

// ---------------------- Admin ----------------------
function renderAdmin() {
  const user = getUser();
  if (!user || user.role !== 'admin') {
    adminPackages.innerHTML = '<div class="alert">Admin only</div>';
    return;
  }

  const packages = lsGet('packages', []);
  adminPackages.innerHTML = packages.map(p => `
    <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center">
      <img src="${p.image || 'https://via.placeholder.com/84x56'}" 
           style="width:84px;height:56px;object-fit:cover;border-radius:6px" 
           onerror="this.src='https://via.placeholder.com/84x56?text=No+Image'">
      <div style="flex:1">
        <b>${p.title}</b>
        <div class="muted">${p.days} days • $${p.price}</div>
      </div>
      <button class="small" onclick="adminEdit(${p.id})">Edit</button>
      <button class="small" style="background:#c0392b" onclick="adminDelete(${p.id})">Delete</button>
    </div>
  `).join('');
}

function adminAddPackage() {
  const title = admin_title.value.trim();
  const price = parseFloat(admin_price.value) || 0;
  const days = parseInt(admin_days.value) || 1;
  const image = admin_image.value.trim();

  if (!title) return alert("Enter title");

  const packages = lsGet('packages', []);
  packages.push({
    id: Date.now(),
    title,
    price,
    days,
    image: image || DEFAULT_PACKAGES[2].image
  });
  lsSet('packages', packages);

  admin_title.value = admin_price.value = admin_days.value = admin_image.value = '';
  renderAdmin();
  renderPacks();
}

function adminEdit(id) {
  const packages = lsGet('packages', []);
  const pkg = packages.find(p => p.id === id);
  const title = prompt("Title", pkg.title);
  if (title === null) return;
  const price = prompt("Price", pkg.price);
  if (price === null) return;
  pkg.title = title;
  pkg.price = parseFloat(price) || pkg.price;
  lsSet('packages', packages);
  renderAdmin();
  renderPacks();
}

function adminDelete(id) {
  if (!confirm("Delete package?")) return;
  const packages = lsGet('packages', []).filter(p => p.id !== id);
  lsSet('packages', packages);
  renderAdmin();
  renderPacks();
}

// ---------------------- Car Booking ----------------------
function bookCar(carName, price, image) {
  const user = getUser();
  if (!user) {
    alert('Please login first to book a car!');
    showView('login');
    return;
  }
  
  const name = prompt(`Booking ${carName}\n\nEnter your name:`, user.name);
  if (!name) return;
  
  const mobile = prompt('Enter your mobile number:');
  if (!mobile) return;
  
  const days = prompt('How many days do you need the car?', '1');
  if (!days || parseInt(days) <= 0) return;
  
  const totalPrice = price * parseInt(days);
  
  const confirmBooking = window.confirm(
    `Booking Summary:\n\n` +
    `Car: ${carName}\n` +
    `Name: ${name}\n` +
    `Mobile: ${mobile}\n` +
    `Days: ${days}\n` +
    `Price per day: $${price.toLocaleString()}\n` +
    `Total: $${totalPrice.toLocaleString()}\n\n` +
    `Confirm booking?`
  );
  
  if (confirmBooking) {
    const bookings = lsGet('bookings', []);
    const newBooking = {
      id: Date.now(),
      carName: carName,
      carPrice: price,
      carDays: parseInt(days),
      totalPrice: totalPrice,
      carImage: image,
      customerName: name,
      customerMobile: mobile,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      status: 'confirmed',
      type: 'car',
      createdAt: new Date().toISOString()
    };
    
    bookings.push(newBooking);
    lsSet('bookings', bookings);
    
    alert(`✅ Booking Confirmed!\n\nYour ${carName} is booked for ${days} days.\nTotal: $${totalPrice.toLocaleString()}\n\nThank you, ${name}!`);
    showView('bookings');
    renderBookings();
  }
}

// ---------------------- Clear Old Bookings ----------------------
function clearOldBookings() {
  if (confirm('Clear all old bookings to fix image display?')) {
    localStorage.removeItem('bookings');
    alert('Old bookings cleared! Now make a new car booking to see images.');
    renderBookings();
  }
}

// ---------------------- Init ----------------------
updateUserUI();
showView('home');