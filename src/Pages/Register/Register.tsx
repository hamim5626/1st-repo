import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useRegisterMutation } from '../../Redux/features/auth/authApi';
import { toast } from 'sonner';
import signUpImg from '../../assets/sign_up.png';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import verifyToken from '../../utils/verifyToken';
import { setUser } from '../../Redux/features/auth/authSlice';

const Register = () => {
    const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  if (user) {
    
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [register] = useRegisterMutation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget as HTMLFormElement);
        const data = {
            name: formData.get('name') as string,
            email: formData.get('email') as string,
            password: formData.get('password') as string,
            role: "user",
            status: "in-progress",
            isDeleted: false
        };

        // Optionally, you can check if password and confirm password match here
        if (formData.get('password') !== formData.get('confirmPassword')) {
            toast.error('Passwords do not match');
            return;
        }

        try {
            toast.loading("Registering...");
            const res = await register(data).unwrap();
            if (!res?.data?.accessToken) {
                throw new Error("Invalid credentials");
              }
        
              const user = await verifyToken(res?.data?.accessToken || "");
              dispatch(setUser({ user: user, token: res?.data?.accessToken || "" }));
            toast.dismiss();
            toast.success("Registration successful");
            navigate("/dashboard");
        } catch (err: any) {
            const errorMessage = err?.data?.message || "Failed to register";
            toast.error(errorMessage as string);
        }
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row items-stretch justify-center bg-gray-50">
            {/* Left Side - Illustration */}
          
            <div className="w-full md:w-1/2 h-48 md:h-auto hidden md:flex items-center justify-center bg-[#040612]">
                <img
                    src={signUpImg}
                    alt="Illustration"
                    className="w-full h-full object-cover md:w-[100%] md:h-full"
                />
            </div>
            {/* Right Side - Form */}
            <div className="lg:w-1/2 w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-white">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className=" w-full space-y-8 p-8 lg:p-10 rounded-xl "
                >
                    <div>
                        <motion.h2
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-center text-4xl font-bold text-gray-900 mb-2"
                        >
                            Sign Up
                        </motion.h2>
                        <p className="text-center text-gray-400 text-sm mb-6">
                            To Create Account, Please Fill in the Form Below.
                        </p>
                    </div>
                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Full Name
                                </label>
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 sm:text-sm"
                                    placeholder="Enter your full name"
                                />
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Email Address
                                </label>
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 sm:text-sm"
                                    placeholder="Enter your email address"
                                />
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                                className="relative"
                            >
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 sm:text-sm"
                                        placeholder="Enter password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center mt-1"
                                    >
                                        {showPassword ? (
                                            <FaEyeSlash className="h-5 w-5 text-gray-400 cursor-pointer" />
                                        ) : (
                                            <FaEye className="h-5 w-5 text-gray-400 cursor-pointer" />
                                        )}
                                    </button>
                                </div>
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 }}
                                className="relative"
                            >
                                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        required
                                        className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 sm:text-sm"
                                        placeholder="Retype password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center mt-1"
                                    >
                                        {showConfirmPassword ? (
                                            <FaEyeSlash className="h-5 w-5 text-gray-400 cursor-pointer" />
                                        ) : (
                                            <FaEye className="h-5 w-5 text-gray-400 cursor-pointer" />
                                        )}
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                        <button
                            type="submit"
                            className="mt-4 cursor-pointer w-full flex justify-center py-2 px-4 border border-transparent text-lg font-semibold rounded-md text-white bg-green-400 hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-300 transition duration-300 ease-in-out shadow"
                        >
                            Sign Up
                        </button>
                        {/* Divider with Or */}
                        <div className="flex items-center my-2">
                            <div className="flex-grow border-t border-gray-200"></div>
                            <span className="mx-2 text-gray-400">Or</span>
                            <div className="flex-grow border-t border-gray-200"></div>
                        </div>
                        {/* Login Link */}
                        <div className="text-center text-sm mt-2">
                            Already have an account?{' '}
                            <Link to="/" className="font-bold text-gray-900 hover:text-green-500">
                                Log In
                            </Link>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
