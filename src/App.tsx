import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { NavigationDrawer } from './components/layout/NavigationDrawer';
import { BottomNav } from './components/layout/BottomNav';
import { HomeDashboard } from './components/dashboard/HomeDashboard';
import { MemberList } from './components/members/MemberList';
import { SavingsView } from './components/savings/SavingsView';
import { ReceiptsView } from './components/receipts/ReceiptsView';
import { FinancialAnalyticsView } from './components/analytics/FinancialAnalyticsView';
import { ModeratorPanel } from './components/moderator/ModeratorPanel';
import { AppModeratorPanel } from './components/appmoderator/AppModeratorPanel';
import { ChatView } from './components/chat/ChatView';
import { AboutUsView } from './components/more/AboutUsView';
import { NoticesView } from './components/more/NoticesView';
import { RulesView } from './components/more/RulesView';
import { ComplaintsView } from './components/more/ComplaintsView';
import { FeatureRequestsView } from './components/more/FeatureRequestsView';
import { GoogleSheetsView } from './components/more/GoogleSheetsView';
import { ProfileView } from './components/profile/ProfileView';
import { BankInformationView } from './components/bank/BankInformationView';
import { ExecutiveCouncilView } from './components/more/ExecutiveCouncilView';
import { RotateCw, ShieldAlert, LogIn, X } from 'lucide-react';

// Modals
import { ExitConfirmationModal } from './components/modals/ExitConfirmationModal';
import { CallModal } from './components/modals/CallModal';
import { AppUpdateModal } from './components/modals/AppUpdateModal';
import { NewSavingsModal } from './components/savings/NewSavingsModal';
import { NewMemberModal } from './components/members/NewMemberModal';
import { FirebaseGuideModal } from './components/modals/FirebaseGuideModal';
import { ReceiptPrintModal } from './components/modals/ReceiptPrintModal';
import { SuccessCelebrationModal } from './components/modals/SuccessCelebrationModal';
import { PrivateChatModal } from './components/chat/PrivateChatModal';
import { AuthModal } from './components/modals/AuthModal';
import { UniversalSearchModal } from './components/modals/UniversalSearchModal';

