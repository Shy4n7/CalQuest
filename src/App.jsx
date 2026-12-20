import { useState, useEffect, lazy, Suspense } from 'react';
import StarfieldBackground from './components/StarfieldBackground';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import LessonSelector from './components/LessonSelector';
import ConceptIntro from './components/ConceptIntro';
import SlopeVisualizer from './components/visualizers/SlopeVisualizer';
import IntegralVisualizer from './components/visualizers/IntegralVisualizer';
import LimitVisualizer from './components/visualizers/LimitVisualizer';
import OrbitalMechanicsVisualizer from './components/visualizers/OrbitalMechanicsVisualizer';
import EscapeVelocityVisualizer from './components/visualizers/EscapeVelocityVisualizer';
import Quiz from './components/Quiz';
import QuizComplete from './components/QuizComplete';
import Leaderboard from './components/Leaderboard';
import Achievements from './components/Achievements';
import Profile from './components/Profile';
import Settings from './components/Settings';
import AuthModal from './components/AuthModal';
import AITutor from './components/AITutor';
import TutorButton from './components/TutorButton';
// Astrophysics components - Using 2D versions for compatibility
import CosmicCalculator from './components/astrophysics/CosmicCalculator';
import AstrophysicsHub from './components/astrophysics/AstrophysicsHub';
import GravityWells2D from './components/astrophysics/GravityWells2D';
import BlackHole2D from './components/astrophysics/BlackHole2D';
// Lazy-loaded advanced simulators
const OrbitBuilder = lazy(() => import('./components/astrophysics/OrbitBuilder'));
const SpectraAnalyzer = lazy(() => import('./components/astrophysics/SpectraAnalyzer'));
const PhaseSpaceExplorer = lazy(() => import('./components/astrophysics/PhaseSpaceExplorer'));
const WaveSolver = lazy(() => import('./components/astrophysics/WaveSolver'));
import { getRandomQuestions } from './utils/quizData';
import useAuthStore from './store/authStore';
import useLessonStore from './store/lessonStore';
import './App.css';

