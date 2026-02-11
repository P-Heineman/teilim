import { useState, useMemo, useRef, useEffect } from 'react'
import { Book, Trophy, Shuffle, CheckCircle, List, RotateCcw, Check, Eye, X } from 'lucide-react'

interface Psalm {
  id: number
  completed: boolean
  inProgress: boolean
}

const numberToGematria = (num: number): string => {
  const letters: { [key: number]: string } = {
    1: 'א', 2: 'ב', 3: 'ג', 4: 'ד', 5: 'ה', 6: 'ו', 7: 'ז', 8: 'ח', 9: 'ט',
    10: 'י', 20: 'כ', 30: 'ל', 40: 'מ', 50: 'נ', 60: 'ס', 70: 'ע', 80: 'פ', 90: 'צ',
    100: 'ק', 200: 'ר', 300: 'ש', 400: 'ת'
  }
  
  if (num <= 0) return ''
  
  let result = ''
  let remaining = num
  
  const values = Object.keys(letters).map(Number).sort((a, b) => b - a)
  
  for (const val of values) {
    while (remaining >= val) {
      if (remaining === 15) { result += 'טו'; remaining = 0; break; }
      if (remaining === 16) { result += 'טז'; remaining = 0; break; }
      result += letters[val]
      remaining -= val
    }
  }
  
  if (result.length > 1) {
    return result.slice(0, -1) + '"' + result.slice(-1)
  }
  return result + "'"
}

