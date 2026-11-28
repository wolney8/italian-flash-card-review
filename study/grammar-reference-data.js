/* Added reference support. Existing lesson records and graded exercises stay in
 * their original catalogues. These examples illustrate the sources listed below. */

export const articleMeanings = Object.freeze([
  {type: 'definite', title: 'The', explanation: 'A person or thing the listener can identify. Italian also uses definite articles for general categories.', example: 'Il libro sul tavolo.', meaning: 'The book on the table.'},
  {type: 'indefinite', title: 'A or an', explanation: 'One countable person or thing, without saying which one. Indefinite articles have singular forms only.', example: 'Compro un libro.', meaning: 'I’m buying a book.'},
  {type: 'partitive', title: 'Some', explanation: 'An unspecified amount in the singular, or several countable people or things in the plural.', example: 'Compro del pane e dei libri.', meaning: 'I’m buying some bread and some books.'}
]);

// Keep the conventional joined spelling whole. The result is not simple
// concatenation: di + il is del, and in + il is nel.
export const articleCombinations = Object.freeze([
  {article: 'il', gender: 'masculine', number: 'singular', beginning: 'Most consonants, including s + a vowel', partitive: 'del', partitiveExample: 'del pane', partitiveMeaning: 'some bread', inside: 'nel', insideExample: 'nel parco', insideMeaning: 'in the park'},
  {article: 'lo', gender: 'masculine', number: 'singular', beginning: 's + a consonant, z, gn, ps and other special beginnings', partitive: 'dello', partitiveExample: 'dello zucchero', partitiveMeaning: 'some sugar', inside: 'nello', insideExample: 'nello zaino', insideMeaning: 'in the backpack'},
  {article: 'l’', gender: 'masculine or feminine', number: 'singular', beginning: 'Before a vowel', partitive: 'dell’', partitiveExample: 'dell’acqua', partitiveMeaning: 'some water', inside: 'nell’', insideExample: 'nell’ufficio', insideMeaning: 'in the office'},
  {article: 'la', gender: 'feminine', number: 'singular', beginning: 'Before a consonant', partitive: 'della', partitiveExample: 'della pasta', partitiveMeaning: 'some pasta', inside: 'nella', insideExample: 'nella casa', insideMeaning: 'in the house'},
  {article: 'i', gender: 'masculine', number: 'plural', beginning: 'Most consonants, including s + a vowel', partitive: 'dei', partitiveExample: 'dei libri', partitiveMeaning: 'some books', inside: 'nei', insideExample: 'nei libri', insideMeaning: 'in the books'},
  {article: 'gli', gender: 'masculine', number: 'plural', beginning: 'Special beginnings or a vowel', partitive: 'degli', partitiveExample: 'degli studenti', partitiveMeaning: 'some students', inside: 'negli', insideExample: 'negli zaini', insideMeaning: 'in the backpacks'},
  {article: 'le', gender: 'feminine', number: 'plural', beginning: 'Any beginning, including a vowel', partitive: 'delle', partitiveExample: 'delle case', partitiveMeaning: 'some houses', inside: 'nelle', insideExample: 'nelle case', insideMeaning: 'in the houses'}
]);

export const inUsage = Object.freeze([
  {title: 'In on its own', rule: 'Learn common place expressions with their preposition. English “the” does not automatically produce an Italian article.', examples: [
    {italian: 'Sono in cucina.', english: 'I’m in the kitchen.'},
    {italian: 'Lavoro in ufficio.', english: 'I work in an office / at the office.'},
    {italian: 'Vivo in Italia.', english: 'I live in Italy.'}
  ]},
  {title: 'In + a definite article', rule: 'When the Italian phrase uses in and a definite article, join them. A description often brings in the article, but this is not an automatic rule for every place.', examples: [
    {italian: 'Sono nella cucina di Marco.', english: 'I’m in Marco’s kitchen.'},
    {italian: 'Le chiavi sono nella borsa.', english: 'The keys are in the bag.'},
    {italian: 'La risposta è nel libro.', english: 'The answer is in the book.'}
  ]},
  {title: 'In + an indefinite article', rule: 'Keep in and the indefinite article separate. Choose un, uno, una or un’ using the noun’s gender and starting sound.', examples: [
    {italian: 'in un libro', english: 'in a book'},
    {italian: 'in uno zaino', english: 'in a backpack'},
    {italian: 'in una casa', english: 'in a house'},
    {italian: 'in un’aula', english: 'in a classroom'}
  ]}
]);

// Every split is authored explicitly. Never infer the gender or the ending from
// the last character of an unfamiliar word.
export const nounPatterns = Object.freeze([
  {id: 'o-i', gender: 'masculine', rule: 'Most masculine nouns ending in -o', singular: {article: 'il', stem: 'libr', ending: 'o', word: 'libro'}, plural: {article: 'i', stem: 'libr', ending: 'i', word: 'libri'}, meaning: 'book / books'},
  {id: 'a-e', gender: 'feminine', rule: 'Most feminine nouns ending in -a', singular: {article: 'la', stem: 'cas', ending: 'a', word: 'casa'}, plural: {article: 'le', stem: 'cas', ending: 'e', word: 'case'}, meaning: 'house / houses'},
  {id: 'e-i-masculine', gender: 'masculine', rule: 'An -e noun can be masculine', singular: {article: 'lo', stem: 'student', ending: 'e', word: 'studente'}, plural: {article: 'gli', stem: 'student', ending: 'i', word: 'studenti'}, meaning: 'student / students'},
  {id: 'e-i-feminine', gender: 'feminine', rule: 'An -e noun can be feminine', singular: {article: 'la', stem: 'nott', ending: 'e', word: 'notte'}, plural: {article: 'le', stem: 'nott', ending: 'i', word: 'notti'}, meaning: 'night / nights'}
]);

