'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, PlayCircle, BookOpen, Award, Play, CheckCircle, Clock, X } from 'lucide-react'

const courses = [
    {
        id: 1,
        title: 'Crypto Basics',
        description: 'Learn the fundamentals of cryptocurrency and blockchain technology.',
        lessons: 8,
        duration: '2 hours',
        level: 'Beginner',
        icon: BookOpen,
        videos: [
            { id: 1, title: 'What is Cryptocurrency?', duration: '12:30', completed: false },
            { id: 2, title: 'Understanding Blockchain', duration: '15:00', completed: false },
            { id: 3, title: 'Bitcoin Explained', duration: '18:45', completed: false },
            { id: 4, title: 'Altcoins & Tokens', duration: '14:20', completed: false },
        ]
    },
    {
        id: 2,
        title: 'Spot Trading 101',
        description: 'Master the basics of buying and selling cryptocurrencies.',
        lessons: 6,
        duration: '1.5 hours',
        level: 'Beginner',
        icon: PlayCircle,
        videos: [
            { id: 1, title: 'Your First Trade', duration: '10:00', completed: false },
            { id: 2, title: 'Market vs Limit Orders', duration: '12:15', completed: false },
            { id: 3, title: 'Reading Price Charts', duration: '20:00', completed: false },
        ]
    },
    {
        id: 3,
        title: 'Futures Trading',
        description: 'Learn how to trade with leverage and manage risk.',
        lessons: 10,
        duration: '3 hours',
        level: 'Intermediate',
        icon: GraduationCap,
        videos: [
            { id: 1, title: 'Intro to Futures', duration: '15:00', completed: false },
            { id: 2, title: 'Understanding Leverage', duration: '18:30', completed: false },
            { id: 3, title: 'Margin & Liquidation', duration: '22:00', completed: false },
            { id: 4, title: 'Risk Management', duration: '25:00', completed: false },
        ]
    },
    {
        id: 4,
        title: 'Technical Analysis',
        description: 'Read charts and identify trading opportunities.',
        lessons: 12,
        duration: '4 hours',
        level: 'Advanced',
        icon: Award,
        videos: [
            { id: 1, title: 'Candlestick Patterns', duration: '20:00', completed: false },
            { id: 2, title: 'Support & Resistance', duration: '18:00', completed: false },
            { id: 3, title: 'Moving Averages', duration: '15:00', completed: false },
            { id: 4, title: 'RSI & MACD', duration: '22:00', completed: false },
        ]
    },
]

