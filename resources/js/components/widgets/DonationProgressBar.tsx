import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence} from 'framer-motion';

interface DonationData {
    streamer_id: string;
    current_amount: number;
    goal_amount: number;
}
