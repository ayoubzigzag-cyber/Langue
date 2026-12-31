// Le point du mois : cinq versions équivalentes (mêmes 12 points de grammaire, dans le même ordre), jamais montrées ailleurs.
// Refaire toujours le même test mesurerait la mémoire des questions, pas l'anglais.
const lire = s => s.trim().split("\n").map(l => l.split("|"));
// phrase à trous | bonne réponse | deux erreurs classiques
export const PHRASES = [`My brother ___ in a hospital.|works|work|working
___ you live near here?|Do|Are|Does
I ___ see her at the party last night.|didn't|don't|wasn't
We ___ a great movie last week.|saw|seen|see
This bag is ___ than the other one.|heavier|more heavy|heaviest
I've had this phone ___ two years.|for|since|from
Look at the sky, it's ___ rain.|going to|go to|will
You ___ pay now, you can pay later.|don't have to|mustn't|haven't to
Where ___ last weekend?|did you go|you went|did you went
I ___ sushi before. It's my first time.|have never eaten|never have eat|didn't never eat
If I had more time, I ___ learn to cook.|would|will|had
She enjoys ___ in the morning.|running|to run|run`,
`My sister ___ three languages.|speaks|speak|speaking
___ your parents like the house?|Do|Are|Does
He ___ call me yesterday.|didn't|doesn't|wasn't
I ___ my keys on the bus yesterday.|left|leaved|leave
Your room is ___ than mine.|bigger|more big|biggest
She has lived here ___ 2015.|since|for|from
We ___ visit my uncle next Sunday.|are going to|go to|going
I ___ work late last night.|had to|must|have to
What time ___ this morning?|did you get up|you got up|did you got up
___ you ever been to Canada?|Have|Did|Are
If she ___ closer, we would see her more.|lived|lives|would live
He decided ___ a new job.|to find|finding|find`,
`This train ___ at every station.|stops|stop|stopping
___ he play the guitar?|Does|Do|Is
We ___ have enough money for a taxi.|didn't|weren't|not
My father ___ me this watch.|gave|gived|given
Today is ___ than yesterday.|hotter|more hot|hottest
He's been asleep ___ ten hours.|for|since|from
Don't worry, I ___ tell him.|won't|don't will|am not
She ___ wear a uniform at work.|has to|have to|must to
Why ___ so early?|did they leave|they left|did they left
I ___ finished yet.|haven't|didn't|don't
What ___ you do if you won a million dollars?|would|will|did
I hope ___ you again soon.|to see|seeing|see`,
`The shop ___ at six.|closes|close|closing
___ your friends know about it?|Do|Are|Does
She ___ understand the question.|didn't|don't|wasn't
They ___ a new car last month.|bought|buyed|buy
Her new job is ___ than the old one.|better|more good|best
He has been sick ___ Monday.|since|for|from
What are you ___ do tonight?|going to|go to|will
You ___ smoke in here, it's forbidden.|mustn't|don't have to|haven't to
How ___ the hotel?|did you find|you found|did you found
She ___ just left.|has|is|did
If I ___ you, I would say yes.|were|am|would be
Do you mind ___ the window?|opening|to open|open`,
`My neighbor ___ his car every Sunday.|washes|wash|washing
___ it rain a lot here?|Does|Do|Is
I ___ hear the phone last night.|didn't|don't|wasn't
He ___ the wrong bus.|took|taked|taken
This exercise is ___ than the last one.|easier|more easy|easiest
I've known her ___ ten years.|for|since|from
They ___ get married in June.|are going to|go to|going
We ___ wait outside, it was full.|had to|must|have to
When ___ to work here?|did you start|you started|did you started
I ___ that man before.|have seen|am seen|have saw
If he knew the truth, he ___ be angry.|would|will|is
She stopped ___ last year.|smoking|to smoke|smoke`].map(lire);
// phrase entendue | bonne traduction | trois pièges
export const ECOUTE = [`I'll be there in twenty minutes.|Je serai là dans vingt minutes.|Je serai là dans douze minutes.|Je suis là depuis vingt minutes.|J'y étais il y a vingt minutes.
She used to work with my brother.|Avant, elle travaillait avec mon frère.|Elle travaille avec mon frère.|Elle veut travailler avec mon frère.|Elle s'est habituée à mon frère.
You didn't have to bring anything.|Tu n'étais pas obligé d'apporter quelque chose.|Tu n'as rien apporté.|Tu ne dois rien apporter.|Tu aurais dû apporter quelque chose.
I can't find my glasses anywhere.|Je ne trouve mes lunettes nulle part.|Je n'ai jamais eu de lunettes.|J'ai trouvé mes lunettes quelque part.|Je ne peux pas lire sans mes lunettes.
Do you want me to drive?|Tu veux que je conduise ?|Tu veux conduire ?|Tu veux que je t'accompagne à pied ?|Est-ce que tu sais conduire ?
The last bus leaves at ten to eleven.|Le dernier bus part à onze heures moins dix.|Le dernier bus part à dix heures onze.|Le dernier bus part à dix heures.|Le bus de dix heures est le dernier.`,
`We ran out of milk this morning.|On n'avait plus de lait ce matin.|On a couru acheter du lait ce matin.|On a renversé le lait ce matin.|On a acheté du lait ce matin.
He's been looking for a job since May.|Il cherche du travail depuis mai.|Il a trouvé du travail en mai.|Il cherchera du travail en mai.|Il a quitté son travail en mai.
Could you turn it down a little?|Tu peux baisser un peu le son ?|Tu peux l'éteindre ?|Tu peux tourner à droite ?|Tu peux refuser ?
I'd rather stay home tonight.|Je préférerais rester à la maison ce soir.|Je suis resté à la maison hier soir.|Je dois rester à la maison ce soir.|J'ai failli rester à la maison ce soir.
How long have you been waiting?|Tu attends depuis combien de temps ?|Tu vas attendre combien de temps ?|Pourquoi tu as attendu ?|C'est quelle longueur ?
She must have forgotten.|Elle a sûrement oublié.|Elle doit oublier.|Elle ne doit pas oublier.|Elle a failli oublier.`,
`The meeting starts at a quarter to nine.|La réunion commence à neuf heures moins le quart.|La réunion commence à neuf heures et quart.|La réunion finit à neuf heures moins le quart.|La réunion commence à quatre heures neuf.
What would you do if you were me?|Qu'est-ce que tu ferais à ma place ?|Qu'est-ce que tu as fait pour moi ?|Qu'est-ce que tu veux de moi ?|Où étais-tu sans moi ?
They still haven't answered.|Ils n'ont toujours pas répondu.|Ils ont enfin répondu.|Ils ne répondent jamais.|Ils répondent encore.
I almost missed my flight.|J'ai failli rater mon vol.|J'ai raté mon vol.|Mon vol me manque.|J'ai presque réservé mon vol.
You'd better take an umbrella.|Tu ferais mieux de prendre un parapluie.|Tu as pris un meilleur parapluie.|Tu prendrais bien un parapluie.|Tu préfères prendre un parapluie.
He hardly ever calls me.|Il ne m'appelle presque jamais.|Il m'appelle très souvent.|Il a du mal à m'appeler.|Il ne m'a jamais appelé.`,
`It took me thirty minutes to get here.|J'ai mis trente minutes pour venir.|J'ai mis treize minutes pour venir.|Je suis ici depuis trente minutes.|Il reste trente minutes de route.
He told me he couldn't make it.|Il m'a dit qu'il ne pouvait pas venir.|Il m'a dit qu'il ne savait pas le faire.|Il ne m'a rien dit.|Il m'a dit qu'il l'avait fait.
There's nothing left in the fridge.|Il ne reste rien dans le frigo.|Le frigo est à gauche.|Il a tout laissé dans le frigo.|Il y a quelque chose dans le frigo.
Let me know if you change your mind.|Dis-moi si tu changes d'avis.|Laisse-moi changer d'avis.|Je sais que tu as changé d'avis.|Fais attention à toi.
I wish I could stay longer.|J'aimerais pouvoir rester plus longtemps.|Je peux rester plus longtemps.|Je suis resté plus longtemps.|J'espère que tu resteras plus longtemps.
They were about to leave.|Ils étaient sur le point de partir.|Ils sont partis.|Ils parlaient de partir.|Ils voulaient partir.`,
`I should have listened to you.|J'aurais dû t'écouter.|Je devrais t'écouter.|Tu aurais dû m'écouter.|Je t'ai écouté.
She's getting used to the cold.|Elle s'habitue au froid.|Elle a pris froid.|Elle avait l'habitude du froid.|Elle déteste le froid.
We're meeting at half past seven.|On se retrouve à sept heures et demie.|On se retrouve à six heures et demie.|On se retrouve à sept heures.|On s'est retrouvés à sept heures et demie.
I don't feel like going out.|Je n'ai pas envie de sortir.|Je ne me sens pas bien dehors.|Je n'aime pas sortir.|Je ne suis pas sorti.
It might rain this afternoon.|Il va peut-être pleuvoir cet après-midi.|Il va sûrement pleuvoir cet après-midi.|Il a plu cet après-midi.|Il pleut tous les après-midi.
Who did you give it to?|À qui tu l'as donné ?|Qui te l'a donné ?|Pourquoi tu l'as donné ?|Qui va te le donner ?`].map(lire);

// Parole libre : ce qu'on peut compter honnêtement sur une transcription
export function mesurer(texte, secondes) {
  const m = String(texte).toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(x => /[a-z]/.test(x) && !/^(uh|um|euh|hmm|er)$/.test(x));
  return { mots: m.length, diff: new Set(m).size, min: Math.round(m.length / Math.max(10, secondes) * 60) };
}
