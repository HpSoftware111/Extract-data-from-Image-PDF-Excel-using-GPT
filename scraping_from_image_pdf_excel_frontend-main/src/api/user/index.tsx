import supabase from "../../utils/supabase";

const baseUrl = import.meta.env.VITE_SUPABASE_URL;
const serviceRoleKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

const UserAPI = {

  getAllUsers: async () => {
    try {
      const response = await fetch(`${baseUrl}/auth/v1/admin/users`, {
        headers: {
          'apikey': serviceRoleKey!,
          'Authorization': `Bearer ${serviceRoleKey}`
        }
      });
      
      if (response.status !== 200) throw new Error('Failed to fetch users');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  getUser: async (userId: string) => {
    try {
      const response = await fetch(`${baseUrl}/auth/v1/admin/users/${userId}`, {
        headers: {
          'apikey': serviceRoleKey!,
          'Authorization': `Bearer ${serviceRoleKey}`
        }
      });
      
      if (response.status !== 200) throw new Error('Failed to fetch user');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  },

  addUser: async (userData: any) => {
    try {
      const response = await fetch(`${baseUrl}/auth/v1/admin/users`, {
        method: 'POST',
        headers: {
          'apikey': serviceRoleKey!,
          'Authorization': `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          email_confirm: true,
          user_metadata: {
            first_name: userData.firstName,
            last_name: userData.lastName,
          }
        })
      });
      
      if (response.status !== 200) throw new Error('Failed to create user');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },

  updateUser: async (userId: string, userData: any) => {
    try {
      const response = await fetch(`${baseUrl}/auth/v1/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'apikey': serviceRoleKey!,
          'Authorization': `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userData.email,
          role: userData.role,
          user_metadata: {
            first_name: userData.firstName,
            last_name: userData.lastName,
            phone: userData.phone
          }
        })
      });
      
      if (response.status !== 200) throw new Error('Failed to update user');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },

  deleteUser: async (userId: string) => {
    try {
      const response = await fetch(`${baseUrl}/auth/v1/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'apikey': serviceRoleKey!,
          'Authorization': `Bearer ${serviceRoleKey}`
        }
      });
      
      if (response.status !== 200) throw new Error('Failed to delete user');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  },

  adminRegister: async (body: any) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: body.email,
        password: body.password,
        options: {
          data: {
            first_name: body.firstName,
            last_name: body.lastName
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      })
      if (error) throw error
      return data
    } catch (error) {
      console.error('Error registering user:', error)
      throw error
    }
  },

  login: async (values: { email: string; password: string }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      })

      if (error) throw error

      // Format the response to match your existing structure
      return {
        status: 'success',
        token: data.session?.access_token,
        refresh_token: data.session?.refresh_token,
        user_data: data.user
      }
    } catch (error: any) {
      // Transform Supabase error to match your error structure
      throw {
        response: {
          status: error?.status || 500,
          data: {
            message: error?.message || 'An error occurred during login'
          }
        }
      }
    }
  },

  emailVerify: async (body: any) => {
    try {
      // For Supabase, email verification is handled automatically via email links
      // This function would typically be used to verify the token sent to email
      const { data, error } = await supabase.auth.verifyOtp({
        email: body.email,
        token: body.token,
        type: 'email'
      })
      if (error) throw error
      return data
    } catch (error) {
      console.error('Error verifying email:', error)
      throw error
    }
  },

  resendEmail: async (body: any) => {
    try {
      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email: body.email
      })
      if (error) throw error
      return data
    } catch (error) {
      console.error('Error resending email:', error)
      throw error
    }
  },

  delete: async (id: string) => {
    try {
      const { data, error } = await supabase.auth.admin.deleteUser(id)
      if (error) throw error
      return data
    } catch (error) {
      console.error('Error deleting user:', error)
      throw error
    }
  },

};

export default UserAPI;
