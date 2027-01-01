import { db } from "../firebase.js";
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const LEGACY_MIGRATION_KEY = "dtuAttendanceLegacyMigrationV1";

// Serialize writes so rapid clicks cannot finish out of order.
const writeQueues = new Map();

function readLocalObject(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "{}");
        return value && typeof value === "object" && !Array.isArray(value)
            ? value
            : {};
    } catch (error) {
        console.warn(`Could not parse legacy ${key} data:`, error);
        return {};
    }
}

function isNonEmpty(value) {
    return Object.keys(value).length > 0;
}

function attendanceDocument(uid) {
    if (!uid) {
        throw new Error("A signed-in user is required to access attendance data.");
    }

    return doc(db, "users", uid, "attendance", "current");
}

function writeLocalBackup(attendance, extraClasses) {
    localStorage.setItem("attendance", JSON.stringify(attendance));
    localStorage.setItem("extraClasses", JSON.stringify(extraClasses));
}

/**
 * Load the signed-in user's cloud data.
 * Legacy browser data is imported only once, and only if this user's
 * Firestore document does not already exist.
 */
export async function loadUserAttendance(uid) {
    const reference = attendanceDocument(uid);
    const snapshot = await getDoc(reference);

    if (snapshot.exists()) {
        const data = snapshot.data() || {};
        const attendance = data.attendance && typeof data.attendance === "object"
            ? data.attendance
            : {};
        const extraClasses = data.extraClasses && typeof data.extraClasses === "object"
            ? data.extraClasses
            : {};

        writeLocalBackup(attendance, extraClasses);
        return { attendance, extraClasses, source: "cloud" };
    }

    let attendance = {};
    let extraClasses = {};

    // The old localStorage keys were shared by the browser, not by account.
    // Import them into the first account that signs in after this migration.
    if (!localStorage.getItem(LEGACY_MIGRATION_KEY)) {
        attendance = readLocalObject("attendance");
        extraClasses = readLocalObject("extraClasses");

        if (isNonEmpty(attendance) || isNonEmpty(extraClasses)) {
            await setDoc(reference, {
                attendance,
                extraClasses,
                updatedAt: serverTimestamp()
            });
        }

        localStorage.setItem(LEGACY_MIGRATION_KEY, uid);
    }

    writeLocalBackup(attendance, extraClasses);
    return { attendance, extraClasses, source: "local-or-empty" };
}

/**
 * Persist both maps together so attendance and extra-class changes stay
 * consistent. Writes for a given account are serialized.
 */
export function saveUserAttendance(uid, attendance, extraClasses) {
    const reference = attendanceDocument(uid);

    const previousWrite = writeQueues.get(uid) || Promise.resolve();
    const nextWrite = previousWrite
        .catch(() => {
            // Allow a later save to recover after an earlier failed write.
        })
        .then(() => setDoc(reference, {
            attendance,
            extraClasses,
            updatedAt: serverTimestamp()
        }));

    writeQueues.set(uid, nextWrite);
    writeLocalBackup(attendance, extraClasses);

    return nextWrite;
}
