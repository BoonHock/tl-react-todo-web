import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLoginLazyQuery, useSignupMutation } from "../../graphql/generated";

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignupMode, setIsSignupMode] = useState(false);

  const { login } = useAuth();

  const [loginQuery, { loading: loginLoading, error: loginError }] = useLoginLazyQuery({
    onCompleted: async (data) => {
      console.log("Login data:", JSON.stringify(data));
      if (data.login?.token && data.login?.user) {
        login(data.login.token, data.login.user);
        console.log("Login successful:", data.login.user);
      }
    },
    onError: (error) => {
      const errorMessage = error.graphQLErrors?.[0]?.message || "Login failed";
      console.error("Login error:", errorMessage);
    },
  });

  const [signupMutation, { loading: signupLoading, error: signupError }] = useSignupMutation({
    onCompleted: async (data) => {
      console.log("Signup data:", JSON.stringify(data));
      if (data.signup?.token && data.signup?.user) {
        login(data.signup.token, data.signup.user);
        console.log("Signup successful:", data.signup.user);
      }
    },
    onError: (error) => {
      const errorMessage = error.graphQLErrors?.[0]?.message || "Signup failed";
      console.error("Signup error:", errorMessage);
    },
  });

  const loading = loginLoading || signupLoading;
  const error = loginError || signupError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedEmail = email.trim();

    if (!email || !password) {
      alert("Please fill in all required fields");
      return;
    }

    if (isSignupMode) {
      // Signup
      signupMutation({
        variables: {
          input: {
            email: trimmedEmail,
            password: password,
          },
        },
      });
    } else {
      // Login
      loginQuery({
        variables: {
          input: {
            email: trimmedEmail,
            password: password,
          },
        },
      });
    }
  };

  const toggleMode = () => {
    setIsSignupMode(!isSignupMode);
  };

  const getErrorMessage = () => {
    if (error) {
      return error.graphQLErrors?.[0]?.message || error.message || "An error occurred";
    }
    return null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-5">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-10">
          {isSignupMode ? "Create Account" : "Login"}
        </h1>

        {/* Error Message */}
        {getErrorMessage() && (
          <div className="text-red-500 text-center mb-4 text-sm">
            {getErrorMessage()}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoCapitalize="none"
            disabled={loading}
            className="w-full border border-gray-300 p-4 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full border border-gray-300 p-4 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full p-4 rounded-lg text-white text-base font-semibold mt-2.5 transition-colors duration-200 ${
              loading 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-blue-500 hover:bg-blue-600 active:bg-blue-700"
            }`}
          >
            {loading
              ? isSignupMode
                ? "Creating Account..."
                : "Logging in..."
              : isSignupMode
              ? "Create Account"
              : "Login"}
          </button>
        </form>

        <button
          type="button"
          onClick={toggleMode}
          disabled={loading}
          className="w-full mt-5 p-2.5 text-blue-500 text-center text-base hover:text-blue-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isSignupMode ? "Login" : "Sign up"}
        </button>
      </div>
    </div>
  );
};

export default LoginScreen;