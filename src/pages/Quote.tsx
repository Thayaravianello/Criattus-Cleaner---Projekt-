import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { PACKAGES, COMPANY_INFO, TAX_NOTES } from '../constants';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Calculator, Download, MessageCircle, Calendar, Info, Minus, Plus, Sparkles, ReceiptText, User, ChevronDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../lib/api';

export const BNB_TASKS = [
  { id: 'bodenSaugen', label: 'Boden saugen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'bodenWischen', label: 'Boden wischen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'badezimmerReinigen', label: 'Badezimmer reinigen', time: '30 Min / Bad (0.5 Std)', hours: 0.50, multiplier: 'badezimmer' },
  { id: 'badezimmerDesinfizieren', label: 'Badezimmer desinfizieren', time: '15 Min / Bad (0.25 Std)', hours: 0.25, multiplier: 'badezimmer' },
  { id: 'toiletteReinigen', label: 'Toilette reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'duscheBadewanneReinigen', label: 'Dusche / Badewanne reinigen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'waschbeckenReinigen', label: 'Waschbecken reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'spiegelReinigen', label: 'Spiegel reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'kuecheReinigen', label: 'Küche reinigen', time: '24 Min (0.40 Std)', hours: 0.40 },
  { id: 'arbeitsflaechenReinigen', label: 'Arbeitsflächen reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'spueleReinigen', label: 'Spüle reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'herdReinigen', label: 'Herd reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'backofenReinigen', label: 'Backofen reinigen', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'kuehlschrankKontrollieren', label: 'Kühlschrank kontrollieren', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'geschirrKontrollieren', label: 'Geschirr kontrollieren', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'muellEntsorgen', label: 'Müll entsorgen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'bettwaescheWechseln', label: 'Bettwäsche wechseln', time: '12 Min / Bett (0.20 Std)', hours: 0.20, multiplier: 'betten' },
  { id: 'bettenBeziehen', label: 'Betten frisch beziehen', time: '12 Min / Bett (0.20 Std)', hours: 0.20, multiplier: 'betten' },
  { id: 'handtuecherWechseln', label: 'Handtücher wechseln', time: '6 Min / Bad (0.10 Std)', hours: 0.10, multiplier: 'badezimmer' },
  { id: 'oberflaechenAbwischen', label: 'Oberflächen abwischen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'staubEntfernen', label: 'Staub entfernen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'fensterInnen', label: 'Fenster innen reinigen', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'checkoutReinigung', label: 'Check-out Reinigung', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'endkontrolle', label: 'Endkontrolle vor neuem Gast', time: '9 Min (0.15 Std)', hours: 0.15 }
];

