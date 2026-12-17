import json
from pathlib import Path

# Alternatives for short-answer items, chosen to match the question's subject.
alternatives = {
 "유전체(게놈)":"전사체~리보솜~세포막",
 "FAST":"ADME~ATP~REM",
 "휴먼 마이크로바이옴":"유전체~신경망~혈장",
 "등줄쥐":"집쥐~토끼~오리",
 "고전적 조건화":"조작적 조건화~절차기억~감각 적응",
 "감수분열":"유사분열~전사~세포자멸사",
 "야생 물새":"집고양이~말~토끼",
 "전이":"세포자멸사~감수분열~항상성",
 "상피-중간엽 전이(EMT)":"세포자멸사~촉진 확산~항체 생성",
 "핵":"리보솜~미토콘드리아~골지체",
 "세포":"조직~기관~기관계",
 "죄책감":"갈증~배고픔~통증",
 "아토피":"항상성~감수분열~절차기억",
 "뉴라미니다아제":"헤마글루티닌~리보솜~ATP 합성효소",
 "항상성":"전이~전사~세포자멸사",
 "클로드 베르나르":"찰스 다윈~이반 파블로프~존 거든",
 "항원":"항체~텔로미어~지질막",
 "텔로미어":"리보솜~중심체~텔로머레이스",
 "해마":"소뇌~후두엽~연수",
 "외상 후 스트레스 장애":"경도인지장애~파킨슨병~갑상샘 저하증",
 "사이토카인·케모카인":"인지질~텔로미어~헤모글로빈",
 "자연선택":"유전적 표류~인공수정~세포자멸사",
 "비만세포의 탈과립":"적혈구 분열~혈소판 생성~DNA 복제",
 "혈청":"혈장~림프~세포내액",
 "표적치료":"투석~물리치료~호흡치료",
 "능동수송":"단순 확산~삼투~촉진 확산",
 "B세포":"적혈구~뉴런~혈소판",
 "H1":"H2~H3~H5",
 "아나필락시스":"항상성~아토피 소인~세포자멸사",
 "절차기억":"작업기억~의미기억~일화기억",
 "엔그램":"시냅스 틈~축삭~수초",
 "기억 공고화":"기억 소거~세포 분열~신경 흥분",
 "후두엽":"전두엽~측두엽~두정엽",
 "유산균":"일부 식이섬유~발효 가능한 탄수화물~이눌린",
 "세포자멸사(apoptosis)":"전이~감수분열~항상성",
 "인터페론":"인슐린~헤모글로빈~콜레스테롤",
 "유전영동":"입자 가속~전사~번역",
 "장내 마이크로바이옴":"혈액형~신경망~유전체 단독",
 "갑상샘 저하증":"갑상샘 항진증~당뇨병~천식",
 "세포외소포":"리보솜~염색체~적혈구",
 "안와부 전두엽":"소뇌~연수~후두엽",
 "마이오카인":"항체~텔로미어~신경수초",
 "가이드 RNA":"mRNA~tRNA~rRNA",
 "유전자 노크아웃":"전사~번역~단순 확산",
 "베타차단제":"항생제~인슐린~항원",
 "그린 바이오테크놀로지":"레드 바이오테크놀로지~화이트 바이오테크놀로지~블루 바이오테크놀로지",
 "지질막":"세포벽~염색체~리보솜",
 "소포":"핵소체~중심체~리보솜",
 "경도인지장애":"정상 수면~급성 아나필락시스~갑상샘 항진증",
 "유도만능줄기세포":"성숙 적혈구~일반 신경세포~혈소판",
 "전두엽":"후두엽~소뇌~연수",
 "소뇌":"해마~후두엽~시상하부",
 "대장":"폐포~혈장~뇌척수액",
 "노화세포분비표현형(SASP)":"ATP~mRNA~텔로미어",
 "녹색":"적색~황색~백색",
 "포자":"꽃가루관~뿌리털~기공",
 "췌장":"간~신장~갑상샘",
 "측두엽":"후두엽~소뇌~연수",
 "전사":"번역~복제~확산",
 "면역치료":"투석~항생제 치료~물리치료",
 "식물정화(phytoremediation)":"단순 확산~혈액투석~세포자멸사",
 "헤마글루티닌":"뉴라미니다아제~인슐린~인터페론",
 "혈관신생":"세포자멸사~감수분열~전사",
 "역겨움":"기쁨~놀람~두려움",
 "활성산소":"ATP~항산화효소~텔로미어",
 "렘수면":"깊은 비렘수면~각성 상태~얕은 비렘수면",
 "호흡기 입자에 의한 전파":"오직 유전~오직 음식 섭취~오직 피부 접촉",
 "줄기세포":"성숙 적혈구~혈소판~각질세포",
 "전능성":"항상성~면역 기억~고유감각",
 "고유감각":"후각~미각~시각",
 "도파민":"인슐린~아세틸콜린~히스타민",
 "생명체가 가진 전체 유전정보다":"세포막 단백질만 뜻한다~혈장 속 물을 뜻한다~식물의 가시를 뜻한다",
 "항체를 생산하는 적응면역 반응에 관여하는 림프구는?":"", 
}

