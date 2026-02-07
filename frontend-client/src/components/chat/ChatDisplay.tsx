import { Box, Typography, Button, Paper, Stack } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';

export const CrisisAlert = ({ response }: { response: any }) => {
    if (!response.isCrisis) return null;

    return (
        <Paper
            elevation={5}
            sx={{
                p: 3,
                my: 2,
                bgcolor: '#2D0000',
                border: '2px solid #FF0000',
                borderRadius: 3,
                animation: 'pulse 2s infinite' // Opcional: efecto de parpadeo suave
            }}
        >
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <WarningAmberIcon sx={{ color: '#FF0000', fontSize: 40 }} />
                <Typography variant="h6" color="#FFCCCC" fontWeight="bold">
                    {response.message}
                </Typography>
            </Stack>

            <Typography variant="body2" color="#FF9999" sx={{ mb: 3 }}>
                {response.instruction}
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                {response.resources.map((res: any) => (
                    <Button
                        key={res.name}
                        variant="contained"
                        fullWidth
                        startIcon={<PhoneInTalkIcon />}
                        href={`tel:${res.contact}`}
                        sx={{
                            bgcolor: '#FF0000',
                            '&:hover': { bgcolor: '#B30000' },
                            textAlign: 'left',
                            justifyContent: 'flex-start',
                            p: 1.5
                        }}
                    >
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', display: 'block' }}>
                                {res.name} ({res.contact})
                            </Typography>
                            <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                {res.description}
                            </Typography>
                        </Box>
                    </Button>
                ))}
            </Box>
        </Paper>
    );
};