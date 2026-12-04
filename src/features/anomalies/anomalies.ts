/*
 * DÉFI « BUG DANS LA MATRICE »
 * Des incohérences volontaires sont cachées dans le musée : ce sont les traces de nos souvenirs
 * de 2046 qui « fuient » dans le présent (le sujet : « vos souvenirs du futur commencent à s'effacer »).
 * Le détail (où, pourquoi) est dans le README, section « Bug dans la matrice », à lire APRÈS avoir joué.
 * Les noms et indices affichés sont traduits dans src/i18n/ui.ts (clés anomaly.*).
 */
export const ANOMALY_IDS = ['annee-double', 'oeuvre-fantome', 'periode-glissante', 'ada-2046', 'bulle-2047'] as const
export type AnomalyId = (typeof ANOMALY_IDS)[number]
