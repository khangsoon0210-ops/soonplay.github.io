// What people can pick to show who they are, and the ready-made words of the talking bar.
// Only the number of a pick is sent, so everyone reads it in their own language. Never reorder these lists: add at the end.
import { B } from './kit.js';
export const WAYS = ['off', 'friends', 'all'];
export const NAMES = [B('Jasmine Tea', '茉莉花茶'), B('Green Tea', '绿茶'), B('Black Tea', '红茶'), B('Oolong Tea', '乌龙茶'), B('Milk Tea', '奶茶'), B('Ginger Tea', '姜茶'), B('Lemon Tea', '柠檬茶'), B('Barley Tea', '大麦茶'), B('Honey Tea', '蜂蜜茶'), B('Rose Tea', '玫瑰花茶'), B('Pu-erh Tea', '普洱茶'), B('White Tea', '白茶'),
  B('Red Date Tea', '红枣茶'), B('Chrysanthemum', '菊花茶'), B('Iced Tea', '冰红茶'), B('Mint Tea', '薄荷茶'), B('Osmanthus', '桂花茶'), B('Longan Tea', '龙眼茶'), B('Mountain Tea', '高山茶'), B('Morning Tea', '早茶'), B('Afternoon Tea', '下午茶'), B('Peach Tea', '蜜桃茶'), B('Apple Tea', '苹果茶'), B('Pulled Tea', '拉茶')];
export const FACES = ['🐈', '🐕', '🐇', '🐦', '🐓', '🐠', '🦋', '🐝', '🌸', '🍵', '🏮', '⭐', '🐼', '🐢', '🦉', '🐘'];
export const WORDS = [B('Hello! Nice to meet you.', '你好！很高兴认识你。'), B('Good move!', '这步走得好！'), B('Take your time.', '慢慢来，不着急。'), B('Let me think.', '让我想一想。'), B('Oh no, I did not see that!', '哎呀，我没看到！'), B('That was close!', '好险啊！'), B('Good game. Thank you!', '下得真好，谢谢你！'), B('I have to go now. See you!', '我要先走了，下次见！'), B('Shall we play again?', '再来一盘好吗？'), B('I am having some tea.', '我喝口茶。')];
export const EMOJI = ['😊', '👍', '😄', '❤️', '😮', '👏', '🌸', '🍵', '🙏', '😴'];
// Words that often come with a trick. They bring up a warning; nothing is blocked between friends.
export const RISKY = /\d[\d\s-]{5,}\d|bank|transfer|password|otp|\bpin\b|gift card|whatsapp|telegram|investment|银行|转账|汇款|密码|验证码|投资|微信|红包码/i;
