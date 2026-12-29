/* Les phrases de Mon Cap */
const MOTS={
matin:["Un petit pas aujourd'hui, un kilomètre de plus vers l'Espagne.","Nouvelle page, tout est décoché : tu repars à zéro, sans regret pour hier.","Le tour du monde commence par la journée d'aujourd'hui.","Buenos días ! Ta journée t'attend.","Tu n'as pas besoin d'une journée parfaite, juste d'une journée où tu avances.","Pense à la toi de dans deux ans, qui prend son café en Espagne.","Commence par la chose la plus facile. Le reste suivra.","Respire, bois un peu d'eau, et on y va."],
priere:["Quelques minutes de calme, juste pour toi.","Pose tout un instant, c'est ton moment.","Il est encore temps.","Tu te sentiras plus légère après."],
espagnol:["10 minutes suffisent. ¡Vamos!","Poco a poco se va lejos : petit à petit, on va loin.","Ton futur travail en Espagne commence dans cette leçon.","Une leçon avec Sol, et tu es plus près de Madrid.","Hoy también : aujourd'hui aussi.","Chaque mot appris est un mot que tu n'auras plus à chercher là-bas."],
tache:["C'est le moment.","Vite fait, vite coché.","Quelques minutes et c'est derrière toi.","Encore un peu de route gagnée."],
relance:["Tu ne l'as pas encore coché. Il est encore temps.","Je te le rappelle, au cas où tu aurais oublié.","Même en petit, même en vite : ça compte.","Ton but est toujours là. On s'y remet ?"],
stage:["Pose ton téléphone et retourne à ton stage. Ton diplôme, c'est ton billet pour l'Espagne.","Ton PFE t'attend. 25 minutes sans téléphone, puis une vraie pause.","Mets ton téléphone loin de toi, dans un tiroir ou un sac.","Demande-toi : est-ce que ça m'aide pour mon stage ?","Ce que tu regardes sera encore là ce soir. Ton stage, lui, avance maintenant."],
bravo:["Dors bien, tu as bien avancé sur ta route.","Journée pleine ! Ton avion a pris de l'avance.","¡Muy bien! Demain, on continue.","Tu peux être fière de toi."],
coche:["Bien joué !","¡Muy bien!","Et voilà.","Encore un pas.","¡Eso es!","Continue comme ça.","Ça avance !"],
cap:["Ton but : faire le tour du monde. Tout ce que tu coches t'en rapproche.","Un jour, tu ouvriras ta fenêtre en Espagne. Tu construis ce jour maintenant.","Quien la sigue la consigue : celle qui persévère y arrive.","Tu n'es pas en retard. Tu es en route.","Les grands voyages sont faits de journées ordinaires bien remplies.","Si tu te demandes si ça sert à quelque chose : oui.","Un visa, un CV, un entretien : une étape après l'autre.","Paso a paso : pas à pas.","La discipline d'aujourd'hui, c'est la liberté de demain."],
oubli:["Ce n'est pas grave. Hier est fini, aujourd'hui compte.","Oublier une fois, ça arrive. On reprend maintenant.","Personne ne fait tout, tous les jours. On repart."]};
/* Un plan de PFE à adapter : [partie, petites étapes] */
const PLAN_PFE=[["Rapport : cadre du projet",["Présenter l'entreprise","Décrire le problème à résoudre","Décrire la solution choisie","Relire et envoyer pour correction"]],["Rapport : besoins",["Lister ce que l'application doit faire","Lister qui va l'utiliser","Faire le diagramme des cas d'utilisation","Relire et envoyer pour correction"]],["Rapport : conception",["Dessiner l'architecture","Faire les autres diagrammes","Décrire les données","Relire et envoyer pour correction"]],["Code",["Préparer le projet et les outils","Coder la première fonction","Coder les autres fonctions","Tester et corriger"]],["Rapport : réalisation",["Décrire les outils utilisés","Faire les captures d'écran","Raconter les tests","Relire et envoyer pour correction"]],["Fin du rapport",["Écrire l'introduction","Écrire la conclusion","Vérifier les sources","Corriger les fautes","Déposer le rapport"]],["Soutenance",["Faire les diapositives","Préparer la démonstration","Répéter à voix haute","Préparer les questions du jury"]]];
const HUMEURS=[["genial","Géniale"],["bien","Bien"],["moyen","Moyen"],["fatigue","Fatiguée"],["stress","Stressée"],["mal","Mal"]];
const REPONSES={
genial:["Quelle belle énergie !","Profites-en pour avancer sur la chose la plus importante de ta journée."],
bien:["Ça fait plaisir.","Une bonne journée pour prendre un peu d'avance sur ton voyage."],
moyen:["C'est normal d'avoir des jours comme ça.","Choisis une seule petite chose à faire. Souvent, l'envie vient après."],
fatigue:["Ton corps te demande du repos, écoute-le.","Garde l'essentiel aujourd'hui et couche-toi plus tôt ce soir."],
stress:["Je suis là. On va faire redescendre la pression, une chose à la fois.","Commence par respirer une minute, juste en dessous."],
mal:["Je suis désolée que ce soit dur aujourd'hui. Merci de me l'avoir dit.","Tu n'as rien à prouver aujourd'hui. Prends soin de toi d'abord."]};
/* [identifiant, titre, texte, pour quelles humeurs] */
const ASTUCES=[
["respire","Respirer une minute","Inspire 4 secondes, souffle 6 secondes. Souffler longtemps aide le corps à se calmer.",["stress","mal","fatigue","moyen"]],
["sens","Revenir ici, avec tes 5 sens","Nomme 5 choses que tu vois, 4 que tu peux toucher, 3 que tu entends, 2 que tu sens, 1 que tu goûtes.",["stress","mal"]],
["vide","Vider ta tête","Écris tout ce qui te pèse, sans faire de jolies phrases. Ce que tu écris ici reste dans ton téléphone.",["stress","mal","moyen"]],
["une","Une seule petite chose","Choisis la tâche la plus courte de ta liste et donne-lui 5 minutes. Tu as le droit de t'arrêter après.",["stress","moyen"]],
["marche","Bouger 10 minutes","Marche dehors, étire-toi ou danse sur une chanson que tu aimes. Laisse ton téléphone dans ta poche.",["mal","stress","moyen","fatigue"]],
["parle","Parler à quelqu'un","Envoie un message à une personne que tu aimes. Tu peux écrire seulement : « Tu as 5 minutes ? »",["mal","stress"]],
["foi","Un moment de calme","Une doua, un peu de dhikr, ou le silence quelques minutes, si ça te fait du bien.",["mal","stress","fatigue"]],
["repos","Une vraie pause","Ferme les yeux 15 minutes, sans écran. Mets un réveil pour rester tranquille.",["fatigue","mal"]],
["eau","Eau et repas","As-tu bu et mangé aujourd'hui ? Un ventre vide rend tout plus difficile.",["fatigue","mal","stress"]],
["ecran","Couper les réseaux","Une heure sans réseaux sociaux. Se comparer aux autres fatigue plus qu'on ne croit.",["mal","moyen","fatigue"]]];
if(typeof module!=="undefined")module.exports={MOTS,HUMEURS,REPONSES,ASTUCES};
