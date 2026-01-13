/**
 * Mock Supabase Client
 * Supabase has been removed - this is a mock implementation
 * All authentication and database operations use localStorage
 */

const AUTH_USER_KEY = 'authUser';
const MOCK_USERS_STORAGE_KEY = 'mockUsers';

// Helper functions for localStorage user management
const getUsers = (): Record<string, any> => {
  try {
    const usersStr = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
    return usersStr ? JSON.parse(usersStr) : {};
  } catch (error) {
    console.error('Error reading users from localStorage:', error);
    return {};
  }
};

const saveUsers = (users: Record<string, any>) => {
  try {
    localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users to localStorage:', error);
  }
};

const getUserByEmail = (email: string): any | null => {
  const users = getUsers();
  return users[email.toLowerCase()] || null;
};

const saveUser = (user: any) => {
  const users = getUsers();
  users[user.email.toLowerCase()] = user;
  saveUsers(users);
  // Also save to AUTH_USER for immediate access
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
};

// Mock user object factory
const createMockUser = (email?: string, metadata?: any, userId?: string) => ({
  id: userId || 'mock-user-id-' + Date.now(),
  email: email || 'user@example.com',
  user_metadata: metadata || {},
  aud: 'authenticated',
  role: 'authenticated',
  created_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
});

// Mock session object factory
const createMockSession = (user: any) => ({
  access_token: 'mock-access-token-' + Date.now(),
  refresh_token: 'mock-refresh-token-' + Date.now(),
  expires_in: 3600,
  token_type: 'bearer',
  user: user,
});

// Mock query builder for database operations - returns Promise-like object
const createMockQuery = () => {
  let table = '';
  let selectFields = '*';
  let isSingle = false;
  const conditions: Array<{ field: string; operator: string; value: any }> = [];

  const queryBuilder: any = {
    from: (t: string) => {
      table = t;
      return queryBuilder;
    },
    select: (fields: string) => {
      selectFields = fields;
      return queryBuilder;
    },
    eq: (field: string, value: any) => {
      conditions.push({ field, operator: '=', value });
      return queryBuilder;
    },
    single: () => {
      isSingle = true;
      return queryBuilder;
    },
  };

  // Make it thenable (Promise-like) so it can be awaited
  queryBuilder.then = function(resolve: any, reject?: any) {
    console.warn(`Mock Supabase query: ${table}.${selectFields} - Database operations disabled`);
    const result = {
      data: isSingle ? null : [],
      error: null,
    };
    return Promise.resolve(result).then(resolve, reject);
  };

  queryBuilder.catch = function(reject: any) {
    return Promise.resolve({ data: null, error: null }).catch(reject);
  };

  return queryBuilder;
};

