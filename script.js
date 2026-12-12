
const SUPABASE_URL = "https://aajsamwqenrabwvugfzw.supabase.co";
const SUPABASE_KEY = "sb_publishable_U8P5kM6GH3n5TOgj_FL1mA_heEZ4fY9";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("LINKORA database connected!");

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        const button = document.getElementById("signupButton");
        button.disabled = true;
        button.textContent = "Creating account...";

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: fullName
                    }
                }
            });

            if (error) throw error;

            alert("Registration successful! Check your email if confirmation is required.");

            signupForm.reset();

        } catch (error) {
            alert("Registration error: " + error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const button = document.getElementById("loginButton");
        button.disabled = true;
        button.textContent = "Logging in...";

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            alert("Login successful! Welcome to Linkora.");

            window.location.href = "dashboard.html";

        } catch (error) {
            alert("Login error: " + error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}

/* LINKORA DASHBOARD SECURITY AND LOGOUT */

const logoutButton = document.getElementById("logoutButton");

if (window.location.pathname.endsWith("dashboard.html")) {

    async function protectDashboard() {
        const { data, error } = await supabaseClient.auth.getUser();

        if (error || !data.user) {
            window.location.href = "login.html";
            return;
        }
    }

    protectDashboard();
}

if (logoutButton) {
    logoutButton.addEventListener("click", async function() {

        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        try {
            const { error } = await supabaseClient.auth.signOut();

            if (error) throw error;

            window.location.href = "index.html";

        } catch (error) {
            alert("Logout error: " + error.message);
            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";
        }

    });
}

async function loadPosts() {
    const feed = document.getElementById("communityFeed");

    if (!feed) return;

    const { data, error } = await supabaseClient
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error loading posts:", error.message);
        return;
    }

    feed.innerHTML = "";

    data.forEach(post => {
        const article = document.createElement("article");
        article.className = "community-post";

        const paragraph = document.createElement("p");
        paragraph.textContent = post.content;

        article.appendChild(paragraph);
        feed.appendChild(article);
    });
}

loadPosts();