pdf_sources=json.loads(Path("data/folder-pdf-sources.json").read_text(encoding="utf8"))
bank = []
provenance=json.loads(Path("data/provenance.json").read_text(encoding="utf8"))
folder_sources=json.loads(Path("data/folder-sources.json").read_text(encoding="utf8"))
docx_sources=json.loads(Path("data/folder-docx-sources.json").read_text(encoding="utf8"))
explanations={}
for line in Path("data/explanations.txt").read_text(encoding="utf8").splitlines():
 if not line.strip() or line.startswith("#"):
  continue
 ref,explanation=line.split("|",1)
 if ref in explanations or not explanation.strip():
  raise ValueError(f"Invalid explanation: {ref}")
 explanations[ref]=explanation
for line in Path("data/bank.txt").read_text(encoding="utf8").splitlines():
 if not line.strip() or line.startswith("#"):
  continue
 fields=line.split("|")
 ref,topic,question,answer=fields[:4]
 wrong=(fields[4] if len(fields)>4 else alternatives.get(answer,"")).split("~")
 if ref in {q["source"] for q in bank}:
  raise ValueError("duplicate "+ref)
 if len(wrong)!=3 or len(set(wrong+[answer]))!=4 or not all(wrong):
  raise ValueError(f"{ref}: invalid alternatives for {answer}: {wrong}")
 id=ref.replace("개념서 ","")
 sources=list(provenance.get(id,[ref] if ref.startswith("추가자료 ") else []))
 if not sources:
  raise ValueError(f"Missing provenance: {ref}")
 sources.extend("추가자료 "+file for file,ids in folder_sources.items() if id in ids)
 sources.extend(f"추가자료 {file} 문항 {n}" for file,ids in docx_sources.items() for n,qid in enumerate(ids,1) if qid==id)
 sources.extend("추가자료 "+file for file,qid in pdf_sources.items() if qid==id)
 bank.append(dict(id=id,source=ref,sources=sources,topic=topic,
                  question=question,answer=answer,options=[answer,*wrong],explanation=explanations[ref]))
if set(explanations)!={q["source"] for q in bank}:
 raise ValueError("Explanation IDs must match the bank")
if len(bank)!=223:
 raise ValueError(f"Expected 223 questions, found {len(bank)}")
if {id for ids in [*folder_sources.values(),*docx_sources.values()] for id in ids} - {q["id"] for q in bank}:
 raise ValueError("Unknown question in folder sources")
Path("src").mkdir(exist_ok=True)
Path("src/bank.json").write_text(json.dumps(bank,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
print(f"Validated {len(bank)} questions")
