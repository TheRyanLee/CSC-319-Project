// This is for json file to populate the menu items in the review.html page and menu.html page.

fetch("menu.json")
    .then(response => response.json())
    .then(menu => {

        const breakfastMenu = document.getElementById("breakfastMenu");
        const lunchMenu = document.getElementById("lunchMenu");
        const dinnerMenu = document.getElementById("dinnerMenu");


        const breakfastSelect = document.getElementById("breakfast")
        const lunchSelect = document.getElementById("lunch")
        const dinnerSelect = document.getElementById("dinner")

        menu.forEach(item => {
        

            if (breakfastMenu && item.time === "Breakfast") {
                const li = document.createElement("li");
                li.textContent = item.name; 
                breakfastMenu.appendChild(li);
            }
            if (lunchMenu && item.time === "Lunch") {
                const li = document.createElement("li");
                li.textContent = item.name;
                lunchMenu.appendChild(li);
            }
            if (dinnerMenu && item.time === "Dinner") {
                const li = document.createElement("li");
                li.textContent = item.name;
                dinnerMenu.appendChild(li);
            }


            if (breakfastSelect && item.time === "Breakfast") {
                const option = document.createElement("option");
                option.value = item.name.toLowerCase().replace(/\s+/g, '-');
                option.textContent = item.name;
                breakfastSelect.appendChild(option);
            }
            if (lunchSelect && item.time === "Lunch") {
                const option = document.createElement("option");
                option.value = item.name.toLowerCase().replace(/\s+/g, '-');
                option.textContent = item.name;
                lunchSelect.appendChild(option);
            }
            if (dinnerSelect && item.time === "Dinner") {
                const option = document.createElement("option");
                option.value = item.name.toLowerCase().replace(/\s+/g, '-');
                option.textContent = item.name;
                dinnerSelect.appendChild(option);
            }
        });

    })
    .catch(error => console.error("Error loading menu:", error));

// SUPABASE CONFIGURATION
const SUPABASE_URL = 'https://cdizuimwzwjuysjvotbx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_JRVHTqkNkVBvTscLeZvO8w_o1iWECXS';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


// THIS IS FOR THE REVIEW FORM SUBMISSION AND INSERTING INTO SUPABASE DATABASE
const reviewForm = document.getElementById("review-form");
if (reviewForm) {
    reviewForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const breakfast = document.getElementById("breakfast").value;
        const lunch = document.getElementById("lunch").value;
        const dinner = document.getElementById("dinner").value;

        if (!breakfast && !lunch && !dinner) {
            alert("Please select at least one favorite menu item to review.");
            return;
        }

        const fullName = document.getElementById("full-name").value;
        const email = document.getElementById("email").value;
        const phone = document.getElementById("phone").value;
        const frequentSelected = document.querySelector('input[name="frequent"]:checked');
        const frequent = frequentSelected ? frequentSelected.value : '';

        const { error } = await supabaseClient
            .from('reviews')
            .insert([
                { 
                    fullName: fullName, 
                    email: email, 
                    phone: phone, 
                    breakfast: breakfast || null, 
                    lunch: lunch || null, 
                    dinner: dinner || null, 
                    frequent: frequent 
                }
            ]);

        if (error) {
            console.error('Error submitting review:', error);
            alert('There was an error submitting your review. Please try again.');
        } else {
            alert('Thank you! Your review has been successfully submitted.');
            reviewForm.reset();
        }
    });
}


const reviewsList = document.getElementById("reviews-list");
if (reviewsList) {
    async function loadReviews() {
        const { data: reviews, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching reviews:', error);
            reviewsList.innerHTML = '<li>Error loading reviews from database.</li>';
            return;
        }

        reviewsList.innerHTML = '';
        if (reviews.length === 0) {
            reviewsList.innerHTML = '<li>No reviews submitted yet.</li>';
            return;
        }

        reviews.forEach(review => {
            const li = document.createElement("li");
            li.classList.add("mb-3", "border-bottom", "pb-2");
            li.innerHTML = `
                <strong>${review.fullName}</strong> (${review.email})<br>
                <em>Frequency:</em> ${review.frequent}<br>
                <strong>Favorites:</strong> 
                Breakfast: ${review.breakfast || 'None'}, 
                Lunch: ${review.lunch || 'None'}, 
                Dinner: ${review.dinner || 'None'}
            `;
            reviewsList.appendChild(li);
        });
    }

    loadReviews();
}

// THIS IS FOR THE MENU REQUEST FORM SUBMISSION AND INSERTING INTO SUPABASE DATABASE
const menuRequestForm = document.getElementById("menuRequestForm");
const requestInput = document.getElementById("request");
const requestFeedback = document.getElementById("requestFeedback");
const requestList = document.getElementById("requestList");
const requestCount = document.getElementById("requestCount");

if (menuRequestForm) {
    menuRequestForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const requestedItem = requestInput.value.trim();

        if (!requestedItem) {
            if (requestFeedback) {
                requestFeedback.textContent = "Please enter a menu item to request.";
                requestFeedback.className = "error";
            }
            return;
        }
        const { error } = await supabaseClient
            .from('menu_requests')
            .insert([{ request: requestedItem }]);

        if (error) {
            console.error('Error submitting request:', error);
            if (requestFeedback) {
                requestFeedback.textContent = "Error submitting request. Please try again.";
                requestFeedback.className = "error";
            }
        } else {
            if (requestFeedback) {
                requestFeedback.innerHTML = `Thank you for your request: <strong>${requestedItem}</strong>. We will consider adding it to our menu!`;
                requestFeedback.className = "success";
            }
            requestInput.value = "";
            
            if (typeof loadRequestsFromDB === 'function') {
                loadRequestsFromDB();
            }
        }
    });
}

async function loadRequestsFromDB() {
    const { data: requests, error } = await supabaseClient
        .from('menu_requests')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching requests:', error);
        return;
    }

    if (requestList) {
        requestList.innerHTML = '';
        requests.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item.request;
            requestList.appendChild(li);
        });
        if (requestCount) {
            requestCount.textContent = requests.length;
        }
    }

    const employeeRequestsList = document.getElementById("requests-list");
    if (employeeRequestsList) {
        employeeRequestsList.innerHTML = '';
        if (requests.length === 0) {
            employeeRequestsList.innerHTML = '<li>No menu requests submitted yet.</li>';
            return;
        }
        requests.forEach(item => {
            const li = document.createElement("li");
            li.classList.add("mb-2", "border-bottom", "pb-1");
            li.textContent = item.request;
            employeeRequestsList.appendChild(li);
        });
    }
}

loadRequestsFromDB();