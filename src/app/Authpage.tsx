"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

// Icon Components
const LogoIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-8 h-8 text-green-600"
  >
    {/* Stylized Leaf/Globe icon */}
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
  </svg>
);


export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // Form validation
    if (isSignUp && data.password !== data.confirmPassword) {
      setError('Passwords do not match.');
      setIsLoading(false);
      return;
    }

    const endpoint = isSignUp ? '/api/register' : '/api/login';

    try {
      console.log('Sending request to:', endpoint, 'with data:', data);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('Response data:', result);

      console.log('Authentication successful, redirecting to dashboard...');
      // Redirect to dashboard on successful authentication
      router.push('/dashboard');

    } catch (err: any) {
      console.error('Authentication error:', err);
      setError(err.message || 'An unexpected error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = (isSigningUp: boolean) => {
    setIsSignUp(isSigningUp);
    setError("");
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 font-inter">
      {/* Left Side (Marketing) */}
      <div
        className="hidden lg:flex flex-col justify-between relative bg-cover bg-center"
        style={{ 
            backgroundImage: "url('/bg.png')",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0  bg-opacity-60"></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between h-full p-12 text-white">
          <div>
            <div className="flex items-center gap-3">
              <LogoIcon />
              <span className="text-2xl font-bold">CarbonBuddy</span>
            </div>

            <h1 className="mt-8 text-3xl lg:text-4xl font-bold leading-tight">
              Track, reduce, and offset your carbon footprint.
            </h1>

            <p className="mt-4 text-lg text-green-200">
              Join thousands making a difference for our planet.
            </p>
          </div>

          <p className="text-sm text-green-300">© 2024 CarbonBuddy Inc.</p>
        </div>
      </div>

      {/* Right Side (Auth Form) - Deep light green background */}
      <div className="flex justify-center items-center px-4 sm:px-6 lg:px-8 py-8 min-h-[100vh] bg-emerald-50">
        <div className="w-full max-w-md space-y-8">
          
          {/* Mobile Header */}
          <div className="lg:hidden text-center">
            <div className="flex items-center justify-center gap-2">
              <LogoIcon />
              <h1 className="text-2xl font-bold text-gray-800">CarbonBuddy</h1>
            </div>
            <p className="mt-2 text-gray-600">
              Start your sustainable journey today
            </p>
          </div>

          {/* Toggle Buttons */}
          <div className="flex justify-center p-1 bg-gray-100 rounded-full shadow-inner">
            <button
              onClick={() => handleToggle(false)}
              className={`w-1/2 py-2.5 text-sm font-semibold rounded-full transition-colors ${
                !isSignUp
                  ? "bg-white text-green-700 shadow-md"
                  : "text-gray-500 hover:bg-gray-200"
              }`}
              disabled={isLoading}
            >
              Sign In
            </button>
            <button
              onClick={() => handleToggle(true)}
              className={`w-1/2 py-2.5 text-sm font-semibold rounded-full transition-colors ${
                isSignUp
                  ? "bg-white text-green-700 shadow-md"
                  : "text-gray-500 hover:bg-gray-200"
              }`}
              disabled={isLoading}
            >
              Sign Up
            </button>
          </div>

          {/* Form Card */}
          <div className="bg-white p-8 rounded-2xl border-2 border-green-500 shadow-xl">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {isSignUp ? "Join the Movement" : "Welcome Back"}
                </h2>
                <p className="text-sm text-gray-600 mt-2">
                  {isSignUp
                    ? "Start reducing your carbon footprint today"
                    : "Continue tracking your environmental impact"}
                </p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                  <div>
                    <label
                      htmlFor="name"
                      className="text-sm font-medium text-gray-700 block mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="John Doe"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-green-500 focus:border-green-500 transition duration-150"
                      disabled={isLoading}
                    />
                  </div>
                )}
                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-gray-700 block mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-green-500 focus:border-green-500 transition duration-150"
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-gray-700 block mb-1"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-green-500 focus:border-green-500 transition duration-150"
                    disabled={isLoading}
                  />
                </div>
                {isSignUp && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="text-sm font-medium text-gray-700 block mb-1"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-green-500 focus:border-green-500 transition duration-150"
                      disabled={isLoading}
                    />
                  </div>
                )}
                {error && <p className="text-sm text-red-600 font-medium pt-2">{error}</p>}
                <div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-4 py-3 px-4 font-semibold text-white bg-green-600 rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-400 disabled:opacity-75 transition duration-150"
                  >
                    {isLoading
                      ? "Processing..."
                      : isSignUp
                      ? "Create Account"
                      : "Sign In"}
                  </button>
                </div>
              </form>

              {/* Terms and Conditions/Footer Link */}
              {isSignUp && (
                <p className="mt-6 text-xs text-center text-gray-500">
                  By signing up, you agree to help make our planet more
                  sustainable.
                </p>
              )}

              {/* Forgot Password Link - Only show for Sign In */}
              {!isSignUp && (
                <div className="text-center mt-4">
                  <p className="text-sm text-gray-500">
                    Forgot your password?{" "}
                    <a
                      href="#"
                      className="text-green-600 hover:text-green-700 font-medium underline"
                    >
                      Reset it here
                    </a>
                    </p>
                </div>
              )}
            </div>
          

          {/* Features Footer */}
          <div className="mt-8">
            <div className="flex justify-center items-center space-x-8 text-gray-600">
              <div className="text-center">
                <div className="w-10 h-10 mx-auto mb-2 bg-emerald-200 rounded-full flex items-center justify-center shadow-inner">
                  <span className="text-xl">📊</span>
                </div>
                <p className="text-xs font-medium">Track Daily</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 mx-auto mb-2 bg-emerald-200 rounded-full flex items-center justify-center shadow-inner">
                  <span className="text-xl">⚡</span>
                </div>
                <p className="text-xs font-medium">Reduce Impact</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 mx-auto mb-2 bg-emerald-200 rounded-full flex items-center justify-center shadow-inner">
                  <span className="text-xl">🌍</span>
                </div>
                <p className="text-xs font-medium">Save Planet</p>
              </div>
            </div>
            <p className="text-center text-xs text-gray-500 mt-6 flex items-center justify-center font-semibold">
              <span className="text-green-600 text-lg mr-2">●</span>
              Over 50,000 tons of CO2 reduced by our community
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