function App() {
    console.log('App component rendering...');
    const [currentView, setCurrentView] = useState('dashboard');
    const [currentModule, setCurrentModule] = useState(null);
    const [lessonStep, setLessonStep] = useState('intro'); // intro, visualizer, quiz, complete
    const [quizQuestions, setQuizQuestions] = useState([]);
    const [quizResults, setQuizResults] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);

    // TEMPORARILY DISABLED - Auth stores causing render error
    // const { checkAuth, isAuthenticated } = useAuthStore();
    // const { fetchLessons } = useLessonStore();

    // Handle navigation - open auth modal for login/register
    const handleNavigate = (view) => {
        if (view === 'login' || view === 'register') {
            setShowAuthModal(true);
        } else {
            setCurrentView(view);
        }
    };


    // Auth check temporarily disabled - causing render error
    // TODO: Fix auth initialization

    const handleStartLesson = (moduleId) => {
        setCurrentModule(moduleId)
        setLessonStep('intro')
        setCurrentView('lesson')
    }

    const handleConceptNext = () => {
        setLessonStep('visualizer')
    }

    const handleVisualizerNext = () => {
        const questions = getRandomQuestions(currentModule, 5)
        setQuizQuestions(questions)
        setLessonStep('quiz')
    }

    const handleQuizComplete = (results) => {
        setQuizResults(results)
        setLessonStep('complete')
    }

    const handleContinue = () => {
        setCurrentView('dashboard')
        setCurrentModule(null)
        setLessonStep('intro')
        setQuizResults(null)
    }

    const renderLessonContent = () => {
        if (lessonStep === 'intro') {
            return <ConceptIntro concept={currentModule} onNext={handleConceptNext} />
        }

        if (lessonStep === 'visualizer') {
            return (
                <div className="space-y-8">
                    {currentModule === 'derivatives' && <SlopeVisualizer />}
                    {currentModule === 'integrals' && <IntegralVisualizer />}
                    {currentModule === 'limits' && <LimitVisualizer />}
                    {currentModule === 'orbital-mechanics' && <OrbitalMechanicsVisualizer />}
                    {currentModule === 'escape-velocity' && <EscapeVelocityVisualizer />}
                    {currentModule === 'gravitational-acceleration' && <OrbitalMechanicsVisualizer />}
                    {currentModule === 'light-spectra' && <IntegralVisualizer />}

                    <div className="flex justify-center">
                        <button
                            onClick={handleVisualizerNext}
                            className="px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white text-lg font-bold rounded-xl shadow-lg hover:shadow-2xl transition-shadow"
                        >
                            Ready for Quiz! →
                        </button>
                    </div>
                </div>
            )
        }

        if (lessonStep === 'quiz') {
            return (
                <Quiz
                    questions={quizQuestions}
                    onComplete={handleQuizComplete}
                    moduleId={currentModule}
                />
            )
        }

        if (lessonStep === 'complete') {
            return <QuizComplete results={quizResults} onContinue={handleContinue} />
        }
    }

    return (
        <>
            <StarfieldBackground />
            <div className="min-h-screen relative">
                <Header onNavigate={handleNavigate} />

                {/* Global Back Button - Hidden on dashboard */}
                {currentView !== 'dashboard' && (
                    <button
                        onClick={() => setCurrentView('dashboard')}
                        className="fixed top-20 left-4 z-50 bg-surface/90 backdrop-blur-sm p-3 rounded-lg border border-gray-700 hover:bg-surface transition-all hover:scale-110"
                        title="Back to Dashboard"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-textPrimary">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                )}


                <main className="container mx-auto px-4 py-8">
                    {currentView === 'dashboard' && (
                        <Dashboard onNavigate={handleNavigate} onStartLesson={handleStartLesson} />
                    )}
                    {currentView === 'lessons' && (
                        <LessonSelector onNavigate={setCurrentView} onStartLesson={handleStartLesson} />
                    )}
                    {currentView === 'leaderboard' && (
                        <Leaderboard onNavigate={setCurrentView} />
                    )}
                    {currentView === 'cosmic-calculator' && (
                        <CosmicCalculator onNavigate={setCurrentView} />
                    )}
                    {currentView === 'astrophysics-hub' && (
                        <AstrophysicsHub onNavigate={setCurrentView} />
                    )}
                    {currentView === 'gravity-wells' && (
                        <GravityWells2D onNavigate={setCurrentView} />
                    )}
                    {currentView === 'black-hole' && (
                        <BlackHole2D onNavigate={setCurrentView} />
                    )}
                    {currentView === 'orbit-builder' && (
                        <Suspense fallback={<div className="text-center text-white p-8">Loading Orbit Builder...</div>}>
                            <OrbitBuilder onNavigate={setCurrentView} />
                        </Suspense>
                    )}
                    {currentView === 'spectra-analyzer' && (
                        <Suspense fallback={<div className="text-center text-white p-8">Loading Spectra Analyzer...</div>}>
                            <SpectraAnalyzer onNavigate={setCurrentView} />
                        </Suspense>
                    )}
                    {currentView === 'phase-space' && (
                        <Suspense fallback={<div className="text-center text-white p-8">Loading Phase Space Explorer...</div>}>
                            <PhaseSpaceExplorer onNavigate={setCurrentView} />
                        </Suspense>
                    )}
                    {currentView === 'wave-solver' && (
                        <Suspense fallback={<div className="text-center text-white p-8">Loading Wave Solver...</div>}>
                            <WaveSolver onNavigate={setCurrentView} />
                        </Suspense>
                    )}
                    {currentView === 'achievements' && (
                        <Achievements onNavigate={setCurrentView} />
                    )}
                    {currentView === 'profile' && (
                        <Profile onNavigate={setCurrentView} />
                    )}
                    {currentView === 'settings' && (
                        <Settings onNavigate={setCurrentView} />
                    )}
                    {currentView === 'lesson' && renderLessonContent()}
                </main>
            </div>

            {/* Auth Modal */}
            {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

            {/* AI Tutor Modal */}
            <AITutor />

            {/* AI Tutor Floating Button - Show on lesson and astrophysics views */}
            {
                (currentView === 'lesson' || currentView.includes('astrophysics') || currentView === 'cosmic-calculator' || currentView === 'gravity-wells' || currentView === 'black-hole' || currentView === 'orbit-builder' || currentView === 'spectra-analyzer' || currentView === 'phase-space' || currentView === 'wave-solver') && (
                    <TutorButton />
                )
            }
        </>
    )
}

export default App
