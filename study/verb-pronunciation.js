// Present forms follow the daily verb cards where available. Stress is specified per form.
const readings={
  venire:{"inf": "veh-NEE-reh", "present": [["VEN-goh", "ˈvɛŋɡo"], ["VYEH-nee", "ˈvjɛni"], ["VYEH-neh", "ˈvjɛne"], ["veh-NYAH-moh", "veˈnjamo"], ["veh-NEE-teh", "veˈnite"], ["VEN-goh-noh", "ˈvɛŋɡono"]], "future": ["vehr-R", "verˈr"], "past": ["veh-NOO-t", "veˈnut"]},
  essere:{"inf": "ES-seh-reh", "present": [["SOH-noh", "ˈsono"], ["say", "sɛi"], ["eh", "ɛ"], ["SYAH-moh", "ˈsjamo"], ["SYEH-teh", "ˈsjɛte"], ["SOH-noh", "ˈsono"]], "future": ["sah-R", "saˈr"], "past": ["STAH-t", "ˈstat"]},
  avere:{"inf": "ah-VEH-reh", "present": [["oh", "ɔ"], ["eye", "ai"], ["ah", "a"], ["ahb-BYAH-moh", "abˈbjamo"], ["ah-VEH-teh", "aˈvete"], ["AHN-noh", "ˈanno"]], "future": ["ah-VR", "aˈvr"], "past": ["ah-VOO-t", "aˈvut"]},
  fare:{"inf": "FAH-reh", "present": [["FAT-choh", "ˈfattʃo"], ["fye", "fai"], ["fah", "fa"], ["fat-CHAH-moh", "fatˈtʃamo"], ["FAH-teh", "ˈfate"], ["FAHN-noh", "ˈfanno"]], "future": ["fah-R", "faˈr"], "past": ["FAT-t", "ˈfatt"]},
  andare:{"inf": "ahn-DAH-reh", "present": [["VAH-doh", "ˈvado"], ["vye", "vai"], ["vah", "va"], ["ahn-DYAH-moh", "anˈdjamo"], ["ahn-DAH-teh", "anˈdate"], ["VAHN-noh", "ˈvanno"]], "future": ["ahn-DR", "anˈdr"], "past": ["ahn-DAH-t", "anˈdat"]},
  stare:{"inf": "STAH-reh", "present": [["stoh", "stɔ"], ["stye", "stai"], ["stah", "sta"], ["STYAH-moh", "ˈstjamo"], ["STAH-teh", "ˈstate"], ["STAHN-noh", "ˈstanno"]], "future": ["stah-R", "staˈr"], "past": ["STAH-t", "ˈstat"]},
  dire:{"inf": "DEE-reh", "present": [["DEE-koh", "ˈdiko"], ["DEE-chee", "ˈditʃi"], ["DEE-cheh", "ˈditʃe"], ["dee-CHAH-moh", "diˈtʃamo"], ["DEE-teh", "ˈdite"], ["DEE-koh-noh", "ˈdikono"]], "future": ["dee-R", "diˈr"], "past": ["DET-t", "ˈdett"]},
  potere:{"inf": "poh-TEH-reh", "present": [["POS-soh", "ˈpɔsso"], ["pwoy", "pwɔi"], ["pwoh", "pwɔ"], ["pos-SYAH-moh", "posˈsjamo"], ["poh-TEH-teh", "poˈtete"], ["POS-soh-noh", "ˈpɔssono"]], "future": ["poh-TR", "poˈtr"], "past": ["poh-TOO-t", "poˈtut"]},
  volere:{"inf": "voh-LEH-reh", "present": [["VOHL-yoh", "ˈvɔʎʎo"], ["vwoy", "vwɔi"], ["VWOH-leh", "ˈvwɔle"], ["vohl-YAH-moh", "voʎˈʎamo"], ["voh-LEH-teh", "voˈlete"], ["VOHL-yoh-noh", "ˈvɔʎʎono"]], "future": ["vohr-R", "vorˈr"], "past": ["voh-LOO-t", "voˈlut"]},
  dovere:{"inf": "doh-VEH-reh", "present": [["DEH-voh", "ˈdɛvo"], ["DEH-vee", "ˈdɛvi"], ["DEH-veh", "ˈdɛve"], ["dohb-BYAH-moh", "dobˈbjamo"], ["doh-VEH-teh", "doˈvete"], ["DEH-voh-noh", "ˈdɛvono"]], "future": ["doh-VR", "doˈvr"], "past": ["doh-VOO-t", "doˈvut"]},
  vivere:{"inf": "VEE-veh-reh", "present": [["VEE-voh", "ˈvivo"], ["VEE-vee", "ˈvivi"], ["VEE-veh", "ˈvive"], ["vee-VYAH-moh", "viˈvjamo"], ["vee-VEH-teh", "viˈvete"], ["VEE-voh-noh", "ˈvivono"]], "future": ["vee-VR", "viˈvr"], "past": ["vees-SOO-t", "visˈsut"]},
  abitare:{"inf": "ah-bee-TAH-reh", "present": [["AH-bee-toh", "ˈabito"], ["AH-bee-tee", "ˈabiti"], ["AH-bee-tah", "ˈabita"], ["ah-bee-TYAH-moh", "abiˈtjamo"], ["ah-bee-TAH-teh", "abiˈtate"], ["AH-bee-tah-noh", "ˈabitano"]], "future": ["ah-bee-teh-R", "abiteˈr"], "past": ["ah-bee-TAH-t", "abiˈtat"]},
  parlare:{"inf": "par-LAH-reh", "present": [["PAR-loh", "ˈparlo"], ["PAR-lee", "ˈparli"], ["PAR-lah", "ˈparla"], ["par-LYAH-moh", "parˈljamo"], ["par-LAH-teh", "parˈlate"], ["PAR-lah-noh", "ˈparlano"]], "future": ["par-leh-R", "parleˈr"], "past": ["par-LAH-t", "parˈlat"]},
  prendere:{"inf": "PREN-deh-reh", "present": [["PREN-doh", "ˈprɛndo"], ["PREN-dee", "ˈprɛndi"], ["PREN-deh", "ˈprɛnde"], ["pren-DYAH-moh", "prenˈdjamo"], ["pren-DEH-teh", "prenˈdete"], ["PREN-doh-noh", "ˈprɛndono"]], "future": ["pren-deh-R", "prendeˈr"], "past": ["PREH-z", "ˈprez"]},
  partire:{"inf": "par-TEE-reh", "present": [["PAR-toh", "ˈparto"], ["PAR-tee", "ˈparti"], ["PAR-teh", "ˈparte"], ["par-TYAH-moh", "parˈtjamo"], ["par-TEE-teh", "parˈtite"], ["PAR-toh-noh", "ˈpartono"]], "future": ["par-tee-R", "partiˈr"], "past": ["par-TEE-t", "parˈtit"]},
  dormire:{"inf": "dor-MEE-reh", "present": [["DOR-moh", "ˈdɔrmo"], ["DOR-mee", "ˈdɔrmi"], ["DOR-meh", "ˈdɔrme"], ["dor-MYAH-moh", "dorˈmjamo"], ["dor-MEE-teh", "dorˈmite"], ["DOR-moh-noh", "ˈdɔrmono"]], "future": ["dor-mee-R", "dormiˈr"], "past": ["dor-MEE-t", "dorˈmit"]},
  finire:{"inf": "fee-NEE-reh", "present": [["fee-NEE-skoh", "fiˈnisko"], ["fee-NEE-shee", "fiˈniʃʃi"], ["fee-NEE-sheh", "fiˈniʃʃe"], ["fee-NYAH-moh", "fiˈnjamo"], ["fee-NEE-teh", "fiˈnite"], ["fee-NEE-skoh-noh", "fiˈniskono"]], "future": ["fee-nee-R", "finiˈr"], "past": ["fee-NEE-t", "fiˈnit"]},
  capire:{"inf": "kah-PEE-reh", "present": [["kah-PEE-skoh", "kaˈpisko"], ["kah-PEE-shee", "kaˈpiʃʃi"], ["kah-PEE-sheh", "kaˈpiʃʃe"], ["kah-PYAH-moh", "kaˈpjamo"], ["kah-PEE-teh", "kaˈpite"], ["kah-PEE-skoh-noh", "kaˈpiskono"]], "future": ["kah-pee-R", "kapiˈr"], "past": ["kah-PEE-t", "kaˈpit"]},
  leggere:{"inf": "LEJ-jeh-reh", "present": [["LEG-goh", "ˈlɛɡɡo"], ["LEJ-jee", "ˈlɛddʒi"], ["LEJ-jeh", "ˈlɛddʒe"], ["lej-JAH-moh", "ledˈdʒamo"], ["lej-JEH-teh", "ledˈdʒete"], ["LEG-goh-noh", "ˈlɛɡɡono"]], "future": ["lej-jeh-R", "leddʒeˈr"], "past": ["LET-t", "ˈlɛtt"]},
  aprire:{"inf": "ah-PREE-reh", "present": [["AH-proh", "ˈapro"], ["AH-pree", "ˈapri"], ["AH-preh", "ˈapre"], ["ah-PRYAH-moh", "aˈprjamo"], ["ah-PREE-teh", "aˈprite"], ["AH-proh-noh", "ˈaprono"]], "future": ["ah-pree-R", "apriˈr"], "past": ["ah-PEHR-t", "aˈpɛrt"]},
  sentire:{"inf": "sen-TEE-reh", "present": [["SEN-toh", "ˈsɛnto"], ["SEN-tee", "ˈsɛnti"], ["SEN-teh", "ˈsɛnte"], ["sen-TYAH-moh", "senˈtjamo"], ["sen-TEE-teh", "senˈtite"], ["SEN-toh-noh", "ˈsɛntono"]], "future": ["sen-tee-R", "sentiˈr"], "past": ["sen-TEE-t", "senˈtit"]}
}
const futureEnds=[['OH','ɔ'],['EYE','ai'],['AH','a'],['EH-moh','emo'],['EH-teh','ete'],['AHN-noh','anno']]
const vowel={o:'oh',a:'ah',i:'ee',e:'eh'}
export const infinitiveGuide=verb=>readings[verb].inf
export function pronunciation(verb,j,tense,word){
 const row=readings[verb]
 if(!tense)return row.present[j]
 if(tense===2)return row.future.map((start,n)=>start+futureEnds[j][n])
 const aux=word.startsWith(['sono','sei','è','siamo','siete','sono'][j]+' ')?readings.essere:readings.avere
 const end=word.at(-1)
 return aux.present[j].map((a,n)=>a+' '+row.past[n]+(n?end:vowel[end]))
}
