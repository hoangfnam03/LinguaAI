import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Hash, BookMarked, Layers, Headphones, FileText, Trophy,
  Home, Target, Mic, Shield, GraduationCap, ChevronRight,
  Search, Flame, Zap, Award, Check, X, CheckCircle2,
  XCircle, Volume2, RotateCcw, Eye, EyeOff, Lightbulb,
  BookOpen, TrendingUp, Star, ArrowRight, Shuffle,
  ChevronDown, ChevronUp, Info, BarChart3, PenLine,
  Sparkles, RefreshCcw, CircleCheck, AlertCircle, Clock,
  AlignLeft, MessageSquare, Pencil, Play, Maximize2,
  Filter, SlidersHorizontal, Bookmark
} from 'lucide-react';
import { getGrammarPoints } from '../services/mainScreensService';

// ─── Types ────────────────────────────────────────────────────────────────────
type ActiveNav = 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'mock';
type GrammarStatus = 'new' | 'learning' | 'mastered';
type PracticeResult = 'correct' | 'wrong' | 'partial' | null;

interface FormulaBlock {
  text: string;
  type: 'verb' | 'particle' | 'grammar' | 'noun' | 'adjective' | 'equals' | 'plus';
}

interface ExampleSentence {
  jp: string;
  reading: string;
  vi: string;
  en: string;
  highlight: string; // the grammar part to highlight
}

interface PracticeQuestion {
  id: number;
  vi: string;
  en: string;
  templateJP: string;    // Japanese sentence with [____] blank
  hint: string;          // hint about what to fill
  wordBank: string[];    // vocabulary chips
  answers: string[];     // accepted answers (the grammar form)
  explanation: string;   // why this is the answer
}

