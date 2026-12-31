// Le point du mois en néerlandais : cinq versions équivalentes (mêmes 12 points de grammaire, dans le même ordre), jamais montrées ailleurs.
const lire = s => s.trim().split("\n").map(l => l.split("|"));
// phrase à trous | bonne réponse | deux erreurs classiques
export const PHRASES = [`Mijn buurman ___ op een school.|werkt|werk|werken
___ je hier in de buurt?|Woon|Woont|Wonen
Ik heb ___ paraplu bij me.|geen|niet|niet een
We hebben zondag een goede film ___.|gezien|gezienen|gezied
Deze tas is ___ dan die andere.|zwaarder|meer zwaar|zwaarst
Mijn zus ___ naar Italië gegaan.|is|heeft|wordt
Vandaag ___ vroeg naar bed.|ga ik|ik ga|gaat ik
Je ___ nu niet te kiezen, dat kan later.|hoeft|moet|mag
Hoe laat sta je morgen ___?|op|aan|uit
Hij eet niet, omdat ___.|hij geen honger heeft|hij heeft geen honger|heeft hij geen honger
Als ik kon, ___ ik elke dag tot tien uur slapen.|zou|zal|wil
Ik ga naar de markt ___ groenten te kopen.|om|voor|te`,
`Haar dochter ___ drie talen.|spreekt|spreek|spreken
___ je deze zanger?|Ken|Kent|Kennen
Wij eten ___ varkensvlees.|geen|niet|niet een
Ik ben mijn afspraak helemaal ___.|vergeten|vergeet|gevergeten
Jouw kamer is ___ dan de mijne.|groter|meer groot|grootst
De bus ___ al vertrokken.|is|heeft|heb
Dit weekend ___ mijn oom.|bezoeken we|we bezoeken|bezoekt we
Hier ___ je niet zwemmen, het is verboden.|mag|hoeft|moet
De trein uit Brussel komt om acht uur ___.|aan|op|uit
Ik denk dat ___.|ze gelijk heeft|ze heeft gelijk|heeft ze gelijk
Als ze dichterbij woonde, ___ we haar vaker zien.|zouden|zullen|willen
Hij probeert elke dag twintig bladzijden ___.|te lezen|lezen|om lezen`,
`Deze bus ___ bij elke halte.|stopt|stop|stoppen
___ hij gitaar?|Speelt|Speel|Spelen
We hadden ___ geld voor een taxi.|geen|niet|niets
Mijn vader heeft me dit horloge ___.|gegeven|gegeeft|gaf
Vandaag is het ___ dan gisteren.|warmer|meer warm|warmst
De kinderen ___ in het park gebleven.|zijn|hebben|worden
Om zes uur ___ naar huis.|gaan we|we gaan|gaat we
Je ___ geen das te dragen op het werk.|hoeft|mag|moet
Doe de deur achter je ___!|dicht|af|mee
Ik weet niet waarom ___.|hij zo boos is|hij is zo boos|is hij zo boos
Als je een miljoen had, wat ___ je dan doen?|zou|zal|bent
Ik hoop je snel weer ___.|te zien|zien|om zien`,
`Het museum ___ om vijf uur.|sluit|sluiten|sluitt
___ je broer het al?|Weet|Weten|Weett
Dat is ___ goed idee.|geen|niet|niet een
Ze hebben vorige maand een auto ___.|gekocht|gekoopt|kochten
Haar nieuwe werk is ___ dan het oude.|beter|goeder|meer goed
Het glas ___ op de grond gevallen.|is|heeft|wordt
Na het eten ___ altijd de afwas.|doet hij|hij doet|doe hij
Je ___ in dit gebouw niet roken.|mag|hoeft|moet
Wie doet er het licht ___?|uit|op|mee
Bel me als ___.|je klaar bent|je bent klaar|ben je klaar
In jouw plaats ___ ik ja zeggen.|zou|zal|heb
Vergeet niet je jas mee ___.|te nemen|nemen|om nemen`,
`Mijn moeder ___ elke zondag een taart.|bakt|bak|bakken
___ het hier vaak?|Regent|Regen|Regenen
Zij draagt ___ bril meer.|geen|niet|niet een
Hij heeft de verkeerde trein ___.|genomen|genemen|nam
Deze oefening is ___ dan de vorige.|makkelijker|meer makkelijk|makkelijkst
Wij ___ gisteren laat thuisgekomen.|zijn|hebben|worden
Volgende maand ___ verhuizen.|gaan we|we gaan|gaat we
Morgen is het feest, dus je ___ niet te werken.|hoeft|mag|moet
Neem je je zus ook ___?|mee|op|af
Ze lacht, omdat ___.|de film grappig is|de film is grappig|is de film grappig
Als hij de waarheid wist, ___ hij kwaad zijn.|zou|zal|is
Het is te koud om buiten ___.|te zitten|zitten|voor zitten`].map(lire);
// phrase entendue | bonne traduction | trois pièges
export const ECOUTE = [`Ik ben er over twintig minuten.|Je serai là dans vingt minutes.|Je serai là dans douze minutes.|Je suis là depuis vingt minutes.|J'y étais il y a vingt minutes.
Vroeger werkte ze samen met mijn broer.|Avant, elle travaillait avec mon frère.|Elle travaille avec mon frère.|Elle veut travailler avec mon frère.|Elle travaillera bientôt avec mon frère.
Je hoefde niets mee te brengen.|Tu n'étais pas obligé d'apporter quelque chose.|Tu n'as rien apporté.|Tu n'as pas le droit d'apporter quelque chose.|Tu aurais dû apporter quelque chose.
Ik kan mijn handschoenen nergens vinden.|Je ne trouve mes gants nulle part.|Je n'ai jamais eu de gants.|J'ai trouvé mes gants quelque part.|Je ne peux pas sortir sans mes gants.
Wil je dat ik rijd?|Tu veux que je conduise ?|Tu veux conduire ?|Tu veux que je t'accompagne à pied ?|Est-ce que tu sais conduire ?
De laatste bus vertrekt om tien voor elf.|Le dernier bus part à onze heures moins dix.|Le dernier bus part à onze heures dix.|Le dernier bus part à dix heures.|Le bus de dix heures est le dernier.`,
`We hadden vanochtend geen brood meer.|On n'avait plus de pain ce matin.|On a acheté du pain ce matin.|On a mangé du pain ce matin.|On n'aime plus le pain le matin.
Hij zoekt al sinds mei een baan.|Il cherche du travail depuis mai.|Il a trouvé du travail en mai.|Il cherchera du travail en mai.|Il a quitté son travail en mai.
Kun je het geluid wat zachter zetten?|Tu peux baisser un peu le son ?|Tu peux l'éteindre ?|Tu peux monter le son ?|Tu peux parler plus fort ?
Ik blijf vanavond liever thuis.|Je préfère rester à la maison ce soir.|Je suis resté à la maison hier soir.|Je dois rester à la maison ce soir.|J'ai failli rester à la maison ce soir.
Hoelang wacht je al?|Tu attends depuis combien de temps ?|Tu vas attendre combien de temps ?|Pourquoi tu attends ?|C'est quelle longueur ?
Ze is het vast vergeten.|Elle a sûrement oublié.|Elle doit oublier.|Elle ne doit pas oublier.|Elle a failli oublier.`,
`De vergadering begint om kwart voor negen.|La réunion commence à neuf heures moins le quart.|La réunion commence à neuf heures et quart.|La réunion finit à neuf heures moins le quart.|La réunion commence à quatre heures neuf.
Wat zou jij doen als je mij was?|Qu'est-ce que tu ferais à ma place ?|Qu'est-ce que tu as fait pour moi ?|Qu'est-ce que tu veux de moi ?|Où étais-tu sans moi ?
Ze hebben nog steeds niet geantwoord.|Ils n'ont toujours pas répondu.|Ils ont enfin répondu.|Ils ne répondent jamais.|Ils répondent encore.
Ik had bijna mijn vlucht gemist.|J'ai failli rater mon vol.|J'ai raté mon vol.|Mon vol est presque arrivé.|J'ai presque réservé mon vol.
Je kunt beter een paraplu meenemen.|Tu ferais mieux de prendre un parapluie.|Tu as pris un meilleur parapluie.|Tu peux acheter un parapluie.|Tu as oublié ton parapluie.
Hij belt me bijna nooit.|Il ne m'appelle presque jamais.|Il m'appelle très souvent.|Il a du mal à m'appeler.|Il ne m'a jamais appelé.`,
`Ik deed er dertig minuten over om hier te komen.|J'ai mis trente minutes pour venir.|J'ai mis treize minutes pour venir.|Je suis ici depuis trente minutes.|Il reste trente minutes de route.
Hij zei dat hij niet kon komen.|Il a dit qu'il ne pouvait pas venir.|Il a dit qu'il allait venir.|Il n'a rien dit.|Il a dit qu'il était déjà venu.
Er ligt niets meer in de koelkast.|Il ne reste rien dans le frigo.|Le frigo est à gauche.|Il a tout laissé dans le frigo.|Il y a quelque chose dans le frigo.
Laat het me weten als je van gedachten verandert.|Dis-moi si tu changes d'avis.|Laisse-moi changer d'avis.|Je sais que tu as changé d'avis.|Pense à autre chose.
Ik wou dat ik langer kon blijven.|J'aimerais pouvoir rester plus longtemps.|Je peux rester plus longtemps.|Je suis resté plus longtemps.|J'espère que tu resteras plus longtemps.
Ze stonden op het punt om te vertrekken.|Ils étaient sur le point de partir.|Ils sont partis.|Ils parlaient de partir.|Ils ne voulaient pas partir.`,
`Ik had naar je moeten luisteren.|J'aurais dû t'écouter.|Je devrais t'écouter.|Tu aurais dû m'écouter.|Je t'ai écouté.
Ze raakt gewend aan de kou.|Elle s'habitue au froid.|Elle a pris froid.|Elle n'a jamais froid.|Elle déteste le froid.
We spreken af om half acht.|On se retrouve à sept heures et demie.|On se retrouve à huit heures et demie.|On se retrouve à huit heures.|On s'est retrouvés à sept heures.
Ik heb geen zin om uit te gaan.|Je n'ai pas envie de sortir.|Je ne peux pas sortir.|Je n'aime pas sortir.|Je ne suis pas sorti.
Misschien gaat het vanmiddag regenen.|Il va peut-être pleuvoir cet après-midi.|Il va sûrement pleuvoir cet après-midi.|Il a plu cet après-midi.|Il pleut tous les après-midi.
Aan wie heb je het gegeven?|À qui tu l'as donné ?|Qui te l'a donné ?|Pourquoi tu l'as donné ?|Qui va te le donner ?`].map(lire);
export function mesurer(texte, secondes) {
  const m = String(texte).toLowerCase().normalize("NFC").replace(/[^a-zà-ÿ' ]/g, " ").split(/\s+/).filter(x => /[a-zà-ÿ]/.test(x) && !/^(uh|um|euh|eh|ehm|hmm)$/.test(x));
  return { mots: m.length, diff: new Set(m).size, min: Math.round(m.length / Math.max(10, secondes) * 60) };
}
