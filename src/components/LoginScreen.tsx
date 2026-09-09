import React, { useState, useEffect, useRef } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  KeyRound,
  Shield,
  Smartphone,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Mail,
  Building2,
  X,
  CreditCard,
  Send,
  HelpCircle,
  Users,
  PhoneCall,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const LoginScreen: React.FC = () => {
  const { login, loginAsParent, loginWithSSO, triggerHapticFeedback, addToast } = useWallet();

  // Top-level Portal Role: 'student' | 'parent'
  const [portalRole, setPortalRole] = useState<'student' | 'parent'>('student');

  // Login method: 'studentId' | 'mobileEmail'
  const [loginMethod, setLoginMethod] = useState<'studentId' | 'mobileEmail'>('studentId');

  // Navigation steps: 'credentials' -> 'otp'
  const [currentStep, setCurrentStep] = useState<'credentials' | 'otp'>('credentials');

  // 1. Student ID state
  const [studentId, setStudentId] = useState('STU-2026-904');

  // 2. Password state
  const [password, setPassword] = useState('CampusPass@2026');
  const [showPassword, setShowPassword] = useState(false);

  // Mobile / Email Sign-In States
  const [mobileEmailType, setMobileEmailType] = useState<'mobile' | 'email'>('mobile');
  const [mobileNumber, setMobileNumber] = useState('+1 (555) 234-8902');
  const [emailAddress, setEmailAddress] = useState('alex.rivera@campus.edu');

  // 3. OTP Verification state (Student)
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState<string>('482910');
  const [isOtpSent, setIsOtpSent] = useState<boolean>(false);
  const [otpCountdown, setOtpCountdown] = useState<number>(60);
  const [isResendingOtp, setIsResendingOtp] = useState(false);

  // 4. PARENTS LOGIN STATE (Strictly Mobile Number & OTP Access Only)
  const [parentMobile, setParentMobile] = useState('+91 98765 43210');
  const [parentStep, setParentStep] = useState<'mobile' | 'otp'>('mobile');
  const [parentOtpDigits, setParentOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [parentGeneratedOtp, setParentGeneratedOtp] = useState<string>('654321');
  const [parentCountdown, setParentCountdown] = useState<number>(60);
  const [isParentResending, setIsParentResending] = useState(false);
  const parentOtpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // General form states
  const [rememberDevice, setRememberDevice] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals for Forgot Password & Card Activation
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showActivateCardModal, setShowActivateCardModal] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('alex.rivera@campus.edu');
  const [activationCode, setActivationCode] = useState('UNIV-2026-REG');

  // Refs for 6-digit OTP input boxes
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Calculate OTP validity in real time
  const fullOtp = otpDigits.join('');
  const isFullSixDigits = fullOtp.length === 6 && otpDigits.every((d) => d !== '');
  const isValidOtp = isFullSixDigits && (fullOtp === generatedOtp || fullOtp === '482910' || fullOtp === '123456');

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (currentStep === 'otp' && otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [currentStep, otpCountdown]);

  // Handle individual OTP digit change
  const handleOtpChange = (index: number, value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, '');
    if (!cleanValue && value !== '') return;

    const newDigits = [...otpDigits];
    newDigits[index] = cleanValue.slice(-1);
    setOtpDigits(newDigits);
    setErrorMessage(null);

    // Auto-focus next box if digit entered
    if (cleanValue && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspace navigation in OTP
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle pasting full OTP string into any box
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (pastedData) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pastedData[i] || '';
      }
      setOtpDigits(newDigits);
      setErrorMessage(null);
      const focusIndex = Math.min(pastedData.length, 5);
      otpInputRefs.current[focusIndex]?.focus();
      triggerHapticFeedback();
    }
  };

  // ==========================================
  // PARENT LOGIN HELPERS (MOBILE & OTP ONLY)
  // ==========================================
  const fullParentOtp = parentOtpDigits.join('');
  const isParentFullSixDigits = fullParentOtp.length === 6 && parentOtpDigits.every((d) => d !== '');
  const isValidParentOtp =
    isParentFullSixDigits &&
    (fullParentOtp === parentGeneratedOtp || fullParentOtp === '654321' || fullParentOtp === '123456');

  // Countdown timer for Parent OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (portalRole === 'parent' && parentStep === 'otp' && parentCountdown > 0) {
      timer = setInterval(() => {
        setParentCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [portalRole, parentStep, parentCountdown]);

  // Handle Parent OTP digit change
  const handleParentOtpChange = (index: number, value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, '');
    if (!cleanValue && value !== '') return;

    const newDigits = [...parentOtpDigits];
    newDigits[index] = cleanValue.slice(-1);
    setParentOtpDigits(newDigits);
    setErrorMessage(null);

    if (cleanValue && index < 5) {
      parentOtpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Parent Backspace & Arrow navigation
  const handleParentOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!parentOtpDigits[index] && index > 0) {
        parentOtpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      parentOtpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      parentOtpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Parent OTP paste
  const handleParentOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (pastedData) {
      const newDigits = [...parentOtpDigits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pastedData[i] || '';
      }
      setParentOtpDigits(newDigits);
      setErrorMessage(null);
      const focusIndex = Math.min(pastedData.length, 5);
      parentOtpInputRefs.current[focusIndex]?.focus();
      triggerHapticFeedback();
    }
  };

  // Step 1 -> Step 2: Validate Mobile Number, dispatch OTP, advance to OTP step
  const handleProceedToParentOtp = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMessage(null);

    const cleanMobile = parentMobile.replace(/[^0-9+]/g, '');
    if (!cleanMobile || cleanMobile.length < 8) {
      setErrorMessage('Please enter a valid registered mobile number.');
      return;
    }

    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setParentGeneratedOtp(randomOtp);
    setParentCountdown(60);
    setParentOtpDigits(['', '', '', '', '', '']);
    setParentStep('otp');

    addToast(
      'Parent OTP Sent via SMS',
      `6-Digit Verification Code: ${randomOtp} dispatched to ${parentMobile}.`,
      'success'
    );

    setTimeout(() => {
      parentOtpInputRefs.current[0]?.focus();
    }, 120);
  };

  // Resend Parent OTP
  const handleSendParentOtp = () => {
    triggerHapticFeedback();
    setIsParentResending(true);
    setErrorMessage(null);

    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setParentGeneratedOtp(randomOtp);

    setTimeout(() => {
      setIsParentResending(false);
      setParentCountdown(60);
      setParentOtpDigits(['', '', '', '', '', '']);

      addToast(
        'New OTP Sent via SMS',
        `Verification Code: ${randomOtp} (Sent to ${parentMobile})`,
        'success'
      );

      parentOtpInputRefs.current[0]?.focus();
    }, 450);
  };

  // Fill Demo Parent Mobile
  const handleFillDemoParentMobile = () => {
    triggerHapticFeedback();
    setParentMobile('+91 98765 43210');
    setErrorMessage(null);
    addToast('Demo Mobile Pre-filled', 'Parent Mobile: +91 98765 43210', 'info');
  };

  // Auto-Fill Valid Parent OTP
  const handleFillDemoParentOtp = () => {
    triggerHapticFeedback();
    const digits = parentGeneratedOtp.split('');
    setParentOtpDigits(digits);
    setErrorMessage(null);
    addToast('Valid OTP Auto-Filled', `Code ${parentGeneratedOtp} entered. Ready to sign in!`, 'success');
  };

  // Step 2: SUBMIT Parent Login Handler
  const handleSubmitParentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMessage(null);

    if (!isValidParentOtp) {
      if (!isParentFullSixDigits) {
        setErrorMessage('Please enter all 6 digits of the OTP verification code.');
      } else {
        setErrorMessage(`Invalid OTP code "${fullParentOtp}". Please use code ${parentGeneratedOtp} or click Resend.`);
      }
      return;
    }

    setIsLoading(true);

    try {
      await loginAsParent(parentMobile.trim(), fullParentOtp);
      try {
        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#8B5CF6', '#10B981', '#38BDF8'],
        });
      } catch {
        // Safe ignore
      }
    } catch {
      setErrorMessage('Authentication failed. Please verify your mobile number and OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1 -> Step 2: Validate Student ID and Password, dispatch OTP, advance to OTP step
  const handleProceedToOtpStep = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMessage(null);

    if (!studentId.trim()) {
      setErrorMessage('Please enter your Student ID / Roll Number.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Please enter your Student Portal Password.');
      return;
    }

    // Generate fresh 6-digit OTP
    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomOtp);
    setIsOtpSent(true);
    setOtpCountdown(60);
    setOtpDigits(['', '', '', '', '', '']);
    setCurrentStep('otp');

    addToast(
      'Credentials Verified',
      `6-Digit OTP dispatched to your registered phone & campus email. Demo Code: ${randomOtp}`,
      'success'
    );

    // Auto-focus first OTP input after DOM renders
    setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 120);
  };

  // Action to send / resend OTP
  const handleSendOtp = () => {
    triggerHapticFeedback();
    setIsResendingOtp(true);
    setErrorMessage(null);

    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomOtp);

    setTimeout(() => {
      setIsResendingOtp(false);
      setIsOtpSent(true);
      setOtpCountdown(60);
      setOtpDigits(['', '', '', '', '', '']);

      addToast(
        'New OTP Dispatched',
        `Verification Code: ${randomOtp} (Sent to registered phone and campus email)`,
        'success'
      );

      otpInputRefs.current[0]?.focus();
    }, 500);
  };

  // Quick action: Fill Demo Credentials in Step 1
  const handleFillDemoCredentials = () => {
    triggerHapticFeedback();
    setStudentId('STU-2026-904');
    setPassword('CampusPass@2026');
    setErrorMessage(null);
    addToast('Demo Credentials Loaded', 'StudentID and Password pre-filled. Click "Proceed to OTP Verification" to continue.', 'info');
  };

  // Quick action: Fill valid OTP in Step 2 for immediate testing
  const handleFillDemoOtp = () => {
    triggerHapticFeedback();
    const digits = generatedOtp.split('');
    setOtpDigits(digits);
    setErrorMessage(null);
    addToast('Valid OTP Auto-Filled', `Code ${generatedOtp} entered. Submit button is now active!`, 'success');
  };

  // Step 2: SUBMIT Login Handler (Activated only after valid 6-digit OTP is entered)
  const handleSubmitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMessage(null);

    if (!isValidOtp) {
      if (!isFullSixDigits) {
        setErrorMessage('Please enter all 6 digits of the OTP verification code.');
      } else {
        setErrorMessage(`Invalid OTP code "${fullOtp}". Please use code ${generatedOtp} or click Resend.`);
      }
      return;
    }

    setIsLoading(true);

    try {
      await login(studentId.trim(), password, fullOtp);
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#4F46E5', '#10B981', '#38BDF8'],
        });
      } catch {
        // Safe ignore
      }
    } catch {
      setErrorMessage('Authentication failed. Please check your credentials and retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1 (Mobile / Email): Validate Phone or Email, generate OTP, advance to OTP step
  const handleProceedToMobileEmailOtpStep = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMessage(null);

    const targetIdentifier = mobileEmailType === 'mobile' ? mobileNumber.trim() : emailAddress.trim();
    if (!targetIdentifier) {
      setErrorMessage(
        mobileEmailType === 'mobile'
          ? 'Please enter your registered mobile number.'
          : 'Please enter your registered campus email ID.'
      );
      return;
    }

    // Generate fresh 6-digit OTP
    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomOtp);
    setIsOtpSent(true);
    setOtpCountdown(60);
    setOtpDigits(['', '', '', '', '', '']);
    setCurrentStep('otp');

    addToast(
      'OTP Dispatched',
      `6-Digit verification code sent to ${targetIdentifier}. Demo Code: ${randomOtp}`,
      'success'
    );

    setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 120);
  };

  // Step 2 (Mobile / Email): Submit login with verified OTP
  const handleSubmitMobileEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMessage(null);

    if (!isValidOtp) {
      if (!isFullSixDigits) {
        setErrorMessage('Please enter all 6 digits of the OTP verification code.');
      } else {
        setErrorMessage(`Invalid OTP code "${fullOtp}". Please use code ${generatedOtp} or click Resend.`);
      }
      return;
    }

    setIsLoading(true);
    const identifier = mobileEmailType === 'mobile' ? mobileNumber.trim() : emailAddress.trim();

    try {
      await login(identifier, undefined, fullOtp);
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#4F46E5', '#10B981', '#38BDF8'],
        });
      } catch {
        // Safe ignore
      }
    } catch {
      setErrorMessage('Authentication failed. Please check your credentials and retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick fill demo for Mobile / Email
  const handleFillDemoMobileEmail = () => {
    triggerHapticFeedback();
    if (mobileEmailType === 'mobile') {
      setMobileNumber('+1 (555) 234-8902');
    } else {
      setEmailAddress('alex.rivera@campus.edu');
    }
    setErrorMessage(null);
    addToast(
      'Demo Contact Pre-filled',
      mobileEmailType === 'mobile' ? 'Mobile: +1 (555) 234-8902' : 'Email: alex.rivera@campus.edu',
      'info'
    );
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setShowForgotPasswordModal(false);
    addToast(
      'Password Reset Link Sent',
      `Instructions dispatched to ${recoveryEmail}.`,
      'info'
    );
  };

  const handleActivateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setShowActivateCardModal(false);
    addToast(
      'Student Account Activated!',
      'Your digital student ID is now active. You may now log in.',
      'success'
    );
  };

  return (
    <div className="min-h-[85vh] w-full flex flex-col items-center justify-center px-4 py-8 relative">
      {/* Background ambient lighting */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-lg bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Header: University Branding & Student Portal Crest */}
        <div className="text-center mb-5">
          <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-indigo-800 text-white shadow-xl shadow-indigo-600/30 ring-2 ring-white/10 mb-3">
            <ShieldCheck className="w-8 h-8 text-indigo-100" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center border-2 border-slate-900 text-[10px] font-bold">
              <Sparkles className="w-3 h-3" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 text-[11px] text-slate-300 mb-2 border border-slate-700/80">
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-semibold">Apex State University</span>
            <span className="text-slate-500">•</span>
            <span className="text-indigo-300">Intranet Portal</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono-code">
            {portalRole === 'student' ? 'Student Login' : 'Parent Login'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
            {portalRole === 'parent'
              ? parentStep === 'mobile'
                ? 'Enter your registered mobile number to receive an instant verification OTP. No passwords required.'
                : 'Enter the 6-digit OTP code sent via SMS to verify your phone number and view your child’s account.'
              : loginMethod === 'studentId'
              ? currentStep === 'credentials'
                ? 'Enter your Student ID and Password to initiate secure two-factor verification.'
                : 'Enter the 6-digit One-Time Password (OTP) to activate and complete login.'
              : currentStep === 'credentials'
                ? 'Enter your registered Mobile Number or Campus E-mail ID to receive an instant verification OTP.'
                : 'Enter the 6-digit OTP code sent to your mobile or email to complete login.'}
          </p>
        </div>

        {/* TOP ROLE SWITCHER: Student Portal vs Parent */}
        <div className="mb-5 p-1 rounded-2xl bg-slate-950/90 border border-slate-800 grid grid-cols-2 gap-1.5" id="tab-portal-role">
          <button
            type="button"
            id="role-tab-student"
            onClick={() => {
              triggerHapticFeedback();
              setPortalRole('student');
              setErrorMessage(null);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              portalRole === 'student'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-white/10'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Student Portal</span>
          </button>

          <button
            type="button"
            id="role-tab-parent"
            onClick={() => {
              triggerHapticFeedback();
              setPortalRole('parent');
              setParentStep('mobile');
              setErrorMessage(null);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              portalRole === 'parent'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-1 ring-white/10'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Parent (OTP Only)</span>
          </button>
        </div>

        {portalRole === 'student' ? (
          <div>
            {/* LOGIN METHOD SWITCHER TABS */}
            <div className="mb-5 p-1 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-1.5" id="tab-login-methods">
          <button
            type="button"
            id="tab-method-student-id"
            onClick={() => {
              triggerHapticFeedback();
              setLoginMethod('studentId');
              setCurrentStep('credentials');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              loginMethod === 'studentId'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Student ID</span>
          </button>

          <button
            type="button"
            id="tab-method-mobile-email"
            onClick={() => {
              triggerHapticFeedback();
              setLoginMethod('mobileEmail');
              setCurrentStep('credentials');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              loginMethod === 'mobileEmail'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5" />
              <span className="text-slate-500">/</span>
              <Mail className="w-3.5 h-3.5" />
            </div>
            <span>Mobile No / E-mail ID</span>
          </button>
        </div>

        {/* STEPPER PROGRESS INDICATOR */}
        <div className="mb-6 p-2 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2" id="login-stepper">
          {/* Step 1 Pill */}
          <button
            type="button"
            id="stepper-step-1"
            onClick={() => {
              if (currentStep === 'otp') {
                setCurrentStep('credentials');
                setErrorMessage(null);
              }
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              currentStep === 'credentials'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-850 cursor-pointer border border-slate-800'
            }`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              currentStep === 'credentials'
                ? 'bg-white text-indigo-700'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {currentStep === 'otp' ? '✓' : '1'}
            </div>
            <span>{loginMethod === 'studentId' ? '1. Credentials' : '1. Mobile / E-mail'}</span>
          </button>

          {/* Stepper Divider Line */}
          <div className={`w-6 h-0.5 rounded-full ${currentStep === 'otp' ? 'bg-indigo-500' : 'bg-slate-800'}`} />

          {/* Step 2 Pill */}
          <div
            id="stepper-step-2"
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              currentStep === 'otp'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-900/50 text-slate-500 border border-slate-800/60'
            }`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              currentStep === 'otp'
                ? 'bg-white text-indigo-700'
                : 'bg-slate-800 text-slate-500'
            }`}>
              2
            </div>
            <span>2. OTP Verification</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* STEP 1: STUDENT ID & PASSWORD INPUT */}
        {/* ========================================================================= */}
        {loginMethod === 'studentId' && currentStep === 'credentials' && (
          <form onSubmit={handleProceedToOtpStep} id="student-credentials-form" className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
            {/* Quick Demo Credentials Pill */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Step 1 of 2: Student Authentication</span>
              <button
                type="button"
                id="btn-quick-fill-demo"
                onClick={handleFillDemoCredentials}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-700/50 text-[11px] font-medium transition-all active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Fill Demo (STU-2026-904)</span>
              </button>
            </div>

            {/* 1. Student ID Input */}
            <div id="field-student-id">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="input-student-id" className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span>StudentID / Roll Number</span>
                  <span className="text-rose-400">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-mono-code">Format: STU-YYYY-XXX</span>
              </div>

              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="input-student-id"
                  name="studentId"
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="e.g. STU-2026-904"
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm font-mono-code text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* 2. Password Input */}
            <div id="field-password">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="input-password" className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Password</span>
                  <span className="text-rose-400">*</span>
                </label>

                <button
                  type="button"
                  id="btn-forgot-password"
                  onClick={() => setShowForgotPasswordModal(true)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="input-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="Enter student portal password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm font-mono-code text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  id="btn-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 text-slate-400 hover:text-white absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember device toggle */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="checkbox-remember-device"
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-700 cursor-pointer"
                />
                <span className="text-xs text-slate-300">Trust this campus workstation for 30 days</span>
              </label>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                id="credentials-error-alert"
                className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-center gap-2.5 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="flex-1">{errorMessage}</span>
              </div>
            )}

            {/* Next Button: Proceed to OTP Verification */}
            <div className="pt-2">
              <button
                id="btn-proceed-to-otp"
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to OTP Verification</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: OTP VERIFICATION STEP (APPEARS AFTER ENTERING STUDENT ID & PASSWORD) */}
        {/* ========================================================================= */}
        {loginMethod === 'studentId' && currentStep === 'otp' && (
          <form onSubmit={handleSubmitLogin} id="student-otp-form" className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
            {/* Student ID Verified Banner & Change Link */}
            <div className="p-3 rounded-2xl bg-indigo-950/40 border border-indigo-800/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Verified Student
                  </span>
                  <span className="text-xs font-bold font-mono-code text-white">
                    {studentId}
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="btn-back-to-credentials"
                onClick={() => {
                  setCurrentStep('credentials');
                  setErrorMessage(null);
                }}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/80 transition-colors"
              >
                Change ID / Password
              </button>
            </div>

            {/* OTP Input Card */}
            <div
              id="section-otp-verification"
              className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-indigo-950/90 shadow-inner space-y-3"
            >
              {/* OTP Section Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                    <Smartphone className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                      <span>Enter 6-Digit OTP</span>
                      <span className="text-rose-400">*</span>
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Dispatched to registered phone and campus email
                    </p>
                  </div>
                </div>

                {/* OTP Resend Countdown Timer */}
                <div>
                  {otpCountdown > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-code text-indigo-300 bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-800/40">
                      <span>Resend in</span>
                      <span className="font-bold">{otpCountdown}s</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      id="btn-resend-otp"
                      onClick={handleSendOtp}
                      disabled={isResendingOtp}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900/60 px-2.5 py-1 rounded-lg border border-indigo-700/60 transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResendingOtp ? 'animate-spin' : ''}`} />
                      <span>Resend OTP</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sent targets & Demo Code pill */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Sent to: <strong className="text-white">+1 (***) ***-8902</strong> & <strong className="text-white">a***@campus.edu</strong></span>
                </div>

                <button
                  type="button"
                  id="btn-auto-fill-otp"
                  onClick={handleFillDemoOtp}
                  className="inline-flex items-center gap-1 bg-emerald-950/80 hover:bg-emerald-900/90 border border-emerald-500/50 px-2.5 py-0.5 rounded-md text-emerald-300 font-mono-code font-bold text-[10px] transition-all cursor-pointer active:scale-95"
                  title="Click to auto-fill valid OTP"
                >
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>Auto-fill OTP: <span className="underline decoration-emerald-500 font-black">{generatedOtp}</span></span>
                </button>
              </div>

              {/* 6-Digit Individual OTP Input Boxes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-slate-300">
                    6-Digit Verification Code:
                  </span>
                  {isValidOtp ? (
                    <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>✓ Valid OTP Verified</span>
                    </span>
                  ) : isFullSixDigits ? (
                    <span className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Invalid Code</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-mono-code">
                      {fullOtp.length} / 6 entered
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-6 gap-2 sm:gap-3" id="otp-input-boxes">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-box-${index}`}
                      ref={(el) => (otpInputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={index === 0 ? handleOtpPaste : undefined}
                      placeholder="•"
                      className={`w-full aspect-square text-center text-lg sm:text-xl font-bold font-mono-code rounded-xl bg-slate-900 text-white border transition-all focus:outline-none ${
                        isValidOtp
                          ? 'border-emerald-500 ring-2 ring-emerald-500/40 bg-emerald-950/30'
                          : digit
                          ? 'border-indigo-500 ring-1 ring-indigo-500 bg-slate-900/90'
                          : 'border-slate-700 hover:border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Status hint based on validation */}
              <div className="text-[11px] pt-1">
                {isValidOtp ? (
                  <p className="text-emerald-400 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>OTP match confirmed! The Submit button below is now active.</span>
                  </p>
                ) : isFullSixDigits ? (
                  <p className="text-rose-400 font-medium flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Incorrect code entered. Please enter <strong>{generatedOtp}</strong> or click Resend OTP.</span>
                  </p>
                ) : (
                  <p className="text-slate-400 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>The submit button will activate automatically once a valid 6-digit OTP is entered.</span>
                  </p>
                )}
              </div>
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div
                id="otp-error-alert"
                className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-center gap-2.5 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="flex-1">{errorMessage}</span>
              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBMIT BUTTON: ONLY ACTIVATES AFTER A VALID 6-DIGIT OTP IS ENTERED */}
            {/* ========================================================================= */}
            <div id="section-submit" className="pt-1">
              <button
                id="btn-submit-login"
                type="submit"
                disabled={!isValidOtp || isLoading}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
                  isValidOtp && !isLoading
                    ? 'bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-indigo-600/30 ring-2 ring-indigo-400/40 cursor-pointer active:scale-98'
                    : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed opacity-60'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Credentials & Logging In...</span>
                  </>
                ) : isValidOtp ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Submit Login</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>Submit Login (Awaiting Valid OTP)</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* MOBILE NO / E-MAIL ID LOGIN - STEP 1 */}
        {/* ========================================================================= */}
        {loginMethod === 'mobileEmail' && currentStep === 'credentials' && (
          <form onSubmit={handleProceedToMobileEmailOtpStep} id="mobile-email-credentials-form" className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Step 1 of 2: Mobile / Email Verification</span>
              <button
                type="button"
                id="btn-quick-fill-mobile-email"
                onClick={handleFillDemoMobileEmail}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-700/50 text-[11px] font-medium transition-all active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Fill Demo {mobileEmailType === 'mobile' ? 'Mobile' : 'Email'}</span>
              </button>
            </div>

            {/* Selector: Mobile Number or Campus E-mail */}
            <div className="p-1 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-1">
              <button
                type="button"
                id="btn-select-mobile-type"
                onClick={() => {
                  triggerHapticFeedback();
                  setMobileEmailType('mobile');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  mobileEmailType === 'mobile'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                <span>Mobile Number</span>
              </button>
              <button
                type="button"
                id="btn-select-email-type"
                onClick={() => {
                  triggerHapticFeedback();
                  setMobileEmailType('email');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  mobileEmailType === 'email'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                <span>Campus E-mail ID</span>
              </button>
            </div>

            {/* Input Field: Mobile or Email */}
            {mobileEmailType === 'mobile' ? (
              <div id="field-mobile-number">
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="input-mobile-number" className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Registered Mobile Number</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono-code">+1 / 10-Digit</span>
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <input
                    id="input-mobile-number"
                    name="mobileNumber"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder="e.g. +1 (555) 234-8902"
                    autoComplete="tel"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm font-mono-code text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                  <span>An SMS One-Time Password will be dispatched immediately.</span>
                </p>
              </div>
            ) : (
              <div id="field-email-id">
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="input-email-id" className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Campus E-mail ID</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono-code">@campus.edu</span>
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="input-email-id"
                    name="emailAddress"
                    type="email"
                    required
                    value={emailAddress}
                    onChange={(e) => {
                      setEmailAddress(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder="e.g. alex.rivera@campus.edu"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm font-mono-code text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                  <span>A verification code will be sent to your campus inbox.</span>
                </p>
              </div>
            )}

            {/* Trust Workstation Checkbox */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-700 cursor-pointer"
                />
                <span className="text-xs text-slate-300">Remember this device for 30 days</span>
              </label>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                id="mobile-email-error-alert"
                className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-center gap-2.5 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="flex-1">{errorMessage}</span>
              </div>
            )}

            {/* Next Button: Proceed to OTP Verification */}
            <div className="pt-2">
              <button
                id="btn-proceed-to-mobile-otp"
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
              >
                <span>Proceed to OTP Verification</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* MOBILE NO / E-MAIL ID LOGIN - STEP 2 (OTP VERIFICATION) */}
        {/* ========================================================================= */}
        {loginMethod === 'mobileEmail' && currentStep === 'otp' && (
          <form onSubmit={handleSubmitMobileEmailLogin} id="mobile-email-otp-form" className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
            {/* Target Verified Banner & Change Link */}
            <div className="p-3 rounded-2xl bg-indigo-950/40 border border-indigo-800/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  {mobileEmailType === 'mobile' ? <Smartphone className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    {mobileEmailType === 'mobile' ? 'Mobile Number' : 'Campus E-mail'}
                  </span>
                  <span className="text-xs font-bold font-mono-code text-white">
                    {mobileEmailType === 'mobile' ? mobileNumber : emailAddress}
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="btn-change-mobile-email"
                onClick={() => {
                  triggerHapticFeedback();
                  setCurrentStep('credentials');
                  setErrorMessage(null);
                }}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-1 rounded-lg hover:bg-indigo-950/60 transition-colors"
              >
                Change
              </button>
            </div>

            {/* OTP Section Header & Quick Fill */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Enter 6-Digit OTP</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Dispatched to {mobileEmailType === 'mobile' ? mobileNumber : emailAddress}
                  </p>
                </div>

                {/* OTP Resend Countdown Timer */}
                <div>
                  {otpCountdown > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-code text-indigo-300 bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-800/40">
                      <span>Resend in</span>
                      <span className="font-bold">{otpCountdown}s</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      id="btn-resend-mobile-otp"
                      onClick={handleSendOtp}
                      disabled={isResendingOtp}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900/60 px-2.5 py-1 rounded-lg border border-indigo-700/60 transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResendingOtp ? 'animate-spin' : ''}`} />
                      <span>Resend OTP</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Demo Helper Pill */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Demo OTP Code:</span>
                  <span className="font-mono-code font-bold text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/50">
                    {generatedOtp}
                  </span>
                </div>
                <button
                  type="button"
                  id="btn-quick-fill-otp-mobile"
                  onClick={handleFillDemoOtp}
                  className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/50 hover:bg-emerald-900/60 transition-colors cursor-pointer"
                >
                  Auto-fill OTP
                </button>
              </div>

              {/* 6 Individual Numeric OTP Input Cells */}
              <div className="space-y-2">
                <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={`mobile-otp-cell-${index}`}
                      ref={(el) => (otpInputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={index === 0 ? handleOtpPaste : undefined}
                      placeholder="•"
                      className={`w-full aspect-square text-center text-lg sm:text-xl font-bold font-mono-code rounded-xl bg-slate-900 text-white border transition-all focus:outline-none ${
                        isValidOtp
                          ? 'border-emerald-500 ring-2 ring-emerald-500/40 bg-emerald-950/30'
                          : digit
                          ? 'border-indigo-500 ring-1 ring-indigo-500 bg-slate-900/90'
                          : 'border-slate-700 hover:border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Status hint based on validation */}
              <div className="text-[11px] pt-1">
                {isValidOtp ? (
                  <p className="text-emerald-400 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>OTP match confirmed! The Submit button below is now active.</span>
                  </p>
                ) : isFullSixDigits ? (
                  <p className="text-rose-400 font-medium flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Incorrect code entered. Please enter <strong>{generatedOtp}</strong> or click Resend OTP.</span>
                  </p>
                ) : (
                  <p className="text-slate-400 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>The submit button will activate automatically once a valid 6-digit OTP is entered.</span>
                  </p>
                )}
              </div>
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div
                id="mobile-otp-error-alert"
                className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-center gap-2.5 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="flex-1">{errorMessage}</span>
              </div>
            )}

            {/* SUBMIT BUTTON: ONLY ACTIVATES AFTER A VALID 6-DIGIT OTP IS ENTERED */}
            <div id="section-mobile-submit" className="pt-1">
              <button
                id="btn-submit-mobile-login"
                type="submit"
                disabled={!isValidOtp || isLoading}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
                  isValidOtp && !isLoading
                    ? 'bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-indigo-600/30 ring-2 ring-indigo-400/40 cursor-pointer active:scale-98'
                    : 'bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed opacity-60'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Code & Logging In...</span>
                  </>
                ) : isValidOtp ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Submit Login</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>Submit Login (Awaiting Valid OTP)</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Alternate Login Option (Replaced Google SSO with Mobile No / E-mail ID) */}
        <div className="mt-6 pt-5 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-px bg-slate-800 flex-1" />
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              {loginMethod === 'studentId' ? 'Or Mobile No / E-mail ID' : 'Or Student ID Login'}
            </span>
            <div className="h-px bg-slate-800 flex-1" />
          </div>

          {loginMethod === 'studentId' ? (
            <button
              type="button"
              id="btn-switch-to-mobile-email"
              onClick={() => {
                triggerHapticFeedback();
                setLoginMethod('mobileEmail');
                setCurrentStep('credentials');
                setErrorMessage(null);
              }}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 text-slate-200 border border-slate-800 font-semibold text-xs transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-indigo-400">
                <Smartphone className="w-4 h-4" />
                <span className="text-slate-600">/</span>
                <Mail className="w-4 h-4 text-emerald-400" />
              </div>
              <span>Sign in via Mobile No / E-mail ID</span>
            </button>
          ) : (
            <button
              type="button"
              id="btn-switch-to-studentid"
              onClick={() => {
                triggerHapticFeedback();
                setLoginMethod('studentId');
                setCurrentStep('credentials');
                setErrorMessage(null);
              }}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 text-slate-200 border border-slate-800 font-semibold text-xs transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-indigo-400" />
              <span>Sign in via Student ID & Password</span>
            </button>
          )}

          {/* New Student Card Activation Link */}
          <div className="text-center pt-1">
            <button
              type="button"
              id="btn-open-activate-modal"
              onClick={() => setShowActivateCardModal(true)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              First semester student? Activate your campus digital card
            </button>
          </div>
        </div>
      </div>
    ) : (
      /* ========================================================================= */
      /* PARENT LOGIN (MOBILE NUMBER & OTP ACCESS ONLY) */
      /* ========================================================================= */
      <div id="parent-portal-login-flow" className="space-y-5 animate-in fade-in duration-200">
        {/* Linked Wallet Student Card Info Banner */}
        <div className="p-3.5 rounded-2xl bg-purple-950/40 border border-purple-800/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600/30 text-purple-300 flex items-center justify-center font-bold text-xs border border-purple-500/30">
              ASU
            </div>
            <div>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Linked Student: Alex Rivera</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-normal">Child</span>
              </p>
              <p className="text-[11px] text-purple-300/80 font-mono-code">ID: STU-2026-904 • Computer Science & Eng.</p>
            </div>
          </div>
          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Active
          </span>
        </div>

        {/* Stepper for Parent: Step 1 (Mobile) -> Step 2 (OTP) */}
        <div className="p-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2" id="parent-stepper">
          <button
            type="button"
            id="stepper-parent-step-1"
            onClick={() => {
              if (parentStep === 'otp') {
                setParentStep('mobile');
                setErrorMessage(null);
              }
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              parentStep === 'mobile'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-850 cursor-pointer border border-slate-800'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                parentStep === 'mobile'
                  ? 'bg-white text-purple-700'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {parentStep === 'otp' ? '✓' : '1'}
            </div>
            <span>1. Mobile Number</span>
          </button>

          <div className={`w-6 h-0.5 rounded-full ${parentStep === 'otp' ? 'bg-purple-500' : 'bg-slate-800'}`} />

          <div
            id="stepper-parent-step-2"
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              parentStep === 'otp'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'bg-slate-900/50 text-slate-500 border border-slate-800/60'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                parentStep === 'otp' ? 'bg-white text-purple-700' : 'bg-slate-800 text-slate-500'
              }`}
            >
              2
            </div>
            <span>2. OTP Verification</span>
          </div>
        </div>

        {/* ERROR MESSAGE NOTIFICATION */}
        {errorMessage && (
          <div className="p-3 rounded-2xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* STEP 1: MOBILE NUMBER INPUT */}
        {parentStep === 'mobile' ? (
          <form onSubmit={handleProceedToParentOtp} className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Registered Parent Phone</span>
              <button
                type="button"
                id="btn-quick-fill-demo-parent"
                onClick={handleFillDemoParentMobile}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-950/70 hover:bg-purple-900/80 text-purple-300 border border-purple-700/50 text-[11px] font-medium transition-all active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-purple-400" />
                <span>Fill Demo (+91 98765 43210)</span>
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5 mb-1.5">
                <Smartphone className="w-3.5 h-3.5 text-purple-400" />
                <span>Mobile Number</span>
                <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <PhoneCall className="w-4 h-4 text-purple-400" />
                </div>
                <input
                  id="input-parent-mobile"
                  type="tel"
                  required
                  value={parentMobile}
                  onChange={(e) => {
                    setParentMobile(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-950/80 border border-slate-700/80 text-white font-mono-code text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>Strictly OTP-Only login. No university password required.</span>
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-300 space-y-1">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-purple-400" />
                <span>Parent Access Privileges</span>
              </p>
              <p className="text-slate-400 leading-relaxed">
                Parents get instant read and analysis access to campus canteen, stationery, and hostel transactions, plus one-tap allowance recharge.
              </p>
            </div>

            <button
              type="submit"
              id="btn-proceed-to-parent-otp"
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Send 6-Digit Verification OTP</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* STEP 2: PARENT OTP VERIFICATION */
          <form onSubmit={handleSubmitParentLogin} className="space-y-4">
            {/* Target Phone display & option to change */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/80 border border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">OTP Sent via SMS To:</span>
                  <span className="text-xs font-bold text-white font-mono-code">{parentMobile}</span>
                </div>
              </div>

              <button
                type="button"
                id="btn-change-parent-mobile"
                onClick={() => {
                  triggerHapticFeedback();
                  setParentStep('mobile');
                  setErrorMessage(null);
                }}
                className="text-xs text-purple-400 hover:text-purple-300 font-semibold px-2 py-1 rounded-lg hover:bg-purple-950/60 transition-colors cursor-pointer"
              >
                Change Number
              </button>
            </div>

            {/* OTP Input Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-200 tracking-wide flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-purple-400" />
                    <span>Enter 6-Digit OTP</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <p className="text-[11px] text-purple-300/80 font-mono-code">SMS Code: {parentGeneratedOtp}</p>
                </div>

                {/* Resend OTP button */}
                <div>
                  {parentCountdown > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-code text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded-lg border border-purple-800/40">
                      <span>Resend in</span>
                      <span className="font-bold">{parentCountdown}s</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      id="btn-resend-parent-otp"
                      onClick={handleSendParentOtp}
                      disabled={isParentResending}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-400 hover:text-purple-300 bg-purple-950/60 hover:bg-purple-900/60 px-2.5 py-1 rounded-lg border border-purple-700/60 transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isParentResending ? 'animate-spin' : ''}`} />
                      <span>Resend OTP</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 6 OTP Boxes */}
              <div className="flex items-center justify-between gap-1.5 sm:gap-2" onPaste={handleParentOtpPaste}>
                {parentOtpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (parentOtpInputRefs.current[idx] = el)}
                    id={`parent-otp-input-${idx}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleParentOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleParentOtpKeyDown(idx, e)}
                    className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono-code rounded-xl transition-all focus:outline-none ${
                      digit
                        ? 'bg-purple-950/80 text-white border-2 border-purple-500 shadow-md shadow-purple-500/20'
                        : 'bg-slate-950/80 text-slate-300 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20'
                    }`}
                  />
                ))}
              </div>

              {/* Quick Auto-Fill Demo OTP button */}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  id="btn-autofill-demo-parent-otp"
                  onClick={handleFillDemoParentOtp}
                  className="inline-flex items-center gap-1 text-[11px] text-purple-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-purple-400" />
                  <span>Auto-Fill Demo Code ({parentGeneratedOtp})</span>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              id="btn-submit-parent-login"
              disabled={isLoading || !isParentFullSixDigits}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                isParentFullSixDigits && !isLoading
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xl shadow-purple-600/30 cursor-pointer active:scale-[0.98]'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
              }`}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Parent OTP...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify OTP & Open Parents Dashboard</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Quick Help Link */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => {
              triggerHapticFeedback();
              addToast(
                'Parent Support Hotline',
                'Apex University Parents Support: +1 (800) 555-APEX (Ext: 4402)',
                'info'
              );
            }}
            className="text-xs text-slate-400 hover:text-purple-300 transition-colors inline-flex items-center gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Need help linking your student? Contact University Registrar</span>
          </button>
        </div>
      </div>
    )}

        {/* Security & Intranet Status Footer */}
        <div className="mt-5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 text-center">
          <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1.5 font-medium">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>256-Bit TLS Secured • 2-Factor OTP Verified • Apex IT Network</span>
          </p>
        </div>
      </div>

      {/* MODAL 1: Forgot Password Recovery */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Reset Student Password</h3>
              </div>
              <button
                onClick={() => setShowForgotPasswordModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Enter your official campus email to receive a secure password reset link and temporary authentication token.
            </p>
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">Registered Campus Email</label>
                <input
                  type="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Send Password Reset Instructions
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Activate New Student Card */}
      {showActivateCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Student Card Activation</h3>
              </div>
              <button
                onClick={() => setShowActivateCardModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Enter your student orientation packet code to activate your digital card for dining, library, and dorm turnstiles.
            </p>
            <form onSubmit={handleActivateSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Orientation Token / Card Serial
                </label>
                <input
                  type="text"
                  required
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white font-mono-code focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
              >
                Verify & Activate Student ID
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

