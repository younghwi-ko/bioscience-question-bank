# 생명과학의 세계 문제은행

React, TypeScript, Vite로 만든 정적 학습 사이트입니다. 족보 및 개념서 복원 문제와 추가 학습 문항 223개를 4지선다로 정리했습니다. 일부 문항의 표현과 선지는 학습용으로 보완했습니다.

## 실행

```sh
npm ci
npm run dev
npm test
npm run build
```

문제 검색, 단원·출처 필터, 랜덤 퀴즈, 오답노트, 북마크, 학습 현황을 제공합니다. 기록은 브라우저 localStorage에 저장되며 기기 간 동기화되지 않습니다.

## 문제 관리

`data/bank.txt`의 각 행은 출처, 단원, 질문, 정답, 오답 선지 세 개를 `|`와 `~`로 구분합니다. 짧은 용어 문제의 오답 선지는 `scripts/build-bank.py`에서 관리합니다. 수정 후 `python scripts/build-bank.py`를 실행하면 `src/bank.json`이 갱신됩니다. 생성된 JSON은 빌드에 포함됩니다.

`data/explanations.txt`는 문항별 학습 해설을 출처 ID와 함께 관리합니다. 해설은 원본에 실린 해설을 그대로 옮긴 내용이 아닌 학습용 설명입니다. 일부 질문과 선지는 학습을 위해 재구성했습니다.

`data/folder-sources.json`은 추가 족보 PDF의 페이지와 기존 문항의 대응을 기록합니다. 중복 문항은 출처에 연결하고 새로운 개념 문항은 별도로 수록했습니다.

R-1부터 R-34까지는 비공식 복기에서 확인한 주제를 바탕으로 새로 작성한 학습 문항입니다. R-16부터 R-34까지는 불명확한 내용을 관련 개념으로 재구성한 문항입니다. 실제 시험 문구와 정답을 확정한 자료는 아닙니다. 검토에 사용한 참고 자료는 `data/review-references.md`에 정리했습니다.

## 방문 통계

운영 사이트에서만 GoatCounter 방문 통계를 전송합니다. 학습 기록과 답안은 전송하지 않습니다. 브라우저의 추적 거부 또는 전역 개인정보 보호 신호가 설정되면 집계하지 않습니다. 방문 통계는 [GoatCounter 대시보드](https://koyounghwi.goatcounter.com/)에서 확인할 수 있습니다. 방문 수는 추정치입니다.

## GitHub Pages

저장소 Settings → Pages → Build and deployment → Source를 GitHub Actions로 설정합니다. Pages가 중지되어 있다면 Source를 GitHub Actions로 다시 설정한 뒤 Deploy to GitHub Pages 워크플로를 실행합니다. main 브랜치에 푸시하면 워크플로가 테스트, 빌드, 배포를 수행합니다.

R-25부터 R-34까지는 비공식 복기 6, 8, 16, 17, 21, 24, 25, 28, 33, 34번의 개념을 보완한 문항입니다. 기존 문항 ID와 학습 기록은 유지됩니다.

TalkFile 주차별 PDF 4종과 퀴즈 PDF의 이미지 문항을 재검토했습니다. 페이지별 출처 연결은 `data/folder-sources.json`에 기록하고 사이트에서 주차별로 검색할 수 있습니다.

`data/folder-pdf-sources.json`은 생과세 족보 PDF의 중간·기말 각 25문항을 문제은행에 연결합니다.

전체 문제 풀기는 모든 문항을 한 번씩 순서대로 출제하며, 진행 위치를 이 브라우저에 저장해 이어할 수 있습니다. 퀴즈 메뉴에서 선택 범위 전체도 풀 수 있습니다.