interface GrammarPoint {
  id: number;
  pattern: string;         // e.g. 〜たことがある
  romaji: string;
  meaning: string;         // Vietnamese meaning
  meaningEN: string;
  jlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  category: 'expression' | 'verb' | 'noun' | 'adjective' | 'conjunction' | 'particle';
  status: GrammarStatus;
  formula: FormulaBlock[];
  notes: string;
  usageNote: string;
  examples: ExampleSentence[];
  practice: PracticeQuestion[];
  related: string[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const GRAMMAR_DATA: GrammarPoint[] = [
  {
    id: 1,
    pattern: '〜たことがある',
    romaji: '〜ta koto ga aru',
    meaning: 'Đã từng (có kinh nghiệm làm gì đó)',
    meaningEN: 'Have had the experience of ~',
    jlpt: 'N4',
    category: 'expression',
    status: 'mastered',
    formula: [
      { text: 'Verb', type: 'verb' },
      { text: '[た形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'ことがある', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Đã từng ~', type: 'noun' },
    ],
    notes: 'Diễn tả kinh nghiệm đã có trong quá khứ. Phủ định: 〜たことがない (chưa từng).',
    usageNote: 'Chỉ dùng với động từ dạng た (quá khứ). Không nhầm với 〜ことがある (đôi khi có).',
    examples: [
      { jp: '日本に行ったことがあります。', reading: 'にほんにいったことがあります。', vi: 'Tôi đã từng đến Nhật Bản.', en: 'I have been to Japan before.', highlight: 'ったことがあります' },
      { jp: '富士山に登ったことがない。', reading: 'ふじさんにのぼったことがない。', vi: 'Tôi chưa từng leo núi Fuji.', en: "I have never climbed Mt. Fuji.", highlight: 'ったことがない' },
      { jp: '刺身を食べたことがありますか。', reading: 'さしみをたべたことがありますか。', vi: 'Bạn đã từng ăn sashimi chưa?', en: 'Have you ever eaten sashimi?', highlight: 'べたことがありますか' },
    ],
    practice: [
      { id: 1, vi: 'Tôi đã từng sống ở Tokyo.', en: 'I have lived in Tokyo before.', templateJP: '東京に___。', hint: '住む → 住んだことがある', wordBank: ['東京に', '私は', '以前', '一年間'], answers: ['住んだことがある', '住んだことがあります', '住んだことがあった'], explanation: '住む (sumu - sống) → 住んだ (past form) + ことがある' },
      { id: 2, vi: 'Anh ấy đã từng thấy hươu cao cổ.', en: 'He has seen a giraffe before.', templateJP: '彼はキリンを___。', hint: '見る → 見たことがある', wordBank: ['彼は', 'キリンを', 'ことがある', '動物園で'], answers: ['見たことがある', '見たことがあります', '見たことがあった'], explanation: '見る (miru - xem) → 見た (past form) + ことがある' },
    ],
    related: ['〜たことがない', '〜ことがある', '〜たところだ'],
  },
  {
    id: 2,
    pattern: '〜に違いない',
    romaji: '〜ni chigai nai',
    meaning: 'Chắc chắn là ~, nhất định là ~',
    meaningEN: 'Must be ~, There is no doubt that ~',
    jlpt: 'N3',
    category: 'expression',
    status: 'learning',
    formula: [
      { text: 'Noun / Verb / Adj', type: 'noun' },
      { text: '[普通形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'に違いない', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Chắc chắn ~', type: 'noun' },
    ],
    notes: 'Thể hiện sự phán đoán chắc chắn dựa trên bằng chứng hoặc cảm nhận của người nói.',
    usageNote: 'Mạnh hơn 〜かもしれない (có thể). Tương tự 〜はずだ nhưng chủ quan hơn.',
    examples: [
      { jp: 'あの人は日本人に違いない。', reading: 'あのひとはにほんじんにちがいない。', vi: 'Người kia chắc chắn là người Nhật.', en: 'That person must be Japanese.', highlight: 'に違いない' },
      { jp: '彼女は怒っているに違いない。', reading: 'かのじょはおこっているにちがいない。', vi: 'Cô ấy chắc chắn đang tức giận.', en: 'She must be angry.', highlight: 'に違いない' },
      { jp: 'もう遅いから、彼は寝ているに違いない。', reading: 'もうおそいから、かれはねているにちがいない。', vi: 'Đã muộn rồi nên anh ấy chắc chắn đang ngủ.', en: 'It is late so he must be sleeping.', highlight: 'に違いない' },
    ],
    practice: [
      { id: 1, vi: 'Chiếc xe kia chắc chắn rất đắt.', en: 'That car must be very expensive.', templateJP: 'あの車はとても高い___。', hint: 'Danh từ/Tính từ + に違いない', wordBank: ['あの車は', 'とても高い', 'きれい', '新しい'], answers: ['に違いない', 'にちがいない'], explanation: '高い (takai - đắt/cao) + に違いない (chắc chắn là)' },
      { id: 2, vi: 'Anh ấy chắc chắn đã biết chuyện đó.', en: 'He must have already known about it.', templateJP: '彼はそのことを知っていた___。', hint: 'V[た形] + に違いない', wordBank: ['彼は', 'そのことを', '知っていた', 'すでに'], answers: ['に違いない', 'にちがいない'], explanation: '知っていた (shitteita - đã biết) + に違いない' },
    ],
    related: ['〜はずだ', '〜かもしれない', '〜でしょう', '〜にきまっている'],
  },
  {
    id: 3,
    pattern: '〜ばかりでなく',
    romaji: '〜bakari de naku',
    meaning: 'Không chỉ ~ mà còn ~',
    meaningEN: 'Not only ~ but also ~',
    jlpt: 'N3',
    category: 'conjunction',
    status: 'new',
    formula: [
      { text: 'A', type: 'noun' },
      { text: '+', type: 'plus' },
      { text: 'ばかりでなく', type: 'grammar' },
      { text: '+', type: 'plus' },
      { text: 'B も', type: 'particle' },
      { text: '=', type: 'equals' },
      { text: 'Không chỉ A mà cả B', type: 'noun' },
    ],
    notes: 'Liên kết hai vế, nhấn mạnh rằng ngoài A thì B cũng xảy ra/tồn tại.',
    usageNote: 'Vế sau thường có も hoặc さえ. Tương tự 〜だけでなく nhưng văn viết hơn.',
    examples: [
      { jp: '英語ばかりでなく、日本語も話せる。', reading: 'えいごばかりでなく、にほんごもはなせる。', vi: 'Không chỉ tiếng Anh mà còn nói được tiếng Nhật.', en: 'Not only English but also Japanese.', highlight: 'ばかりでなく' },
      { jp: '体ばかりでなく、心も大切だ。', reading: 'からだばかりでなく、こころもたいせつだ。', vi: 'Không chỉ thể xác mà tinh thần cũng quan trọng.', en: 'Not only the body but also the mind is important.', highlight: 'ばかりでなく' },
      { jp: '日本人ばかりでなく外国人も参加した。', reading: 'にほんじんばかりでなくがいこくじんもさんかした。', vi: 'Không chỉ người Nhật mà cả người nước ngoài cũng tham gia.', en: 'Not only Japanese but also foreigners participated.', highlight: 'ばかりでなく' },
    ],
    practice: [
      { id: 1, vi: 'Không chỉ anh ấy mà cả tôi cũng mệt.', en: 'Not only him but also I am tired.', templateJP: '彼___私も疲れた。', hint: 'N/Vる + ばかりでなく + も', wordBank: ['彼', '私も', '疲れた', 'とても'], answers: ['ばかりでなく', 'ばかりでなく、'], explanation: '彼 (kare - anh ấy) + ばかりでなく + 私も (watashi mo - tôi cũng)' },
    ],
    related: ['〜だけでなく', '〜のみならず', '〜はもちろん'],
  },
  {
    id: 4,
    pattern: '〜ようになる',
    romaji: '〜you ni naru',
    meaning: 'Trở nên có khả năng ~, dần dần ~',
    meaningEN: 'Come to be able to ~, Reach the point where ~',
    jlpt: 'N4',
    category: 'verb',
    status: 'mastered',
    formula: [
      { text: 'Verb', type: 'verb' },
      { text: '[辞書形 / ない形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'ようになる', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Dần trở nên ~', type: 'noun' },
    ],
    notes: 'Diễn tả sự thay đổi trạng thái hoặc khả năng theo thời gian (thường là tích cực).',
    usageNote: '〜ようにする (cố gắng để ~) khác với 〜ようになる (trở thành). Chú ý phân biệt!',
    examples: [
      { jp: '練習して泳げるようになった。', reading: 'れんしゅうしておよげるようになった。', vi: 'Đã luyện tập và trở nên bơi được.', en: 'I practiced and came to be able to swim.', highlight: 'ようになった' },
      { jp: '日本語が少し話せるようになりました。', reading: 'にほんごがすこしはなせるようになりました。', vi: 'Đã có thể nói tiếng Nhật một chút.', en: 'I have come to be able to speak a little Japanese.', highlight: 'ようになりました' },
      { jp: '野菜を食べるようになった。', reading: 'やさいをたべるようになった。', vi: 'Đã bắt đầu ăn rau.', en: 'I have come to eat vegetables.', highlight: 'ようになった' },
    ],
    practice: [
      { id: 1, vi: 'Sau khi học tiếng Nhật 1 năm, tôi đã có thể đọc kanji.', en: 'After studying Japanese for 1 year, I came to be able to read kanji.', templateJP: '日本語を一年勉強して、漢字が読める___。', hint: 'Vる + ようになった', wordBank: ['一年', '勉強して', '漢字が', '読める'], answers: ['ようになった', 'ようになりました', 'ようになってきた'], explanation: '読める (yomeru - có thể đọc) + ようになった (trở nên có thể)' },
    ],
    related: ['〜ようにする', '〜くなる', '〜になる', '〜てくる'],
  },
  {
    id: 5,
    pattern: '〜わけではない',
    romaji: '〜wake de wa nai',
    meaning: 'Không phải là ~ (phủ nhận một phần)',
    meaningEN: 'It does not mean that ~, It is not that ~',
    jlpt: 'N3',
    category: 'expression',
    status: 'learning',
    formula: [
      { text: 'Verb / Adj / Noun', type: 'verb' },
      { text: '[普通形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'わけではない', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Không hẳn là ~', type: 'noun' },
    ],
    notes: 'Phủ nhận một cách suy luận hoặc kết luận mà người nghe có thể đang nghĩ.',
    usageNote: 'Thường dùng khi muốn cải chính hiểu lầm. 〜わけがない = không thể nào (mạnh hơn).',
    examples: [
      { jp: '嫌いなわけではない。', reading: 'きらいなわけではない。', vi: 'Không phải là tôi ghét (nó).', en: 'It is not that I dislike it.', highlight: 'わけではない' },
      { jp: '全部知っているわけではありません。', reading: 'ぜんぶしっているわけではありません。', vi: 'Không phải là tôi biết tất cả.', en: 'It does not mean I know everything.', highlight: 'わけではありません' },
      { jp: 'お金がないわけではないが、節約したい。', reading: 'おかねがないわけではないが、せつやくしたい。', vi: 'Không phải là không có tiền, nhưng muốn tiết kiệm.', en: 'It is not that I have no money, but I want to save.', highlight: 'わけではない' },
    ],
    practice: [
      { id: 1, vi: 'Không phải là tôi không thích ăn cá.', en: 'It is not that I do not like eating fish.', templateJP: '魚を食べるのが嫌いな___。', hint: 'い-Adj/な-Adj + わけではない', wordBank: ['魚を', '食べるのが', '嫌いな', '全然'], answers: ['わけではない', 'わけじゃない', 'わけではありません'], explanation: '嫌いな (kirai na - ghét) + わけではない (không phải là)' },
    ],
    related: ['〜わけがない', '〜とは限らない', '〜というわけではない'],
  },
  {
    id: 6,
    pattern: '〜てしまう',
    romaji: '〜te shimau',
    meaning: 'Đã lỡ ~, hoàn tất (có sắc thái tiếc nuối hoặc dứt khoát)',
    meaningEN: 'End up doing ~ (regret / completion)',
    jlpt: 'N4',
    category: 'verb',
    status: 'learning',
    formula: [
      { text: 'Verb', type: 'verb' },
      { text: '[て形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'しまう', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Lỡ ~ / Đã ~ rồi', type: 'noun' },
    ],
    notes: '1. Hoàn tất hành động (dứt khoát): 全部食べてしまった。\n2. Tiếc nuối / ngoài ý muốn: 財布を忘れてしまった。',
    usageNote: 'Dạng rút gọn thân mật: 〜ちゃう / 〜じゃう. Ví dụ: 食べちゃった = 食べてしまった.',
    examples: [
      { jp: 'ケーキを全部食べてしまった。', reading: 'ケーキをぜんぶたべてしまった。', vi: 'Đã ăn hết cả cái bánh rồi.', en: 'I ended up eating all the cake.', highlight: 'てしまった' },
      { jp: '大切なものを忘れてしまった。', reading: 'たいせつなものをわすれてしまった。', vi: 'Lỡ quên mất thứ quan trọng.', en: 'I ended up forgetting something important.', highlight: 'てしまった' },
      { jp: '宿題をもう終わらせてしまいました。', reading: 'しゅくだいをもうおわらせてしまいました。', vi: 'Đã hoàn thành bài tập về nhà rồi.', en: 'I have already finished my homework.', highlight: 'てしまいました' },
    ],
    practice: [
      { id: 1, vi: 'Tôi lỡ mất điện thoại.', en: 'I ended up losing my phone.', templateJP: 'スマホを___。', hint: 'なくす → なくして + しまった', wordBank: ['スマホを', '電車で', 'うっかり', '��くして'], answers: ['なくしてしまった', 'なくしてしまいました', 'なくしちゃった'], explanation: 'なくす (nakusu - mất) → なくして (te-form) + しまった' },
    ],
    related: ['〜てしまいました', '〜ちゃう', '〜ておく', '〜てある'],
  },
  {
    id: 7,
    pattern: '〜ながら',
    romaji: '〜nagara',
    meaning: 'Vừa ~ vừa ~ (hai hành động đồng thời)',
    meaningEN: 'While doing ~ / At the same time as ~',
    jlpt: 'N4',
    category: 'verb',
    status: 'mastered',
    formula: [
      { text: 'Verb', type: 'verb' },
      { text: '[ます形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'ながら', type: 'grammar' },
      { text: '+', type: 'plus' },
      { text: 'Verb2', type: 'verb' },
      { text: '=', type: 'equals' },
      { text: 'Vừa V1 vừa V2', type: 'noun' },
    ],
    notes: 'Chủ ngữ phải cùng người cho cả 2 hành động. Hành động chính ở vế sau.',
    usageNote: '〜ながら（も）có nghĩa dù ~, mặc dù ~ (tương phản). Chú ý ngữ cảnh!',
    examples: [
      { jp: '音楽を聞きながら勉強する。', reading: 'おんがくをききながらべんきょうする。', vi: 'Vừa nghe nhạc vừa học bài.', en: 'Study while listening to music.', highlight: 'ながら' },
      { jp: '歩きながら食べないでください。', reading: 'あるきながらたべないでください。', vi: 'Xin đừng vừa đi vừa ăn.', en: 'Please do not eat while walking.', highlight: 'ながら' },
      { jp: '忙しいながらも楽しんでいる。', reading: 'いそがしいながらもたのしんでいる。', vi: 'Dù bận nhưng vẫn vui.', en: 'I am enjoying it despite being busy.', highlight: 'ながら' },
    ],
    practice: [
      { id: 1, vi: 'Anh ấy vừa uống cà phê vừa đọc báo.', en: 'He reads the newspaper while drinking coffee.', templateJP: '彼はコーヒーを___新聞を読む。', hint: '飲む → 飲み + ながら', wordBank: ['彼は', 'コーヒーを', '新聞を', '飲み'], answers: ['飲みながら', '飲みながら、'], explanation: '飲む (nomu - uống) → 飲み (ます-stem) + ながら' },
    ],
    related: ['〜つつ', '〜ながらも', '〜ながらに', '〜同時に'],
  },
  {
    id: 8,
    pattern: '〜はずだ',
    romaji: '〜hazu da',
    meaning: 'Đáng lẽ phải ~, chắc là ~ (dựa trên logic)',
    meaningEN: 'Should be ~ / Supposed to ~ (based on expectation)',
    jlpt: 'N3',
    category: 'expression',
    status: 'new',
    formula: [
      { text: 'Verb / Adj / Noun', type: 'verb' },
      { text: '[普通形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'はずだ', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Đáng lý phải / Chắc là ~', type: 'noun' },
    ],
    notes: 'Dựa trên kiến thức, lịch trình hoặc logic. Phủ định: 〜はずがない (không thể nào).',
    usageNote: 'Khác với 〜に違いない (chủ quan) — 〜はずだ dựa trên thông tin/thực tế khách quan hơn.',
    examples: [
      { jp: '電車は5時に来るはずだ。', reading: 'でんしゃはごじにくるはずだ。', vi: 'Tàu điện đáng lẽ đến lúc 5 giờ.', en: 'The train is supposed to come at 5 o\'clock.', highlight: 'はずだ' },
      { jp: '彼女はもう知っているはずだ。', reading: 'かのじょはもうしっているはずだ。', vi: 'Cô ấy đáng lẽ đã biết rồi.', en: 'She should already know.', highlight: 'はずだ' },
      { jp: 'このお店は今日休みのはずです。', reading: 'このおみせはきょうやすみのはずです。', vi: 'Cửa hàng này hôm nay đáng lẽ nghỉ.', en: 'This shop is supposed to be closed today.', highlight: 'はずです' },
    ],
    practice: [
      { id: 1, vi: 'Tòa nhà đó đáng lẽ phải rất cao.', en: 'That building should be very tall.', templateJP: 'あのビルはとても高い___。', hint: 'い-adj + はずだ', wordBank: ['あのビル', 'とても高い', '新しい', 'きれいな'], answers: ['はずだ', 'はずです', 'はずだよ'], explanation: '高い (takai - cao) + はずだ (đáng lẽ phải ~)' },
    ],
    related: ['〜に違いない', '〜でしょう', '〜はずがない', '〜はずだった'],
  },
  {
    id: 9,
    pattern: '〜によって',
    romaji: '〜ni yotte',
    meaning: 'Tùy theo ~, bởi vì ~ (nguyên nhân/phương tiện)',
    meaningEN: 'Depending on ~ / By means of ~ / Due to ~',
    jlpt: 'N3',
    category: 'particle',
    status: 'learning',
    formula: [
      { text: 'Noun', type: 'noun' },
      { text: '+', type: 'plus' },
      { text: 'によって', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Tùy theo / Bởi ~', type: 'noun' },
    ],
    notes: '3 ý nghĩa chính:\n1. Tùy theo: 人によって意見が違う。\n2. Nguyên nhân bị động: 火事によって家が燃えた。\n3. Phương tiện: 努力によって成功した。',
    usageNote: 'Bị động thường dùng 〜によって để chỉ tác nhân/nguyên nhân trong văn viết trang trọng.',
    examples: [
      { jp: '人によって考え方が違う。', reading: 'ひとによってかんがえかたがちがう。', vi: 'Tùy người mà cách suy nghĩ khác nhau.', en: 'Ways of thinking differ depending on the person.', highlight: 'によって' },
      { jp: '努力によって夢を実現した。', reading: 'どりょくによってゆめをじつげんした。', vi: 'Nhờ nỗ lực mà thực hiện được giấc mơ.', en: 'Realized a dream through hard work.', highlight: 'によって' },
      { jp: '台風によって電車が止まった。', reading: 'たいふうによってでんしゃがとまった。', vi: 'Do bão mà tàu điện bị dừng.', en: 'The train stopped due to the typhoon.', highlight: 'によって' },
    ],
    practice: [
      { id: 1, vi: 'Kết quả thay đổi tùy theo nỗ lực.', en: 'Results change depending on effort.', templateJP: '努力___結果が変わる。', hint: 'Noun + によって', wordBank: ['努力', '結果が', '変わる', 'その人の'], answers: ['によって', 'によって、'], explanation: '努力 (doryoku - nỗ lực) + によって (tùy theo / nhờ)' },
    ],
    related: ['〜に対して', '〜によると', '〜によっては', '〜によれば'],
  },
  {
    id: 10,
    pattern: '〜かもしれない',
    romaji: '〜kamo shire nai',
    meaning: 'Có thể là ~, có lẽ là ~',
    meaningEN: 'Might ~ / Perhaps ~ / Maybe ~',
    jlpt: 'N4',
    category: 'expression',
    status: 'mastered',
    formula: [
      { text: 'Verb / Adj / Noun', type: 'verb' },
      { text: '[普通形]', type: 'verb' },
      { text: '+', type: 'plus' },
      { text: 'かもしれない', type: 'grammar' },
      { text: '=', type: 'equals' },
      { text: 'Có thể ~', type: 'noun' },
    ],
    notes: 'Mức độ chắc chắn khoảng 50%. Thể lịch sự: かもしれません。',
    usageNote: '弱い推測 (suy đoán yếu). Mạnh hơn: 〜に違いない。 Tương tự: 〜だろう / 〜でしょう.',
    examples: [
      { jp: '明日雨が降るかもしれない。', reading: 'あしたあめがふるかもしれない。', vi: 'Ngày mai có thể trời mưa.', en: 'It might rain tomorrow.', highlight: 'かもしれない' },
      { jp: '彼女は学生かもしれません。', reading: 'かのじょはがくせいかもしれません。', vi: 'Cô ấy có thể là học sinh.', en: 'She might be a student.', highlight: 'かもしれません' },
      { jp: 'もう遅すぎるかもしれない。', reading: 'もうおそすぎるかもしれない。', vi: 'Có thể đã quá muộn rồi.', en: 'It might be too late already.', highlight: 'かもしれない' },
    ],
    practice: [
      { id: 1, vi: 'Anh ấy có thể không đến.', en: 'He might not come.', templateJP: '彼は来ない___。', hint: 'V[ない形] + かもしれない', wordBank: ['彼は', '来ない', '今日は', 'もしかして'], answers: ['かもしれない', 'かもしれません', 'かもしれないよ'], explanation: '来ない (konai - không đến) + かもしれない (có thể)' },
    ],
    related: ['〜でしょう', '〜だろう', '〜に違いない', '〜はずだ'],
  },
];

// ─── Constants ────────────────────────────────────────────────────────────────
const JLPT_COLORS: Record<string, string> = {
  N1: '#DC2626', N2: '#EA580C', N3: '#1D4ED8', N4: '#7C3AED', N5: '#059669',
};
const STATUS_CFG: Record<GrammarStatus, { bg: string; text: string; border: string; label: string; dot: string; icon: string }> = {
  mastered: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0', label: 'Mastered', dot: '#059669', icon: '🟢' },
  learning: { bg: '#FFF7ED', text: '#D97706', border: '#FDE68A', label: 'Learning', dot: '#D97706', icon: '🟠' },
  new: { bg: '#EEF2FF', text: '#1D4ED8', border: '#C7D2FE', label: 'New', dot: '#1D4ED8', icon: '🔵' },
};
const CATEGORY_CFG: Record<string, { label: string; color: string; bg: string }> = {
  expression: { label: 'Expression', color: '#7C3AED', bg: '#F5F3FF' },
  verb: { label: 'Verb Pattern', color: '#059669', bg: '#ECFDF5' },
  noun: { label: 'Noun Pattern', color: '#0891B2', bg: '#ECFEFF' },
  adjective: { label: 'Adjective', color: '#D97706', bg: '#FFFBEB' },
  conjunction: { label: 'Conjunction', color: '#DC2626', bg: '#FEF2F2' },
  particle: { label: 'Particle', color: '#EA580C', bg: '#FFF7ED' },
};

// ─── Left Sidebar ─────────────────────────────────────────────────────────────
function LeftSidebar({ active, onNav }: { active: ActiveNav; onNav: (n: ActiveNav) => void }) {
  const navigate = useNavigate();
  const NAV = [
    { id: 'kanji' as ActiveNav, label: 'Kanji', jpLabel: '漢字', icon: Hash, count: 342 },
    { id: 'vocabulary' as ActiveNav, label: 'Vocabulary', jpLabel: '語彙', icon: BookMarked, count: 890 },
    { id: 'grammar' as ActiveNav, label: 'Grammar', jpLabel: '文法', icon: Layers, count: 84 },
    { id: 'reading' as ActiveNav, label: 'Reading', jpLabel: '読解', icon: FileText, count: 24 },
    { id: 'listening' as ActiveNav, label: 'Listening', jpLabel: '聴解', icon: Headphones, count: 36 },
    { id: 'mock' as ActiveNav, label: 'Mock Exams', jpLabel: '模擬試験', icon: Trophy, count: 8 },
  ];
  const stats = [
    { label: 'Day Streak', value: '12', icon: Flame, color: '#F97316' },
    { label: 'XP Today', value: '340', icon: Zap, color: '#EAB308' },
    { label: 'Grammar', value: '72%', icon: Award, color: '#059669' },
  ];
  return (
    <aside className="w-[220px] shrink-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden" style={{ height: '100vh' }}>
      <div className="px-5 py-5 border-b border-gray-100">
        <button onClick={() => navigate('/')} className="flex items-center gap-2.5 w-full">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-xl flex items-center justify-center shadow-sm">
            <GraduationCap size={16} className="text-white" />
          </div>
          <div className="text-left">
            <p className="font-bold text-gray-900 text-sm leading-tight">LinguaAI</p>
            <p className="text-gray-400 text-[10px]">JLPT N3 · 🇯🇵</p>
          </div>
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest px-2 mb-3">Study Modules</p>
        <div className="space-y-1">
          {NAV.map(({ id, label, jpLabel, icon: Icon, count }) => {
            const isActive = active === id;
            return (
              <button key={id} onClick={() => { onNav(id); if (id === 'kanji') navigate('/kanji-vocab'); if (id === 'grammar') navigate('/grammar'); if (id === 'reading') navigate('/reading'); }}
                className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${isActive ? 'bg-[#EEF2FF] border border-[#C7D2FE] shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isActive ? 'bg-[#1D4ED8]' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                  <Icon size={14} className={isActive ? 'text-white' : 'text-gray-500'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold leading-tight ${isActive ? 'text-[#1D4ED8]' : 'text-gray-700'}`}>{label}</p>
                  <p className="text-[10px] text-gray-400 truncate" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{jpLabel}</p>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${isActive ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-500'}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest px-2 mb-3">Quick Links</p>
          <div className="space-y-1">
            {[
              { label: 'Dashboard', icon: Home, path: '/' },
              { label: 'Practice Hub', icon: Target, path: '/practice-hub' },
              { label: 'Mock Test', icon: Shield, path: '/mock-test' },
              { label: 'AI Voice', icon: Mic, path: '/voice-roleplay' },
            ].map(({ label, icon: Icon, path }) => (
              <button key={label} onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors text-left">
                <Icon size={13} className="text-gray-400 shrink-0" />
                <span className="text-gray-500 text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
      <div className="px-3 py-3 border-t border-gray-100 bg-gray-50">
        <div className="grid grid-cols-3 gap-1.5">
          {stats.map(s => (
            <div key={s.label} className="bg-white rounded-xl p-2 text-center border border-gray-100 shadow-sm">
              <s.icon size={12} className="mx-auto mb-0.5" style={{ color: s.color }} />
              <p className="font-bold text-gray-800 text-xs">{s.value}</p>
              <p className="text-gray-400" style={{ fontSize: '9px' }}>{s.label}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3 px-1">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center shadow-sm">
            <span className="text-white text-[10px] font-bold">SK</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-gray-800 text-xs font-semibold truncate">Sarah K.</p>
            <p className="text-gray-400" style={{ fontSize: '9px' }}>JLPT N3 Learner</p>
          </div>
          <ChevronRight size={12} className="text-gray-400 shrink-0" />
        </div>
      </div>
    </aside>
  );
}

// ─── Grammar List Item ─────────────────────────────────────────────────────────
function GrammarListItem({ gp, isActive, onClick }: { gp: GrammarPoint; isActive: boolean; onClick: () => void }) {
  const st = STATUS_CFG[gp.status];
  const jc = JLPT_COLORS[gp.jlpt];
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 2 }}
      className={`w-full text-left px-4 py-3.5 border-b border-gray-100 transition-all relative ${isActive ? 'bg-gradient-to-r from-[#EEF2FF] to-[#F8FAFF]' : 'bg-white hover:bg-gray-50'}`}
    >
      {isActive && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#1D4ED8] rounded-r-full" />}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <span className={`font-bold text-sm leading-tight ${isActive ? 'text-[#1D4ED8]' : 'text-gray-800'}`}
          style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
          {gp.pattern}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: `${jc}15`, color: jc }}>{gp.jlpt}</span>
          <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: st.dot }} />
        </div>
      </div>
      <p className="text-gray-500 text-xs leading-tight truncate">{gp.meaning}</p>
    </motion.button>
  );
}

// ─── Formula Block Visual ──────────────────────────────────────────────────────
function FormulaVisual({ formula }: { formula: FormulaBlock[] }) {
  const BLOCK_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    verb: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
    particle: { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' },
    grammar: { bg: '#EEF2FF', text: '#1D4ED8', border: '#C7D2FE' },
    noun: { bg: '#F0F9FF', text: '#0369A1', border: '#BAE6FD' },
    adjective: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
    equals: { bg: 'transparent', text: '#9CA3AF', border: 'transparent' },
    plus: { bg: 'transparent', text: '#D1D5DB', border: 'transparent' },
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {formula.map((block, i) => {
        const c = BLOCK_COLORS[block.type];
        if (block.type === 'plus' || block.type === 'equals') {
          return (
            <span key={i} className="font-bold text-lg" style={{ color: c.text }}>
              {block.text}
            </span>
          );
        }
        return (
          <div key={i} className="flex flex-col items-center">
            <div
              className="px-3 py-1.5 rounded-xl border-2 font-bold text-sm"
              style={{ backgroundColor: c.bg, color: c.text, borderColor: c.border, fontFamily: block.type === 'grammar' || block.type === 'verb' ? "'Noto Sans JP', sans-serif" : undefined }}
            >
              {block.text}
            </div>
            <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide" style={{ color: c.text, opacity: 0.7 }}>
              {block.type === 'verb' ? 'VERB' : block.type === 'grammar' ? 'GRAMMAR' : block.type === 'particle' ? 'PARTICLE' : block.type === 'noun' ? 'MEANING' : block.type === 'adjective' ? 'ADJ' : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Example Sentences ────────────────────────────────────────────────────────
function ExampleSentences({ examples }: { examples: ExampleSentence[] }) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [playing, setPlaying] = useState<number | null>(null);

  function toggleReveal(i: number) {
    setRevealed(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; });
  }
  function handlePlay(i: number) {
    setPlaying(i);
    setTimeout(() => setPlaying(null), 2000);
  }

  function highlightText(text: string, highlight: string) {
    if (!highlight || !text.includes(highlight)) return <>{text}</>;
    const idx = text.indexOf(highlight);
    return (
      <>
        {text.slice(0, idx)}
        <span className="font-bold text-[#1D4ED8] bg-[#EEF2FF] px-0.5 rounded" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
          {highlight}
        </span>
        {text.slice(idx + highlight.length)}
      </>
    );
  }

  return (
    <div className="space-y-3">
      {examples.map((ex, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-gray-300 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              {/* Sentence number */}
              <div className="flex items-center gap-2 mb-2">
                <div className="w-5 h-5 rounded-full bg-[#EEF2FF] flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-[#1D4ED8]">{i + 1}</span>
                </div>
                <span className="text-gray-400 text-[10px] font-semibold uppercase">Example</span>
              </div>
              {/* Japanese */}
              <p className="text-gray-800 leading-relaxed mb-1" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '15px' }}>
                {highlightText(ex.jp, ex.highlight)}
              </p>
              {/* Hiragana reading */}
              <p className="text-gray-400 text-xs mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{ex.reading}</p>
              {/* Translation reveal */}
              <AnimatePresence>
                {revealed.has(i) ? (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <div className="border-t border-dashed border-gray-100 pt-2 mt-1">
                      <p className="text-[#1D4ED8] text-xs font-semibold mb-0.5">🇻🇳 {ex.vi}</p>
                      <p className="text-gray-400 text-xs italic">🇬🇧 {ex.en}</p>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
            {/* Controls */}
            <div className="flex flex-col items-center gap-2 shrink-0">
              <button onClick={() => handlePlay(i)}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${playing === i ? 'bg-[#1D4ED8]' : 'bg-[#EEF2FF] hover:bg-[#DBEAFE]'}`}>
                {playing === i
                  ? <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}><Volume2 size={14} className="text-white" /></motion.div>
                  : <Volume2 size={14} className="text-[#1D4ED8]" />
                }
              </button>
              <button onClick={() => toggleReveal(i)}
                className="w-8 h-8 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors"
                title={revealed.has(i) ? 'Hide translation' : 'Show translation'}>
                {revealed.has(i) ? <EyeOff size={14} className="text-gray-400" /> : <Eye size={14} className="text-gray-400" />}
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Translation Practice Box ─────────────────────────────────────────────────
function TranslationPractice({ gp, questionIdx, onNext }: {
  gp: GrammarPoint;
  questionIdx: number;
  onNext: () => void;
}) {
  const q = gp.practice[questionIdx % gp.practice.length];
  const [answer, setAnswer] = useState('');
  const [addedWords, setAddedWords] = useState<string[]>([]);
  const [result, setResult] = useState<PracticeResult>(null);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset on question change
  useEffect(() => {
    setAnswer('');
    setAddedWords([]);
    setResult(null);
    setAttempts(0);
    setShowHint(false);
    setShowAnswer(false);
  }, [q.id]);

  function handleChip(word: string) {
    if (addedWords.includes(word)) {
      setAddedWords(prev => prev.filter(w => w !== word));
    } else {
      setAddedWords(prev => [...prev, word]);
    }
    inputRef.current?.focus();
  }

  function handleSubmit() {
    if (!answer.trim()) return;
    const norm = (s: string) => s.replace(/[。、？！\s]/g, '').trim();
    const userNorm = norm(answer);
    const isCorrect = q.answers.some(a => norm(a) === userNorm || norm(a).includes(userNorm) || userNorm.includes(norm(a)));
    const isPartial = !isCorrect && q.answers.some(a => {
      const aN = norm(a); const uN = userNorm;
      return aN.slice(0, 3) === uN.slice(0, 3) && aN.length > 3;
    });
    setResult(isCorrect ? 'correct' : isPartial ? 'partial' : 'wrong');
    setAttempts(a => a + 1);
  }

  function handleNext() {
    setAnswer('');
    setAddedWords([]);
    setResult(null);
    setAttempts(0);
    setShowHint(false);
    setShowAnswer(false);
    onNext();
  }

  const RESULT_CFG = {
    correct: { bg: '#ECFDF5', border: '#A7F3D0', icon: <CircleCheck size={18} className="text-green-500" />, text: 'Chính xác! 🎉', color: '#059669', subtext: '' },
    partial: { bg: '#FFF7ED', border: '#FDE68A', icon: <AlertCircle size={18} className="text-orange-400" />, text: 'Gần đúng rồi!', color: '#D97706', subtext: 'Thử lại hoặc xem đáp án.' },
    wrong: { bg: '#FEF2F2', border: '#FECACA', icon: <XCircle size={18} className="text-red-400" />, text: 'Chưa đúng.', color: '#DC2626', subtext: 'Đọc lại công thức và thử lại.' },
  };

  return (
    <div className="bg-gradient-to-br from-[#F8FAFC] to-white rounded-3xl border-2 border-dashed border-[#C7D2FE] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center">
            <PenLine size={15} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-800 text-sm">Translation Practice</p>
            <p className="text-gray-400 text-[10px]">Điền phần ngữ pháp vào chỗ trống</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {attempts > 0 && attempts < 3 && result !== 'correct' && (
            <button onClick={() => setShowHint(h => !h)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-600 text-xs font-semibold hover:bg-amber-100 transition-colors">
              <Lightbulb size={12} /> Hint
            </button>
          )}
          <div className="bg-gray-100 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
            <span className="text-gray-400 text-[10px] font-semibold">Q.{(questionIdx % gp.practice.length) + 1}</span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-400 text-[10px] font-semibold">{gp.practice.length}</span>
          </div>
        </div>
      </div>

      {/* Sentence to translate */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Dịch sang tiếng Nhật:</span>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl shrink-0">🇻🇳</span>
          <p className="font-semibold text-gray-800 text-base leading-relaxed">{q.vi}</p>
        </div>
        <div className="flex items-start gap-3 mt-2.5 pt-2.5 border-t border-dashed border-gray-100">
          <span className="text-xl shrink-0">🇬🇧</span>
          <p className="text-gray-400 text-sm italic leading-relaxed">{q.en}</p>
        </div>
      </div>

      {/* Sentence template */}
      <div className="bg-[#EEF2FF] rounded-2xl px-5 py-4 mb-4 border border-[#C7D2FE]">
        <p className="text-gray-400 text-[10px] font-bold uppercase mb-2">Japanese sentence template:</p>
        <p className="font-bold text-gray-800" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '17px' }}>
          {q.templateJP.split('___').map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 && (
                <span className="inline-flex items-center mx-1">
                  <span className="bg-white border-2 border-dashed border-[#1D4ED8] text-[#1D4ED8] px-4 py-0.5 rounded-xl font-bold text-sm align-middle">
                    {answer || '＿＿＿'}
                  </span>
                </span>
              )}
            </span>
          ))}
        </p>
      </div>

      {/* Word Bank */}
      <div className="mb-4">
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wide mb-2.5">📦 Word Bank (Click to reference)</p>
        <div className="flex flex-wrap gap-2">
          {q.wordBank.map(word => (
            <motion.button
              key={word}
              onClick={() => handleChip(word)}
              whileTap={{ scale: 0.95 }}
              className={`px-3 py-1.5 rounded-xl border-2 text-sm font-semibold transition-all ${addedWords.includes(word) ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-md shadow-blue-100' : 'bg-white border-gray-200 text-gray-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'}`}
              style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
            >
              {word}
              {addedWords.includes(word) && <span className="ml-1.5 text-blue-200">✓</span>}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2">
            <Lightbulb size={14} className="text-amber-500 mt-0.5 shrink-0" />
            <p className="text-amber-700 text-sm font-medium">{q.hint}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input area */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Nhập phần ngữ pháp vào đây…"
            value={answer}
            onChange={e => { setAnswer(e.target.value); setResult(null); }}
            onKeyDown={e => e.key === 'Enter' && !result && handleSubmit()}
            disabled={result === 'correct'}
            className="w-full px-4 py-3.5 border-2 rounded-2xl outline-none text-sm transition-all placeholder:text-gray-300"
            style={{
              fontFamily: "'Noto Sans JP', sans-serif",
              borderColor: result === 'correct' ? '#A7F3D0' : result === 'wrong' ? '#FECACA' : result === 'partial' ? '#FDE68A' : '#E5E7EB',
              backgroundColor: result === 'correct' ? '#ECFDF5' : result === 'wrong' ? '#FEF2F2' : result === 'partial' ? '#FFF7ED' : 'white',
            }}
          />
          {answer && result !== 'correct' && (
            <button onClick={() => { setAnswer(''); setResult(null); inputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
              <X size={12} className="text-gray-400" />
            </button>
          )}
        </div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={!answer.trim() || result === 'correct'}
          className="px-5 py-3.5 rounded-2xl font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: 'linear-gradient(135deg, #1D4ED8, #4F46E5)', color: 'white', boxShadow: '0 4px 12px rgba(29,78,216,0.3)' }}
        >
          Submit & Check
        </motion.button>
      </div>

      {/* Result feedback */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border-2 p-4"
            style={{ backgroundColor: RESULT_CFG[result].bg, borderColor: RESULT_CFG[result].border }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1">
                {RESULT_CFG[result].icon}
                <div>
                  <p className="font-bold text-sm" style={{ color: RESULT_CFG[result].color }}>
                    {RESULT_CFG[result].text}
                  </p>
                  {result !== 'correct' && <p className="text-gray-500 text-xs mt-0.5">{RESULT_CFG[result].subtext}</p>}

                  {/* Correct answer reveal */}
                  {result === 'correct' && (
                    <div className="mt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-xs">Your answer:</span>
                        <span className="font-bold text-green-600 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{answer}</span>
                        <CheckCircle2 size={14} className="text-green-500" />
                      </div>
                      <div className="mt-2 bg-white/60 rounded-xl px-3 py-2 border border-green-100">
                        <p className="text-gray-500 text-xs">{q.explanation}</p>
                      </div>
                    </div>
                  )}
                  {(result === 'wrong' || result === 'partial') && attempts >= 2 && (
                    <div className="mt-2">
                      <button onClick={() => setShowAnswer(s => !s)} className="text-xs text-gray-400 underline flex items-center gap-1">
                        <Eye size={11} /> {showAnswer ? 'Hide answer' : 'Show answer'}
                      </button>
                      {showAnswer && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 bg-white/70 rounded-xl px-3 py-2 border border-gray-200">
                          <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Correct answer:</p>
                          <p className="font-bold text-[#1D4ED8]" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{q.answers[0]}</p>
                          <p className="text-gray-500 text-xs mt-1">{q.explanation}</p>
                        </motion.div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {result === 'correct' && (
                <button onClick={handleNext}
                  className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 transition-colors shadow-md shadow-green-200">
                  Next <ArrowRight size={14} />
                </button>
              )}
              {result !== 'correct' && (
                <button onClick={() => { setAnswer(''); setResult(null); inputRef.current?.focus(); }}
                  className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 text-xs font-bold hover:bg-gray-50 transition-colors">
                  <RotateCcw size={13} /> Retry
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Grammar Detail Panel ─────────────────────────────────────────────────────
function GrammarDetailPanel({ gp, statuses, onStatus, practiceQ, onNextQ }: {
  gp: GrammarPoint;
  statuses: Record<number, GrammarStatus>;
  onStatus: (id: number, s: GrammarStatus) => void;
  practiceQ: number;
  onNextQ: () => void;
}) {
  const [expandNotes, setExpandNotes] = useState(true);
  const [expandExamples, setExpandExamples] = useState(true);
  const [expandPractice, setExpandPractice] = useState(true);
  const st = STATUS_CFG[statuses[gp.id] ?? gp.status];
  const jc = JLPT_COLORS[gp.jlpt];
  const cat = CATEGORY_CFG[gp.category];

  return (
    <div className="flex-1 overflow-y-auto">
      {/* ── Hero Header ────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#EEF2FF] via-white to-white px-7 pt-6 pb-5 border-b border-gray-100">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            {/* Badges row */}
            <div className="flex items-center flex-wrap gap-2 mb-3">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: `${jc}15`, color: jc }}>{gp.jlpt}</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: cat.bg, color: cat.color }}>{cat.label}</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full border" style={{ backgroundColor: st.bg, borderColor: st.border, color: st.text }}>
                {st.icon} {st.label}
              </span>
            </div>
            {/* Main pattern */}
            <h1 className="font-bold text-gray-900 mb-1" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '28px' }}>
              {gp.pattern}
            </h1>
            <p className="text-gray-400 text-sm mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{gp.romaji}</p>
            <p className="font-bold text-[#1D4ED8] text-lg leading-tight">{gp.meaning}</p>
            <p className="text-gray-500 text-sm mt-0.5 italic">{gp.meaningEN}</p>
          </div>
          {/* Audio + Status */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <button className="w-10 h-10 bg-white border border-gray-200 rounded-2xl flex items-center justify-center hover:bg-[#EEF2FF] hover:border-[#C7D2FE] transition-colors shadow-sm">
              <Volume2 size={18} className="text-[#1D4ED8]" />
            </button>
            <button className="w-10 h-10 bg-white border border-gray-200 rounded-2xl flex items-center justify-center hover:bg-amber-50 hover:border-amber-200 transition-colors shadow-sm">
              <Bookmark size={16} className="text-gray-400" />
            </button>
          </div>
        </div>

        {/* Formula */}
        <div className="bg-white rounded-2xl border border-gray-200 px-5 py-4 shadow-sm">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-3">📐 Formula Structure</p>
          <FormulaVisual formula={gp.formula} />
        </div>
      </div>

      {/* ── Notes & Usage Section ────────────────────────────────── */}
      <section className="px-7 py-5 border-b border-gray-100">
        <button
          onClick={() => setExpandNotes(n => !n)}
          className="w-full flex items-center justify-between mb-3"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-purple-100 rounded-xl flex items-center justify-center">
              <AlignLeft size={14} className="text-purple-600" />
            </div>
            <span className="font-bold text-gray-800 text-sm">Explanation & Usage Notes</span>
          </div>
          {expandNotes ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        <AnimatePresence>
          {expandNotes && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <div className="bg-purple-50 rounded-2xl px-5 py-4 border border-purple-100 mb-3">
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{gp.notes}</p>
              </div>
              <div className="flex items-start gap-3 bg-amber-50 rounded-2xl px-4 py-3.5 border border-amber-100">
                <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                  <Info size={13} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-amber-700 text-xs font-bold uppercase mb-1">⚠️ Important Note</p>
                  <p className="text-amber-700 text-sm leading-relaxed">{gp.usageNote}</p>
                </div>
              </div>
              {/* Related patterns */}
              {gp.related.length > 0 && (
                <div className="mt-3">
                  <p className="text-gray-400 text-[10px] font-bold uppercase mb-2">Related Patterns</p>
                  <div className="flex flex-wrap gap-2">
                    {gp.related.map(r => (
                      <span key={r} className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-gray-600 text-xs font-semibold hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                        style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ── Examples Section ────────────────────────────────────── */}
      <section className="px-7 py-5 border-b border-gray-100">
        <button
          onClick={() => setExpandExamples(n => !n)}
          className="w-full flex items-center justify-between mb-3"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-amber-100 rounded-xl flex items-center justify-center">
              <BookOpen size={14} className="text-amber-600" />
            </div>
            <span className="font-bold text-gray-800 text-sm">Example Sentences</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-600 rounded-full">{gp.examples.length}</span>
          </div>
          {expandExamples ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        <AnimatePresence>
          {expandExamples && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <ExampleSentences examples={gp.examples} />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ── Translation Practice Section ────────────────────────── */}
      <section className="px-7 py-5 border-b border-gray-100">
        <button
          onClick={() => setExpandPractice(n => !n)}
          className="w-full flex items-center justify-between mb-4"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#EEF2FF] rounded-xl flex items-center justify-center">
              <PenLine size={14} className="text-[#1D4ED8]" />
            </div>
            <span className="font-bold text-gray-800 text-sm">Translation Practice</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-[#EEF2FF] text-[#1D4ED8] rounded-full">{gp.practice.length} Q</span>
          </div>
          {expandPractice ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        <AnimatePresence>
          {expandPractice && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <TranslationPractice gp={gp} questionIdx={practiceQ} onNext={onNextQ} />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ── Mark as Section ─────────────────────────────────────── */}
      <section className="px-7 py-5">
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-3">Mark Progress</p>
        <div className="grid grid-cols-3 gap-2">
          {(Object.entries(STATUS_CFG) as [GrammarStatus, typeof STATUS_CFG[GrammarStatus]][]).map(([key, cfg]) => {
            const current = statuses[gp.id] ?? gp.status;
            return (
              <motion.button
                key={key}
                whileTap={{ scale: 0.97 }}
                onClick={() => onStatus(gp.id, key)}
                className="py-3 rounded-2xl border-2 text-xs font-bold transition-all"
                style={{
                  backgroundColor: current === key ? cfg.bg : 'white',
                  borderColor: current === key ? cfg.border : '#E5E7EB',
                  color: cfg.text,
                  boxShadow: current === key ? `0 4px 12px ${cfg.border}` : 'none',
                  transform: current === key ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {cfg.icon} {cfg.label}
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ onSelect }: { onSelect: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-[#F8FAFC]">
      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="w-24 h-24 bg-[#EEF2FF] rounded-3xl flex items-center justify-center mb-6 shadow-sm"
      >
        <Layers size={40} className="text-[#1D4ED8]" />
      </motion.div>
      <h3 className="font-bold text-gray-900 text-xl mb-2">Select a Grammar Point</h3>
      <p className="text-gray-400 text-sm mb-6 max-w-xs leading-relaxed">
        Choose a grammar pattern from the list on the left to see detailed explanations and practice exercises.
      </p>
      <button onClick={onSelect}
        className="flex items-center gap-2 px-5 py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold text-sm hover:bg-[#1E40AF] transition-colors shadow-md shadow-blue-200">
        <Play size={14} /> Start with First Item
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export function GrammarPractice() {
  const [grammarData, setGrammarData] = useState<GrammarPoint[]>(GRAMMAR_DATA);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterJLPT, setFilterJLPT] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [statuses, setStatuses] = useState<Record<number, GrammarStatus>>({});
  const [practiceQ, setPracticeQ] = useState(0);
  const [navActive, setNavActive] = useState<ActiveNav>('grammar'); // eslint-disable-line

  const loadGrammarData = useCallback(async () => {
    setIsDataLoading(true);
    try {
      const loaded = await getGrammarPoints(GRAMMAR_DATA);
      setGrammarData(loaded);
    } finally {
      setIsDataLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGrammarData();
  }, [loadGrammarData]);

  function handleStatus(id: number, s: GrammarStatus) {
    setStatuses(prev => ({ ...prev, [id]: s }));
  }

  const filtered = grammarData.filter(gp => {
    const status = statuses[gp.id] ?? gp.status;
    const q = search.toLowerCase();
    const matchSearch = !q || gp.pattern.includes(q) || gp.meaning.toLowerCase().includes(q) || gp.romaji.toLowerCase().includes(q);
    const matchJLPT = filterJLPT === 'all' || gp.jlpt === filterJLPT;
    const matchStatus = filterStatus === 'all' || status === filterStatus;
    const matchCat = filterCat === 'all' || gp.category === filterCat;
    return matchSearch && matchJLPT && matchStatus && matchCat;
  });

  const selected = selectedId !== null ? grammarData.find(g => g.id === selectedId) : null;

  // Stats
  const counts = {
    mastered: grammarData.filter(g => (statuses[g.id] ?? g.status) === 'mastered').length,
    learning: grammarData.filter(g => (statuses[g.id] ?? g.status) === 'learning').length,
    new: grammarData.filter(g => (statuses[g.id] ?? g.status) === 'new').length,
  };

  const grammarTotal = Math.max(1, grammarData.length);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      {/* Left Sidebar */}
      <LeftSidebar active={navActive} onNav={setNavActive} />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-7 py-4 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Layers size={16} className="text-[#1D4ED8]" />
              <h1 className="font-bold text-gray-900 text-xl">Grammar Mastery</h1>
              <span className="px-2 py-0.5 bg-[#EEF2FF] text-[#1D4ED8] text-[10px] font-bold rounded-full border border-[#C7D2FE]">文法</span>
            </div>
            <p className="text-gray-400 text-sm">84 grammar points · Translation & fill-in practice</p>
          </div>
          {/* Header stats */}
          <div className="flex items-center gap-3">
            {[
              { label: 'Mastered', value: counts.mastered, color: '#059669', bg: '#ECFDF5' },
              { label: 'Learning', value: counts.learning, color: '#D97706', bg: '#FFF7ED' },
              { label: 'New', value: counts.new, color: '#1D4ED8', bg: '#EEF2FF' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border" style={{ backgroundColor: s.bg, borderColor: s.bg }}>
                <span className="font-bold" style={{ color: s.color }}>{s.value}</span>
                <span className="text-xs font-medium" style={{ color: s.color }}>{s.label}</span>
              </div>
            ))}
            <div className="w-px h-6 bg-gray-200" />
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md shadow-blue-200 hover:shadow-lg transition-all"
              style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)' }}>
              <Shuffle size={14} /> Random Review
            </button>
          </div>
        </header>

        {/* 2-panel layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* ── LEFT: Grammar List ──────────────────────────────────────── */}
          <div className="w-[300px] shrink-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden">
            {/* Search & Filters */}
            <div className="px-4 py-3 border-b border-gray-100 space-y-2.5">
              {/* Search */}
              <div className="relative">
                <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search pattern, meaning…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#1D4ED8] focus:bg-white transition-all placeholder:text-gray-300"
                />
              </div>

              {/* JLPT filter pills */}
              <div className="flex items-center gap-1.5">
                {['all', 'N3', 'N4', 'N5'].map(l => (
                  <button key={l} onClick={() => setFilterJLPT(l)}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${filterJLPT === l ? (l === 'all' ? 'bg-gray-700 text-white' : 'text-white') : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
                    style={{ backgroundColor: filterJLPT === l && l !== 'all' ? JLPT_COLORS[l] : undefined }}>
                    {l === 'all' ? 'All' : l}
                  </button>
                ))}
              </div>

              {/* Status + Category filters */}
              <div className="flex gap-1.5">
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                  className="flex-1 px-2 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[11px] font-semibold text-gray-600 outline-none cursor-pointer">
                  <option value="all">All Status</option>
                  <option value="new">New</option>
                  <option value="learning">Learning</option>
                  <option value="mastered">Mastered</option>
                </select>
                <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
                  className="flex-1 px-2 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[11px] font-semibold text-gray-600 outline-none cursor-pointer">
                  <option value="all">All Types</option>
                  <option value="expression">Expression</option>
                  <option value="verb">Verb Pattern</option>
                  <option value="conjunction">Conjunction</option>
                  <option value="particle">Particle</option>
                </select>
              </div>
            </div>

            {/* Results count */}
            <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <span className="text-gray-400 text-[10px] font-semibold uppercase">{filtered.length} patterns</span>
              <div className="flex items-center gap-2">
                {/* Progress ring mini */}
                <div className="flex items-center gap-1.5">
                  <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#059669] to-[#10B981] rounded-full transition-all"
                      style={{ width: `${Math.round((counts.mastered / grammarTotal) * 100)}%` }} />
                  </div>
                  <span className="text-gray-400 text-[10px]">{Math.round((counts.mastered / grammarTotal) * 100)}%</span>
                </div>
              </div>
            </div>

            {/* Grammar list */}
            <div className="flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <Search size={24} className="text-gray-200 mb-2" />
                  <p className="text-gray-400 text-sm font-semibold">No patterns found</p>
                  <p className="text-gray-300 text-xs mt-1">Try different filters</p>
                </div>
              ) : (
                filtered.map(gp => (
                  <GrammarListItem
                    key={gp.id}
                    gp={{ ...gp, status: statuses[gp.id] ?? gp.status }}
                    isActive={selectedId === gp.id}
                    onClick={() => { setSelectedId(gp.id); setPracticeQ(0); }}
                  />
                ))
              )}
            </div>

            {/* Session progress footer */}
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-gray-500 text-[10px] font-semibold">Session Progress</span>
                <span className="text-[#1D4ED8] text-[10px] font-bold">{counts.mastered}/{grammarData.length}</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-[#059669] to-[#10B981] rounded-full"
                  animate={{ width: `${Math.round((counts.mastered / grammarTotal) * 100)}%` }}
                  transition={{ duration: 0.5 }} />
              </div>
            </div>
          </div>

          {/* ── RIGHT: Grammar Detail ──────────────────────────────────── */}
          <div className="flex-1 flex overflow-hidden">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 overflow-hidden flex flex-col"
                >
                  <GrammarDetailPanel
                    gp={selected}
                    statuses={statuses}
                    onStatus={handleStatus}
                    practiceQ={practiceQ}
                    onNextQ={() => setPracticeQ(q => q + 1)}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1"
                >
                  <EmptyState onSelect={() => filtered.length > 0 && setSelectedId(filtered[0].id)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {isDataLoading && (
        <div className="fixed bottom-4 right-4 px-3 py-2 rounded-xl bg-white border border-gray-200 shadow-sm text-xs text-gray-500">
          Syncing grammar data...
        </div>
      )}
    </div>
  );
}