export const PRIVATE_TASKS = [
  { id: 'bodenSaugen', label: 'Boden saugen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'bodenWischen', label: 'Boden wischen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'staubEntfernen', label: 'Staub entfernen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'oberflaechenAbwischen', label: 'Oberflächen abwischen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'moebelAbwischen', label: 'Möbel abwischen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'tuerenAbwischen', label: 'Türen abwischen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'lichtschalterReinigen', label: 'Lichtschalter reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'badezimmerEinfach', label: 'Badezimmer einfache Reinigung', time: '30 Min / Bad (0.50 Std)', hours: 0.50, multiplier: 'badezimmer' },
  { id: 'badezimmerIntensiv', label: 'Badezimmer intensive Reinigung', time: '60 Min / Bad (1.00 Std)', hours: 1.00, multiplier: 'badezimmer' },
  { id: 'toiletteReinigen', label: 'Toilette reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'duscheBadewanneReinigen', label: 'Dusche / Badewanne reinigen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'waschbeckenReinigen', label: 'Waschbecken reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'spiegelReinigen', label: 'Spiegel reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'kuecheEinfach', label: 'Küche einfache Reinigung', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'kuecheIntensiv', label: 'Küche intensive Reinigung', time: '60 Min (1.00 Std)', hours: 1.00 },
  { id: 'arbeitsflaechenReinigen', label: 'Arbeitsflächen reinigen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'spueleReinigen', label: 'Spüle reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'herdReinigen', label: 'Herd reinigen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'backofenReinigen', label: 'Backofen reinigen', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'kuehlschrankInnen', label: 'Kühlschrank innen reinigen', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'schraenkeAussen', label: 'Schränke außen reinigen', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'schraenkeInnen', label: 'Schränke innen reinigen', time: '45 Min (0.75 Std)', hours: 0.75 },
  { id: 'fensterInnen', label: 'Fenster innen reinigen', time: '45 Min (0.75 Std)', hours: 0.75 },
  { id: 'fensterrahmen', label: 'Fensterrahmen reinigen', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'muellEntsorgen', label: 'Müll entsorgen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'bettenMachen', label: 'Betten machen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'bettwaescheWechseln', label: 'Bettwäsche wechseln', time: '12 Min / Zimmer (0.20 Std)', hours: 0.20, multiplier: 'zimmer' },
  { id: 'treppenReinigen', label: 'Treppen reinigen', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'haustuerbereich', label: 'Haustürbereich reinigen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'balkonReinigen', label: 'Balkon reinigen', time: '30 Min (0.50 Std)', hours: 0.50 }
];

export const APOTHEKE_TASKS = [
  { id: 'verkaufsraum', label: 'Verkaufsraum', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'bodenSaugen', label: 'Boden saugen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'bodenWischen', label: 'Boden wischen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'thekenReinigen', label: 'Theken reinigen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'oberflaechenDesinfizieren', label: 'Oberflächen desinfizieren', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'regaleAussen', label: 'Regale außen reinigen', time: '24 Min (0.40 Std)', hours: 0.40 },
  { id: 'tuergriffeDesinfizieren', label: 'Türgriffe desinfizieren', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'wartebereich', label: 'Wartebereich reinigen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'personalbereich', label: 'Personalbereich reinigen', time: '24 Min (0.40 Std)', hours: 0.40 },
  { id: 'sanitaerbereich', label: 'Sanitärbereich reinigen', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'toiletteReinigen', label: 'Toilette reinigen', time: '9 &nbsp;Min / WC (0.15 Std)', hours: 0.15, multiplier: 'toiletten' },
  { id: 'waschbeckenReinigen', label: 'Waschbecken reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'spiegelReinigen', label: 'Spiegel reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'muellEntsorgen', label: 'Müll entsorgen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'eingangsbereich', label: 'Eingangsbereich reinigen', time: '12 Min (0.20 Std)', hours: 0.20 }
];

export const BUERO_TASKS = [
  { id: 'bodenSaugen', label: 'Boden saugen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'bodenWischen', label: 'Boden wischen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'schreibtischeReinigen', label: 'Schreibtische feucht abwischen', time: '1.8 Min / Platz', hours: 0.03, multiplier: 'arbeitsplaetze' },
  { id: 'oberflaechenAbwischen', label: 'Oberflächen abwischen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'staubEntfernen', label: 'Staub entfernen', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'muellEntsorgen', label: 'Müll entsorgen & lüften', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'kuecheReinigen', label: 'Küche / Teeküche reinigen', time: '30 Min / Küche (0.50 Std)', hours: 0.50, multiplier: 'kuechen' },
  { id: 'spueleReinigen', label: 'Spüle reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'arbeitsflaechenReinigen', label: 'Arbeitsflächen reinigen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'toilettenReinigen', label: 'Toiletten / WCs reinigen', time: '24 Min / WC (0.40 Std)', hours: 0.40, multiplier: 'toiletten' },
  { id: 'waschbeckenReinigen', label: 'Waschbecken reinigen', time: '9 Min (0.15 Std)', hours: 0.15 },
  { id: 'spiegelReinigen', label: 'Spiegel reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'tuergriffeReinigen', label: 'Türgriffe reinigen', time: '6 Min (0.10 Std)', hours: 0.10 },
  { id: 'eingangsbereich', label: 'Eingangsbereich reinigen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'besprechungsraum', label: 'Besprechungsraum reinigen', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'fensterInnen', label: 'Fenster innen reinigen', time: '45 Min (0.75 Std)', hours: 0.75 }
];

export const PRAXIS_TASKS = [
  { id: 'behandlungszimmer', label: 'Behandlungszimmer desinfizieren', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'wartebereich', label: 'Wartebereich & Rezeption desinfizieren', time: '24 Min (0.40 Std)', hours: 0.40 },
  { id: 'bodenSaugen', label: 'Boden saugen', time: '18 Min (0.3 Std)', hours: 0.30 },
  { id: 'bodenWischen', label: 'Boden wischen & desinfizieren', time: '24 Min (0.40 Std)', hours: 0.40 },
  { id: 'oberflaechenDesinfizieren', label: 'Möbel- & Geräteoberflächen desinfizieren', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'tuergriffeDesinfizieren', label: 'Klinken, Lichtschalter & Griffe desinfizieren', time: '15 Min (0.25 Std)', hours: 0.25 },
  { id: 'personalraum', label: 'Personalbereich / Aufenthaltsraum reinigen', time: '24 Min (0.40 Std)', hours: 0.40 },
  { id: 'sanitaerbereich', label: 'Sanitärräume gründlich reinigen', time: '30 Min (0.50 Std)', hours: 0.50 },
  { id: 'toiletteReinigen', label: 'Toiletten (Patienten & Personal) reinigen', time: '18 Min (0.30 Std)', hours: 0.30 },
  { id: 'waschbeckenReinigen', label: 'Armaturen & Waschbecken desinfizieren', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'muellEntsorgen', label: 'Medizinischen & normalen Müll entsorgen', time: '12 Min (0.20 Std)', hours: 0.20 },
  { id: 'eingangsbereich', label: 'Eingangsbereich reinigen', time: '12 Min (0.20 Std)', hours: 0.20 }
];

export default function Quote() {
  const location = useLocation();
  const [selectedPkgId, setSelectedPkgId] = useState('A');
  const [frequency, setFrequency] = useState(1);
  const [floors, setFloors] = useState(4); // Standard: 4
  const [apartments, setApartments] = useState(11); // Standard: 11
  const [condition, setCondition] = useState<'normal' | 'high'>('normal');
  const [contractType, setContractType] = useState<'monthly' | 'test'>('monthly');
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [hasPromo, setHasPromo] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [promoCouponStatus, setPromoCouponStatus] = useState<'valid' | 'used' | 'invalid' | 'inactive' | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [serviceType, setServiceType] = useState<'gebaeude' | 'private' | 'bnb' | 'apotheke' | 'buero' | 'praxis' | 'sofa'>('gebaeude');
  const [calcMethod, setCalcMethod] = useState<'zeit' | 'leistung'>('leistung');
  const [desiredHours, setDesiredHours] = useState<number>(3);
  const [privateObjektart, setPrivateObjektart] = useState<'apt50' | 'apt150' | 'house' | 'house2' | 'houseLarge'>('apt150');

  // B&B Extras States
  const [bnbExtraBackofen, setBnbExtraBackofen] = useState<boolean>(false);
  const [bnbExtraKuehlschrank, setBnbExtraKuehlschrank] = useState<boolean>(false);
  const [bnbExtraFenster, setBnbExtraFenster] = useState<boolean>(false);
  const [bnbExtraVerschmutzung, setBnbExtraVerschmutzung] = useState<boolean>(false);
  const [bnbExtraBalkon, setBnbExtraBalkon] = useState<boolean>(false);
  const [bnbExtraSchraenke, setBnbExtraSchraenke] = useState<boolean>(false);
  const [bnbExtraEndreinigung, setBnbExtraEndreinigung] = useState<boolean>(false);

  // Private Hausreinigung States
  const [privateWohnflaeche, setPrivateWohnflaeche] = useState<number>(80);
  const [privateZimmer, setPrivateZimmer] = useState<number>(3);
  const [privateBadezimmer, setPrivateBadezimmer] = useState<number>(1);
  const [privateEtagen, setPrivateEtagen] = useState<number>(1);
  const [privateArt, setPrivateArt] = useState<'einfach' | 'normal' | 'intensiv' | 'grundreinigung'>('normal');
  const [privateIntervall, setPrivateIntervall] = useState<'einmalig' | 'woechentlich' | 'alle_2_wochen' | 'monatlich'>('einmalig');
  const [privateKueche, setPrivateKueche] = useState<boolean>(true); // Backward compatibility
  const [privateBackofen, setPrivateBackofen] = useState<boolean>(false); // Backward compatibility
  const [privateKuehlschrank, setPrivateKuehlschrank] = useState<boolean>(false); // Backward compatibility
  const [privateFensterInnen, setPrivateFensterInnen] = useState<boolean>(false); // Backward compatibility
  const [privateIntensiv, setPrivateIntensiv] = useState<boolean>(false); // Backward compatibility
  const [privateFeatures, setPrivateFeatures] = useState<Record<string, boolean>>({
    bodenSaugen: true,
    bodenWischen: true,
    staubEntfernen: true,
    oberflaechenAbwischen: true,
    moebelAbwischen: true,
    tuerenAbwischen: false,
    lichtschalterReinigen: false,
    badezimmerEinfach: true,
    badezimmerIntensiv: false,
    toiletteReinigen: true,
    duscheBadewanneReinigen: true,
    waschbeckenReinigen: true,
    spiegelReinigen: true,
    kuecheEinfach: true,
    kuecheIntensiv: false,
    arbeitsflaechenReinigen: true,
    spueleReinigen: true,
    herdReinigen: true,
    backofenReinigen: false,
    kuehlschrankInnen: false,
    schraenkeAussen: true,
    schraenkeInnen: false,
    fensterInnen: false,
    fensterrahmen: false,
    muellEntsorgen: true,
    bettenMachen: true,
    bettwaescheWechseln: false,
    treppenReinigen: false,
    haustuerbereich: true,
    balkonReinigen: false,
  });

  // B&B States
  const [bnbWohnflaeche, setBnbWohnflaeche] = useState<number>(60);
  const [bnbSchlafzimmer, setBnbSchlafzimmer] = useState<number>(1);
  const [bnbBadezimmer, setBnbBadezimmer] = useState<number>(1);
  const [bnbBetten, setBnbBetten] = useState<number>(2);
  const [bnbIntervall, setBnbIntervall] = useState<'nach_gast' | 'woechentlich' | 'mehrmals_woche'>('nach_gast');
  const [bnbBettwaesche, setBnbBettwaesche] = useState<boolean>(true); // Backward compatibility
  const [bnbHandtuecher, setBnbHandtuecher] = useState<boolean>(true); // Backward compatibility
  const [bnbKueche, setBnbKueche] = useState<boolean>(true); // Backward compatibility
  const [bnbGeschirr, setBnbGeschirr] = useState<boolean>(true); // Backward compatibility
  const [bnbMuell, setBnbMuell] = useState<boolean>(true); // Backward compatibility
  const [bnbCheckout, setBnbCheckout] = useState<boolean>(true); // Backward compatibility
  const [bnbFeatures, setBnbFeatures] = useState<Record<string, boolean>>({
    bodenSaugen: true,
    bodenWischen: true,
    badezimmerReinigen: true,
    badezimmerDesinfizieren: true,
    toiletteReinigen: true,
    duscheBadewanneReinigen: true,
    waschbeckenReinigen: true,
    spiegelReinigen: true,
    kuecheReinigen: true,
    arbeitsflaechenReinigen: true,
    spueleReinigen: true,
    herdReinigen: true,
    backofenReinigen: false,
    kuehlschrankKontrollieren: true,
    geschirrKontrollieren: true,
    muellEntsorgen: true,
    bettwaescheWechseln: true,
    bettenBeziehen: true,
    handtuecherWechseln: true,
    oberflaechenAbwischen: true,
    staubEntfernen: true,
    fensterInnen: false,
    checkoutReinigung: true,
    endkontrolle: true,
  });

  // Apotheke States
  const [apothekeWohnflaeche, setApothekeWohnflaeche] = useState<number>(100);
  const [apothekeRaeume, setApothekeRaeume] = useState<number>(3);
  const [apothekeToiletten, setApothekeToiletten] = useState<number>(1);
  const [apothekeIntervall, setApothekeIntervall] = useState<'taeglich' | '2_3_mal_woche' | 'woechentlich'>('taeglich');
  const [apothekeVerkauf, setApothekeVerkauf] = useState<boolean>(true); // Backward compatibility
  const [apothekePersonal, setApothekePersonal] = useState<boolean>(true); // Backward compatibility
  const [apothekeSanitaer, setApothekeSanitaer] = useState<boolean>(true); // Backward compatibility
  const [apothekeBoeden, setApothekeBoeden] = useState<boolean>(true); // Backward compatibility
  const [apothekeDesinfektion, setApothekeDesinfektion] = useState<boolean>(true); // Backward compatibility
  const [apothekeMuell, setApothekeMuell] = useState<boolean>(true); // Backward compatibility
  const [apothekeFeatures, setApothekeFeatures] = useState<Record<string, boolean>>({
    verkaufsraum: true,
    bodenSaugen: true,
    bodenWischen: true,
    thekenReinigen: true,
    oberflaechenDesinfizieren: true,
    regaleAussen: true,
    tuergriffeDesinfizieren: true,
    wartebereich: true,
    personalbereich: true,
    sanitaerbereich: true,
    toiletteReinigen: true,
    waschbeckenReinigen: true,
    spiegelReinigen: true,
    muellEntsorgen: true,
    eingangsbereich: true,
  });

  // Büro States
  const [bueroWohnflaeche, setBueroWohnflaeche] = useState<number>(150);
  const [bueroArbeitsplaetze, setBueroArbeitsplaetze] = useState<number>(10);
  const [bueroToiletten, setBueroToiletten] = useState<number>(2);
  const [bueroKuechen, setBueroKuechen] = useState<number>(1);
  const [bueroIntervall, setBueroIntervall] = useState<'taeglich' | '2_3_mal_woche' | 'woechentlich'>('taeglich');
  const [bueroKueche, setBueroKueche] = useState<boolean>(true); // Backward compatibility
  const [bueroMuell, setBueroMuell] = useState<boolean>(true); // Backward compatibility
  const [bueroBoeden, setBueroBoeden] = useState<boolean>(true); // Backward compatibility
  const [bueroSchreibtische, setBueroSchreibtische] = useState<boolean>(true); // Backward compatibility
  const [bueroFeatures, setBueroFeatures] = useState<Record<string, boolean>>({
    bodenSaugen: true,
    bodenWischen: true,
    schreibtischeReinigen: true,
    oberflaechenAbwischen: true,
    staubEntfernen: true,
    muellEntsorgen: true,
    kuecheReinigen: true,
    spueleReinigen: true,
    arbeitsflaechenReinigen: true,
    toilettenReinigen: true,
    waschbeckenReinigen: true,
    spiegelReinigen: true,
    tuergriffeReinigen: true,
    eingangsbereich: true,
    besprechungsraum: true,
    fensterInnen: false,
  });

  const [praxisFeatures, setPraxisFeatures] = useState<Record<string, boolean>>({
    behandlungszimmer: true,
    wartebereich: true,
    bodenSaugen: true,
    bodenWischen: true,
    oberflaechenDesinfizieren: true,
    tuergriffeDesinfizieren: true,
    personalraum: true,
    sanitaerbereich: true,
    toiletteReinigen: true,
    waschbeckenReinigen: true,
    muellEntsorgen: true,
    eingangsbereich: true,
  });

  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('promo') === 'true') {
      setIsFirstTime(true);
      setHasPromo(true);
      setCouponCode('PROMO10');
    }
  }, [location]);

  const applyCoupon = async () => {
    const code = couponCode.toUpperCase().trim();
    if (!code) {
      setPromoError('Geben Sie einen Code ein.');
      setHasPromo(false);
      setPromoSuccess('');
      setPromoCouponStatus(null);
      return;
    }

    try {
      const response = await api.validateVoucher(code, serviceType);
      if (response && response.success) {
        setHasPromo(true);
        setPromoSuccess(response.message || 'Ihr Gutschein wurde erfolgreich aktiviert.');
        setPromoError('');
        setPromoCouponStatus('valid');
      } else {
        setHasPromo(false);
        setPromoSuccess('');
        const status = response && response.status ? response.status : 'invalid';
        setPromoCouponStatus(status);
        setPromoError(response && response.message ? response.message : 'Dieser Gutschein-Code ist leider ungültig.');
      }
    } catch (err: any) {
      setHasPromo(false);
      setPromoSuccess('');
      setPromoCouponStatus('invalid');
      setPromoError('Dieser Gutschein-Code ist leider ungültig.');
    }
  };

  const selectedPackage = useMemo(() => 
    PACKAGES.find(p => p.id === selectedPkgId) || PACKAGES[0]
  , [selectedPkgId]);

  const calculation = useMemo(() => {
    if (serviceType !== 'gebaeude') {
      const hourlyRateGross = serviceType === 'bnb' ? 25.00 : 22.00;
      const finalPriceGross = desiredHours * hourlyRateGross;
      const finalPriceNet = finalPriceGross / 1.19;
      const vatAmount = finalPriceGross - finalPriceNet;
      const estimatedHours = desiredHours;
      
      return {
        originalPrice: finalPriceNet,
        discountAmount: 0,
        finalPriceNet,
        vatAmount,
        finalPriceGross,
        floorAdjustment: 0,
        aptAdjustment: 0,
        freqMultiplier: 1,
        estimatedHours
      };
    }

    // 🎯 OBJETIVO: Atualizar a lógica de precificação com base nos novos valores do Pacote D
    
    let calculatedD = 0;

    // 📌 REGRAS DE NEGÓCIO: DEFINIÇÃO DO PREÇO BASE (PACOTE D)
    if (floors <= 3 && apartments <= 6) {
      // Faixa 1 (pequeno): 200€ (NETTO)
      calculatedD = 200;
    } else if (floors <= 4 && apartments >= 10 && apartments <= 12) {
      // Faixa 2 (médio): 250€ (NETTO)
      calculatedD = 250;
    } else {
      // 📊 2. ESCALONAMENTO INTELIGENTE (Para valores fora das faixas)
      let baseAnchor = 250;
      let refF = 4;
      let refA = 11; // Ponto médio da Faixa 2 (10-12)

      // Se for significativamente menor, ancora na Faixa 1
      if (floors <= 3 && apartments < 10) {
        baseAnchor = 200;
        refF = 3;
        refA = 6;
      }

      calculatedD = baseAnchor;
      
      // Ajuste de ANDARES: +6% acima, -4% abaixo
      const floorDiff = floors - refF;
      if (floorDiff > 0) calculatedD += (baseAnchor * floorDiff * 0.06);
      else if (floorDiff < 0) calculatedD += (baseAnchor * floorDiff * 0.04);

      // Ajuste de APARTAMENTOS: +1.5% acima, -1% abaixo
      const aptDiff = apartments - refA;
      if (aptDiff > 0) calculatedD += (baseAnchor * aptDiff * 0.015);
      else if (aptDiff < 0) calculatedD += (baseAnchor * aptDiff * 0.01);
    }

    // 🧮 3. PACOTES DERIVADOS DO PACOTE D
    let packageFactor = 1.0;
    if (selectedPkgId === 'A') packageFactor = 0.38;
    else if (selectedPkgId === 'B') packageFactor = 0.55;
    else if (selectedPkgId === 'C') packageFactor = 0.72;
    else packageFactor = 1.0; // Pacote D

    let price = calculatedD * packageFactor;

    // 3. Frequência (Manter atual: 1x, 2x, 3x)
    const freqMultiplier = frequency === 1 ? 1.0 : frequency === 2 ? 1.75 : 2.45;
    price *= freqMultiplier;

    // 4. Condição (Manter funcionalidade existente)
    if (condition === 'high') price *= 1.10;

    // Segurança de preço mínimo
    price = Math.max(80, price);

    let originalPrice = price;
    let discountAmount = 0;
    let finalPrice = price;

    if (contractType === 'test') {
      // Lógica de limpeza única preservada
      originalPrice = price / (frequency * 4.33);
      finalPrice = originalPrice;
      if (isFirstTime || hasPromo) {
        discountAmount = 5;
        finalPrice = Math.max(20, originalPrice - 5);
      }
    } else {
      // Contrato mensal
      originalPrice = price;
      finalPrice = originalPrice;
      if (isFirstTime || hasPromo) {
        discountAmount = originalPrice * 0.10;
        finalPrice = originalPrice - discountAmount;
      }
    }

    // 💰 4. Sem IVA (MwSt) + Arredondamento para múltiplos de 5
    const finalPriceNet = Math.round(finalPrice / 5) * 5;
    const vatAmount = 0;
    const finalPriceGross = finalPriceNet;

    return {
      originalPrice: Math.round(originalPrice),
      discountAmount: Math.round(discountAmount),
      finalPriceNet,
      vatAmount,
      finalPriceGross,
      floorAdjustment: 0,
      aptAdjustment: 0,
      freqMultiplier,
      estimatedHours: undefined
    };
  }, [
    serviceType, calcMethod, desiredHours,
    frequency, floors, apartments, condition, selectedPkgId, contractType, hasPromo, isFirstTime,
    privateObjektart, privateWohnflaeche, privateZimmer, privateBadezimmer, privateEtagen, privateArt, privateIntervall, privateFeatures,
    bnbWohnflaeche, bnbSchlafzimmer, bnbBadezimmer, bnbBetten, bnbIntervall, bnbFeatures,
    bnbExtraBackofen, bnbExtraKuehlschrank, bnbExtraFenster, bnbExtraVerschmutzung, bnbExtraBalkon, bnbExtraSchraenke, bnbExtraEndreinigung,
    apothekeWohnflaeche, apothekeRaeume, apothekeToiletten, apothekeIntervall, apothekeFeatures,
    bueroWohnflaeche, bueroArbeitsplaetze, bueroToiletten, bueroKuechen, bueroIntervall, bueroFeatures
  ]);

  const generatePDF = async () => {
    setIsGenerating(true);
    const doc = new jsPDF();
    
    // Styling constants
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const lightGray: [number, number, number] = [248, 250, 252];
    const borderGray: [number, number, number] = [226, 232, 240];
    
    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');
    
    // Header Section
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 25, 35, 17);
    } catch (err) {
      console.error("Failed to add logo to PDF:", err);
    }
    
    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(COMPANY_INFO.name, 190, 30, { align: 'right' });
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(COMPANY_INFO.address, 190, 35, { align: 'right' });
    doc.text(`Tel: ${COMPANY_INFO.phone} | WhatsApp: ${COMPANY_INFO.whatsapp}`, 190, 39, { align: 'right' });
    
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 50, 190, 50);

    const configLeftX = 30;
    const configRightX = 110;
    
    if (serviceType !== 'gebaeude') {
      let serviceTitle = '';
      if (serviceType === 'private') serviceTitle = 'Private Hausreinigung / Wohnungsreinigung';
      else if (serviceType === 'bnb') serviceTitle = 'B&B / Ferienwohnung Reinigung';
      else if (serviceType === 'apotheke') serviceTitle = 'Apothekenreinigung';
      else if (serviceType === 'buero') serviceTitle = 'Büroreinigung';

      doc.setFontSize(26);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('SOFORT-ANGEBOT', 20, 68);
      
      doc.setFontSize(9);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont('helvetica', 'normal');
      doc.text(serviceTitle, 20, 76);

      // Info Box (Right Side)
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(130, 58, 60, 22, 3, 3, 'F');
      doc.setFontSize(8);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text('ANGEBOTS-ID:', 135, 65);
      doc.setFontSize(10);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.setFont('helvetica', 'bold');
      doc.text(`QS-${Math.floor(1000 + Math.random() * 9000)}`, 135, 71);
      doc.setFontSize(8);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont('helvetica', 'normal');
      doc.text(`Gültig bis: ${new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE')}`, 135, 76);

      // Configuration Card
      let y = 92;
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(20, y, 170, 50, 5, 5, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('IHRE KONFIGURATION', 30, y + 10);
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);

      if (serviceType === 'private') {
        doc.text(`Wohnfläche:`, configLeftX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${privateWohnflaeche} m²`, configLeftX + 35, y + 20);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Zimmer / Bäder:`, configLeftX, y + 28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${privateZimmer} Zimmer / ${privateBadezimmer} Bäder`, configLeftX + 35, y + 28);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Optionen:`, configLeftX, y + 36);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${privateKueche ? 'Küche ' : ''}${privateIntensiv ? '(Intensiv) ' : ''}`, configLeftX + 35, y + 36);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Zusatz:`, configRightX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${privateBackofen ? 'Backofen ' : ''}${privateKuehlschrank ? 'Kühlschrank ' : ''}${privateFensterInnen ? 'Fenster ' : ''}` || 'Keine', configRightX + 35, y + 20);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Intervall:`, configRightX, y + 28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(privateIntervall === 'einmalig' ? 'Einmalig' : privateIntervall === 'woechentlich' ? 'Wöchentlich' : privateIntervall === 'alle_2_wochen' ? 'Alle 2 Wochen' : 'Monatlich', configRightX + 35, y + 28);
      } else if (serviceType === 'bnb') {
        doc.text(`Wohnfläche:`, configLeftX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${bnbWohnflaeche} m²`, configLeftX + 35, y + 20);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Zimmer / Bäder:`, configLeftX, y + 28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${bnbSchlafzimmer} Schlafzimmer / ${bnbBadezimmer} Bäder`, configLeftX + 35, y + 28);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Küche / Geschirr:`, configLeftX, y + 36);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${bnbKueche ? 'Ja' : 'Nein'} / ${bnbGeschirr ? 'Ja' : 'Nein'}`, configLeftX + 35, y + 36);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Zusatz:`, configRightX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`Bettwäsche: ${bnbBettwaesche ? 'Ja' : 'Nein'} / Handtücher: ${bnbHandtuecher ? 'Ja' : 'Nein'}`, configRightX + 35, y + 20);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Intervall:`, configRightX, y + 28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(bnbIntervall === 'nach_gast' ? 'Nach jedem Gast' : bnbIntervall === 'woechentlich' ? 'Wöchentlich' : 'Mehrmals pro Woche', configRightX + 35, y + 28);
      } else if (serviceType === 'apotheke') {
        doc.text(`Fläche:`, configLeftX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${apothekeWohnflaeche} m²`, configLeftX + 35, y + 20);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Verkauf/Personal:`, configLeftX, y + 28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`Verkauf: ${apothekeVerkauf ? 'Ja' : 'Nein'} / Personal: ${apothekePersonal ? 'Ja' : 'Nein'}`, configLeftX + 35, y + 28);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Inhalt:`, configLeftX, y + 36);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`Desinfektion: ${apothekeDesinfektion ? 'Ja' : 'Nein'} / Sanitär: ${apothekeSanitaer ? 'Ja' : 'Nein'}`, configLeftX + 35, y + 36);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Intervall:`, configRightX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(apothekeIntervall === 'taeglich' ? 'Täglich' : apothekeIntervall === '2_3_mal_woche' ? '2-3 Mal pro Woche' : 'Wöchentlich', configRightX + 35, y + 20);
      } else if (serviceType === 'buero') {
        doc.text(`Bürofläche:`, configLeftX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${bueroWohnflaeche} m²`, configLeftX + 35, y + 20);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Plätze / WC:`, configLeftX, y + 28);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`${bueroArbeitsplaetze} Plätze / ${bueroToiletten} WCs`, configLeftX + 35, y + 28);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Küche / Müll:`, configLeftX, y + 36);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(`Küche: ${bueroKueche ? 'Ja' : 'Nein'} / Müll: ${bueroMuell ? 'Ja' : 'Nein'}`, configLeftX + 35, y + 36);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Intervall:`, configRightX, y + 20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(bueroIntervall === 'taeglich' ? 'Täglich' : bueroIntervall === '2_3_mal_woche' ? '2-3 Mal pro Woche' : 'Wöchentlich', configRightX + 35, y + 20);
      }

      // Performance Features
      y = 158;
      doc.setFontSize(12);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('ANALYSE & LEISTUNGEN', 20, y);
      
      doc.setFontSize(8.5);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont('helvetica', 'normal');
      
      let currentYVal = y + 10;
      const currentRateNet = serviceType === 'bnb' ? 21.0084 : 18.00;
      const rateLabel = serviceType === 'bnb' ? '21,01 € netto (25,00 € brutto)' : '18,00 € netto (21,42 € brutto)';
      doc.text(`• Geschätzte benötigte Arbeitszeit: ${calculation.estimatedHours} Stunden`, 25, currentYVal);
      doc.text(`• Berechneter Stundensatz: ${rateLabel}`, 25, currentYVal + 7);
      doc.text(`• Zwischensumme: ${calculation.finalPriceNet.toFixed(2)} € (Netto)`, 25, currentYVal + 14);
      doc.text(`• Gesetzliche MwSt. (19%): ${calculation.vatAmount.toFixed(2)} €`, 25, currentYVal + 21);
      doc.text(`• Gesamtsumme: ${calculation.finalPriceGross.toFixed(2)} € (Brutto)`, 25, currentYVal + 28);

      // Final Price Card
      y = 205;
      doc.setFillColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.roundedRect(20, y, 170, 50, 5, 5, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(180, 180, 180);
      doc.setFont('helvetica', 'normal');
      doc.text('VORAUSSICHTLICHER GESAMTPREIS (BRUTTO):', 105, y + 15, { align: 'center' });
      
      doc.setFontSize(32);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.text(`${calculation.finalPriceGross.toFixed(2)} €`, 105, y + 32, { align: 'center' });
      
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'normal');
      doc.text(`Inkl. 19% MwSt. | Geschätzte Zeit: ${calculation.estimatedHours} Stunden`, 105, y + 42, { align: 'center' });
      
      // Disclaimer & VAT Note
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      const rateTextFooter = serviceType === 'bnb' ? 'Basis-Stundensatz: 21,01 € netto (25,00 € brutto) zzgl. 19 % MwSt.' : 'Basis-Stundensatz: 18,00 € netto (21,42 € brutto) zzgl. 19 % MwSt.';
      doc.text(rateTextFooter, 20, 275);
      doc.text('HINWEIS: Dies ist ein unverbindliches Sofort-Angebot. Der endgültige Preis kann je nach Zustand, Aufwand und individuellen Anforderungen angepasst werden.', 20, 282);
      
      // Footer
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 180, 180);
      doc.text(`Criattus Solutions Cleaner GbR | Erstellt am ${new Date().toLocaleDateString('de-DE')}`, 105, 292, { align: 'center' });
      
      doc.save(`Angebot_Criattus_${serviceType}.pdf`);
      setIsGenerating(false);
      
      if (clientName && clientEmail) {
        saveQuote();
      }
      return;
    }

    // Quote Title & Info
    doc.setFontSize(26);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('SOFORT-ANGEBOT', 20, 68);
    
    doc.setFontSize(9);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.setFont('helvetica', 'normal');
    doc.text(`${contractType === 'test' ? 'Unverbindliche Testreinigung' : 'Gebäudereinigungs-Pauschalangebot'}`, 20, 76);
    
    // Info Box (Right Side)
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.roundedRect(130, 58, 60, 22, 3, 3, 'F');
    doc.setFontSize(8);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text('ANGEBOTS-ID:', 135, 65);
    doc.setFontSize(10);
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(`QS-${Math.floor(1000 + Math.random() * 9000)}`, 135, 71);
    doc.setFontSize(8);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.setFont('helvetica', 'normal');
    doc.text(`Gültig bis: ${new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE')}`, 135, 76);
    
    // Configuration Card
    let y = 92;
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.roundedRect(20, y, 170, 42, 5, 5, 'F');
    
    doc.setFontSize(11);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('IHRE KONFIGURATION', 30, y + 10);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    
    doc.text(`Ausgewähltes Paket:`, configLeftX, y + 20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(selectedPackage.name, configLeftX + 35, y + 20);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(`Reinigungsfrequenz:`, configLeftX, y + 28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(`${frequency}x pro Woche`, configLeftX + 35, y + 28);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(`Anzahl Etagen:`, configRightX, y + 20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(`${floors} (EG + ${floors-1})`, configRightX + 35, y + 20);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(`Wohneinheiten:`, configRightX, y + 28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(`${apartments} WE`, configRightX + 35, y + 28);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(`Objekt-Status:`, configLeftX, y + 36);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(condition === 'normal' ? 'Normal' : 'Hohes Aufkommen', configLeftX + 35, y + 36);
    
    if (hasPromo) {
      doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2], 0.1);
      doc.roundedRect(configRightX, y + 32, 75, 7, 2, 2, 'F');
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text(`AKTION: ${contractType === 'test' ? '5€ Gutschein AKTIV' : '10% RABATT AKTIV'}`, configRightX + 4, y + 37);
    }

    // Performance Features
    y = 150;
    doc.setFontSize(12);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('LEISTUNGSBESCHREIBUNG', 20, y);
    
    doc.setFontSize(8.5);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.setFont('helvetica', 'normal');
    
    let currentYVal = y + 10;
    const itemsPerCol = Math.ceil(selectedPackage.features.length / 2);
    const lineSpacing = 7;
    
    selectedPackage.features.forEach((feature, index) => {
      const xPos = index < itemsPerCol ? 25 : 110;
      const yOffset = index < itemsPerCol ? index * lineSpacing : (index - itemsPerCol) * lineSpacing;
      
      if (currentYVal + yOffset > 270) {
        doc.addPage();
        currentYVal = 30;
      }
      
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text('•', xPos - 5, currentYVal + yOffset);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(feature, xPos, currentYVal + yOffset);
    });

    // Final Price Card
    // Position price card dynamically based on features list
    y = Math.max(220, currentYVal + (itemsPerCol * lineSpacing) + 15);
    
    // Ensure we don't bleed off the page
    if (y > 230) y = 225; 
    doc.setFillColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.roundedRect(20, y, 170, 50, 5, 5, 'F');
    
    doc.setFontSize(10);
    doc.setTextColor(180, 180, 180);
    doc.setFont('helvetica', 'normal');
    doc.text('VORAUSSICHTLICHER PREIS:', 105, y + 15, { align: 'center' });
    
    doc.setFontSize(32);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(`${calculation.finalPriceNet.toFixed(2)} €`, 105, y + 32, { align: 'center' });
    
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');
    doc.text(`${contractType === 'test' ? 'Pauschalpreis für einmalige Testreinigung' : 'Monatlicher Pauschalpreis inkl. aller Nebenkosten'}`, 105, y + 42, { align: 'center' });
    
    // Disclaimer & VAT Note
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(TAX_NOTES.standard, 20, 275);
    doc.text('HINWEIS: Dieser Wert is eine Schätzung. Der endgültige Preis wird nach einer technischen Besichtigung festgelegt.', 20, 282);
    
    // Footer
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(180, 180, 180);
    doc.text(`Criattus Solutions Cleaner GbR | Erstellt am ${new Date().toLocaleDateString('de-DE')}`, 105, 292, { align: 'center' });
    
    doc.save(`Angebot_Criattus_${selectedPkgId}.pdf`);
    setIsGenerating(false);
    
    if (clientName && clientEmail) {
      saveQuote();
    }
  };

  const saveQuote = async () => {
    if (!clientName || !clientEmail) return;
    setIsSaving(true);
    try {
      await api.sendQuoteForm({
        clientName,
        clientEmail,
        clientPhone,
        packageId: selectedPkgId,
        frequency,
        floors,
        apartments,
        condition,
        contractType,
        finalPrice: calculation.finalPriceGross
      });
      
      // Auto-redeem verified unique voucher code on submit 
      if (hasPromo && couponCode) {
        try {
          await api.redeemVoucher(couponCode);
        } catch (couponErr) {
          console.error("Voucher auto-redemption failed:", couponErr);
        }
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to save quote:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const sendWhatsApp = () => {
    let message = '';
    if (serviceType === 'gebaeude') {
      const promoText = hasPromo 
        ? `\n- AKTION: ${contractType === 'test' ? '5€ Test-Gutschein' : '10% Rabatt (Monat)'}` 
        : '';
      
      message = `Hallo Criattus Team! Ich habe ein Angebot auf Ihrer Website berechnet:
- Reinigungsart: Gebäudereinigung
- Paket: ${selectedPackage.name}
- Typ: ${contractType === 'test' ? 'Testreinigung' : 'Monatlicher Vertrag'}
- Frequenz: ${frequency}x pro Woche
- Etagen: ${floors}
- Wohnungen: ${apartments}
- Zustand: ${condition === 'normal' ? 'Normal' : 'Hohes Aufkommen'}${promoText}
- Geschätzter Preis: ${calculation.finalPriceNet.toFixed(2)}€ ${contractType === 'test' ? '(einmalig)' : '/ Monat'}

Ich würde gerne eine kostenlose Besichtigung vereinbaren.`;
    } else {
      let serviceTitle = '';
      let activeTasks: string[] = [];

      if (serviceType === 'private') {
        serviceTitle = 'Private Hausreinigung / Wohnungsreinigung';
        activeTasks = PRIVATE_TASKS.filter(t => !!privateFeatures[t.id]).map(t => t.label);
      } else if (serviceType === 'bnb') {
        serviceTitle = 'Airbnb Reinigung';
        activeTasks = BNB_TASKS.filter(t => !!bnbFeatures[t.id]).map(t => t.label);
      } else if (serviceType === 'apotheke') {
        serviceTitle = 'Apothekenreinigung';
        activeTasks = APOTHEKE_TASKS.filter(t => !!apothekeFeatures[t.id]).map(t => t.label);
      } else if (serviceType === 'buero') {
        serviceTitle = 'Büroreinigung';
        activeTasks = BUERO_TASKS.filter(t => !!bueroFeatures[t.id]).map(t => t.label);
      } else if (serviceType === 'praxis') {
        serviceTitle = 'Praxisreinigung / Klinikreinigung';
        activeTasks = PRAXIS_TASKS.filter(t => !!praxisFeatures[t.id]).map(t => t.label);
      }

      const tasksText = activeTasks.length > 0 
        ? `\n- Ausgewählte Aufgaben:\n  • ` + activeTasks.join('\n  • ')
        : '';

      const hourlyRateGross = serviceType === 'bnb' ? 25.00 : 22.00;
      message = `Hallo Criattus Team! Ich habe ein Angebot auf Ihrer Website berechnet:
- Reinigungsart: ${serviceTitle}
- Gewünschte Arbeitszeit: ${desiredHours} Stunden
- Basis-Stundensatz: ${hourlyRateGross.toFixed(2)} €/Std. (inkl. 19% MwSt.)${tasksText}
- Gesamtpreis (Brutto, inkl. MwSt.): ${calculation.finalPriceGross.toFixed(2)} €

Ich würde gerne eine kostenlose Besichtigung vereinbaren.`;
    }
    
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${COMPANY_INFO.whatsapp.replace(/\D/g, '')}?text=${encoded}`, '_blank');
  };

  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 bg-brand-light min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 md:mb-12 pt-8 lg:pt-0">
          <h1 className="font-display text-3xl md:text-5xl font-bold mb-4">Berechnen Sie Ihr Angebot</h1>
          <p className="text-brand-gray max-w-2xl text-sm md:text-base">
            Erhalten Sie sofort eine transparente Kostenschätzung für Ihre Gebäudereinigung in Echtzeit.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Calculator Inputs */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6 md:space-y-8">
            
            {/* Service Type Selection */}
            <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
              <div className="flex items-center gap-3 sm:gap-4 mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                  <Calculator size={20} className="text-brand-blue" />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Art der Reinigung auswählen</h2>
              </div>
              
              <div>
                <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">
                  Wählen Sie die gewünschte Dienstleistung aus
                </label>
                <div className="relative">
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-sm font-semibold appearance-none focus:ring-2 focus:ring-brand-blue transition-all cursor-pointer"
                  >
                    <option value="gebaeude">Gebäudereinigung / Stiegenhaus / Treppenhaus</option>
                    <option value="private">Private Hausreinigung / Wohnungsreinigung</option>
                    <option value="bnb">Airbnb Reinigung</option>
                    <option value="buero">Büroreinigung</option>
                    <option value="apotheke">Apothekenreinigung</option>
                    <option value="praxis">Praxisreinigung / Klinikreinigung</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-500">
                    <ChevronDown size={18} />
                  </div>
                </div>
              </div>
            </section>

            {serviceType !== 'gebaeude' && (
              <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 space-y-6">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                    <Calculator size={20} className="text-brand-blue" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Gewünschte Arbeitszeit auswählen</h2>
                    <p className="text-brand-gray text-xs mt-1">
                      {serviceType === 'bnb' ? 'Mindestbuchung: 3 Std. | Tarif: 25,00 € brutto / Std.' : 'Mindestbuchung: 2 Std. | Tarif: 22,00 € brutto / Std.'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    {(serviceType === 'bnb' ? [3, 4, 5, 6, 7] : [2, 3, 4, 5, 6, 7]).map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setDesiredHours(num)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          desiredHours === num
                            ? 'border-brand-blue bg-brand-blue text-white'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                        }`}
                      >
                        {num} Stunden
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setDesiredHours(desiredHours <= 7 ? 8 : desiredHours)}
                      className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                        desiredHours > 7
                          ? 'border-brand-blue bg-brand-blue text-white'
                          : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                      }`}
                    >
                      {desiredHours > 7 ? `${desiredHours} Stunden` : 'Mehr als 7 Std.'}
                    </button>
                  </div>
                  
                  {desiredHours > 7 && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between max-w-xs">
                      <span className="text-xs font-bold text-brand-gray">Zeit anpassen:</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setDesiredHours(Math.max(serviceType === 'bnb' ? 3 : 2, desiredHours - 1))}
                          className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-slate-200 text-base font-bold hover:bg-slate-50 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-bold text-sm min-w-[3rem] text-center">{desiredHours} Std.</span>
                        <button
                          type="button"
                          onClick={() => setDesiredHours(Math.min(24, desiredHours + 1))}
                          className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-slate-200 text-base font-bold hover:bg-slate-50 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-5 bg-blue-50/40 rounded-2xl border border-blue-100/40 space-y-3">
                  <div className="flex gap-2.5">
                    <Info size={16} className="text-brand-blue shrink-0 mt-0.5" />
                    <div className="text-xs text-brand-dark leading-relaxed space-y-2">
                      <p className="font-medium text-slate-700">
                        🇩🇪 Wählen Sie die gewünschte Arbeitszeit. Wir reinigen innerhalb der gebuchten Stunden alles, was zeitlich machbar ist.
                      </p>
                      <p className="text-slate-600">
                        🇵🇹 Escolha a quantidade de horas desejada. Nós limpamos dentro do tempo contratado tudo o que for possível realizar.
                      </p>
                      <p className="text-slate-600">
                        🇮🇹 Scegli il numero di ore desiderato. Puliamo entro il tempo prenotato tutto ciò che è possível svolgere.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {serviceType === 'gebaeude' && (
              <>
                {/* Promo Banner */}
                {hasPromo && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-brand-blue text-white p-6 sm:p-8 rounded-[2rem] shadow-[0_20px_40px_rgba(0,119,255,0.2)] flex flex-col sm:flex-row items-center sm:justify-between relative overflow-hidden group gap-4"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
                    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 relative z-10 text-center sm:text-left">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 shrink-0">
                        <Sparkles size={24} />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg sm:text-xl">Aktion Aktiviert!</h3>
                        <p className="text-blue-100 text-sm">
                          {contractType === 'monthly' 
                            ? '10% Rabatt auf den Monatspreis wird angewendet.' 
                            : '5€ Gutschein für Ihre Testreinigung wird angewendet.'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Contract Type Toggle */}
                <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
                  <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                      <ReceiptText size={20} />
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Vertragstyp wählen</h2>
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <button
                      onClick={() => setContractType('monthly')}
                      className={`flex-1 p-6 rounded-2xl border-2 transition-all text-left ${
                        contractType === 'monthly' ? 'border-brand-blue bg-blue-50/30' : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold">Monatlicher Vertrag</span>
                        {contractType === 'monthly' && <Check size={18} className="text-brand-blue" />}
                      </div>
                      <p className="text-xs text-brand-gray">Regelmäßige Reinigung nach Plan. {hasPromo && <span className="text-brand-blue font-bold">-10% Rabatt</span>}</p>
                    </button>
                    <button
                      onClick={() => setContractType('test')}
                      className={`flex-1 p-6 rounded-2xl border-2 transition-all text-left ${
                        contractType === 'test' ? 'border-brand-blue bg-blue-50/30' : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold">Testreinigung</span>
                        {contractType === 'test' && <Check size={18} className="text-brand-blue" />}
                      </div>
                      <p className="text-xs text-brand-gray">Einmalige Reinigung zum Kennenlernen. <span className="text-brand-blue font-bold">-5€ Gutschein</span></p>
                    </button>
                  </div>

                  {/* Coupon Input */}
                  <div className="pt-6 border-t border-slate-100">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">Gutschein-Code eingeben</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value);
                          // Reset states on change
                          setHasPromo(false);
                          setPromoError('');
                          setPromoSuccess('');
                          setPromoCouponStatus(null);
                        }}
                        placeholder="z. B. GESCHENK-2026-AB123"
                        className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue transition-all font-mono tracking-wide"
                      />
                      <button 
                        onClick={applyCoupon}
                        className="bg-brand-dark text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shrink-0 cursor-pointer"
                      >
                        Gutschein prüfen
                      </button>
                    </div>
                    {promoError && (
                      <p className={`text-[11px] mt-2 font-bold ${
                        promoCouponStatus === 'used' 
                          ? 'text-amber-600' 
                          : promoCouponStatus === 'inactive'
                          ? 'text-blue-600'
                          : 'text-red-500'
                      }`}>
                        {promoError}
                      </p>
                    )}
                    {promoSuccess && <p className="text-emerald-600 text-[11px] mt-2 font-bold">{promoSuccess}</p>}
                  </div>
                </section>

                {/* Packages */}
                <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
                  <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                      <Calculator size={20} />
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">1. Wählen Sie Ihr Paket</h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {PACKAGES.map((pkg) => (
                      <label 
                        key={pkg.id}
                        className={`relative flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                          selectedPkgId === pkg.id 
                            ? 'border-brand-blue bg-blue-50/30' 
                            : 'border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <input 
                          type="radio" 
                          name="package" 
                          className="sr-only"
                          checked={selectedPkgId === pkg.id}
                          onChange={() => setSelectedPkgId(pkg.id)}
                        />
                        <div className="flex justify-between items-start mb-4">
                          <span className="font-display font-bold text-lg">{pkg.name}</span>
                          {selectedPkgId === pkg.id && (
                            <div className="w-6 h-6 bg-brand-blue text-white rounded-full flex items-center justify-center">
                              <Check size={14} />
                            </div>
                          )}
                        </div>
                        <p className="text-brand-gray text-xs mb-4 leading-relaxed">{pkg.description}</p>
                      </label>
                    ))}
                  </div>
                </section>

                {/* Building Data */}
                <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
                  <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                      <Info size={20} />
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">2. Gebäudedaten</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* Floors */}
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-brand-dark uppercase tracking-wider">Anzahl der Etagen</label>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setFloors(Math.max(0, floors - 1))}
                          className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                        >
                          <Minus size={20} />
                        </button>
                        <div className="flex-1 text-center font-display font-bold text-2xl">
                          EG + {floors}
                        </div>
                        <button 
                          onClick={() => setFloors(Math.min(15, floors + 1))}
                          className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                      <p className="text-[10px] text-brand-gray">Standard: EG + 4. Jede weitere Etage +6%, darunter -4%.</p>
                    </div>

                    {/* Apartments */}
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-brand-dark uppercase tracking-wider">Anzahl der Wohnungen</label>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setApartments(Math.max(1, apartments - 1))}
                          className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                        >
                          <Minus size={20} />
                        </button>
                        <div className="flex-1 text-center font-display font-bold text-2xl">
                          {apartments}
                        </div>
                        <button 
                          onClick={() => setApartments(Math.min(50, apartments + 1))}
                          className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                      <p className="text-[10px] text-brand-gray">Standard: 11. Jede weitere Einheit +1.5%, darunter -1%.</p>
                    </div>
                  </div>
                </section>
                
                {/* Frequency & Condition */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  <div className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
                    <h3 className="font-display font-bold text-lg sm:text-xl mb-6 sm:mb-8 tracking-tight">Reinigungsfrequenz</h3>
                    <div className="flex gap-2">
                      {[1, 2, 3].map(f => (
                        <button
                          key={f}
                          onClick={() => setFrequency(f)}
                          className={`flex-1 py-4 rounded-xl font-bold transition-all ${
                            frequency === f ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' : 'bg-slate-50 text-brand-gray hover:bg-slate-100'
                          }`}
                        >
                          {f}x
                          <span className="block text-[10px] font-normal opacity-80">pro Woche</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
                    <h3 className="font-display font-bold text-lg sm:text-xl mb-6 sm:mb-8 tracking-tight">Zustand / Nutzung</h3>
                    <div className="flex gap-2">
                      {[
                        { id: 'normal', label: 'Normal' },
                        { id: 'high', label: 'Hohes Aufkommen' }
                      ].map(c => (
                        <button
                          key={c.id}
                          onClick={() => setCondition(c.id as any)}
                          className={`flex-1 py-4 rounded-xl font-bold text-sm transition-all ${
                            condition === c.id ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' : 'bg-slate-50 text-brand-gray hover:bg-slate-100'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {serviceType === 'private' && false && (
              <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 space-y-8">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                    <Info size={20} />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Eckdaten (Private Hausreinigung)</h2>
                </div>

                {/* Objektart option widget */}
                <div className="space-y-3 pt-2">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block">Objektart</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    {[
                      { id: 'apt50', label: 'Wohnung bis 50 m²', defaultVal: { area: 45, rooms: 2, baths: 1, floors: 1 } },
                      { id: 'apt150', label: 'Wohnung 80-150 m²', defaultVal: { area: 100, rooms: 3, baths: 1, floors: 1 } },
                      { id: 'house', label: 'Einfaches Haus', defaultVal: { area: 130, rooms: 4, baths: 2, floors: 1 } },
                      { id: 'house2', label: 'Haus mit 2 Etagen', defaultVal: { area: 180, rooms: 5, baths: 2, floors: 2 } },
                      { id: 'houseLarge', label: 'Großes Haus', defaultVal: { area: 250, rooms: 6, baths: 3, floors: 2 } }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setPrivateObjektart(item.id as any);
                          setPrivateWohnflaeche(item.defaultVal.area);
                          setPrivateZimmer(item.defaultVal.rooms);
                          setPrivateBadezimmer(item.defaultVal.baths);
                          setPrivateEtagen(item.defaultVal.floors);
                        }}
                        className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between h-auto ${
                          privateObjektart === item.id 
                            ? 'border-brand-blue bg-blue-50/20 text-brand-blue font-semibold w-full'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100 w-full'
                        }`}
                      >
                        <span className="block text-xs font-bold leading-tight">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-brand-dark uppercase tracking-wider">Wohnfläche: {privateWohnflaeche} m²</label>
                    </div>
                    <input 
                      type="range"
                      min="30"
                      max="300"
                      step="5"
                      value={privateWohnflaeche}
                      onChange={(e) => setPrivateWohnflaeche(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>30 m²</span>
                      <span>150 m²</span>
                      <span>300 m²</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block">Zimmer</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setPrivateZimmer(Math.max(1, privateZimmer - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{privateZimmer}</span>
                        <button type="button" onClick={() => setPrivateZimmer(Math.min(10, privateZimmer + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block">Bäder</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setPrivateBadezimmer(Math.max(1, privateBadezimmer - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{privateBadezimmer}</span>
                        <button type="button" onClick={() => setPrivateBadezimmer(Math.min(5, privateBadezimmer + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block">Etagen</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setPrivateEtagen(Math.max(1, privateEtagen - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{privateEtagen}</span>
                        <button type="button" onClick={() => setPrivateEtagen(Math.min(4, privateEtagen + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">Art der Reinigung</label>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'einfach', label: 'Einfache Reinigung', desc: 'Tempo normal' },
                      { id: 'normal', label: 'Normale Reinigung (+10%)', desc: 'Standard Pflege' },
                      { id: 'intensiv', label: 'Intensive Reinigung (+25%)', desc: 'Gründliche Pflege' },
                      { id: 'grundreinigung', label: 'Grundreinigung (+40%)', desc: 'Tiefenreinigung' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPrivateArt(item.id as any)}
                        className={`p-4 rounded-xl text-left border transition-all h-auto flex flex-col justify-between ${
                          privateArt === item.id 
                            ? 'border-brand-blue bg-blue-50/20 text-brand-blue'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                        }`}
                      >
                        <span className="block text-xs font-bold leading-normal">{item.label}</span>
                        <span className="block text-[10px] opacity-75 mt-1">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">Intervall</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'einmalig', label: 'Einmalig' },
                      { id: 'woechentlich', label: 'Wöchentlich' },
                      { id: 'alle_2_wochen', label: 'Alle 2 Wochen' },
                      { id: 'monatlich', label: 'Monatlich' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPrivateIntervall(item.id as any)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          privateIntervall === item.id 
                            ? 'border-brand-blue bg-blue-50/20 text-brand-blue'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {calcMethod === 'leistung' ? (
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-brand-gray uppercase tracking-widest">Reinigungsleistungen & Aufgaben konfigurieren</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const allSelected = Object.values(privateFeatures).every(v => v);
                          const cloned = { ...privateFeatures };
                          Object.keys(cloned).forEach(key => cloned[key] = !allSelected);
                          setPrivateFeatures(cloned);
                        }}
                        className="text-xs font-bold text-brand-blue hover:underline"
                      >
                        {Object.values(privateFeatures).every(v => v) ? 'Alle abwählen' : 'Alle auswählen'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {PRIVATE_TASKS.map((task) => {
                        const isChecked = !!privateFeatures[task.id];
                        let calcNote = task.time;
                        if (task.multiplier === 'badezimmer') {
                          calcNote = `${task.time} (Gesamt: ${(task.hours * privateBadezimmer).toFixed(2)} Std.)`;
                        } else if (task.multiplier === 'zimmer') {
                          calcNote = `${task.time} (Gesamt: ${(task.hours * privateZimmer).toFixed(2)} Std.)`;
                        }
                        return (
                          <label
                            key={task.id}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all border cursor-pointer ${
                              isChecked 
                                ? 'bg-blue-50/30 border-brand-blue/30 text-brand-dark' 
                                : 'bg-slate-50/50 border-slate-100 text-brand-gray hover:bg-slate-50'
                            }`}
                          >
                            <input 
                              type="checkbox" 
                              checked={isChecked} 
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setPrivateFeatures(prev => {
                                  const next = { ...prev, [task.id]: checked };
                                  if (task.id === 'kuecheEinfach') setPrivateKueche(checked);
                                  if (task.id === 'backofenReinigen') setPrivateBackofen(checked);
                                  if (task.id === 'kuehlschrankInnen') setPrivateKuehlschrank(checked);
                                  if (task.id === 'fensterInnen') setPrivateFensterInnen(checked);
                                  if (task.id === 'badezimmerIntensiv') setPrivateIntensiv(checked);
                                  return next;
                                });
                              }} 
                              className="rounded text-brand-blue focus:ring-brand-blue w-4 h-4 mt-0.5" 
                            />
                            <div className="leading-tight">
                              <span className="block text-xs font-semibold">{task.label}</span>
                              <span className="block text-[9px] text-slate-400 mt-0.5">{calcNote}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-100 pt-6">
                    <div className="p-4 bg-blue-50/20 border border-brand-blue/10 rounded-2xl flex items-start gap-3">
                      <Info size={16} className="text-brand-blue shrink-0 mt-0.5" />
                      <p className="text-xs text-brand-dark leading-relaxed">
                        Sie haben die Berechnungsmethode <strong>Nach Arbeitszeit</strong> gewählt. Die Einzelleistungen müssen hier nicht separat ausgewählt werden. Wir reinigen innerhalb der von Ihnen gebuchten Stundenanzahl ({desiredHours} Std.) all das, was zeitlich machbar ist.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {serviceType === 'bnb' && false && (
              <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 space-y-8">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                    <Info size={20} />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Eckdaten (B&B / Ferienwohnung)</h2>
                </div>
 
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-brand-dark uppercase tracking-wider">Fläche: {bnbWohnflaeche} m²</label>
                    </div>
                    <input 
                      type="range"
                      min="20"
                      max="200"
                      step="5"
                      value={bnbWohnflaeche}
                      onChange={(e) => setBnbWohnflaeche(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>20 m²</span>
                      <span>110 m²</span>
                      <span>200 m²</span>
                    </div>
                  </div>
 
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Schlafzimmer</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setBnbSchlafzimmer(Math.max(1, bnbSchlafzimmer - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{bnbSchlafzimmer}</span>
                        <button type="button" onClick={() => setBnbSchlafzimmer(Math.min(8, bnbSchlafzimmer + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>
 
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Badezimmer</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setBnbBadezimmer(Math.max(1, bnbBadezimmer - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{bnbBadezimmer}</span>
                        <button type="button" onClick={() => setBnbBadezimmer(Math.min(5, bnbBadezimmer + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>
 
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Betten</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setBnbBetten(Math.max(1, bnbBetten - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{bnbBetten}</span>
                        <button type="button" onClick={() => setBnbBetten(Math.min(12, bnbBetten + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>
                  </div>
                </div>
 
                <div className="border-t border-slate-100 pt-6">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">Intervall</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'nach_gast', label: 'Nach jedem Gast' },
                      { id: 'woechentlich', label: 'Wöchentlich' },
                      { id: 'mehrmals_woche', label: 'Mehrmals pro Woche' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setBnbIntervall(item.id as any)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          bnbIntervall === item.id 
                            ? 'border-brand-blue bg-blue-50/20 text-brand-blue'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
 
                {calcMethod === 'leistung' ? (
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <div className="p-4 bg-blue-50/10 border border-brand-blue/10 rounded-2xl">
                      <h3 className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-2 font-display">Standard-Airbnb-Reinigung (3 Stunden)</h3>
                      <p className="text-xs text-brand-dark leading-relaxed font-sans">
                        Die Standardzeit von ca. 3 Stunden gilt für eine normale Gästewechsel-Reinigung. Bei größerer Fläche, mehreren Schlafzimmern, mehreren Badezimmern, mehreren Betten oder zusätzlichen Leistungen kann sich die geschätzte Arbeitszeit erhöhen.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3">Zusätzlich buchbare Extras konfigurieren</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {[
                          { id: 'backofen', label: 'Backofen reinigen', hours: 0.50, state: bnbExtraBackofen, setState: setBnbExtraBackofen },
                          { id: 'kuehlschrank', label: 'Kühlschrank reinigen', hours: 0.50, state: bnbExtraKuehlschrank, setState: setBnbExtraKuehlschrank },
                          { id: 'fenster', label: 'Fensterreinigung innen', hours: 0.75, state: bnbExtraFenster, setState: setBnbExtraFenster },
                          { id: 'verschmutzung', label: 'Starke Verschmutzung', hours: 1.00, state: bnbExtraVerschmutzung, setState: setBnbExtraVerschmutzung },
                          { id: 'balkon', label: 'Balkon reinigen', hours: 0.50, state: bnbExtraBalkon, setState: setBnbExtraBalkon },
                          { id: 'schraenke', label: 'Schränke innen reinigen', hours: 0.75, state: bnbExtraSchraenke, setState: setBnbExtraSchraenke },
                          { id: 'endreinigung', label: 'Erst-/Endreinigung intensiv', hours: 1.00, state: bnbExtraEndreinigung, setState: setBnbExtraEndreinigung }
                        ].map((extra) => (
                          <label
                            key={extra.id}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all border cursor-pointer ${
                              extra.state 
                                ? 'bg-blue-50/30 border-brand-blue/30 text-brand-dark font-semibold' 
                                : 'bg-slate-50/50 border-slate-100 text-brand-gray hover:bg-slate-50'
                            }`}
                          >
                            <input 
                              type="checkbox" 
                              checked={extra.state} 
                              onChange={(e) => extra.setState(e.target.checked)} 
                              className="rounded text-brand-blue focus:ring-brand-blue w-4 h-4 mt-0.5" 
                            />
                            <div className="leading-tight">
                              <span className="block text-xs font-semibold">{extra.label}</span>
                              <span className="block text-[9px] text-slate-400 mt-0.5">+{extra.hours.toFixed(2)} Std.</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-100 pt-6">
                    <div className="p-4 bg-blue-50/20 border border-brand-blue/10 rounded-2xl flex items-start gap-3">
                      <Info size={16} className="text-brand-blue shrink-0 mt-0.5" />
                      <p className="text-xs text-brand-dark leading-relaxed">
                        Sie haben die Berechnungsmethode <strong>Nach Arbeitszeit</strong> gewählt. Die Einzelleistungen müssen hier nicht separat ausgewählt werden. Wir reinigen innerhalb der von Ihnen gebuchten Stundenanzahl ({desiredHours} Std.) all das, was zeitlich machbar ist.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {serviceType === 'apotheke' && false && (
              <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 space-y-8">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                    <Info size={20} />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Eckdaten (Apothekenreinigung)</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-brand-dark uppercase tracking-wider">Fläche: {apothekeWohnflaeche} m²</label>
                    </div>
                    <input 
                      type="range"
                      min="50"
                      max="500"
                      step="10"
                      value={apothekeWohnflaeche}
                      onChange={(e) => setApothekeWohnflaeche(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>50 m²</span>
                      <span>275 m²</span>
                      <span>500 m²</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Räume</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setApothekeRaeume(Math.max(1, apothekeRaeume - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{apothekeRaeume}</span>
                        <button type="button" onClick={() => setApothekeRaeume(Math.min(15, apothekeRaeume + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Toiletten</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setApothekeToiletten(Math.max(1, apothekeToiletten - 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{apothekeToiletten}</span>
                        <button type="button" onClick={() => setApothekeToiletten(Math.min(10, apothekeToiletten + 1))} className="w-6 h-6 rounded bg-white flex items-center justify-center border border-slate-200 text-xs font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">Intervall</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'taeglich', label: 'Täglich' },
                      { id: '2_3_mal_woche', label: '2-3 Mal pro Woche' },
                      { id: 'woechentlich', label: 'Wöchentlich' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setApothekeIntervall(item.id as any)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          apothekeIntervall === item.id 
                            ? 'border-brand-blue bg-blue-50/20 text-brand-blue'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {calcMethod === 'leistung' ? (
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-brand-gray uppercase tracking-widest">Leistungsverzeichnis & Reinigungsaufgaben</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const allSelected = Object.values(apothekeFeatures).every(v => v);
                          const cloned = { ...apothekeFeatures };
                          Object.keys(cloned).forEach(key => cloned[key] = !allSelected);
                          setApothekeFeatures(cloned);
                        }}
                        className="text-xs font-bold text-brand-blue hover:underline"
                      >
                        {Object.values(apothekeFeatures).every(v => v) ? 'Alle abwählen' : 'Alle auswählen'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {APOTHEKE_TASKS.map((task) => {
                        const isChecked = !!apothekeFeatures[task.id];
                        let calcNote = task.time;
                        if (task.multiplier === 'toiletten') {
                          calcNote = `${task.time} (Gesamt: ${(task.hours * apothekeToiletten).toFixed(2)} Std.)`;
                        }
                        return (
                          <label
                            key={task.id}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all border cursor-pointer ${
                              isChecked 
                                ? 'bg-blue-50/30 border-brand-blue/30 text-brand-dark' 
                                : 'bg-slate-50/50 border-slate-100 text-brand-gray hover:bg-slate-50'
                            }`}
                          >
                            <input 
                              type="checkbox" 
                              checked={isChecked} 
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setApothekeFeatures(prev => {
                                  const next = { ...prev, [task.id]: checked };
                                  if (task.id === 'verkaufsraum') setApothekeVerkauf(checked);
                                  if (task.id === 'personalbereich') setApothekePersonal(checked);
                                  if (task.id === 'sanitaerbereich') setApothekeSanitaer(checked);
                                  if (task.id === 'bodenWischen') setApothekeBoeden(checked);
                                  if (task.id === 'oberflaechenDesinfizieren') setApothekeDesinfektion(checked);
                                  if (task.id === 'muellEntsorgen') setApothekeMuell(checked);
                                  return next;
                                });
                              }} 
                              className="rounded text-brand-blue focus:ring-brand-blue w-4 h-4 mt-0.5" 
                            />
                            <div className="leading-tight">
                              <span className="block text-xs font-semibold">{task.label}</span>
                              <span className="block text-[9px] text-slate-400 mt-0.5">{calcNote}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-100 pt-6">
                    <div className="p-4 bg-blue-50/20 border border-brand-blue/10 rounded-2xl flex items-start gap-3">
                      <Info size={16} className="text-brand-blue shrink-0 mt-0.5" />
                      <p className="text-xs text-brand-dark leading-relaxed">
                        Sie haben die Berechnungsmethode <strong>Nach Arbeitszeit</strong> gewählt. Die Einzelleistungen müssen hier nicht separat ausgewählt werden. Wir reinigen innerhalb der von Ihnen gebuchten Stundenanzahl ({desiredHours} Std.) all das, was zeitlich machbar ist.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {serviceType === 'buero' && false && (
              <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 space-y-8">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                    <Info size={20} />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Eckdaten (Büroreinigung)</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-brand-dark uppercase tracking-wider">Bürofläche: {bueroWohnflaeche} m²</label>
                    </div>
                    <input 
                      type="range"
                      min="50"
                      max="1000"
                      step="25"
                      value={bueroWohnflaeche}
                      onChange={(e) => setBueroWohnflaeche(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>50 m²</span>
                      <span>500 m²</span>
                      <span>1000 m²</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Schreibtische</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setBueroArbeitsplaetze(Math.max(1, bueroArbeitsplaetze - 1))} className="w-5 h-5 rounded bg-white flex items-center justify-center border border-slate-200 text-[10px] font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{bueroArbeitsplaetze}</span>
                        <button type="button" onClick={() => setBueroArbeitsplaetze(Math.min(100, bueroArbeitsplaetze + 1))} className="w-5 h-5 rounded bg-white flex items-center justify-center border border-slate-200 text-[10px] font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">WCs / Toiletten</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setBueroToiletten(Math.max(1, bueroToiletten - 1))} className="w-5 h-5 rounded bg-white flex items-center justify-center border border-slate-200 text-[10px] font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{bueroToiletten}</span>
                        <button type="button" onClick={() => setBueroToiletten(Math.min(12, bueroToiletten + 1))} className="w-5 h-5 rounded bg-white flex items-center justify-center border border-slate-200 text-[10px] font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-gray uppercase tracking-widest block font-sans">Küchen</label>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <button type="button" onClick={() => setBueroKuechen(Math.max(0, bueroKuechen - 1))} className="w-5 h-5 rounded bg-white flex items-center justify-center border border-slate-200 text-[10px] font-bold hover:bg-slate-50">-</button>
                        <span className="font-bold text-xs">{bueroKuechen}</span>
                        <button type="button" onClick={() => setBueroKuechen(Math.min(6, bueroKuechen + 1))} className="w-5 h-5 rounded bg-white flex items-center justify-center border border-slate-200 text-[10px] font-bold hover:bg-slate-50">+</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-3 block">Intervall</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'taeglich', label: 'Täglich' },
                      { id: '2_3_mal_woche', label: '2-3 Mal pro Woche' },
                      { id: 'woechentlich', label: 'Wöchentlich' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setBueroIntervall(item.id as any)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all ${
                          bueroIntervall === item.id 
                            ? 'border-brand-blue bg-blue-50/20 text-brand-blue'
                            : 'border-slate-100 bg-slate-50 text-brand-gray hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {calcMethod === 'leistung' ? (
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-brand-gray uppercase tracking-widest">Leistungsverzeichnis & Reinigungsaufgaben</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const allSelected = Object.values(bueroFeatures).every(v => v);
                          const cloned = { ...bueroFeatures };
                          Object.keys(cloned).forEach(key => cloned[key] = !allSelected);
                          setBueroFeatures(cloned);
                        }}
                        className="text-xs font-bold text-brand-blue hover:underline"
                      >
                        {Object.values(bueroFeatures).every(v => v) ? 'Alle abwählen' : 'Alle auswählen'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {BUERO_TASKS.map((task) => {
                        const isChecked = !!bueroFeatures[task.id];
                        let calcNote = task.time;
                        if (task.multiplier === 'arbeitsplaetze') {
                          calcNote = `${task.time} (Gesamt: ${(task.hours * bueroArbeitsplaetze).toFixed(2)} Std.)`;
                        } else if (task.multiplier === 'toiletten') {
                          calcNote = `${task.time} (Gesamt: ${(task.hours * bueroToiletten).toFixed(2)} Std.)`;
                        } else if (task.multiplier === 'kuechen') {
                          calcNote = `${task.time} (Gesamt: ${(task.hours * bueroKuechen).toFixed(2)} Std.)`;
                        }
                        return (
                          <label
                            key={task.id}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all border cursor-pointer ${
                              isChecked 
                                ? 'bg-blue-50/30 border-brand-blue/30 text-brand-dark' 
                                : 'bg-slate-50/50 border-slate-100 text-brand-gray hover:bg-slate-50'
                            }`}
                          >
                            <input 
                              type="checkbox" 
                              checked={isChecked} 
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setBueroFeatures(prev => {
                                  const next = { ...prev, [task.id]: checked };
                                  if (task.id === 'kuecheReinigen') setBueroKueche(checked);
                                  if (task.id === 'muellEntsorgen') setBueroMuell(checked);
                                  if (task.id === 'bodenWischen') setBueroBoeden(checked);
                                  if (task.id === 'schreibtischeReinigen') setBueroSchreibtische(checked);
                                  return next;
                                });
                              }} 
                              className="rounded text-brand-blue focus:ring-brand-blue w-4 h-4 mt-0.5" 
                            />
                            <div className="leading-tight">
                              <span className="block text-xs font-semibold">{task.label}</span>
                              <span className="block text-[9px] text-slate-400 mt-0.5">{calcNote}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-100 pt-6">
                    <div className="p-4 bg-blue-50/20 border border-brand-blue/10 rounded-2xl flex items-start gap-3">
                      <Info size={16} className="text-brand-blue shrink-0 mt-0.5" />
                      <p className="text-xs text-brand-dark leading-relaxed">
                        Sie haben die Berechnungsmethode <strong>Nach Arbeitszeit</strong> gewählt. Die Einzelleistungen müssen hier nicht separat ausgewählt werden. Wir reinigen innerhalb der von Ihnen gebuchten Stundenanzahl ({desiredHours} Std.) all das, was zeitlich machbar ist.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {serviceType !== 'gebaeude' && (
              <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                      <Sparkles size={20} className="text-brand-blue" />
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Leistungsverzeichnis & Aufgaben</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      let features: Record<string, boolean>;
                      let setFeatures: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
                      if (serviceType === 'private') { features = privateFeatures; setFeatures = setPrivateFeatures; }
                      else if (serviceType === 'bnb') { features = bnbFeatures; setFeatures = setBnbFeatures; }
                      else if (serviceType === 'apotheke') { features = apothekeFeatures; setFeatures = setApothekeFeatures; }
                      else if (serviceType === 'buero') { features = bueroFeatures; setFeatures = setBueroFeatures; }
                      else { features = praxisFeatures; setFeatures = setPraxisFeatures; }
                      
                      const allSelected = Object.values(features).every(v => v);
                      const cloned = { ...features };
                      Object.keys(cloned).forEach(key => cloned[key] = !allSelected);
                      setFeatures(cloned);
                    }}
                    className="text-xs font-bold text-brand-blue hover:underline cursor-pointer"
                  >
                    {(() => {
                      let features: Record<string, boolean>;
                      if (serviceType === 'private') features = privateFeatures;
                      else if (serviceType === 'bnb') features = bnbFeatures;
                      else if (serviceType === 'apotheke') features = apothekeFeatures;
                      else if (serviceType === 'buero') features = bueroFeatures;
                      else features = praxisFeatures;
                      return Object.values(features).every(v => v) ? 'Alle abwählen' : 'Alle auswählen';
                    })()}
                  </button>
                </div>

                <div className="p-4 bg-slate-50/60 rounded-2xl border border-slate-100 text-xs text-brand-gray leading-relaxed space-y-1">
                  <p>🇩🇪 Wählen Sie die gewünschten Aufgaben aus, um uns mitzuteilen, worauf wir uns während der gebuchten Zeit ({desiredHours} Std.) konzentrieren sollen.</p>
                  <p>🇵🇹 Selecione as tarefas desejadas para nos informar em que devemos focar durante o tempo contratado ({desiredHours} Std.).</p>
                  <p>🇮🇹 Seleziona le attività desiderate per farci sapere su cosa concentrarci durante il tempo contrattato ({desiredHours} Std.).</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  {(() => {
                    let tasks: any[] = [];
                    let features: Record<string, boolean> = {};

                    if (serviceType === 'private') { tasks = PRIVATE_TASKS; features = privateFeatures; }
                    else if (serviceType === 'bnb') { tasks = BNB_TASKS; features = bnbFeatures; }
                    else if (serviceType === 'apotheke') { tasks = APOTHEKE_TASKS; features = apothekeFeatures; }
                    else if (serviceType === 'buero') { tasks = BUERO_TASKS; features = bueroFeatures; }
                    else if (serviceType === 'praxis') { tasks = PRAXIS_TASKS; features = praxisFeatures; }

                    return tasks.map((task) => {
                      const isChecked = !!features[task.id];
                      return (
                        <label
                          key={task.id}
                          className={`flex items-start gap-3 p-3 rounded-xl transition-all border cursor-pointer ${
                            isChecked 
                              ? 'bg-blue-50/30 border-brand-blue/30 text-brand-dark font-medium' 
                              : 'bg-slate-50/50 border-slate-100 text-brand-gray hover:bg-slate-50'
                          }`}
                        >
                          <input 
                            type="checkbox" 
                            checked={isChecked} 
                            onChange={(e) => {
                              const checked = e.target.checked;
                              if (serviceType === 'private') setPrivateFeatures(prev => ({ ...prev, [task.id]: checked }));
                              else if (serviceType === 'bnb') setBnbFeatures(prev => ({ ...prev, [task.id]: checked }));
                              else if (serviceType === 'apotheke') setApothekeFeatures(prev => ({ ...prev, [task.id]: checked }));
                              else if (serviceType === 'buero') setBueroFeatures(prev => ({ ...prev, [task.id]: checked }));
                              else if (serviceType === 'praxis') setPraxisFeatures(prev => ({ ...prev, [task.id]: checked }));
                            }} 
                            className="rounded text-brand-blue focus:ring-brand-blue w-4 h-4 mt-0.5 cursor-pointer" 
                          />
                          <div className="leading-tight">
                            <span className="block text-xs font-semibold">{task.label}</span>
                            <span className="block text-[9px] text-slate-400 mt-0.5">{task.time}</span>
                          </div>
                        </label>
                      );
                    });
                  })()}
                </div>
              </section>
            )}

            {/* Contact Info */}
            <section className="bg-white/80 backdrop-blur-sm p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60">
              <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                  <User size={20} />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Kontaktdaten</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Name</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="Ihr Name"
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">E-Mail</label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={e => setClientEmail(e.target.value)}
                    placeholder="ihre@email.de"
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Telefon</label>
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={e => setClientPhone(e.target.value)}
                    placeholder="0123 456789"
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                  />
                </div>
              </div>
              <p className="text-[10px] text-brand-gray mt-4">Geben Sie Ihre Daten an, um das Angebot zu speichern e per E-Mail zu erhalten.</p>
            </section>
          </div>

          {/* Sticky Result */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-32 mt-8 lg:mt-0">
            <div className="bg-brand-dark text-white rounded-[2.5rem] overflow-hidden shadow-2xl">
              <div className="bg-brand-blue p-6 sm:p-8 text-center relative">
                {hasPromo && serviceType === 'gebaeude' && (
                  <div className="absolute top-4 right-4 animate-pulse">
                    <Sparkles size={20} className="text-white" />
                  </div>
                )}
                <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-1">
                  {serviceType === 'gebaeude' 
                    ? (contractType === 'test' ? 'Preis Testreinigung' : 'Geschätzter Monatspreis')
                    : 'GESCHÄTZTER GESAMTPREIS'}
                </p>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-5xl font-display font-bold">
                    {serviceType === 'gebaeude' 
                      ? calculation.finalPriceNet.toFixed(2)
                      : calculation.finalPriceGross.toFixed(2)}
                  </span>
                  <span className="text-2xl font-display font-bold">€</span>
                </div>
                {hasPromo && serviceType === 'gebaeude' && (
                  <p className="text-[10px] text-white/80 mt-2 line-through">
                    Statt {(calculation.originalPrice).toFixed(2)}€
                  </p>
                )}
                
                <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                  <div className="flex justify-between text-base font-bold text-white px-4 pt-2">
                    <span>{serviceType === 'gebaeude' ? 'Gesamtbetrag (Netto):' : 'Gesamtsumme (Brutto):'}</span>
                    <span>
                      {serviceType === 'gebaeude' 
                        ? calculation.finalPriceNet.toFixed(2) + ' €'
                        : calculation.finalPriceGross.toFixed(2) + ' €'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4 text-sm">
                  {serviceType === 'gebaeude' ? (
                    <>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Paket</span>
                        <span className="font-bold">{selectedPackage.name}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Typ</span>
                        <span className="font-bold">{contractType === 'test' ? 'Testreinigung' : 'Monatlich'}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Frequenz</span>
                        <span className="font-bold">{frequency}x pro Woche</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Etagen / Einheiten</span>
                        <span className="font-bold">EG+{floors} / {apartments} WE</span>
                      </div>
                      {hasPromo && (
                        <div className="flex justify-between border-b border-slate-800 pb-3 text-brand-blue">
                          <span className="font-bold">Aktions-Rabatt</span>
                          <span className="font-bold">-{calculation.discountAmount}€</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Reinigungsart</span>
                        <span className="font-bold text-right ml-2 font-display">
                          {serviceType === 'private' ? 'Private Reinigung' :
                           serviceType === 'bnb' ? 'Airbnb Reinigung' :
                           serviceType === 'apotheke' ? 'Apothekenreinigung' :
                           serviceType === 'buero' ? 'Büroreinigung' :
                           'Praxisreinigung / Klinikreinigung'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Arbeitszeit</span>
                        <span className="font-bold">{calculation.estimatedHours} Std.</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">Stundensatz</span>
                        <span className="font-bold">{serviceType === 'bnb' ? '25,00' : '22,00'} € (inkl. MwSt.)</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-3 pt-4">
                  <button 
                    onClick={generatePDF}
                    disabled={isGenerating}
                    className="w-full bg-white text-brand-dark py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-100 transition-all disabled:opacity-50 font-sans cursor-pointer"
                  >
                    <Download size={18} /> {isGenerating ? 'Wird erstellt...' : 'Angebot als PDF'}
                  </button>
                  
                  <button 
                    onClick={sendWhatsApp}
                    className="w-full bg-[#25D366] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#20bd5a] transition-all font-sans cursor-pointer"
                  >
                    <MessageCircle size={18} /> Per WhatsApp senden
                  </button>

                  <Link 
                    to="/kontakt"
                    className="w-full bg-slate-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-all font-sans cursor-pointer"
                  >
                    <Calendar size={18} /> Besichtigung vereinbaren
                  </Link>

                  <button 
                    onClick={() => {
                      setServiceType('gebaeude');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] duration-200 transition-all cursor-pointer text-sm shadow-sm text-center border border-slate-200 font-sans block"
                  >
                    Zurück zu Angebote
                  </button>
                </div>

                {serviceType !== 'gebaeude' ? (
                  <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                    Dies ist ein unverbindliches Sofort-Angebot. Der endgültige Preis kann je nach Zustand, Aufwand und individuellen Anforderungen angepasst werden.<br />
                    Basis-Stundensatz: {serviceType === 'bnb' ? '25,00 €/Std. (inkl. 19% MwSt.)' : '22,00 €/Std. (inkl. 19% MwSt.)'}
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-500 text-center leading-relaxed font-sans">
                    *Unverbindliche Schätzung. Der endgültige Preis wird nach einer technischen Besichtigung vor Ort bestätigt.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
