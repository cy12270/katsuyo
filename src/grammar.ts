export const levels = ['N5','N4','N3','N2','N1'] as const;
export type Level = typeof levels[number];
type Entry = [formation: string, meaning: string, example: string, translation: string];

// Brackets mark the expression being tested in context.
const catalog: Record<Level, Entry[]> = {
  N5: [
    ['Noun + は','Introduce a topic','私[は]学生です。','I am a student.'],
    ['Noun + が','Identify the subject','誰[が]来ましたか。','Who came?'],
    ['Noun + を','Mark the direct object','水[を]飲みます。','I drink water.'],
    ['Place + で','Mark where an action happens','図書館[で]読みます。','I read at the library.'],
    ['Time + に','Specify when something happens','七時[に]起きます。','I get up at seven.'],
    ['Noun + の + noun','Show possession','これが姉[の]車です。','This is my sister’s car.'],
    ['Noun + も','Include another similar case','弟[も]行きます。','My brother is going too.'],
    ['Person + と','Name a companion','友達[と]泳ぎます。','I swim with a friend.'],
    ['Place + に + いる','Say a living creature is present','庭に猫が[います]。','There is a cat in the garden.'],
    ['Place + に + ある','Say an object exists','机に本が[あります]。','There is a book on the desk.'],
    ['Verb stem + たい','Express a personal wish','海を見[たい]です。','I want to see the sea.'],
    ['て-form + ください','Make a polite request','ここに座っ[てください]。','Please sit here.'],
    ['Verb stem + ましょう','Propose doing something together','一緒に帰り[ましょう]。','Let’s go home together.'],
    ['い-adjective without い + くない','Negate a quality','この本は高[くない]です。','This book isn’t expensive.'],
    ['な-adjective + な + noun','Describe a noun directly','静か[な]町です。','It is a quiet town.'],
    ['Clause + から','Give a reason','寒い[から]窓を閉めます。','I’ll close the window because it’s cold.'],
  ],
  N4: [
    ['た-form + ことがある','Describe past experience','富士山に登っ[たことがある]。','I’ve climbed Mount Fuji before.'],
    ['て-form + みる','Try an action to see the result','この靴を履い[てみます]。','I’ll try these shoes on.'],
    ['て-form + おく','Do something in preparation','切符を買っ[ておく]。','I’ll buy tickets in advance.'],
    ['て-form + しまう','Express regret over a completed action','鍵をなくし[てしまった]。','Unfortunately I lost my key.'],
    ['て-form + もいい','Give permission','ここで写真を撮っ[てもいい]です。','You may take photos here.'],
    ['て-form + はいけない','Prohibit an action','ここで泳い[ではいけません]。','You mustn’t swim here.'],
    ['Verb stem + ながら','Perform two actions at once','音楽を聞き[ながら]歩く。','I walk while listening to music.'],
    ['た-form + ら','Set a condition','雨が降っ[たら]家にいます。','If it rains I’ll stay home.'],
    ['た-form + ほうがいい','Offer advice','早く寝[たほうがいい]。','You should go to bed early.'],
    ['Verb without ない + なければならない','State an obligation','もう帰ら[なければならない]。','I have to go home now.'],
    ['Plain clause + かもしれない','Suggest a possibility','明日は雪が降る[かもしれない]。','It might snow tomorrow.'],
    ['Verb stem + そうだ','Infer an imminent event from appearances','雨が降り[そうだ]。','It looks about to rain.'],
    ['Dictionary form + つもりだ','State an intention','来年留学する[つもりだ]。','I intend to study abroad next year.'],
    ['Passive verb れる／られる','Describe receiving an action','先生に褒め[られた]。','I was praised by my teacher.'],
    ['Causative verb せる／させる','Make or let someone act','母は弟に野菜を食べ[させた]。','Mom made my brother eat vegetables.'],
    ['Potential verb + ようになる','Describe a newly acquired ability','漢字が読める[ようになった]。','I can read kanji now.'],
  ],
  N3: [
    ['Dictionary form + ことにする','Make a personal decision','毎朝走る[ことにした]。','I decided to run every morning.'],
    ['Dictionary form + ことになる','Report an arrangement decided externally','来月転勤する[ことになった]。','It’s been arranged that I transfer next month.'],
    ['Verb + ようにする','Make a conscious effort','毎日歩く[ようにしている]。','I make a point of walking every day.'],
    ['た-form + ばかり','Present an event as recent','日本に着い[たばかり]だ。','I just arrived in Japan.'],
    ['Dictionary form + ところだ','Be about to start','今出かける[ところだ]。','I’m just about to go out.'],
    ['Plain clause + わけではない','Reject a blanket conclusion','甘い物が全部嫌いな[わけではない]。','I don’t dislike all sweets.'],
    ['Plain verb + はずだ','Express a reasoned expectation','電車はもう着いた[はずだ]。','The train should have arrived by now.'],
    ['Noun + によって','Indicate a factor that causes variation','国[によって]習慣が違う。','Customs vary by country.'],
    ['Noun + に対して','Identify the target of an attitude','客[に対して]丁寧だ。','They are polite toward customers.'],
    ['Noun + にとって','Specify whose perspective matters','私[にとって]家族が一番大切だ。','For me family matters most.'],
    ['Clause + おかげで','Credit a helpful cause','手伝ってくれた[おかげで]間に合った。','Thanks to your help I made it in time.'],
    ['Clause + せいで','Blame an adverse cause','寝坊した[せいで]遅れた。','I was late because I overslept.'],
    ['Verb + うちに','Act before a state changes','忘れない[うちに]書こう。','Let’s write it down before we forget.'],
    ['Dictionary form + たびに','Indicate every occurrence','この曲を聞く[たびに]泣く。','I cry every time I hear this song.'],
    ['ば-form + dictionary form + ほど','Link two increasing degrees','読め[ば読むほど]面白い。','The more I read the more interesting it gets.'],
    ['Noun + だけでなく','Add a second item for emphasis','英語[だけでなく]中国語も話す。','She speaks Chinese as well as English.'],
  ],
  N2: [
    ['Plain verb + に違いない','Express strong conviction','彼は道に迷った[に違いない]。','He must have lost his way.'],
    ['Plain verb + とは限らない','Deny that a rule always holds','高ければ長持ちする[とは限らない]。','Expensive things don’t always last.'],
    ['Dictionary form + わけにはいかない','Rule out an action for social or moral reasons','約束したから休む[わけにはいかない]。','I promised so I can’t take the day off.'],
    ['Negative stem + ざるを得ない','Have no choice but to act','計画を変え[ざるを得ない]。','We have no choice but to change the plan.'],
    ['Verb stem + かねない','Warn of a possible bad outcome','事故が起き[かねない]。','An accident could occur.'],
    ['Verb stem + かねる','Politely decline as unable to comply','その質問には答え[かねます]。','I’m afraid I can’t answer that question.'],
    ['Noun + を問わず','Disregard a distinction','年齢[を問わず]参加できます。','Anyone can join regardless of age.'],
    ['Noun + に応じて','Adapt to a need or condition','予算[に応じて]選ぶ。','Choose according to your budget.'],
    ['Noun + に基づいて','Specify the basis for a judgment','事実[に基づいて]判断する。','Judge on the basis of facts.'],
    ['Noun + を通じて','Identify an intermediary','友人[を通じて]知り合った。','We met through a friend.'],
    ['Dictionary form + につれて','Describe a gradual parallel change','年を取る[につれて]好みが変わった。','My tastes changed as I grew older.'],
    ['Dictionary form + 一方だ','Describe a continuing one-way trend','物価は上がる[一方だ]。','Prices just keep rising.'],
    ['た-form + とたんに','Mark a sudden event immediately afterward','外に出[たとたんに]雨が降り出した。','The moment I stepped outside it began to rain.'],
    ['Verb stem + 次第','Promise action as soon as something happens','着き[次第]連絡します。','I’ll contact you as soon as I arrive.'],
    ['Clause + ものの','Concede a fact before an unexpected contrast','買った[ものの]使っていない。','Although I bought it I haven’t used it.'],
    ['Noun + に加えて','Add a further factor','雨[に加えて]風も強い。','On top of the rain there are strong winds.'],
  ],
  N1: [
    ['Noun + を余儀なくされる','Be forced into a situation by circumstances','住民は避難[を余儀なくされた]。','Residents were forced to evacuate.'],
    ['Noun + をもって','Mark a formal endpoint','本日[をもって]閉店します。','We close for good as of today.'],
    ['Noun + を皮切りに','Mark the first in a series','東京[を皮切りに]全国を回る。','The national tour starts in Tokyo.'],
    ['Noun + に至るまで','Extend a range to an extreme detail','細部[に至るまで]確認した。','We checked everything down to the smallest detail.'],
    ['Noun + ならでは','Praise a distinctive feature','地元[ならでは]の味だ。','It’s a flavor unique to this area.'],
    ['Noun + なしには','Identify an indispensable condition','協力[なしには]成功できない。','We cannot succeed without cooperation.'],
    ['Noun + とあって','Explain a reaction to special circumstances','連休[とあって]駅は混んでいた。','The station was crowded because it was a long weekend.'],
    ['Noun + といえども','Include even an exceptional case','専門家[といえども]間違う。','Even experts make mistakes.'],
    ['Noun + はおろか','Dismiss the harder case when even the easier one fails','漢字[はおろか]かなも読めない。','I can’t even read kana let alone kanji.'],
    ['Noun + をよそに','Act in disregard of others’ concerns','親の心配[をよそに]旅に出た。','Ignoring my parents’ worries I set off.'],
    ['Noun + をものともせず','Remain undeterred by an obstacle','強風[をものともせず]進んだ。','They pressed on undeterred by strong winds.'],
    ['Verb stem + つつある','Describe a change currently underway','森が消え[つつある]。','The forest is gradually disappearing.'],
    ['Dictionary form + や否や','Describe two events almost simultaneous in a narrative','ベルが鳴る[や否や]走り出した。','The instant the bell rang he took off running.'],
    ['Dictionary form + までもない','Dismiss an action as unnecessary','言う[までもない]。','It goes without saying.'],
    ['Dictionary form + に足る','Judge something worthy of an action','信頼する[に足る]人物だ。','She is a person worthy of trust.'],
    ['Verb stem + ようがない','Express lack of any means to act','住所が分からず連絡の取り[ようがない]。','Without an address I have no way to get in touch.'],
  ],
};

export const topics = levels.flatMap(level =>
  catalog[level].map(([formation, meaning, example, translation]) => {
    const [before, focus, after] = example.split(/[\[\]]/);
    return { level, formation, meaning, before, focus, after, translation };
  })
);
export type Topic = typeof topics[number];

export function shuffle<T>(items: readonly T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function grammarQuiz(selection: Topic[]) {
  return shuffle(selection).slice(0, 10).map(topic => {
    const others = topics.filter(t => t.level === topic.level && t.meaning !== topic.meaning);
    const choices = shuffle([topic, ...shuffle(others).slice(0, 3)]);
    return { topic, choices };
  });
}
