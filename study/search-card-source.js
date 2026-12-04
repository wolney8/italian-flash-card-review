// Read-only adapter for Study Sheets, which do not boot the flashcard app.
// The fixture test checks the encoded source lists against the course loader.
export const encodedCardGroups = [
  [
    'data/cards-v60-01.txt','data/cards-v60-02.txt','data/cards-v60-03.txt','data/v60-fix-06.txt',
    'data/cards-v60-05.txt','data/v60-fix-08.txt','data/cards-v60-07.txt','data/v60-fix-10.txt',
    'data/cards-v60-09.txt','data/cards-v60-10.txt','data/cards-v60-11.txt','data/cards-v60-12.txt',
    'data/v60-fix-15.txt','data/cards-v60-14.txt'
  ],[
    'data/lesson5-consolidation-01.txt','data/lesson5-consolidation-02.txt',
    'data/lesson5-consolidation-03.txt','data/lesson5-consolidation-04.txt'
  ]
];
async function decode(paths){
  const chunks=await Promise.all(paths.map(async path=>{
    const response=await fetch(new URL('../'+path+'?v=20261101a',import.meta.url));
    if(!response.ok)throw Error('Flashcards unavailable');
    return (await response.text()).trim();
  }));
  const bytes=Uint8Array.from(atob(chunks.join('')),letter=>letter.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
export async function loadStudyPageCards(){
  const [core,supplement,lesson8]=await Promise.all([
    ...encodedCardGroups.map(decode),window.ItalianLesson8?.loadCards()||[]
  ]);
  const later=window.ItalianLibraryMap.lessons.flatMap(lesson=>{
    const number=Number(lesson.id.slice(1));
    return number>=9?window['ItalianLesson'+number]?.cards||[]:[];
  });
  const cards=core.filter(card=>card.lesson!=='L5').concat(supplement,
    window.ITALIAN_L6?.cards||[],window.ITALIAN_L7?.cards||[],
    window.ITALIAN_L7?.lesson6Supplements?.cards||[],lesson8,later);
  return [...new Map(cards.filter(card=>/^L[1-9]\d*$/.test(card.lesson)).map(card=>[card.key,card])).values()];
}
