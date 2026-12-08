import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  GeneratedQuiz,
  LeaderboardEntry,
  QuizHistoryItem,
  SavedQuizItem,
  UserProfile,
} from '../types/quiz';
import { BLUEPRINT_LIMITS, sanitizeId, sanitizeName, sanitizeTopic } from '../utils/quizLogic';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

export async function ensureUserProfile(user: User, fallbackName?: string): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const docRef = doc(db, 'users', user.uid);
  const resolvedName = sanitizeName(
    user.displayName || fallbackName || user.email?.split('@')[0] || 'Learner'
  );
  const resolvedEmail = (user.email || 'user@example.com').slice(0, BLUEPRINT_LIMITS.EMAIL_MAX);
  const resolvedPhoto = user.photoURL
    ? user.photoURL.slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX)
    : undefined;

  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      const needsSync = data.verifiedStatus !== Boolean(user.emailVerified);
      if (needsSync) {
        await updateDoc(docRef, {
          verifiedStatus: Boolean(user.emailVerified),
          updatedAt: serverTimestamp(),
        });
      }
      return {
        uid: user.uid,
        name: String(data.name || resolvedName),
        email: String(data.email || resolvedEmail),
        verifiedStatus: Boolean(user.emailVerified),
        photoUrl: data.photoUrl ? String(data.photoUrl) : resolvedPhoto,
        totalScore: Number(data.totalScore || 0),
        quizzesCompleted: Number(data.quizzesCompleted || 0),
        createdAt: toIsoString(data.createdAt),
        updatedAt: new Date().toISOString(),
      };
    }

    const payload: Record<string, unknown> = {
      uid: user.uid,
      name: resolvedName,
      email: resolvedEmail,
      verifiedStatus: Boolean(user.emailVerified),
      totalScore: 0,
      quizzesCompleted: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (resolvedPhoto) {
      payload.photoUrl = resolvedPhoto;
    }

    await setDoc(docRef, payload);

    return {
      uid: user.uid,
      name: resolvedName,
      email: resolvedEmail,
      verifiedStatus: Boolean(user.emailVerified),
      photoUrl: resolvedPhoto,
      totalScore: 0,
      quizzesCompleted: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserQuizHistory(uid: string): Promise<QuizHistoryItem[]> {
  const path = 'quizHistory';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        topic: String(data.topic),
        difficulty: data.difficulty,
        questionCount: data.questionCount === 10 ? 10 : 5,
        score: Number(data.score || 0),
        correctCount: Number(data.correctCount || 0),
        wrongCount: Number(data.wrongCount || 0),
        percentage: Number(data.percentage || 0),
        durationSeconds: Number(data.durationSeconds || 0),
        questions: Array.isArray(data.questions) ? data.questions : [],
        userAnswers: Array.isArray(data.userAnswers) ? data.userAnswers : [],
        createdAt: toIsoString(data.createdAt),
      } as QuizHistoryItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSavedQuizzes(uid: string): Promise<SavedQuizItem[]> {
  const path = 'savedQuizzes';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        topic: String(data.topic),
        difficulty: data.difficulty,
        questionCount: data.questionCount === 10 ? 10 : 5,
        questions: Array.isArray(data.questions) ? data.questions : [],
        createdAt: toIsoString(data.createdAt),
      } as SavedQuizItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(collection(db, path), orderBy('totalScore', 'desc'), limit(25));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || 'Learner'),
        photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
        totalScore: Number(data.totalScore || 0),
        quizzesCompleted: Number(data.quizzesCompleted || 0),
        bestAccuracy: Number(data.bestAccuracy || 0),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordQuizAttempt(params: {
  profile: UserProfile;
  quiz: GeneratedQuiz;
  userAnswers: number[];
  score: number;
  correctCount: number;
  wrongCount: number;
  percentage: number;
  durationSeconds: number;
  previousBestAccuracy: number;
}): Promise<{ historyItem: QuizHistoryItem; updatedProfile: UserProfile }> {
  const {
    profile,
    quiz,
    userAnswers,
    score,
    correctCount,
    wrongCount,
    percentage,
    durationSeconds,
    previousBestAccuracy,
  } = params;

  const historyId = sanitizeId(`hist_${profile.uid.slice(0, 8)}_${Date.now()}`);
  const historyPath = `quizHistory/${historyId}`;
  const cleanTopic = sanitizeTopic(quiz.topic);
  const normalizedAnswers = quiz.questions.map((_, i) => {
    const ans = userAnswers[i];
    return typeof ans === 'number' && Number.isInteger(ans) ? ans : -1;
  });

  try {
    await setDoc(doc(db, 'quizHistory', historyId), {
      id: historyId,
      userId: profile.uid,
      topic: cleanTopic,
      difficulty: quiz.difficulty,
      questionCount: quiz.questionCount,
      score,
      correctCount,
      wrongCount,
      percentage,
      durationSeconds,
      questions: quiz.questions.slice(0, 10),
      userAnswers: normalizedAnswers.slice(0, 10),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, historyPath);
  }

  const nextTotalScore = profile.totalScore + score;
  const nextQuizzesCompleted = profile.quizzesCompleted + 1;
  const userPath = `users/${profile.uid}`;

  try {
    await updateDoc(doc(db, 'users', profile.uid), {
      totalScore: nextTotalScore,
      quizzesCompleted: nextQuizzesCompleted,
      verifiedStatus: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  const leaderboardPath = `leaderboard/${profile.uid}`;
  const leaderboardRef = doc(db, 'leaderboard', profile.uid);
  const bestAccuracy = Math.max(previousBestAccuracy, percentage);

  try {
    const existingLb = await getDoc(leaderboardRef);
    const lbPayload: Record<string, unknown> = {
      uid: profile.uid,
      displayName: sanitizeName(profile.name),
      totalScore: nextTotalScore,
      quizzesCompleted: nextQuizzesCompleted,
      bestAccuracy,
      updatedAt: serverTimestamp(),
    };
    if (profile.photoUrl) {
      lbPayload.photoUrl = profile.photoUrl.slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX);
    }

    if (existingLb.exists()) {
      await updateDoc(leaderboardRef, {
        displayName: sanitizeName(profile.name),
        ...(profile.photoUrl ? { photoUrl: profile.photoUrl.slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX) } : {}),
        totalScore: nextTotalScore,
        quizzesCompleted: nextQuizzesCompleted,
        bestAccuracy,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(leaderboardRef, lbPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, leaderboardPath);
  }

  const nowIso = new Date().toISOString();
  return {
    historyItem: {
      id: historyId,
      userId: profile.uid,
      topic: cleanTopic,
      difficulty: quiz.difficulty,
      questionCount: quiz.questionCount,
      score,
      correctCount,
      wrongCount,
      percentage,
      durationSeconds,
      questions: quiz.questions,
      userAnswers: normalizedAnswers,
      createdAt: nowIso,
    },
    updatedProfile: {
      ...profile,
      totalScore: nextTotalScore,
      quizzesCompleted: nextQuizzesCompleted,
      verifiedStatus: true,
      updatedAt: nowIso,
    },
  };
}

export async function saveQuizForLater(uid: string, quiz: GeneratedQuiz): Promise<SavedQuizItem> {
  const savedId = sanitizeId(`saved_${uid.slice(0, 8)}_${Date.now()}`);
  const path = `savedQuizzes/${savedId}`;
  const cleanTopic = sanitizeTopic(quiz.topic);

  try {
    await setDoc(doc(db, 'savedQuizzes', savedId), {
      id: savedId,
      userId: uid,
      topic: cleanTopic,
      difficulty: quiz.difficulty,
      questionCount: quiz.questionCount,
      questions: quiz.questions.slice(0, 10),
      createdAt: serverTimestamp(),
    });

    return {
      id: savedId,
      userId: uid,
      topic: cleanTopic,
      difficulty: quiz.difficulty,
      questionCount: quiz.questionCount,
      questions: quiz.questions,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeSavedQuiz(savedId: string): Promise<void> {
  const path = `savedQuizzes/${savedId}`;
  try {
    await deleteDoc(doc(db, 'savedQuizzes', savedId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function removeHistoryItem(historyId: string): Promise<void> {
  const path = `quizHistory/${historyId}`;
  try {
    await deleteDoc(doc(db, 'quizHistory', historyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
