// 백룸 맵(17x17) 및 영어 단어/문법 데이터 전용 파일

export const CELL = 4;
export const WALL_H = 3.5;

// 1: 벽, 0: 길, 2: 키패드, 3: 옷장, 5: 서랍, 6: 환풍구, 7: 낡은 책상, 8: 상자 더미, 9: 탈출구(나무문+철창)
export const GRID = [
  [1,1,1,1,1,1,1,1,9,1,1,1,1,1,1,1,1],
  [1,3,0,2,1,0,0,5,0,0,0,8,0,1,0,3,1],
  [1,1,1,0,1,0,1,1,1,0,1,1,0,1,0,0,1],
  [1,6,0,0,0,0,0,1,0,7,0,1,0,0,0,2,1],
  [1,5,1,1,1,1,0,1,0,1,0,1,1,1,0,5,1],
  [1,0,0,0,1,0,0,0,0,1,0,0,8,1,0,0,1],
  [1,1,1,0,1,6,1,1,0,1,1,0,1,1,1,0,1],
  [1,3,0,0,0,0,1,0,0,6,1,0,0,7,0,0,1],
  [1,0,1,8,1,0,1,5,1,0,1,1,1,0,1,0,1],
  [1,5,1,2,1,0,7,0,1,3,0,0,1,0,1,6,1],
  [1,0,1,1,1,0,1,0,1,1,1,8,0,0,1,0,1],
  [1,0,0,0,0,0,1,0,0,0,1,1,1,0,1,0,1],
  [1,8,1,1,1,0,5,1,1,0,0,0,1,0,0,7,1],
  [1,0,0,0,1,0,1,0,1,5,1,0,1,1,0,0,1],
  [1,1,1,7,0,0,1,0,0,0,1,0,0,0,1,0,1],
  [1,3,0,0,0,5,1,0,0,0,8,0,1,6,0,3,1],
  [1,1,1,1,1,1,1,1,9,1,1,1,1,1,1,1,1],
];

// 영어 단어 100개 (일상 · 학교 · 감정 · 자연 · 동사/형용사)
export const VOCAB_DATA = [
  ['breakfast','아침 식사'],['lunch','점심 식사'],['dinner','저녁 식사'],['kitchen','부엌'],['bathroom','화장실'],
  ['bedroom','침실'],['window','창문'],['blanket','담요'],['clothes','옷'],['shoes','신발'],
  ['umbrella','우산'],['wallet','지갑'],['ticket','표'],['money','돈'],['market','시장'],
  ['store','가게'],['hospital','병원'],['library','도서관'],['restaurant','식당'],['station','역'],
  ['subject','과목'],['science','과학'],['history','역사'],['English','영어'],['math','수학'],
  ['homework','숙제'],['question','질문'],['answer','대답, 답'],['lesson','수업'],['classroom','교실'],
  ['library','도서관'],['dictionary','사전'],['notebook','공책'],['pencil','연필'],['eraser','지우개'],
  ['ruler','자'],['practice','연습'],['mistake','실수'],['example','예시'],['student','학생'],
  ['happy','행복한'],['excited','신이 난'],['nervous','긴장한'],['angry','화난'],['worried','걱정하는'],
  ['surprised','놀란'],['tired','피곤한'],['hungry','배고픈'],['thirsty','목마른'],['bored','지루한'],
  ['friendly','친절한'],['honest','정직한'],['brave','용감한'],['clever','영리한'],['quiet','조용한'],
  ['kind','상냥한'],['funny','재미있는'],['careful','조심하는'],['lazy','게으른'],['important','중요한'],
  ['forest','숲'],['mountain','산'],['river','강'],['ocean','대양, 바다'],['island','섬'],
  ['desert','사막'],['weather','날씨'],['season','계절'],['spring','봄'],['summer','여름'],
  ['autumn','가을'],['winter','겨울'],['animal','동물'],['elephant','코끼리'],['giraffe','기린'],
  ['rabbit','토끼'],['turtle','거북이'],['dolphin','돌고래'],['butterfly','나비'],['penguin','펭귄'],
  ['arrive','도착하다'],['borrow','빌리다'],['choose','선택하다'],['decide','결정하다'],['forget','잊다'],
  ['remember','기억하다'],['explain','설명하다'],['invite','초대하다'],['promise','약속하다'],['believe','믿다'],
  ['different','다른'],['difficult','어려운'],['easy','쉬운'],['famous','유명한'],['beautiful','아름다운'],
  ['dangerous','위험한'],['healthy','건강한'],['special','특별한'],['useful','유용한'],['wonderful','훌륭한, 멋진']
];

// 초4 ~ 중1 수준 핵심 문법 10문제
export const GRAMMAR_QUESTIONS = [
  { q: 'She ___ to school every day.', choices: ['go', 'goes', 'going', 'went'], a: 1 },
  { q: 'I ___ soccer yesterday.', choices: ['play', 'plays', 'played', 'playing'], a: 2 },
  { q: 'They ___ watching TV now.', choices: ['am', 'is', 'are', 'be'], a: 2 },
  { q: 'There ___ two apples on the desk.', choices: ['is', 'am', 'are', 'be'], a: 2 },
  { q: 'He ___ not like cold milk.', choices: ['do', 'does', 'is', 'are'], a: 1 },
  { q: 'We ___ to the beach last summer.', choices: ['go', 'goes', 'went', 'will go'], a: 2 },
  { q: 'Can you ___ me with my homework?', choices: ['help', 'helps', 'helped', 'helping'], a: 0 },
  { q: 'This bag is ___ than that one.', choices: ['big', 'bigger', 'biggest', 'more big'], a: 1 },
  { q: 'My sister is good ___ English.', choices: ['in', 'on', 'at', 'to'], a: 2 },
  { q: 'Look! The bird is ___ in the sky.', choices: ['fly', 'flies', 'flew', 'flying'], a: 3 }
];

export const GRAMMAR_NOTES = [
  '1. be동사: I am / You, We, They are / He, She, It is',
  '2. 일반동사 3인칭 단수(he/she/it): 동사 뒤에 -s/-es (goes)',
  '3. 과거형(yesterday, last): 규칙(-ed: played) / 불규칙(go → went)',
  '4. 현재진행형(now, Look!): be동사 + 동사원형-ing',
  '5. There is + 단수명사 / There are + 복수명사',
  '6. 부정문(he/she): does not(doesn\'t) + 동사원형',
  '7. 조동사(can, will): 뒤에 항상 동사원형',
  '8. 비교급: 짧은 형용사 + -er + than (bigger than)',
  '9. be good at + 명사/~ing: ~을 잘하다',
  '10. 전치사: on the desk(위), in the sky(안), at school(장소)'
];