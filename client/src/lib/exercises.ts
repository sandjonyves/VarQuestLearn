export const exercises = [
  {
    id: 1,
    title: "Hello World",
    description: "Déclare une variable 'message' de type CHAINE, affecte-lui 'Bonjour' et affiche-la.",
    initialCode: `ALGORITHME Bonjour
VARIABLES
    message : CHAINE
DEBUT
    
FIN`,
    solutionCode: `ALGORITHME Bonjour
VARIABLES
    message : CHAINE
DEBUT
    message <- "Bonjour"
    AFFICHER(message)
FIN`,
    expectedOutput: ["Bonjour"]
  },
  {
    id: 2,
    title: "Addition Simple",
    description: "Déclare deux variables entières A et B. Affecte 5 à A et 10 à B. Affiche leur somme.",
    initialCode: `ALGORITHME Somme
VARIABLES
    A : ENTIER
    B : ENTIER
DEBUT
    
FIN`,
    solutionCode: `ALGORITHME Somme
VARIABLES
    A : ENTIER
    B : ENTIER
DEBUT
    A <- 5
    B <- 10
    AFFICHER(A + B)
FIN`,
    expectedOutput: ["15"]
  },
  {
    id: 3,
    title: "Majorité",
    description: "Vérifie si une personne est majeure (18 ans ou plus). Affiche 'Majeur' ou 'Mineur'.",
    initialCode: `ALGORITHME Age
VARIABLES
    age : ENTIER
DEBUT
    age <- 18
    
FIN`,
    solutionCode: `ALGORITHME Age
VARIABLES
    age : ENTIER
DEBUT
    age <- 18
    SI age >= 18 ALORS
        AFFICHER("Majeur")
    SINON
        AFFICHER("Mineur")
    FINSI
FIN`,
    expectedOutput: ["Majeur"]
  },
  {
    id: 4,
    title: "Compter jusqu'à 5",
    description: "Utilise une boucle POUR afficher les nombres de 1 à 5.",
    initialCode: `ALGORITHME Compteur
VARIABLES
    i : ENTIER
DEBUT
    
FIN`,
    solutionCode: `ALGORITHME Compteur
VARIABLES
    i : ENTIER
DEBUT
    POUR i <- 1 A 5 FAIRE
        AFFICHER(i)
    FINPOUR
FIN`,
    expectedOutput: ["1", "2", "3", "4", "5"]
  },
  {
    id: 5,
    title: "Double",
    description: "Calcule et affiche le double de 12.",
    initialCode: `ALGORITHME Double
VARIABLES
    x : ENTIER
DEBUT
    x <- 12
    
FIN`,
    solutionCode: `ALGORITHME Double
VARIABLES
    x : ENTIER
DEBUT
    x <- 12
    AFFICHER(x * 2)
FIN`,
    expectedOutput: ["24"]
  },
  {
    id: 6,
    title: "Soustraction",
    description: "Calcule 100 - 35 et affiche le résultat.",
    initialCode: `ALGORITHME Soustraction
VARIABLES
    res : ENTIER
DEBUT
    
FIN`,
    solutionCode: `ALGORITHME Soustraction
VARIABLES
    res : ENTIER
DEBUT
    res <- 100 - 35
    AFFICHER(res)
FIN`,
    expectedOutput: ["65"]
  },
  {
    id: 7,
    title: "Pair ou Impair",
    description: "Vérifie si 10 est pair (reste de la division par 2 est 0). Affiche 'Pair' sinon 'Impair'. Utilise MOD.",
    initialCode: `ALGORITHME Parite
VARIABLES
    nb : ENTIER
DEBUT
    nb <- 10
    
FIN`,
    solutionCode: `ALGORITHME Parite
VARIABLES
    nb : ENTIER
DEBUT
    nb <- 10
    SI nb MOD 2 = 0 ALORS
        AFFICHER("Pair")
    SINON
        AFFICHER("Impair")
    FINSI
FIN`,
    expectedOutput: ["Pair"]
  },
  {
    id: 8,
    title: "Table de 3",
    description: "Affiche la table de multiplication de 3 (de 3*1 à 3*10).",
    initialCode: `ALGORITHME Table3
VARIABLES
    i : ENTIER
DEBUT
    
FIN`,
    solutionCode: `ALGORITHME Table3
VARIABLES
    i : ENTIER
DEBUT
    POUR i <- 1 A 10 FAIRE
        AFFICHER(i * 3)
    FINPOUR
FIN`,
    expectedOutput: ["3", "6", "9", "12", "15", "18", "21", "24", "27", "30"]
  },
  {
    id: 9,
    title: "Somme 1 à 5",
    description: "Calcule la somme des entiers de 1 à 5 (1+2+3+4+5) et affiche le total.",
    initialCode: `ALGORITHME SommeTotal
VARIABLES
    i : ENTIER
    total : ENTIER
DEBUT
    total <- 0
    
FIN`,
    solutionCode: `ALGORITHME SommeTotal
VARIABLES
    i : ENTIER
    total : ENTIER
DEBUT
    total <- 0
    POUR i <- 1 A 5 FAIRE
        total <- total + i
    FINPOUR
    AFFICHER(total)
FIN`,
    expectedOutput: ["15"]
  },
  {
    id: 10,
    title: "Compte à rebours",
    description: "Affiche un compte à rebours de 5 à 1 avec une boucle TANT QUE.",
    initialCode: `ALGORITHME Rebours
VARIABLES
    n : ENTIER
DEBUT
    n <- 5
    
FIN`,
    solutionCode: `ALGORITHME Rebours
VARIABLES
    n : ENTIER
DEBUT
    n <- 5
    TANT QUE n > 0 FAIRE
        AFFICHER(n)
        n <- n - 1
    FIN TANT QUE
FIN`,
    expectedOutput: ["5", "4", "3", "2", "1"]
  }
];
