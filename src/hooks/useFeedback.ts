import { useCallback } from 'react';
import { useOptions } from '../context/OptionsContext';
import { OPTION_HAPTICS, OPTION_SOUND } from '../services/OptionsService';
import { FeedbackEvent, playSound, vibrate } from '../services/FeedbackService';

/** Gibt Vibration und/oder Töne aus, je nach Einstellung. */
const useFeedback = () => {
    const { isOn } = useOptions();
    const haptics = isOn(OPTION_HAPTICS);
    const sound = isOn(OPTION_SOUND);

    return useCallback(
        (event: FeedbackEvent) => {
            if (haptics) vibrate(event);
            if (sound) playSound(event);
        },
        [haptics, sound]
    );
};

export default useFeedback;
