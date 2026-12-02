/* Shared presentation for authored pronunciation guides. No automatic transcription. */
import {escapeHTML as esc} from './grammar-reference-format.js?v=20261129stable1';

export function pronunciationGuide({guide, ipa, status = 'derived', source = '', note = ''} = {}) {
  if (!guide || !ipa) return '';
  const stress = esc(guide).replace(/[A-ZÀ-Ý]+/g, '<strong>$&</strong>');
  return '<div class="reference-pronunciation" data-pronunciation-status="' + esc(status) + '"' +
    (source ? ' data-pronunciation-source="' + esc(source) + '"' : '') + '>' +
    '<span class="reference-pron-guide" lang="en-GB"><span class="reference-pron-label">Say:</span> <span data-ui-no-translate data-ui-preserve-case>' + stress + '</span></span>' +
    '<span class="reference-pron-ipa"><span class="reference-pron-label">IPA:</span> <span lang="it-fonipa" translate="no">/' + esc(ipa) + '/</span></span>' +
    (note ? '<span class="reference-pron-note" lang="en-GB">' + esc(note) + '</span>' : '') + '</div>';
}

export function referencePronunciationKey() {
  return '<details class="reference-pronunciation-key" data-pronunciation-key>' +
    '<summary>Pronunciation key <span>Stress, sounds and IPA</span></summary>' +
    '<div class="reference-pronunciation-help"><p>The English-friendly line is an approximation. <strong>IPA</strong> shows the sounds more precisely; the examples use clear, careful pronunciation.</p>' +
    '<ul><li><strong>CAPITALS</strong> mark the stressed syllable. Keep the other vowels clear too.</li>' +
    '<li><strong>Double consonants</strong> last longer: hold the middle consonant in <span lang="it">letto</span>, <span lang="it">otto</span> and <span lang="it">erre</span>.</li>' +
    '<li><strong>Italian r</strong> is tapped or rolled with the tongue, rather than the usual English r.</li>' +
    '<li><strong>Vowels stay pure.</strong> IPA /e/ and /o/ are closer; /ɛ/ and /ɔ/ are more open. English <em>eh</em> and <em>oh</em> cannot show every difference.</li>' +
    '<li><strong>Glide vowel pairs together:</strong> EH-ee in <span lang="it">sei</span> /sɛi/, OH-ee in <span lang="it">puoi</span> /pwɔi/, AH-oo in <span lang="it">Laura</span> and EH-oo in <span lang="it">euro</span> each form one syllable. By contrast, DOO-eh (<span lang="it">due</span>) and TOO-oh (<span lang="it">tuo</span>) keep two syllables.</li>' +
    '<li><strong>NNY</strong> is a guide to the held Italian <span lang="it">gn</span> sound /ɲɲ/, close to the sound in English <em>canyon</em>, but longer. It is not a hard g.</li>' +
    '<li>In IPA, <strong>ˈ</strong> comes before the main stressed syllable. Repeated consonants show a longer sound. The transcription describes sounds; it is not another spelling of the word.</li></ul></div></details>';
}
