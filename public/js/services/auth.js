/**
 * Authentication service using Supabase
 */

// Initialize Supabase client
const { createClient } = supabase;
const supabaseUrl = 'https://YOUR_SUPABASE_URL.supabase.co';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
const supabaseClient = createClient(supabaseUrl, supabaseKey);

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>} Whether user is authenticated
 */
async function isAuthenticated() {
    const {  { session } } = await supabaseClient.auth.getSession();
    return !!session;
}

/**
 * Get current user session
 * @returns {Promise<Object|null>} User session or null
 */
async function getSession() {
    const {  { session } } = await supabaseClient.auth.getSession();
    return session;
}

/**
 * Get current user
 * @returns {Promise<Object|null>} Current user or null
 */
async function getCurrentUser() {
    const session = await getSession();
    if (!session) return null;
    
    return session.user;
}

/**
 * Sign in with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} Sign in result
 */
async function signIn(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });
    
    if (error) throw error;
    return data;
}

/**
 * Sign up with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {Object} userData - Additional user data
 * @returns {Promise<Object>} Sign up result
 */
async function signUp(email, password, userData) {
    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: userData
        }
    });
    
    if (error) throw error;
    return data;
}

/**
 * Sign out current user
 * @returns {Promise<void>}
 */
async function signOut() {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
}

/**
 * Listen for auth state changes
 * @param {Function} callback - Callback function
 */
function onAuthStateChange(callback) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
        callback(event, session);
    });
}

export {
    supabaseClient,
    isAuthenticated,
    getSession,
    getCurrentUser,
    signIn,
    signUp,
    signOut,
    onAuthStateChange
};