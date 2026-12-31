// Néerlandais : test de niveau, écoute, faux amis, oral, sujets. Mêmes formats que l'anglais dans index.html.
// Chaque phrase d'ici et de bilans-nl.js est absente des mots et de la grammaire (vérifié par essai.mjs) : sinon le test mesurerait la mémoire des questions.
export const BANDES = [
  "vroeg:tôt broer:frère zomer:été droom:rêve straat:rue genoeg:assez vriend:ami zwaar:lourd",
  "keuken:cuisine goedkoop:pas_cher bewijs:preuve stelen:voler dak:toit zwanger:enceinte lenen:emprunter leugen:mensonge",
  "knie:genou jagen:chasser jaloers:jaloux spiegel:miroir kussen:coussin deken:couverture mes:couteau nek:nuque",
  "wiel:roue dun:mince tong:langue touw:corde zweten:transpirer schaduw:ombre slikken:avaler hoed:chapeau",
  "fluisteren:chuchoter zeep:savon pols:poignet vlek:tache hamer:marteau onkruid:mauvaise_herbe krabben:gratter leunen:s'appuyer"
].map(b => b.split(" ").map(x => x.split(":").map(y => y.replaceAll("_", " "))));
export const FAUX_MOTS = "krommig sloever brontel vlakster doffelijk strimpen gewolm knaspel trunde smeik bovelen plorrig wrensel hamperig snuider".split(" ");
export const PHRASES = [
  ["Mijn zus ___ al jaren in Gent.", "woont", "woon", "wonen"], ["___ je vaak thee?", "Drink", "Drinkt", "Drinken"],
  ["Volgend jaar ___ naar Canada.", "ga ik", "ik ga", "gaat ik"], ["Ik heb gisteren hard ___.", "gewerkt", "werkte", "gewerken"],
  ["Deze fiets is ___ dan de mijne.", "sneller", "meer snel", "snelst"], ["Ze komt niet, omdat ___.", "ze ziek is", "ze is ziek", "is ze ziek"],
  ["Het is gratis, je ___ niet te betalen.", "hoeft", "moet", "mag"], ["Als ik rijk was, ___ ik een boot kopen.", "zou", "zal", "wil"],
  ["Dit huis ___ in 1920 gebouwd.", "werd", "heeft", "had"], ["Hij deed alsof hij me niet ___.", "gezien had", "zag had", "had zien"]
];
export const ECOUTE = [
  ["De winkel sluit om half zeven.", "Le magasin ferme à six heures et demie.", "Le magasin ferme à sept heures et demie.", "Le magasin ouvre à six heures et demie."],
  ["Ik wilde je bellen, maar mijn telefoon was leeg.", "Je voulais t'appeler, mais je n'avais plus de batterie.", "Je t'ai appelé, mais tu ne répondais pas.", "Je vais t'appeler dès que j'ai mon téléphone."],
  ["Hij had het me eerder moeten vertellen.", "Il aurait dû me le dire plus tôt.", "Il me l'a dit plus tôt.", "Il devra me le dire bientôt."],
  ["Uiteindelijk heeft ze het aanbod afgeslagen.", "Elle a fini par refuser l'offre.", "Elle a fini par accepter l'offre.", "Elle a retrouvé l'offre qu'elle cherchait."]
];
export const AMIS = `hier|ici|hier|gisteren
de mond|la bouche|le monde|de wereld
de lente|le printemps|lente|langzaam
de kok|le cuisinier|le coq|de haan
en|et|en|in
raar|bizarre|rare|zeldzaam
het magazijn|l'entrepôt|le magasin|de winkel
de trap|l'escalier|la trappe|het luik
de file|l'embouteillage|la file d'attente|de rij
de rok|la jupe|le rock|de rockmuziek
dom|bête|le dôme|de koepel
het kapsel|la coiffure|la capsule|de capsule
de baas|le patron|la base|de basis
de mais|le maïs|mais|maar
de bon|le ticket de caisse|bon|goed
het patroon|le motif, le modèle|le patron|de baas
de bougie|la bougie de voiture|la bougie (qui éclaire)|de kaars
de vent|le type, le gars|le vent|de wind
het lid|le membre|le lit|het bed
de regel|la règle, la ligne|la règle (pour mesurer)|de liniaal
het glas|le verre|la glace (à manger)|het ijs
proper|propre, net|propre (à soi)|eigen
de ramp|la catastrophe|la rampe|de leuning
het lot|le sort, le billet de loterie|le lot (gagné)|de prijs
net|juste, à l'instant|net (clair)|scherp
de la|le tiroir|la|de, het
solliciteren|postuler|solliciter (quelqu'un)|vragen
de tas|le sac|la tasse (sauf en Flandre)|het kopje`.split("\n").map(l => l.split("|"));
export const ORAL = [
  ["J'habite à Gand avec mon frère.", "Ik woon met mijn broer in Gent.", ["ik woon|woon ik", "met mijn broer", "gent"]],
  ["Qu'est-ce que tu fais demain ?", "Wat doe je morgen?", ["wat", "doe je|ga je doen|ga je morgen doen", "morgen"]],
  ["Je suis allé au magasin hier.", "Ik ben gisteren naar de winkel gegaan.", ["ik ben|ben ik|ik ging|ging ik|ik was|was ik", "gisteren", "winkel|supermarkt", "gegaan|geweest|ging|was"]],
  ["C'est plus cher que je ne pensais.", "Het is duurder dan ik dacht.", ["duurder", "dan ik|dan verwacht|dan gedacht"]],
  ["Je travaille ici depuis trois ans.", "Ik werk hier al drie jaar.", ["ik werk|werk ik", "hier", "al drie jaar|sinds drie jaar|nu drie jaar"]],
  ["Je reste à la maison parce que je suis malade.", "Ik blijf thuis omdat ik ziek ben.", ["ik blijf|blijf ik", "thuis", "omdat ik ziek ben|want ik ben ziek"]],
  ["Si j'avais le temps, je voyagerais plus.", "Als ik tijd had, zou ik meer reizen.", ["als ik", "tijd", "zou ik|ik zou|reisde ik|ik reisde", "reizen|reisde|op reis"]],
  ["Tu aurais dû me le dire plus tôt.", "Je had het me eerder moeten zeggen.", ["je had|had je", "eerder|vroeger", "moeten zeggen|moeten vertellen|moeten laten weten"]],
  ["Quoi qu'il arrive, je tiendrai ma promesse.", "Wat er ook gebeurt, ik hou me aan mijn belofte.", ["wat er ook|hoe dan ook", "belofte|woord"]],
  ["Plus j'y pense, moins j'ai envie d'y aller.", "Hoe meer ik erover nadenk, hoe minder zin ik heb om te gaan.", ["hoe meer ik|hoe langer ik", "hoe minder|des te minder"]]
];
export const SUJETS = [["Au café", "a friendly barista in a café in Utrecht; I am a customer"], ["Chez le boulanger", "a baker in a small Dutch bakery; I want to buy bread"], ["Entretien d'embauche", "a recruiter interviewing me for a job"], ["À la gare", "a railway employee helping me find my train"], ["Entre amis", "a friend chatting about the weekend, football and life"]];
