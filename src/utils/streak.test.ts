import { registerWin, getEffectiveStreak } from './streak';

const base = { streak: 0, nrSolved: 0, nrAttempted: 0 };

describe('Serie', () => {
    it('zählt aufeinanderfolgende Tage', () => {
        let s = registerWin(base, '2027-02-27');
        expect(s.streak).toBe(1);
        s = registerWin(s, '2027-02-28');
        expect(s.streak).toBe(2);
        s = registerWin(s, '2027-03-01');
        expect(s.streak).toBe(3);
    });

    it('zählt am selben Tag nicht doppelt', () => {
        let s = registerWin(base, '2027-05-10');
        s = registerWin(s, '2027-05-10');
        expect(s.streak).toBe(1);
    });

    it('beginnt nach einer Lücke bei 1', () => {
        let s = registerWin({ ...base, streak: 5, lastSolvedDate: '2027-05-10' }, '2027-05-12');
        expect(s.streak).toBe(1);
    });

    it('führt eine alte Serie ohne Datum weiter', () => {
        expect(registerWin({ ...base, streak: 4 }, '2027-05-10').streak).toBe(5);
    });

    it('zeigt eine abgelaufene Serie als 0', () => {
        const s = { ...base, streak: 7, lastSolvedDate: '2027-05-10' };
        expect(getEffectiveStreak(s, '2027-05-10')).toBe(7);
        expect(getEffectiveStreak(s, '2027-05-11')).toBe(7);
        expect(getEffectiveStreak(s, '2027-05-12')).toBe(0);
        expect(getEffectiveStreak({ ...base, streak: 3 }, '2027-05-12')).toBe(3);
    });
});
