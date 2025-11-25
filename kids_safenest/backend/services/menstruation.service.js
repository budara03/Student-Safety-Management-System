import db from '../config/db.js'

class MenstruationService {
  // Profile
  async getProfile(userId) {
    return db('menstruation_profiles').where({ user_id: userId }).first();
  }

  async saveProfile(userId, { cycleLength, lastPeriod }) {
    const existing = await this.getProfile(userId);

    if (existing) {
      await db('menstruation_profiles')
        .where({ user_id: userId })
        .update({
          cycle_length: cycleLength,
          last_period: lastPeriod,
          updated_at: db.fn.now()
        });
      return this.getProfile(userId);
    } else {
      const [id] = await db('menstruation_profiles').insert({
        user_id: userId,
        cycle_length: cycleLength,
        last_period: lastPeriod
      });
      return db('menstruation_profiles').where({ id }).first();
    }
  }

  async deleteProfile(id, userId) {
    return db('menstruation_profiles').where({ id, user_id: userId }).del();
  }

  // Symptoms
  async addSymptom(userId, { symptom, severity, notes, date, phase }) {
    const [row] = await db('menstruation_symptoms')
      .insert({
        user_id: userId,
        symptom,
        severity: severity || 'mild',
        notes,
        date,
        phase
      })
      .returning(['id', 'user_id as userId', 'symptom', 'severity', 'notes', 'date', 'phase', 'created_at as createdAt']);
    return row;
  }

  async deleteSymptom(userId, id) {
    return db('menstruation_symptoms').where({ id, user_id: userId }).del();
  }

  async getSymptoms(userId) {
    const profile = await this.getProfile(userId);
    if (!profile) {
      return db('menstruation_symptoms').where({ user_id: userId }).orderBy('date', 'desc');
    }
    const start = profile.last_period;
    const next = this.#computeNextPeriodDate(profile.last_period, profile.cycle_length);
    return db('menstruation_symptoms')
      .where({ user_id: userId })
      .andWhere('date', '>=', start)
      .andWhere('date', '<', next)
      .orderBy('date', 'desc');
  }

  // Moods
  async addMood(userId, { mood, energy, notes, date }) {
    const [row] = await db('menstruation_moods')
      .insert({
        user_id: userId,
        mood,
        energy: energy ?? 5,
        notes,
        date
      })
      .returning(['id', 'user_id as userId', 'mood', 'energy', 'notes', 'date', 'created_at as createdAt']);
    return row;
  }

  async deleteMood(userId, id) {
    return db('menstruation_moods').where({ id, user_id: userId }).del();
  }

  async getMoods(userId) {
    const profile = await this.getProfile(userId);
    if (!profile) {
      return db('menstruation_moods').where({ user_id: userId }).orderBy('date', 'desc');
    }
    const start = profile.last_period;
    const next = this.#computeNextPeriodDate(profile.last_period, profile.cycle_length);
    return db('menstruation_moods')
      .where({ user_id: userId })
      .andWhere('date', '>=', start)
      .andWhere('date', '<', next)
      .orderBy('date', 'desc');
  }

  // Internal helper to compute next period date string (YYYY-MM-DD)
  #computeNextPeriodDate(lastPeriod, cycleLength) {
    const d = new Date(lastPeriod);
    d.setDate(d.getDate() + Number(cycleLength || 28));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  async purgeOutOfWindow(userId) {
    const profile = await this.getProfile(userId);
    if (!profile) return;
    const start = profile.last_period;
    const next = this.#computeNextPeriodDate(profile.last_period, profile.cycle_length);
    // Delete moods and symptoms outside [start, next)
    await db('menstruation_moods')
      .where({ user_id: userId })
      .andWhere((qb) => {
        qb.where('date', '<', start).orWhere('date', '>=', next);
      })
      .del();
    await db('menstruation_symptoms')
      .where({ user_id: userId })
      .andWhere((qb) => {
        qb.where('date', '<', start).orWhere('date', '>=', next);
      })
      .del();
  }
}

export default new MenstruationService();
