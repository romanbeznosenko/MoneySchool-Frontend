import { Paper, Box, Typography, Chip, LinearProgress } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PeopleIcon from '@mui/icons-material/People';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { motion } from 'framer-motion';

export default function CollectionCard({ collection, onClick }) {
    const progress = collection.goal > 0
        ? Math.min((collection.totalCollected / collection.goal) * 100, 100)
        : 0;

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'primary';
            case 'GOAL_REACHED':
                return 'success';
            case 'CLOSED':
                return 'error';
            case 'ARCHIVED':
                return 'default';
            default:
                return 'default';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'Active';
            case 'GOAL_REACHED':
                return 'Goal Reached';
            case 'CLOSED':
                return 'Closed';
            case 'ARCHIVED':
                return 'Archived';
            default:
                return status;
        }
    };

    const isDeadlinePassed = collection.deadline && new Date(collection.deadline) < new Date();

    const displayAmount = collection.perStudentGoal
        ? `${collection.perStudentGoal.toLocaleString('en-US', { style: 'currency', currency: 'PLN', minimumFractionDigits: 0, maximumFractionDigits: 2 })} / student`
        : null;

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
        >
            <Paper
                elevation={0}
                onClick={onClick}
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                        bgcolor: 'rgba(0, 0, 0, 0.02)',
                    },
                }}
            >
                <Box sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <Typography
                                    variant="body1"
                                    fontWeight={600}
                                    sx={{
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {collection.title}
                                </Typography>
                                <Chip
                                    label={getStatusLabel(collection.status)}
                                    size="small"
                                    color={getStatusColor(collection.status)}
                                    sx={{ flexShrink: 0 }}
                                />
                            </Box>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    mb: 1.5,
                                }}
                            >
                                {collection.description}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="body2" color="text.secondary">
                                Progress
                            </Typography>
                            <Typography variant="body2" fontWeight={500}>
                                {progress.toFixed(0)}%
                            </Typography>
                        </Box>
                        <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{ height: 6, borderRadius: 1 }}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccountBalanceWalletIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">
                                {collection.totalCollected?.toLocaleString('en-US', {
                                    style: 'currency',
                                    currency: 'PLN',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                })} / {collection.goal?.toLocaleString('en-US', {
                                    style: 'currency',
                                    currency: 'PLN',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                })}
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PeopleIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">
                                {collection.studentsPaidInFullCount || 0}/{collection.totalStudentsCount || 0} paid
                            </Typography>
                        </Box>
                    </Box>

                    {displayAmount && (
                        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Typography variant="caption" color="primary" fontWeight={600}>
                                {displayAmount}
                            </Typography>
                        </Box>
                    )}

                    {collection.deadline && (
                        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <ScheduleIcon sx={{ fontSize: 14, color: isDeadlinePassed ? 'error.main' : 'text.secondary' }} />
                            <Typography
                                variant="caption"
                                color={isDeadlinePassed ? 'error' : 'text.secondary'}
                            >
                                Deadline: {new Date(collection.deadline).toLocaleDateString('pl-PL', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                                {isDeadlinePassed && ' (expired)'}
                            </Typography>
                        </Box>
                    )}

                    {collection.class && (
                        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary">
                                Class: {collection.class.name}
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Paper>
        </motion.div>
    );
}
