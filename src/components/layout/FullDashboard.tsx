import { useState, useRef, useEffect, useMemo } from 'react';
import { List, RotateCcw, Plus, Calendar, Trash2, ChevronDown, X, Edit3, Save, ArrowLeft, Target, Kanban, Trophy } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { useGetSingleUserQuery } from '../../Redux/features/auth/authApi';
import { useAddTaskMutation, useDeleteTaskMutation, useGetTaskByUserIdQuery,  useUpdateTaskMutation } from '../../Redux/features/task/tasksApi';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../Redux/features/auth/authSlice';
import Modal from '../../utils/Modal';


interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'Pending' | 'Ongoing' | 'Done' | 'InProgress';
  endDate: string;
  
}



const categories = ['All', 'Arts and Craft', 'Marketing', 'Meetings', 'Family', 'Sport', 'Friends', 'Meditation'];
const statuses = ['All Task', 'Ongoing', 'Pending', 'InProgress', 'Done'];

const wheelCategories = ['Arts and Craft', 'Marketing', 'Meetings', 'Family', 'Sport', 'Friends', 'Meditation'];
const wheelColors = [
  '#3B82F6', // blue
  '#10B981', // emerald
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#06B6D4', // cyan
  '#84CC16'  // lime
];

function FullDashboard() {
  const { id } = useAppSelector((state) => state.auth.user);
  const { data: user } = useGetSingleUserQuery(id);

  const { data } = useGetTaskByUserIdQuery(id)

  const [addTask] = useAddTaskMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    dispatch(logout());
   
    navigate('/');
  };

  const [updateTask] = useUpdateTaskMutation();
  const [deleteATask] = useDeleteTaskMutation()


  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Select Task Category');
  const [selectedStatus, setSelectedStatus] = useState('All Task');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [currentView, setCurrentView] = useState<'tasks' | 'spin'>('tasks');
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  
  

  // Spin wheel states
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinDuration, setSpinDuration] = useState(4);
  const wheelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const [newTask, setNewTask] = useState({
    title: '',
    userId: id || '',
    description: '',
    category: 'Arts and Craft',
    status: 'Pending' as 'Pending' | 'Ongoing' | 'Done' | 'InProgress',
    endDate: '',
  });

  const filteredTasks = tasks.filter(task => {
    const categoryMatch = selectedCategory === 'Select Task Category' || selectedCategory === 'All' || task.category === selectedCategory;
    const statusMatch = selectedStatus === 'All Task' || task.status === selectedStatus;
    return categoryMatch && statusMatch;
  });

  const handleAddTask = async () => {
    const taskData = {
      title: newTask.title,
      userId: id,
      description: newTask.description,
      endDate: newTask.endDate,
      status: newTask.status,
      category: newTask.category,
    };
    try {
      await addTask(taskData).unwrap();
      setShowAddModal(false);
      setNewTask({
        title: '',
        userId: id || '',
        description: '',
        category: 'Arts and Craft',
        status: 'Pending',
        endDate: '',
      });
    } catch (error) {
      // handle error (optional)
    }
  };

  const handleDeleteClick = (task: Task) => {
    setTaskToDelete(task);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (taskToDelete) {
      try {
        await deleteATask(taskToDelete.id).unwrap();
        setTasks(tasks.filter(task => task.id !== taskToDelete.id));
        if (selectedTask?.id === taskToDelete.id) {
          setSelectedTask(null);
          setIsEditing(false);
        }
        setDeleteSuccess(true);
        setTimeout(() => {
          setDeleteSuccess(false);
          setShowDeleteModal(false);
          setTaskToDelete(null);
        }, 2000);
      } catch (error) {
        console.error('Failed to delete task:', error);
        setShowDeleteModal(false);
        setTaskToDelete(null);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const startEditing = (task: Task) => {
    setEditingTask(task);
    setIsEditing(true);
  };

  const saveTask = async () => {
    if (editingTask && titleRef.current && descriptionRef.current) {
      const updatedTask = {
        ...editingTask,
        title: titleRef.current.value,
        description: descriptionRef.current.value,
      };
      try {
        await updateTask(updatedTask).unwrap();
        setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
        setSelectedTask(updatedTask);
        setIsEditing(false);
        setEditingTask(null);
      } catch (error) {
        // Optionally handle error
      }
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditingTask(null);
  };

  const spinWheel = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setSpinResult(null);

    // Enhanced physics: variable rotation with more realistic feel
    const minRotation = 1800; // 5 full rotations
    const maxRotation = 2880; // 8 full rotations
    const randomRotation = Math.random() * (maxRotation - minRotation) + minRotation;
    const finalRotation = wheelRotation + randomRotation;

    // Variable spin duration based on rotation amount for more realistic feel
    const duration = 3.5 + (randomRotation / 1000); // 3.5 to 6.5 seconds
    setSpinDuration(duration);

    setWheelRotation(finalRotation);

    // Calculate which segment the wheel lands on with improved accuracy
    const segmentAngle = 360 / wheelCategories.length;
    const normalizedRotation = finalRotation % 360;
    
    // The pointer is at the top (0 degrees), so we need to calculate which segment it points to
    // Since the wheel rotates clockwise, we need to account for this in our calculation
    const adjustedRotation = (360 - normalizedRotation) % 360;
    const segmentIndex = Math.floor(adjustedRotation / segmentAngle);
    const selectedCategory = wheelCategories[segmentIndex % wheelCategories.length];

    // Show result after animation completes with variable timing
    setTimeout(() => {
      setIsSpinning(false);
      setSpinResult(selectedCategory);
      
      // Debug logging
      console.log('Spin wheel result:', {
        finalRotation,
        normalizedRotation,
        adjustedRotation,
        segmentIndex,
        selectedCategory,
        wheelCategories
      });
      
      // Add a small bounce effect when result appears
      const resultElement = document.querySelector('.spin-result');
      if (resultElement) {
        resultElement.classList.add('animate-bounce');
        setTimeout(() => {
          resultElement.classList.remove('animate-bounce');
        }, 1000);
      }
    }, duration * 1000);
  };

  const goToSelectedTask = () => {
    if (spinResult) {
      const categoryTasks = tasks.filter(task => task.category === spinResult);
      if (categoryTasks.length > 0) {
        const randomTask = categoryTasks[Math.floor(Math.random() * categoryTasks.length)];
        setSelectedTask(randomTask);
        setCurrentView('tasks');
        setSpinResult(null);
      } else {
        // If no tasks found for the selected category, show a message
        alert(`No tasks found for category: ${spinResult}. Please create a task in this category first.`);
        setSpinResult(null);
      }
    }
  };

  const resetSpinWheel = () => {
    setSpinResult(null);
    setWheelRotation(0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'InProgress':
        return 'text-orange-600 bg-orange-50';
      case 'Done':
        return 'text-green-600 bg-green-50';
      case 'Pending':
        return 'text-purple-600 bg-purple-50';
      case 'Ongoing':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  

  const TaskCard = ({ task }: { task: Task }) => (
    <div
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer"
      onClick={() => setSelectedTask(task)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 bg-[#DCFCE7] rounded-lg flex items-center justify-center text-lg font-semibold`}>
            {task.title.split(' ').map(word => word[0]).join('').slice(0, 2)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{task.title}</h3>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteClick(task);
          }}
          className="text-red-400 hover:text-red-600 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <p className="text-gray-600 text-sm mb-4 leading-relaxed line-clamp-2">{task.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Calendar size={16} />
          <span>{task.endDate}</span>
        </div>
        <span className={`text-sm font-medium px-3 py-1 rounded-full ${getStatusColor(task.status)}`}>
          • {task.status}
        </span>
      </div>
    </div>
  );

  const TaskDetailView = () => {
    if (!selectedTask) return null;

    const [statusForChange, setStatusForChange] = useState<Task['status']>(selectedTask.status);

    const currentTask = useMemo(() => {
      return isEditing ? editingTask : selectedTask;
    }, [isEditing, editingTask, selectedTask]);
    
    if (!currentTask) return null;

    const handleStatusSubmit = async () => {
        if (selectedTask) {
            const updatedTask = { ...selectedTask, status: statusForChange };
            try {
                await updateTask(updatedTask).unwrap();
                setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
                setSelectedTask(updatedTask);
                if (statusForChange === 'Done') {
                    setShowCongratsModal(true);
                }
            } catch (error) {
                // console.error("Failed to update task status", error);
            }
        }
    };

    return (
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4 sm:gap-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setSelectedTask(null);
                setIsEditing(false);
                setEditingTask(null);
              }}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Task Details</h2>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {!isEditing ? (
              <>
                {currentTask.status === 'Done' && (
                    <div className="text-purple-600 font-medium px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-purple-50 border border-purple-200 text-xs sm:text-sm">20 Points</div>
                )}
                <button
                  onClick={() => startEditing(currentTask)}
                  className="bg-yellow-100 text-yellow-700 text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg flex items-center gap-2 font-medium hover:bg-yellow-200 transition-colors flex-grow sm:flex-grow-0 justify-center"
                >
                  <Edit3 size={16} className="text-yellow-700"/>
                  Edit Task
                </button>
                <button
                  onClick={() => {
                    setSelectedTask(null);
                    setIsEditing(false);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex-grow sm:flex-grow-0 justify-center"
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={cancelEditing}
                  className="border border-gray-200 text-gray-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm font-medium flex-grow sm:flex-grow-0 justify-center"
                >
                  Cancel
                </button>
                <button
                  onClick={saveTask}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg flex items-center gap-2 text-xs sm:text-sm font-medium transition-colors flex-grow sm:flex-grow-0 justify-center"
                >
                  <Save size={16} />
                  Submit
                </button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-teal-100 flex items-center justify-center text-2xl font-bold flex-shrink-0`}>
              <Kanban size={28} className="text-teal-600 sm:size-32" />
            </div>
            <div className="flex-1 w-full">
              {isEditing ? (
                <input
                  type="text"
                  defaultValue={editingTask?.title ?? ''}
                  ref={titleRef}
                  className="text-xl sm:text-2xl font-bold text-gray-900 w-full border-b-2 border-gray-200 focus:border-emerald-500 outline-none bg-transparent"
                />
              ) : (
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{currentTask.title}</h1>
              )}
            </div>
          </div>

          <div>
            {isEditing ? (
              <textarea
                defaultValue={editingTask?.description ?? ''}
                ref={descriptionRef}
                className="w-full text-gray-600 leading-relaxed border border-gray-200 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none text-sm sm:text-base"
                rows={4}
              />
            ) : (
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{currentTask.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              {isEditing ? (
                <input
                  type="date"
                  value={editingTask?.endDate || ''}
                  onChange={(e) => setEditingTask(prev => prev ? { ...prev, endDate: e.target.value } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              ) : (
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar size={18} />
                  <span>{currentTask.endDate}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 h-full">
              <div className="border-l border-gray-200 h-16"></div>
              <div>
                {isEditing ? (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={editingTask?.status || ''}
                      onChange={(e) => setEditingTask(prev => prev ? { ...prev, status: e.target.value as Task['status'] } : null)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="InProgress">InProgress</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Done">Done</option>
                    </select>
                  </>
                ) : (
                  <div className="flex items-center gap-2 mt-6">
                    <div className={`w-3 h-3 rounded-full ${currentTask.status === 'InProgress' ? 'bg-orange-500' : currentTask.status === 'Done' ? 'bg-green-500' : currentTask.status === 'Ongoing' ? 'bg-blue-500' : 'bg-purple-500'}`}></div>
                    <span className={`font-medium ${currentTask.status === 'InProgress' ? 'text-orange-500' : currentTask.status === 'Done' ? 'text-green-500' : currentTask.status === 'Ongoing' ? 'text-blue-500' : 'text-purple-500'}`}>
                      {currentTask.status}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {isEditing ? (
            <div className='space-y-4'>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={editingTask?.category || ''}
                  onChange={(e) => setEditingTask(prev => prev ? { ...prev, category: e.target.value } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                >
                  {categories.filter(cat => cat !== 'All').map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
               <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleDeleteClick(currentTask)}
                  className="bg-red-50 text-red-600 px-6 py-2 rounded-lg hover:bg-red-100 transition-colors font-medium"
                >
                  Delete Task
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-4">
              <div className='w-48'>
                <label className="block text-sm font-medium text-gray-700 mb-2">Change Status</label>
                <div className="relative">
                  <select
                    value={statusForChange}
                    onChange={(e) => setStatusForChange(e.target.value as Task['status'])}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none appearance-none bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="InProgress">InProgress</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Done">Done</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-4 justify-end">
                <button
                  onClick={() => handleDeleteClick(currentTask)}
                  className="bg-red-50 text-red-600 px-6 py-2 rounded-lg hover:bg-red-100 transition-colors font-medium"
                >
                  Delete Task
                </button>
                <button
                  onClick={handleStatusSubmit}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Submit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const CongratulationsModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-sm text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <Trophy size={40} className="text-green-500" />
          </div>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Congratulations!</h3>
        <p className="text-gray-600 mb-4 text-sm sm:text-base">You've completed the task and earned</p>
        <p className="text-3xl sm:text-4xl font-bold text-purple-600 mb-6">20 Points</p>
        <button
          onClick={() => setShowCongratsModal(false)}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-4 rounded-lg transition-colors font-semibold"
        >
          Continue
        </button>
      </div>
    </div>
  );

  const SpinWheelView = () => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-semibold text-gray-900">Spin Wheel</h2>
        
      </div>

      <div className="flex flex-col items-center">
        <div className="relative mb-8">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4 z-20">
            <div className="w-0 h-0 
              border-l-[15px] border-l-transparent
              border-r-[15px] border-r-transparent
              border-b-[30px] border-b-emerald-500"></div>
          </div>

          <div className="relative w-[340px] h-[340px] flex items-center justify-center">
            <div className="absolute inset-0 bg-white/40 rounded-full backdrop-blur-sm"></div>
            
            <div
              ref={wheelRef}
              className="relative w-80 h-80 rounded-full border-8 border-white overflow-hidden shadow-lg"
              style={{
                transform: `rotate(${wheelRotation}deg)`,
                transition: isSpinning ? `transform ${spinDuration}s cubic-bezier(0.2, 0.8, 0.2, 1)` : 'none',
              }}
            >
              {wheelCategories.map((category, index) => {
                const angle = (360 / wheelCategories.length) * index;
                const nextAngle = (360 / wheelCategories.length) * (index + 1);
                const segmentAngle = 360 / wheelCategories.length;
                const textAngle = angle + segmentAngle / 2;

                return (
                  <div
                    key={category}
                    className="absolute w-full h-full"
                    style={{
                      background: `conic-gradient(from ${angle}deg, ${wheelColors[index]} ${angle}deg, ${wheelColors[index]} ${nextAngle}deg, transparent ${nextAngle}deg)`,
                      clipPath: `polygon(50% 50%, ${50 + 50 * Math.cos((angle - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((angle - 90) * Math.PI / 180)}%, ${50 + 50 * Math.cos((nextAngle - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((nextAngle - 90) * Math.PI / 180)}%)`
                    }}
                  >
                    <div
                      className="absolute text-white font-semibold text-xs sm:text-sm"
                      style={{
                        top: '50%',
                        left: '50%',
                        transform: `translate(-50%, -50%) rotate(${textAngle}deg) translateY(-75px)`,
                        transformOrigin: 'center',
                        width: '80px',
                        textAlign: 'center',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                      }}
                    >
                      {category}
                    </div>
                  </div>
                );
              })}
              
              {wheelCategories.map((_, index) => {
                 const angle = (360 / wheelCategories.length) * index;
                 return (
                    <div
                        key={`line-${index}`}
                        className="absolute top-0 left-1/2 w-px h-1/2 bg-white/70"
                        style={{ transform: `rotate(${angle}deg)`, transformOrigin: 'bottom' }}
                    ></div>
                 );
              })}

              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-inner">
                 <div className="w-12 h-12 rounded-full border-4 border-emerald-500 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full border-2 border-emerald-500"></div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-gray-600 mb-6 text-center">Spin the wheel to randomly select a task category</p>

        {spinResult && (
          <div className="spin-result mb-6 p-4 w-64 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center justify-center gap-3">
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                 <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full border-2 border-white"></div>
                 </div>
              </div>
              <div className="text-center">
                <p className="text-gray-800 font-semibold text-lg">
                  Selected: {spinResult}
                </p>
                <p className="text-gray-600 text-sm">
                  {tasks.filter(task => task.category === spinResult).length} tasks available
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={spinWheel}
            disabled={isSpinning}
            className={`px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all duration-300 ${
              isSpinning
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed scale-95'
                : 'bg-emerald-500 hover:bg-emerald-600 hover:scale-105 text-white shadow-lg hover:shadow-xl'
            }`}
          >
            <RotateCcw size={20} className={isSpinning ? 'animate-spin' : ''} />
            {isSpinning ? 'Spinning...' : 'Spin Wheel'}
          </button>

          {spinResult && (
            <>
              <button
                onClick={goToSelectedTask}
                className="bg-blue-500 hover:bg-blue-600 hover:scale-105 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <List size={20} />
                Go To Task
              </button>
              <button
                onClick={resetSpinWheel}
                className="bg-gray-500 hover:bg-gray-600 hover:scale-105 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <RotateCcw size={20} />
                Reset
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  // Update tasks when data is loaded
  useEffect(() => {
    if (Array.isArray(data) && !isEditing) {
      // Map _id to id for all tasks
      setTasks(data.map((task: any) => ({ ...task, id: task._id })));
    }
  }, [data, isEditing]);

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-900 via-gray-900 to-black">
      {/* Header */}
    
      <header className="bg-transparent px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-white">
              <Target className="text-white" size={24} />
              <span className="text-xl font-bold">Tasko</span>
            </div>
            <nav className="hidden sm:flex items-center gap-6">
              <button
                onClick={() => setCurrentView('tasks')}
                className={`flex items-center gap-2 transition-colors ${
                  currentView === 'tasks' ? 'text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                <List size={16} />
                <span>Task List</span>
              </button>
              <button
                onClick={() => setCurrentView('spin')}
                className={`flex items-center gap-2 transition-colors cursor-pointer ${
                  currentView === 'spin' ? 'text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                <RotateCcw size={16} />
                <span>Spin</span>
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
            {user?.name?.slice(0, 1)}
            </div>
            <span className="text-white text-sm hidden sm:inline">{user?.name?.slice(0, 8)}</span>
            <button
              onClick={handleLogout}
              className="ml-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Welcome Section */}
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <p className="text-white/80 text-lg mb-1">{user?.name?.slice(0, 8)}</p>
          <h1 className="text-white text-2xl sm:text-3xl font-bold">Welcome to Dashboard</h1>
        </div>

        {/* Main Content */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 sm:p-6 lg:p-8">
          {currentView === 'spin' ? (
            <SpinWheelView />
          ) : selectedTask ? (
            <TaskDetailView />
          ) : (
            <>
              {/* Filters Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-semibold text-gray-900">All Task List</h2>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                  {/* Mobile Filter Toggle */}
                  <button
                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                    className="sm:hidden bg-gray-100 px-4 py-2 rounded-lg text-gray-700 font-medium"
                  >
                    Filters
                  </button>

                  {/* Desktop Filters */}
                  <div className="hidden sm:flex items-center gap-3">
                    {/* Category Dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                        className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-lg text-gray-700 flex items-center gap-2 min-w-[180px] justify-between hover:bg-gray-100 transition-colors"
                      >
                        <span className="text-sm">{selectedCategory}</span>
                        <ChevronDown size={16} />
                      </button>
                      {showCategoryDropdown && (
                        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[180px]">
                          {categories.map(category => (
                            <button
                              key={category}
                              onClick={() => {
                                setSelectedCategory(category === 'All' ? 'Select Task Category' : category);
                                setShowCategoryDropdown(false);
                              }}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                            >
                              {category}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Status Dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                        className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-lg text-gray-700 flex items-center gap-2 min-w-[120px] justify-between hover:bg-gray-100 transition-colors"
                      >
                        <span className="text-sm">{selectedStatus}</span>
                        <ChevronDown size={16} />
                      </button>
                      {showStatusDropdown && (
                        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]">
                          {statuses.map(status => (
                            <button
                              key={status}
                              onClick={() => {
                                setSelectedStatus(status);
                                setShowStatusDropdown(false);
                              }}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
                  >
                    <Plus size={16} />
                    Add New Task
                  </button>
                </div>
              </div>

              {/* Mobile Filters */}
              {showMobileFilters && (
                <div className="sm:hidden mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full bg-white border border-gray-200 px-3 py-2 rounded-lg text-gray-700"
                      >
                        <option value="Select Task Category">Select Task Category</option>
                        {categories.filter(cat => cat !== 'All').map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full bg-white border border-gray-200 px-3 py-2 rounded-lg text-gray-700"
                      >
                        {statuses.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Content Grid */}
              <div className="flex gap-6">
                {/* Sidebar Filters - Desktop Only */}
                <div className="hidden lg:block w-64 flex-shrink-0">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="mb-6">
                      <h3 className="font-medium text-gray-900 mb-3 text-sm">Select Task Category</h3>
                      <div className="space-y-2">
                        {categories.map(category => (
                          <label key={category} className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="radio"
                              name="category"
                              checked={selectedCategory === (category === 'All' ? 'Select Task Category' : category)}
                              onChange={() => setSelectedCategory(category === 'All' ? 'Select Task Category' : category)}
                              className="w-4 h-4 text-emerald-500"
                            />
                            <span className="text-sm text-gray-700">{category}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium text-gray-900 mb-3 text-sm">Status</h3>
                      <div className="space-y-2">
                        {statuses.map(status => (
                          <label key={status} className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="radio"
                              name="status"
                              checked={selectedStatus === status}
                              onChange={() => setSelectedStatus(status)}
                              className="w-4 h-4 text-emerald-500"
                            />
                            <span className="text-sm text-gray-700">{status}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tasks Grid */}
                <div className="flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredTasks.map(task => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                  </div>

                  {filteredTasks.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-gray-400 mb-2">
                        <List size={48} className="mx-auto" />
                      </div>
                      <p className="text-gray-600">No tasks found matching your filters</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Add New Task</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Enter task title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  rows={3}
                  placeholder="Enter task description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categories</label>
                <select
                  value={newTask.category}
                  onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  {categories.filter(cat => cat !== 'All').map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newTask.status}
                  onChange={(e) => setNewTask({ ...newTask, status: e.target.value as 'Pending' | 'Ongoing' | 'Done' | 'InProgress' })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="InProgress">InProgress</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Done">Done</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={newTask.endDate}
                  onChange={(e) => setNewTask({ ...newTask, endDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Select end date"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 border border-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTask}
                disabled={!newTask.title.trim() || !newTask.description.trim() || !newTask.endDate.trim() || !newTask.userId.trim()}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white py-2 px-4 rounded-lg transition-colors"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}
      {showCongratsModal && <CongratulationsModal />}
      {showDeleteModal && (
        <Modal isOpen={showDeleteModal} onClose={cancelDelete}>
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 size={32} className="text-red-500" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Task</h3>
            <p className="text-gray-600 mb-6">
              {deleteSuccess 
                ? "Task deleted successfully!" 
                : `Are you sure you want to delete "${taskToDelete?.title}"? This action cannot be undone.`
              }
            </p>
            {!deleteSuccess && (
              <div className="flex gap-3">
                <button
                  onClick={cancelDelete}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors font-medium"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default FullDashboard;