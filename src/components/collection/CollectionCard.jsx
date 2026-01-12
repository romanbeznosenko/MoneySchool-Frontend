import { Paper, Box, Typography, Chip, LinearProgress } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PeopleIcon from '@mui/icons-material/People';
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
            case 'ARCHIVED':
                return 'Archived';
            default:
                return status;
        }
    };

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
