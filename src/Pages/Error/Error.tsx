import { useNavigate } from "react-router-dom";
import error_image from '../../assets/error_image.png'
import error_banner from '../../assets/error-banner.png'

const Error = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center px-2 py-8 relative overflow-hidden">
      {/* Fullscreen background image */}
      <div
        className="absolute inset-0 w-full h-40 z-0"
        style={{
          backgroundImage: `url(${error_banner})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Centered card */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-auto p-8 flex flex-col items-center">
        <img
          src={error_image}
          alt="404 Cat Illustration"
          className="w-80 max-w-full mb-6"
        />
        <div className="text-center">
          <h1 className="text-6xl font-extrabold text-gray-800 mb-2">404</h1>
          <p className="text-xl text-gray-700 font-semibold mb-8">OOPS... PAGE NOT FOUND</p>
          <button
            onClick={() => navigate("/")}
            className="w-64 py-3 rounded-md bg-green-300 hover:bg-green-400 text-gray-900 font-semibold text-base transition-colors duration-200 cursor-pointer"
          >
            Back To Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Error;