export const nounExceptions = Object.freeze([
  {gender: 'masculine', singular: {article: 'il', stem: 'problem', ending: 'a', word: 'problema'}, plural: {article: 'i', stem: 'problem', ending: 'i', word: 'problemi'}, meaning: 'problem / problems', rule: 'Masculine even though the singular ends in -a.'},
  {gender: 'feminine', singular: {article: 'la', stem: 'man', ending: 'o', word: 'mano'}, plural: {article: 'le', stem: 'man', ending: 'i', word: 'mani'}, meaning: 'hand / hands', rule: 'Feminine even though the singular ends in -o.'}
]);

export const unchangedNouns = Object.freeze([
  {word: 'foto', gender: 'feminine', singularArticle: 'la', pluralArticle: 'le', meaning: 'photo / photos', reason: 'Short for fotografia. The shortened form stays the same.'},
  {word: 'caffè', gender: 'masculine', singularArticle: 'il', pluralArticle: 'i', meaning: 'coffee / coffees', reason: 'A stressed final vowel stays the same in the plural.'},
  {word: 'città', gender: 'feminine', singularArticle: 'la', pluralArticle: 'le', meaning: 'city / cities', reason: 'A stressed final vowel stays the same in the plural.'},
  {word: 'hotel', gender: 'masculine', singularArticle: 'l’', pluralArticle: 'gli', meaning: 'hotel / hotels', reason: 'This borrowed word ends in a consonant and stays the same.'}
]);

export const nounSpelling = Object.freeze([
  {gender: 'feminine', singular: {article: 'l’', stem: 'amic', ending: 'a', word: 'amica'}, plural: {article: 'le', stem: 'amic', spelling: 'h', ending: 'e', word: 'amiche'}, meaning: 'female friend / female friends', rule: 'For this feminine -ca noun, add h to keep the hard c sound. The plural ending is e.'},
  {gender: 'masculine', singular: {article: 'il', stem: 'colleg', ending: 'a', word: 'collega'}, plural: {article: 'i', stem: 'colleg', spelling: 'h', ending: 'i', word: 'colleghi'}, meaning: 'male colleague / male colleagues', rule: 'This masculine -a noun uses i. The h keeps the hard g sound.'},
  {gender: 'masculine', singular: {article: 'l’', stem: 'amic', ending: 'o', word: 'amico'}, plural: {article: 'gli', stem: 'amic', ending: 'i', word: 'amici'}, meaning: 'male friend / male or mixed friends', rule: 'Here there is no h: the c sound changes. Do not assume that every -co word becomes -chi.'}
]);

// Exact noun metadata used in the existing article examples, so the article and
// noun changes can be seen together without rewriting the original examples.
export const articleNouns = Object.freeze({
  libro: {stem:'libr',ending:'o',number:'singular'}, libri: {stem:'libr',ending:'i',number:'plural'},
  studente: {stem:'student',ending:'e',number:'singular'}, studenti: {stem:'student',ending:'i',number:'plural'},
  amico: {stem:'amic',ending:'o',number:'singular'}, amici: {stem:'amic',ending:'i',number:'plural'},
  scuola: {stem:'scuol',ending:'a',number:'singular'}, scuole: {stem:'scuol',ending:'e',number:'plural'},
  amica: {stem:'amic',ending:'a',number:'singular'}, amiche: {stem:'amic',spelling:'h',ending:'e',number:'plural'},
  pane: {stem:'pan',ending:'e',number:'singular'}, zucchero: {stem:'zuccher',ending:'o',number:'singular'},
  olio: {stem:'oli',ending:'o',number:'singular'}, pasta: {stem:'past',ending:'a',number:'singular'},
  acqua: {stem:'acqu',ending:'a',number:'singular'}, case: {stem:'cas',ending:'e',number:'plural'},
  casa: {stem:'cas',ending:'a',number:'singular'}, parco: {stem:'parc',ending:'o',number:'singular'},
  zaino: {stem:'zain',ending:'o',number:'singular'}, zaini: {stem:'zain',ending:'i',number:'plural'},
  ufficio: {stem:'uffici',ending:'o',number:'singular'}
});

export const grammarSources = Object.freeze({
  definite: {title:'Treccani: definite articles',url:'https://www.treccani.it/enciclopedia/articoli-determinativi_(La-grammatica-italiana)/'},
  indefinite: {title:'Treccani: indefinite articles',url:'https://www.treccani.it/enciclopedia/articoli-indeterminativi_(La-grammatica-italiana)/'},
  partitive: {title:'Treccani: partitive articles',url:'https://www.treccani.it/enciclopedia/articolo-partitivo_(La-grammatica-italiana)/'},
  joined: {title:'Treccani: prepositions and joined forms',url:'https://www.treccani.it/enciclopedia/preposizioni-prontuario_(Enciclopedia-dell%27Italiano)/'},
  in: {title:'Treccani: the preposition in',url:'https://www.treccani.it/enciclopedia/in-preposizione_(La-grammatica-italiana)/'},
  placeExpressions: {title:'Treccani: articles in place expressions',url:'https://www.treccani.it/magazine/lingua_italiana/articoli/scritto_e_parlato/cinema_teatro.html'},
  countryNames: {title:'Accademia della Crusca: prepositions with country names',url:'https://accademiadellacrusca.it/it/consulenza/emrepubblica-cecaem-o-emcechiaem/1150'},
  plurals: {title:'Treccani: noun plurals',url:'https://www.treccani.it/enciclopedia/plurale/'},
  spelling: {title:'Treccani: plurals of nouns ending in -co and -go',url:'https://www.treccani.it/enciclopedia/co-go-plurale-dei-nomi-in_(La-grammatica-italiana)/'}
});
