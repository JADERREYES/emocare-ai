import EmotionalDiary from '@/components/diary/EmotionalDiary';
import ProgressChart from '@/components/diary/ProgressChart';
import { Container, Grid } from '@mui/material';

export default function DiaryPage() {
    return (
        <Container sx={{ py: 4 }}>
            <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <EmotionalDiary />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <ProgressChart />
                </Grid>
            </Grid>
        </Container>
    );
}