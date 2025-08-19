'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Clock, 
  Target, 
  CheckCircle, 
  XCircle, 
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Eye,
  Filter,
  Search,
  Award,
  BookOpen,
  Clock3
} from 'lucide-react';
import { profileAPI } from '../../utils/api';

const QuestionHistoryPage = () => {
  const router = useRouter();
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [submissionDetails, setSubmissionDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterMilestone, setFilterMilestone] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // date, score, time

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const data = await profileAPI.getUserSubmissions();
      setSubmissions(data.submissions || []);
    } catch (err) {
      console.error('Error fetching submissions:', err);
      setError('Failed to load submission history');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissionDetails = async (submissionId) => {
    try {
      setLoading(true);
      const data = await profileAPI.getSubmissionDetails(submissionId);
      setSubmissionDetails(data);
      setSelectedSubmission(submissionId);
    } catch (err) {
      console.error('Error fetching submission details:', err);
      setError('Failed to load submission details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (hours) => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours}h ${minutes}m`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/20';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/20';
    return 'bg-red-100 dark:bg-red-900/20';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'incomplete':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getImprovementIcon = (improvement) => {
    if (!improvement) return <Minus className="w-4 h-4 text-gray-400" />;
    if (improvement > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    return <TrendingDown className="w-4 h-4 text-red-500" />;
  };

  const getImprovementColor = (improvement) => {
    if (!improvement) return 'text-gray-500';
    if (improvement > 0) return 'text-green-600';
    return 'text-red-600';
  };

  const filteredSubmissions = submissions
    .filter(submission => 
      filterMilestone === 'all' || submission.milestone_id.toString() === filterMilestone
    )
    .filter(submission =>
      submission.milestone_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.submission_id.toString().includes(searchTerm)
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.score - a.score;
        case 'time':
          return a.time_spent_hours - b.time_spent_hours;
        default:
          return new Date(b.submitted_at) - new Date(a.submitted_at);
      }
    });

  const uniqueMilestones = [...new Set(submissions.map(s => s.milestone_id))];

  if (loading && !submissions.length) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <div className="text-lg font-semibold">Loading your question history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="text-red-600 text-center">
          <div className="text-lg font-semibold mb-2">Error Loading Question History</div>
          <div className="text-sm">{error}</div>
          <button 
            onClick={fetchSubmissions} 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white">
      {/* Header */}
      <header className="w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <h1 className="text-2xl font-bold text-blue-600">Question History</h1>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Review your test attempts and learn from mistakes
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {!selectedSubmission ? (
          // Submissions List View
          <div className="space-y-6">
            {/* Filters and Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by milestone or submission ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <select
                    value={filterMilestone}
                    onChange={(e) => setFilterMilestone(e.target.value)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Milestones</option>
                    {uniqueMilestones.map(milestoneId => {
                      const milestone = submissions.find(s => s.milestone_id === milestoneId);
                      return (
                        <option key={milestoneId} value={milestoneId}>
                          {milestone?.milestone_name}
                        </option>
                      );
                    })}
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="score">Sort by Score</option>
                    <option value="time">Sort by Time</option>
                  </select>
                </div>

                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {filteredSubmissions.length} of {submissions.length} submissions
                </div>
              </div>
            </div>

            {/* Submissions Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredSubmissions.map((submission) => (
                <div
                  key={submission.submission_id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => fetchSubmissionDetails(submission.submission_id)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {submission.milestone_name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Submission #{submission.submission_id}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                      {submission.status}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Score</span>
                      <span className={`text-lg font-bold ${getScoreColor(submission.score)}`}>
                        {submission.score.toFixed(1)}%
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Questions</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {submission.questions_attempted}/{submission.total_questions}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Time</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatDuration(submission.time_spent_hours)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(submission.submitted_at)}
                    </div>
                    <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700">
                      <Eye className="w-3 h-3" />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredSubmissions.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-500 dark:text-gray-400">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No submissions found</p>
                  <p className="text-sm">Try adjusting your filters or search terms</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          // Submission Details View
          <div className="space-y-6">
            {submissionDetails && (
              <>
                {/* Submission Header */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <button
                        onClick={() => {
                          setSelectedSubmission(null);
                          setSubmissionDetails(null);
                        }}
                        className="flex items-center gap-2 px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium mb-3"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Submissions
                      </button>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {submissionDetails.submission.milestone_name}
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        Submission #{submissionDetails.submission.submission_id}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${getScoreColor(submissionDetails.submission.score)}`}>
                        {submissionDetails.submission.score.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Final Score</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {submissionDetails.submission.questions_attempted}
                      </div>
                      <div className="text-blue-700 dark:text-blue-300">Questions Attempted</div>
                    </div>
                    
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {submissionDetails.questions.filter(q => q.is_correct).length}
                      </div>
                      <div className="text-green-700 dark:text-green-300">Correct Answers</div>
                    </div>
                    
                    <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                        {submissionDetails.questions.filter(q => !q.is_correct).length}
                      </div>
                      <div className="text-red-700 dark:text-red-300">Incorrect Answers</div>
                    </div>
                    
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {formatDuration(submissionDetails.submission.time_spent_hours)}
                      </div>
                      <div className="text-purple-700 dark:text-purple-300">Time Spent</div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>Submitted: {formatDate(submissionDetails.submission.submitted_at)}</span>
                      <span>Status: {submissionDetails.submission.status}</span>
                    </div>
                  </div>
                </div>

                {/* Questions List */}
                <div className="space-y-4">
                  {submissionDetails.questions.map((question, index) => (
                    <div
                      key={question.question_id}
                      className={`bg-white dark:bg-gray-800 rounded-lg shadow border-l-4 p-6 ${
                        question.is_correct 
                          ? 'border-l-green-500' 
                          : 'border-l-red-500'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                              Question {index + 1}
                            </span>
                            {question.is_correct ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-500" />
                            )}
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                            {question.question_text}
                          </h3>
                        </div>
                      </div>

                      {/* Options */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        {Object.entries(question.options).map(([key, value]) => (
                          <div
                            key={key}
                            className={`p-3 rounded-lg border-2 ${
                              question.user_answer.includes(key)
                                ? question.is_correct
                                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                  : 'border-red-500 bg-red-50 dark:bg-red-900/20'
                                : question.correct_answer.includes(key)
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                : 'border-gray-200 dark:border-gray-600'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`font-medium ${
                                question.user_answer.includes(key)
                                  ? question.is_correct
                                    ? 'text-green-700 dark:text-green-300'
                                    : 'text-red-700 dark:text-red-300'
                                  : question.correct_answer.includes(key)
                                  ? 'text-green-700 dark:text-green-300'
                                  : 'text-gray-700 dark:text-gray-300'
                              }`}>
                                {key}.
                              </span>
                              <span className={`${
                                question.user_answer.includes(key)
                                  ? question.is_correct
                                    ? 'text-green-700 dark:text-green-300'
                                    : 'text-red-700 dark:text-red-300'
                                  : question.correct_answer.includes(key)
                                  ? 'text-green-700 dark:text-green-300'
                                  : 'text-gray-700 dark:text-gray-300'
                              }`}>
                                {value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Answer Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600 dark:text-gray-400">Your Answer:</span>
                          <span className={`font-medium ${
                            question.is_correct ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {question.user_answer.join(', ')}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600 dark:text-gray-400">Correct Answer:</span>
                          <span className="font-medium text-green-600">
                            {question.correct_answer.replace(/[\[\]']/g, '')}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600 dark:text-gray-400">Time Spent:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {question.time_spent_seconds}s
                          </span>
                        </div>
                      </div>

                      {/* Explanation */}
                      {question.explanation && (
                        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                            Explanation:
                          </h4>
                          <p className="text-blue-700 dark:text-blue-300 text-sm">
                            {question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionHistoryPage;