export default function App() {
  const [psalms, setPsalms] = useState<Psalm[]>(
    Array.from({ length: 150 }, (_, i) => ({
      id: i + 1,
      completed: false,
      inProgress: false
    }))
  )
  const [selectedPsalm, setSelectedPsalm] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [viewingPsalm, setViewingPsalm] = useState<number | null>(null)
  const [showManualSelect, setShowManualSelect] = useState(false)
  const [isShuffling, setIsShuffling] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowManualSelect(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const stats = useMemo(() => {
    const completedCount = psalms.filter(p => p.completed).length
    const inProgressPsalms = psalms.filter(p => p.inProgress)
    const remainingCount = psalms.length - completedCount
    return {
      completed: completedCount,
      remaining: remainingCount,
      totalProgress: completedCount,
      inReading: inProgressPsalms,
      booksCompleted: Math.floor(completedCount / 150)
    }
  }, [psalms])

  const handleShuffle = () => {
    setIsShuffling(true)
    setShowResult(false)
    
    setTimeout(() => {
      const available = psalms.filter(p => !p.completed && !p.inProgress)
      if (available.length === 0) {
        setIsShuffling(false)
        return
      }
      const random = available[Math.floor(Math.random() * available.length)]
      setSelectedPsalm(random.id)
      setIsShuffling(false)
      setShowResult(true)
    }, 800)
  }

  const confirmPsalm = () => {
    if (selectedPsalm === null) return
    setPsalms(prev => prev.map(p => 
      p.id === selectedPsalm ? { ...p, inProgress: true } : p
    ))
    setViewingPsalm(selectedPsalm)
    setShowResult(false)
    setSelectedPsalm(null)
  }

  const selectManualPsalm = (id: number) => {
    setPsalms(prev => prev.map(p => 
      p.id === id ? { ...p, inProgress: true } : p
    ))
    setViewingPsalm(id)
    setShowManualSelect(false)
  }

  const markAsCompleted = (id: number) => {
    setPsalms(prev => prev.map(p => 
      p.id === id ? { ...p, completed: true, inProgress: false } : p
    ))
    if (viewingPsalm === id) {
      const remainingInProgress = psalms.filter(p => p.inProgress && p.id !== id)
      if (remainingInProgress.length > 0) {
        setViewingPsalm(remainingInProgress[0].id)
      } else {
        setViewingPsalm(null)
      }
    }
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] font-sans relative" dir="rtl">
      {/* Exact Header UI - Sticky and Always on Top */}
      <header className="bg-white border-b border-gray-100 py-4 sticky top-0 z-[100] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center">
          <div className="flex items-center gap-4">
            <div className="bg-[#ffb300] p-3 rounded-2xl shadow-lg shadow-yellow-100/50 order-2">
              <Book className="h-8 w-8 text-white" />
            </div>
            <div className="flex flex-col items-start order-1">
              <h1 className="text-3xl font-bold text-[#e68a00]">תהילים ביחד</h1>
              <div className="flex items-center gap-1 text-gray-400 text-sm">
                <Shuffle className="h-3 w-3" />
                <span>הגרלת פרקי תהילים</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-20 pt-8">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard 
            title="פרקים בקריאה" 
            value={stats.inReading.length} 
            icon={<Book className="text-blue-500" />} 
            borderColor="border-blue-100"
          />
          <StatCard 
            title="פרקים שנקראו" 
            value={`${stats.totalProgress} מתוך 150`} 
            icon={<CheckCircle className="text-green-500" />} 
            borderColor="border-green-100"
          />
          <StatCard 
            title="נשארו להגרלה" 
            value={stats.remaining} 
            icon={<Shuffle className="text-orange-400" />} 
            borderColor="border-orange-100"
          />
          <StatCard 
            title="ספרים שהושלמו" 
            value={stats.booksCompleted} 
            icon={<Trophy className="text-purple-500" />} 
            borderColor="border-purple-100"
          />
        </div>

        {/* Main Lottery Area */}
        <div className="bg-[#fffdf7] border border-orange-100 rounded-3xl p-6 mb-6 text-center shadow-sm relative transition-all duration-300 z-10">
          {!showResult ? (
            <>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-orange-50 px-6 py-1.5 rounded-b-2xl flex items-center gap-2">
                <Shuffle className="h-4 w-4 text-orange-400" />
                <span className="text-orange-700 text-sm font-semibold">הגרלת פרקים</span>
              </div>

              <p className="text-gray-500 mt-4 mb-8 text-lg font-medium">
                לחצו להגרלת פרק תהילים אקראי או בחרו פרק מסוים
              </p>

              <div className="flex flex-col md:flex-row justify-center gap-4 relative">
                <button 
                  onClick={handleShuffle}
                  disabled={isShuffling}
                  className="bg-[#f28c11] hover:bg-[#d97e0f] text-white px-8 py-3 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-70"
                >
                  <Shuffle className={`h-5 w-5 ${isShuffling ? 'animate-spin' : ''}`} />
                  {isShuffling ? 'מגריל...' : 'הגרילו פרק'}
                </button>
                
                <div className="relative" ref={dropdownRef}>
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowManualSelect(!showManualSelect);
                    }}
                    className={`bg-white hover:bg-gray-50 text-[#007aff] border px-8 py-3 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-sm ${showManualSelect ? 'border-blue-400 ring-2 ring-blue-50' : 'border-blue-100'} z-[99999]`}
                  >
                    <List className="h-5 w-5" />
                    בחרו פרק מסוים
                  </button>

                  {showManualSelect && (
                    <div 
                      className="absolute top-full right-0 mt-3 w-72 bg-white border border-blue-200 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] z-[99999] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="bg-blue-50/50 px-4 py-3 border-b border-blue-100 sticky top-0 bg-white z-20 flex items-center justify-between">
                        <span className="text-blue-800 text-sm font-bold">בחרו פרק מהרשימה:</span>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowManualSelect(false);
                          }}
                          className="text-blue-400 hover:text-blue-600 p-1 transition-colors"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      <div className="overflow-y-auto max-h-[300px] py-1 bg-white scrollbar-thin scrollbar-thumb-blue-100">
                        {psalms.filter(p => !p.completed && !p.inProgress).length > 0 ? (
                          psalms.filter(p => !p.completed && !p.inProgress).map(p => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectManualPsalm(p.id);
                                setShowManualSelect(false);
                              }}
                              className="w-full text-right px-6 py-3 hover:bg-blue-50 transition-colors text-gray-700 font-bold border-b border-gray-50 last:border-0 block cursor-pointer select-none text-sm"
                            >
                              פרק {numberToGematria(p.id)}
                            </button>
                          ))
                        ) : (
                          <div className="p-8 text-center text-gray-400 italic">אין פרקים פנויים</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="animate-in fade-in zoom-in duration-300">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-orange-50 px-6 py-1.5 rounded-b-2xl flex items-center gap-2">
                <Shuffle className="h-4 w-4 text-orange-400" />
                <span className="text-orange-700 text-sm font-semibold">הגרלת פרקים</span>
              </div>

              <p className="text-gray-400 mt-4 mb-3 text-base font-medium">הפרק שהוגרל:</p>
              
              <div className="inline-block bg-white border-2 border-yellow-200 rounded-2xl px-12 py-4 mb-8 shadow-sm">
                <h2 className="text-4xl md:text-5xl font-bold text-[#f28c11]">
                  פרק {numberToGematria(selectedPsalm || 0)}
                </h2>
              </div>

              <div className="flex flex-col md:flex-row justify-center gap-3">
                <button 
                  onClick={handleShuffle}
                  className="bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 px-6 py-3 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95"
                >
                  <RotateCcw className="h-4 w-4" />
                  הגרילו פרק אחר
                </button>
                <button 
                  onClick={confirmPsalm}
                  className="bg-[#0fb37e] hover:bg-[#0d9a6d] text-white px-6 py-3 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <span>אני לוקח את הפרק</span>
                  <Check className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Psalms in Reading Section - Swapped Layout */}
        <div className="space-y-4 animate-in fade-in duration-500">
          <div className="flex items-center justify-between gap-3 mb-4 h-10">
            <div className="flex items-center gap-2">
              <Book className="h-5 w-5 text-blue-500" />
              <h2 className="text-xl font-bold text-gray-800">פרקים בקריאה</h2>
              {stats.inReading.length > 0 && (
                <span className="bg-blue-50 text-blue-500 px-2 py-0.5 rounded-full text-xs font-bold">
                  {stats.inReading.length}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            {/* Left Side: Psalm Content */}
            <div className="flex-1 bg-white border border-gray-100 rounded-3xl p-8 shadow-sm min-h-[400px]">
              {viewingPsalm ? (
                <div className="animate-in fade-in duration-300">
                  <div className="flex items-center justify-between mb-8 border-b border-gray-50 pb-6">
                    <h3 className="text-3xl font-bold text-gray-800">תהילים פרק {numberToGematria(viewingPsalm)}</h3>
                    <div className="flex gap-2">
                      <button className="p-2.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all">
                        <RotateCcw className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="prose prose-orange max-w-none">
                    <p className="text-2xl leading-relaxed text-gray-700 font-serif text-right" dir="rtl">
                      אַשְׁרֵי הָאִישׁ אֲשֶׁר לֹא הָלַךְ בַּעֲצַת רְשָׁעִים וּבְדֶרֶךְ חַטָּאִים לֹא עָמָד וּבְמוֹשַׁב לֵצִים לֹא יָשָׁב: כִּי אִם בְּתוֹרַת יְהוָה חֶפְצוֹ וּבְתוֹרָתוֹ יֶהְגֶּה יוֹמָם וָלָיְלָה: וְהָיָה כְּעֵץ שָׁתוּל עַל פַּלְגֵי מָיִם אֲשֶׁר פִּרְיוֹ יִתֵּן בְּעִתּוֹ וְעָלֵהוּ לֹא יִבּוֹל וְכֹל אֲשֶׁר יַעֲשֶׂה יַצְלִיחַ...
                    </p>
                    <div className="mt-12 p-6 bg-orange-50/50 rounded-2xl border border-orange-100 text-center italic text-orange-600 font-medium">
                      (כאן יוצג הטקסט המלא של הפרק)
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-4 opacity-40">
                  <Eye className="h-16 w-16" />
                  <p className="text-xl font-medium">בחרו פרק מהרשימה כדי לקרוא</p>
                </div>
              )}
            </div>

            {/* Right Side: Reading List */}
            <div className="w-full md:w-1/3 space-y-3">
              {stats.inReading.length > 0 ? (
                stats.inReading.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => setViewingPsalm(p.id)}
                    className={`group flex items-center justify-between p-2 rounded-xl border-2 transition-all cursor-pointer ${viewingPsalm === p.id ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-white border-gray-50 hover:border-blue-100 hover:shadow-sm'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`h-5 w-5 rounded-lg flex items-center justify-center font-bold text-xs transition-colors ${viewingPsalm === p.id ? 'bg-[#007aff] text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600'}`}>
                        {numberToGematria(p.id).replace(/"/g, '').replace(/'/g, '')}
                      </div>
                      <span className={`font-bold text-sm ${viewingPsalm === p.id ? 'text-blue-900' : 'text-gray-700'}`}>
                        פרק {numberToGematria(p.id)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsCompleted(p.id);
                        }}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold text-[#0fb37e] hover:bg-green-50 transition-colors border border-green-100"
                      >
                        <Check className="h-3 w-3" />
                        <span>סיימתי</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-48 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center text-gray-400 gap-3 bg-gray-50/30">
                  <Book className="h-8 w-8 opacity-20" />
                  <p className="text-sm font-medium italic opacity-60">אין פרקים בקריאה</p>
                </div>
              )}
            </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-8 pb-12 text-center">
        <p className="text-gray-300 text-lg font-medium tracking-wide">יהי רצון שתפילותינו יתקבלו לרצון</p>
      </footer>
    </div>
  )
}

function StatCard({ title, value, icon, borderColor }: { title: string, value: string | number, icon: React.ReactNode, borderColor: string }) {
  return (
    <div className={`bg-white border ${borderColor} rounded-2xl p-6 shadow-sm flex items-center justify-between transition-all hover:shadow-md`}>
      <div className="space-y-1">
        <p className="text-gray-400 text-sm font-bold tracking-tight">{title}</p>
        <p className="text-3xl font-black text-gray-800 leading-tight">{value}</p>
      </div>
      <div className="bg-gray-50/50 p-3 rounded-2xl">
        {icon}
      </div>
    </div>
  )
}