function MainAppShell() {
  const {
    currentUser,
    unreadCount,
    isGuestMode,
    activeUpdateDialog,
    setActiveUpdateDialog,
    showExitDialog,
    setShowExitDialog,
    isOnline,
    theme,
    warningDialog,
    closeWarning,
    triggerGuestWarning,
    successMessage,
    closeSuccess,
    triggerSuccess,
    activePrintReceipt,
    setActivePrintReceipt,
    config,
    activePrivateChatUser,
    setActivePrivateChatUser,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isSearchModalOpen,
    setIsSearchModalOpen,
    refreshAllData,
    isRefreshing,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);
  const [isNewSavingsModalOpen, setIsNewSavingsModalOpen] = useState<boolean>(false);
  const [isNewMemberModalOpen, setIsNewMemberModalOpen] = useState<boolean>(false);
  const [isFirebaseGuideOpen, setIsFirebaseGuideOpen] = useState<boolean>(false);
  const [targetReceiptTxId, setTargetReceiptTxId] = useState<string | undefined>(undefined);

  const isModeratorUser =
    !isGuestMode && (currentUser.role === 'APP_MODERATOR' || currentUser.role === 'MODERATOR');

  const activeTabRef = useRef<string>('home');
  const modalStateRef = useRef({
    warningDialog,
    showExitDialog,
    isSearchModalOpen,
    isNewSavingsModalOpen,
    isNewMemberModalOpen,
    isFirebaseGuideOpen,
    isDrawerOpen,
    isCallModalOpen,
    activePrintReceipt,
    activePrivateChatUser,
    isAuthModalOpen,
    activeUpdateDialog,
  });

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    modalStateRef.current = {
      warningDialog,
      showExitDialog,
      isSearchModalOpen,
      isNewSavingsModalOpen,
      isNewMemberModalOpen,
      isFirebaseGuideOpen,
      isDrawerOpen,
      isCallModalOpen,
      activePrintReceipt,
      activePrivateChatUser,
      isAuthModalOpen,
      activeUpdateDialog,
    };
  }, [
    warningDialog,
    showExitDialog,
    isSearchModalOpen,
    isNewSavingsModalOpen,
    isNewMemberModalOpen,
    isFirebaseGuideOpen,
    isDrawerOpen,
    isCallModalOpen,
    activePrintReceipt,
    activePrivateChatUser,
    isAuthModalOpen,
    activeUpdateDialog,
  ]);

  const handleTabChange = useCallback((rawTab: string) => {
    const newTab = rawTab === 'settings' ? 'profile' : rawTab;
    if (newTab !== activeTabRef.current) {
      window.history.pushState({ appTab: newTab }, '', `#${newTab}`);
      activeTabRef.current = newTab;
      setActiveTab(newTab);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleOpenReceipt = (txId: string) => {
    setTargetReceiptTxId(txId);
    handleTabChange('receipts');
  };

  const handleOpenNewSavings = () => {
    if (isGuestMode) {
      triggerGuestWarning('নতুন সঞ্চয় জমা দাখিল');
      return;
    }
    setIsNewSavingsModalOpen(true);
  };

  const handleOpenNewMember = () => {
    if (isGuestMode) {
      triggerGuestWarning('নতুন সদস্য নিবন্ধন');
      return;
    }
    setIsNewMemberModalOpen(true);
  };

  // Unified Back Handler for Browser History & Android Studio Hardware Back Button (Points 3, 5, 12)
  const executeBackNavigation = useCallback(
    (fromPopState: boolean): boolean => {
      const modal = modalStateRef.current;

      const restoreHistoryAfterOverlayClose = () => {
        if (fromPopState) {
          const cur = activeTabRef.current;
          window.history.pushState(
            cur === 'home' ? { appRoot: true, appTab: 'home' } : { appTab: cur },
            '',
            `#${cur}`
          );
        }
      };

      if (modal.warningDialog) {
        closeWarning();
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.showExitDialog) {
        setShowExitDialog(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isSearchModalOpen) {
        setIsSearchModalOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isNewSavingsModalOpen) {
        setIsNewSavingsModalOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isNewMemberModalOpen) {
        setIsNewMemberModalOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isFirebaseGuideOpen) {
        setIsFirebaseGuideOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isDrawerOpen) {
        setIsDrawerOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isCallModalOpen) {
        setIsCallModalOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.activePrintReceipt) {
        setActivePrintReceipt(null);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.activePrivateChatUser) {
        setActivePrivateChatUser(null);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.isAuthModalOpen) {
        setIsAuthModalOpen(false);
        restoreHistoryAfterOverlayClose();
        return true;
      }
      if (modal.activeUpdateDialog) {
        setActiveUpdateDialog(null);
        restoreHistoryAfterOverlayClose();
        return true;
      }

      // If on any non-home tab, navigate cleanly back to Home Dashboard
      if (activeTabRef.current !== 'home') {
        activeTabRef.current = 'home';
        setActiveTab('home');
        window.history.replaceState({ appRoot: true, appTab: 'home' }, '', '#home');
        window.history.pushState({ appRoot: true, appTab: 'home' }, '', '#home');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return true;
      }

      // Already on Home Dashboard with no modals open -> show Exit Confirmation Modal
      setShowExitDialog(true);
      if (fromPopState) {
        window.history.pushState({ appRoot: true, appTab: 'home' }, '', '#home');
      }
      return true;
    },
    [
      closeWarning,
      setActivePrintReceipt,
      setActivePrivateChatUser,
      setActiveUpdateDialog,
      setIsAuthModalOpen,
      setIsCallModalOpen,
      setIsDrawerOpen,
      setIsFirebaseGuideOpen,
      setIsNewMemberModalOpen,
      setIsNewSavingsModalOpen,
      setIsSearchModalOpen,
      setShowExitDialog,
    ]
  );

  useEffect(() => {
    if (!window.history.state?.appRoot) {
      window.history.replaceState({ appRoot: true, appTab: 'home' }, '', '#home');
      window.history.pushState({ appRoot: true, appTab: 'home' }, '', '#home');
    }

    const handlePopState = () => {
      executeBackNavigation(true);
    };

    // Expose global callback for Android Studio OnBackPressedCallback WebView integration
    window.__handleAndroidBack = () => executeBackNavigation(false);

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      delete window.__handleAndroidBack;
    };
  }, [executeBackNavigation]);

  // Auto-scroll input into visible viewport above keyboard when typing
  useEffect(() => {
    const handleFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 200);
      }
    };

    document.addEventListener('focusin', handleFocus);

    if (window.visualViewport) {
      const handleResize = () => {
        const active = document.activeElement as HTMLElement | null;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
          active.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };
      window.visualViewport.addEventListener('resize', handleResize);
      return () => {
        document.removeEventListener('focusin', handleFocus);
        window.visualViewport?.removeEventListener('resize', handleResize);
      };
    }

    return () => {
      document.removeEventListener('focusin', handleFocus);
    };
  }, []);

  // Mouse Cursor Hold-and-Drag to Scroll
  useEffect(() => {
    let isDown = false;
    let startY = 0;
    let scrollTop = 0;

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, input, textarea, select, a, [role="button"]') || target.closest('.no-drag')) {
        return;
      }
      isDown = true;
      startY = e.pageY - window.scrollY;
      scrollTop = window.scrollY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const y = e.pageY - window.scrollY;
      const walk = (y - startY) * 1.5;
      window.scrollTo({ top: scrollTop - walk, behavior: 'auto' });
    };

    const onMouseUp = () => {
      isDown = false;
    };

    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  // Point 14: Pull-to-Refresh Swipe Down — ONLY on Home Dashboard, ONLY for Moderators, Harder Long Vertical Pull, NO Horizontal Swipe
  const [pullY, setPullY] = useState(0);
  const touchStartY = useRef(0);
  const touchStartX = useRef(0);
  const isTouchingTop = useRef(false);
  const pullCancelled = useRef(false);
  const PULL_TRIGGER_THRESHOLD = 68; // Requires ~180px firm straight-down vertical pull

  const handleTouchStart = (e: React.TouchEvent) => {
    if (activeTab !== 'home' || !isModeratorUser) {
      isTouchingTop.current = false;
      pullCancelled.current = true;
      return;
    }
    if (window.scrollY <= 2 && e.touches.length === 1) {
      touchStartY.current = e.touches[0].clientY;
      touchStartX.current = e.touches[0].clientX;
      isTouchingTop.current = true;
      pullCancelled.current = false;
    } else {
      isTouchingTop.current = false;
      pullCancelled.current = true;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (
      activeTab !== 'home' ||
      !isModeratorUser ||
      !isTouchingTop.current ||
      pullCancelled.current ||
      window.scrollY > 2
    ) {
      return;
    }

    const currentY = e.touches[0].clientY;
    const currentX = e.touches[0].clientX;
    const rawDiffY = currentY - touchStartY.current;
    const absDiffX = Math.abs(currentX - touchStartX.current);

    // Immediately abort if user swipes left/right or diagonally
    if (absDiffX > 22 || (rawDiffY > 12 && absDiffX > rawDiffY * 0.32)) {
      pullCancelled.current = true;
      isTouchingTop.current = false;
      setPullY(0);
      return;
    }

    // Require intentional long vertical pull (deadzone 30px)
    if (rawDiffY > 30) {
      setPullY(Math.min((rawDiffY - 30) * 0.45, 92));
    } else {
      setPullY(0);
    }
  };

  const handleTouchEnd = async () => {
    if (activeTab === 'home' && isModeratorUser && !pullCancelled.current && pullY >= PULL_TRIGGER_THRESHOLD) {
      setPullY(60);
      await refreshAllData();
    }
    setPullY(0);
    isTouchingTop.current = false;
    pullCancelled.current = false;
  };

  const handleConfirmExit = () => {
    setShowExitDialog(false);
    if (typeof window !== 'undefined' && window.AndroidBridge?.exitApp) {
      try {
        window.AndroidBridge.exitApp();
        return;
      } catch (e) {
        console.warn('AndroidBridge.exitApp error:', e);
      }
    }
    triggerSuccess('অ্যাপ্লিকেশন সেশন সমাপ্ত হয়েছে। আবার দেখা হবে!');
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`min-h-screen flex flex-col transition-colors duration-200 selection:bg-emerald-500 selection:text-white cursor-default select-none ${
        theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Moderator Home-Only Pull-to-Refresh Indicator & Cloud Sync Feedback */}
      {isModeratorUser && activeTab === 'home' && (pullY > 0 || isRefreshing) && (
        <div
          style={{ transform: `translateY(${Math.max(pullY, isRefreshing ? 48 : 0)}px)` }}
          className="fixed top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/95 border border-emerald-500/80 shadow-2xl text-xs font-bold text-white transition-all backdrop-blur-md"
        >
          <RotateCw
            className={`w-4 h-4 text-emerald-400 ${
              pullY >= PULL_TRIGGER_THRESHOLD || isRefreshing ? 'animate-spin' : ''
            }`}
          />
          <span>
            {isRefreshing
              ? 'ফায়ারবেজ ক্লাউড সিঙ্ক হচ্ছে...'
              : pullY >= PULL_TRIGGER_THRESHOLD
              ? 'ছেড়ে দিন এবং ক্লাউড সিঙ্ক করুন'
              : 'আরও নিচে লম্বা টান দিন সিঙ্ক করতে'}
          </span>
        </div>
      )}

      {/* Offline Alert Banner */}
      {!isOnline && (
        <div className="bg-rose-600 text-white text-xs py-2 px-4 text-center font-black sticky top-0 z-50 shadow-md flex items-center justify-center gap-2">
          <span>ইন্টারনেট সংযোগ নেই! সিংক ও লাইভ আপডেটের জন্য ইন্টারনেট সংযোগ চালু করুন।</span>
        </div>
      )}

      {/* Main Top Header */}
      <Header
        onOpenDrawer={() => setIsDrawerOpen(true)}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onInitiateCall={() => {
          if (isGuestMode) {
            triggerGuestWarning('গ্রুপ কল শুরু');
            return;
          }
          setIsCallModalOpen(true);
        }}
      />

      {/* Navigation Drawer */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onShowExitDialog={() => setShowExitDialog(true)}
        onOpenFirebaseGuide={() => setIsFirebaseGuideOpen(true)}
      />

      {/* Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5">
        {activeTab === 'home' && (
          <HomeDashboard
            setActiveTab={handleTabChange}
            onOpenNewSavingsModal={handleOpenNewSavings}
          />
        )}

        {activeTab === 'about-us' && (
          <AboutUsView onOpenFirebaseGuide={() => setIsFirebaseGuideOpen(true)} />
        )}

        {activeTab === 'members' && (
          <MemberList
            onOpenReceipt={handleOpenReceipt}
            onOpenNewMemberModal={handleOpenNewMember}
          />
        )}

        {activeTab === 'savings' && (
          <SavingsView
            onOpenNewSavingsModal={handleOpenNewSavings}
            onOpenReceipt={handleOpenReceipt}
          />
        )}

        {activeTab === 'receipts' && (
          <ReceiptsView selectedReceiptTxId={targetReceiptTxId} />
        )}

        {activeTab === 'analytics' && <FinancialAnalyticsView />}

        {activeTab === 'moderator' && (
          <ModeratorPanel
            onOpenReceipt={handleOpenReceipt}
            setActiveTab={handleTabChange}
          />
        )}

        {activeTab === 'app-moderator' && <AppModeratorPanel />}

        {activeTab === 'chat' && (
          <ChatView
            onInitiateCall={() => {
              if (isGuestMode) {
                triggerGuestWarning('অডিও/ভিডিও কল');
                return;
              }
              setIsCallModalOpen(true);
            }}
          />
        )}

        {activeTab === 'notices' && <NoticesView />}

        {activeTab === 'executive' && <ExecutiveCouncilView />}

        {activeTab === 'rules' && <RulesView />}

        {activeTab === 'complaints' && <ComplaintsView />}

        {activeTab === 'features' && <FeatureRequestsView />}

        {activeTab === 'sheets' && <GoogleSheetsView />}

        {(activeTab === 'profile' || activeTab === 'settings') && (
          <ProfileView
            onOpenReceipt={handleOpenReceipt}
            onShowExitDialog={() => setShowExitDialog(true)}
            onOpenFirebaseGuide={() => setIsFirebaseGuideOpen(true)}
          />
        )}

        {activeTab === 'bank' && <BankInformationView />}
      </main>

      {/* Bottom Navigation for Mobile */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        unreadCount={unreadCount}
      />

      {/* Universal Search Modal */}
      <UniversalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectTab={handleTabChange}
      />

      {/* Exit Confirmation Modal */}
      <ExitConfirmationModal
        isOpen={showExitDialog}
        onClose={() => setShowExitDialog(false)}
        onConfirmExit={handleConfirmExit}
      />

      {/* Real-Time Call Modal */}
      <CallModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
      />

      {/* App Release Update Modal */}
      <AppUpdateModal
        release={activeUpdateDialog}
        onClose={() => setActiveUpdateDialog(null)}
      />

      {/* New Savings Entry Modal */}
      <NewSavingsModal
        isOpen={isNewSavingsModalOpen}
        onClose={() => setIsNewSavingsModalOpen(false)}
      />

      {/* New Member Registration Modal */}
      <NewMemberModal
        isOpen={isNewMemberModalOpen}
        onClose={() => setIsNewMemberModalOpen(false)}
      />

      {/* Firebase Setup & Login Guide Modal */}
      <FirebaseGuideModal
        isOpen={isFirebaseGuideOpen}
        onClose={() => setIsFirebaseGuideOpen(false)}
      />

      {/* High-Res Receipt Print & Preview Modal */}
      <ReceiptPrintModal
        receipt={activePrintReceipt}
        config={config}
        onClose={() => setActivePrintReceipt(null)}
      />

      {/* Success Celebration Micro-Animation Modal */}
      <SuccessCelebrationModal
        message={successMessage}
        onClose={closeSuccess}
      />

      {/* Guest Read-Only / Offline Sync Warning Modal (Points 6, 7, 14) */}
      {warningDialog && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-amber-500/50 rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-black text-white leading-snug">{warningDialog.title}</h3>
              </div>
              <button
                onClick={closeWarning}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{warningDialog.message}</p>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                onClick={closeWarning}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors cursor-pointer"
              >
                বন্ধ করুন
              </button>
              {warningDialog.showLoginCta && (
                <button
                  onClick={() => {
                    closeWarning();
                    setIsAuthModalOpen(true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>লগইন করুন</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1-on-1 Private Direct Messaging Modal */}
      <PrivateChatModal
        isOpen={!!activePrivateChatUser}
        targetUser={activePrivateChatUser}
        onClose={() => setActivePrivateChatUser(null)}
      />

      {/* User Login & Account Registration Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppShell />
    </AppProvider>
  );
}