// Mock auth object with all required methods
const mockAuth = {
  signUp: async (credentials: any) => {
    console.warn('Supabase auth.signUp() called - using localStorage');
    const email = credentials.email?.toLowerCase();
    const metadata = credentials.options?.data || {};
    
    // Create user with proper structure
    const user = createMockUser(email, metadata);
    
    // Save user to localStorage
    saveUser(user);
    
    return {
      data: {
        user,
        session: null, // No session for signup (user needs to verify email first)
      },
      error: null,
    };
  },

  signInWithPassword: async (credentials: any) => {
    console.warn('Supabase auth.signInWithPassword() called - using localStorage');
    const email = credentials.email?.toLowerCase();
    
    // Try to get existing user from localStorage
    let user = getUserByEmail(email);
    
    // If user doesn't exist, create a new one (for development/testing)
    if (!user) {
      console.warn('User not found, creating new user for:', email);
      user = createMockUser(email, {});
      saveUser(user);
    }
    
    // Create session
    const session = createMockSession(user);
    
    // Save user to AUTH_USER for immediate access
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    
    return {
      data: {
        user,
        session,
      },
      error: null,
    };
  },

  verifyOtp: async (params: any) => {
    console.warn('Supabase auth.verifyOtp() called - using localStorage');
    const email = params.email?.toLowerCase();
    
    let user = getUserByEmail(email);
    if (!user) {
      user = createMockUser(email, {});
      saveUser(user);
    }
    
    const session = createMockSession(user);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    
    return {
      data: {
        user,
        session,
      },
      error: null,
    };
  },

  resend: async (params: any) => {
    console.warn('Supabase auth.resend() called - email verification disabled');
    return {
      data: {},
      error: null,
    };
  },

  getUser: async () => {
    console.warn('Supabase auth.getUser() called - using localStorage');
    try {
      const userStr = localStorage.getItem(AUTH_USER_KEY);
      const user = userStr ? JSON.parse(userStr) : null;
      
      return {
        data: {
          user: user,
        },
        error: user ? null : { message: 'User not found' },
      };
    } catch (error) {
      return {
        data: {
          user: null,
        },
        error: { message: 'Error retrieving user' },
      };
    }
  },

  getSession: async () => {
    console.warn('Supabase auth.getSession() called - using localStorage');
    try {
      const userStr = localStorage.getItem(AUTH_USER_KEY);
      const user = userStr ? JSON.parse(userStr) : null;
      
      if (user) {
        const session = createMockSession(user);
        return {
          data: {
            session: session,
          },
          error: null,
        };
      }
      
      return {
        data: {
          session: null,
        },
        error: null,
      };
    } catch (error) {
      return {
        data: {
          session: null,
        },
        error: { message: 'Error retrieving session' },
      };
    }
  },

  refreshSession: async () => {
    console.warn('Supabase auth.refreshSession() called - using localStorage');
    try {
      const userStr = localStorage.getItem(AUTH_USER_KEY);
      const user = userStr ? JSON.parse(userStr) : null;
      
      if (user) {
        const session = createMockSession(user);
        return {
          data: {
            session: session,
          },
          error: null,
        };
      }
      
      return {
        data: {
          session: null,
        },
        error: { message: 'No user session to refresh' },
      };
    } catch (error) {
      return {
        data: {
          session: null,
        },
        error: { message: 'Error refreshing session' },
      };
    }
  },

  updateUser: async (updates: any) => {
    console.warn('Supabase auth.updateUser() called - using localStorage');
    try {
      const userStr = localStorage.getItem(AUTH_USER_KEY);
      const currentUser = userStr ? JSON.parse(userStr) : null;
      
      if (!currentUser) {
        return {
          data: {
            user: null,
          },
          error: { message: 'No user found to update' },
        };
      }
      
      // Update user data
      const updatedUser = {
        ...currentUser,
        email: updates.email || currentUser.email,
        user_metadata: {
          ...currentUser.user_metadata,
          ...(updates.data || {}),
        },
      };
      
      // Save updated user
      saveUser(updatedUser);
      
      return {
        data: {
          user: updatedUser,
        },
        error: null,
      };
    } catch (error) {
      return {
        data: {
          user: null,
        },
        error: { message: 'Error updating user' },
      };
    }
  },

  signOut: async () => {
    console.warn('Supabase auth.signOut() called - clearing localStorage');
    localStorage.removeItem(AUTH_USER_KEY);
    return {
      error: null,
    };
  },

  admin: {
    deleteUser: async (userId: string) => {
      console.warn('Supabase auth.admin.deleteUser() called - using localStorage');
      try {
        const userStr = localStorage.getItem(AUTH_USER_KEY);
        const user = userStr ? JSON.parse(userStr) : null;
        
        if (user && user.id === userId) {
          localStorage.removeItem(AUTH_USER_KEY);
        }
        
        const users = getUsers();
        delete users[user?.email?.toLowerCase()];
        saveUsers(users);
        
        return {
          data: {},
          error: null,
        };
      } catch (error) {
        return {
          data: {},
          error: { message: 'Error deleting user' },
        };
      }
    },
  },
};

// Mock supabase client
const supabase = {
  auth: mockAuth,
  from: (table: string) => createMockQuery().from(table),
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: any, options?: any) => {
        console.warn(`Supabase storage upload: ${bucket}/${path} - Storage operations disabled`);
        return {
          data: { path },
          error: null,
        };
      },
      download: async (path: string) => {
        console.warn(`Supabase storage download: ${bucket}/${path} - Storage operations disabled`);
        return {
          data: null,
          error: { message: 'Storage disabled' },
        };
      },
      list: async (path?: string, options?: any) => {
        console.warn(`Supabase storage list: ${bucket}/${path} - Storage operations disabled`);
        return {
          data: [],
          error: null,
        };
      },
      createSignedUrl: async (path: string, expiresIn?: number) => {
        console.warn(`Supabase storage signed URL: ${bucket}/${path} - Storage operations disabled`);
        return {
          data: { signedUrl: null },
          error: null,
        };
      },
    }),
  },
};

export default supabase;