export default function LearnPage() {
    const [selectedCourse, setSelectedCourse] = useState<typeof courses[0] | null>(null)
    const [showVideoModal, setShowVideoModal] = useState(false)
    const [currentVideo, setCurrentVideo] = useState<{ title: string; duration: string } | null>(null)

    const openCourse = (course: typeof courses[0]) => {
        setSelectedCourse(course)
    }

    const playVideo = (video: { title: string; duration: string }) => {
        setCurrentVideo(video)
        setShowVideoModal(true)
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-2">Learn to Trade</h1>
                <p className="text-dark-400">Step-by-step video guides to help you become a confident trader</p>
            </div>

            {/* Progress Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card bg-gradient-to-r from-primary-500/10 to-primary-600/10 border-primary-500/30"
            >
                <div className="flex items-center gap-4">
                    <div className="p-4 bg-primary-500/20 rounded-xl">
                        <GraduationCap className="w-8 h-8 text-primary-400" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-xl font-semibold">Your Learning Progress</h2>
                        <p className="text-dark-400">0 of {courses.length} courses completed</p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold text-primary-400">0%</p>
                        <p className="text-sm text-dark-400">Complete</p>
                    </div>
                </div>
                <div className="mt-4 h-2 bg-dark-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full transition-all duration-500" style={{ width: '0%' }} />
                </div>
            </motion.div>

            {/* Courses Grid */}
            <div className="grid md:grid-cols-2 gap-6">
                {courses.map((course, index) => (
                    <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => openCourse(course)}
                        className="card-hover group cursor-pointer"
                    >
                        <div className="flex items-start gap-4">
                            <div className="p-4 bg-primary-500/10 rounded-xl group-hover:bg-primary-500/20 transition-colors">
                                <course.icon className="w-8 h-8 text-primary-400" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-lg font-semibold">{course.title}</h3>
                                    <span className={`px-2 py-0.5 rounded text-xs ${course.level === 'Beginner' ? 'bg-success-500/20 text-success-400' :
                                            course.level === 'Intermediate' ? 'bg-primary-500/20 text-primary-400' :
                                                'bg-danger-500/20 text-danger-400'
                                        }`}>
                                        {course.level}
                                    </span>
                                </div>
                                <p className="text-dark-400 text-sm mb-4">{course.description}</p>
                                <div className="flex items-center gap-4 text-sm text-dark-400">
                                    <span className="flex items-center gap-1">
                                        <PlayCircle className="w-4 h-4" /> {course.videos.length} videos
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" /> {course.duration}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Featured Video */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
            >
                <h2 className="text-xl font-semibold mb-4">🎬 Featured Tutorial</h2>
                <div
                    onClick={() => playVideo({ title: 'Getting Started with CryptoTrade', duration: '5:00' })}
                    className="relative aspect-video bg-dark-700 rounded-xl overflow-hidden group cursor-pointer"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-purple-500/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 bg-primary-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Play className="w-10 h-10 text-white ml-1" />
                        </div>
                    </div>
                    <div className="absolute bottom-4 left-4">
                        <h3 className="text-lg font-semibold text-white">Getting Started with CryptoTrade</h3>
                        <p className="text-dark-300 text-sm">5-minute platform overview</p>
                    </div>
                </div>
            </motion.div>

            {/* Tips */}
            <div className="card">
                <h2 className="text-xl font-semibold mb-4">💡 Quick Tips</h2>
                <ul className="space-y-3 text-dark-300">
                    <li className="flex items-start gap-2">
                        <span className="text-primary-400">•</span>
                        Start with spot trading before moving to futures
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-primary-400">•</span>
                        Never invest more than you can afford to lose
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-primary-400">•</span>
                        Always use stop-loss orders to manage risk
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-primary-400">•</span>
                        Contact our support team anytime for guidance
                    </li>
                </ul>
            </div>

            {/* Course Detail Modal */}
            {selectedCourse && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="card w-full max-w-2xl max-h-[80vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary-500/20 rounded-xl">
                                    <selectedCourse.icon className="w-6 h-6 text-primary-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{selectedCourse.title}</h2>
                                    <p className="text-dark-400 text-sm">{selectedCourse.duration} • {selectedCourse.level}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedCourse(null)} className="text-dark-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-dark-300 mb-6">{selectedCourse.description}</p>

                        <h3 className="text-lg font-semibold mb-4">Course Content</h3>
                        <div className="space-y-2">
                            {selectedCourse.videos.map((video, index) => (
                                <div
                                    key={video.id}
                                    onClick={() => playVideo(video)}
                                    className="flex items-center gap-4 p-4 bg-dark-700/50 rounded-xl hover:bg-dark-700 cursor-pointer transition-colors"
                                >
                                    <div className="w-10 h-10 bg-primary-500/20 rounded-full flex items-center justify-center">
                                        {video.completed ? (
                                            <CheckCircle className="w-5 h-5 text-green-400" />
                                        ) : (
                                            <Play className="w-5 h-5 text-primary-400" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-white">Lesson {index + 1}: {video.title}</p>
                                        <p className="text-dark-400 text-sm">{video.duration}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Video Player Modal */}
            {showVideoModal && currentVideo && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-4xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-white">{currentVideo.title}</h2>
                            <button onClick={() => setShowVideoModal(false)} className="text-dark-400 hover:text-white">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="aspect-video bg-dark-900 rounded-xl flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Play className="w-10 h-10 text-primary-400" />
                                </div>
                                <p className="text-dark-400">Video content would be loaded here</p>
                                <p className="text-dark-500 text-sm mt-2">Duration: {currentVideo.duration}</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    )
}
