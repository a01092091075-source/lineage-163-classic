# Lineage 1.63 Classic Solo

고전 리니지 1.63 감성을 웹 브라우저(PC · 태블릿 · 모바일 가로모드 PWA)로 구현한 솔로 플레이 웹 클라이언트입니다.

## 주요 기능
- **실제 1999 리니지 1.63 에셋 추출 적용**
  - 캐릭터·몬스터·무기·방어구·아이콘·주문서 스프라이트 아틀라스 (`public/real_assets.js`, 1,826 프레임 / 68 아이콘)
  - 17종 실사 아이소메트릭 맵 WebP + 충돌 마스크 (`public/maps/`)
  - 52종 효과음 & 4종 지역별 BGM (`public/sfx/`, `public/bgm/`)
- **클라우드 저장 & 멀티 슬롯**
  - Firebase Auth + Firestore 동기화 (PC / 태블릿 / 폰 이어하기)
  - 계정당 3캐릭터 슬롯 & 공유 창고
- **클래스 밸런스 & 고전 규칙**
  - 벽 통과 공격·시전·인식·투사체 차단 (`hasLineOfSight`)
  - 클래스별 전용 마법 제한 (기사 · 요정 · 마법사 · 군주)
  - 52레벨 클래스별 변신 분리: 기사·마법사·군주 → 데스나이트 / 요정 → 다크엘프 (`3151`)
  - 보스 4시간 리스폰 쿨타임 (맵별 저장 & HUD 카운트다운)
  - 몬스터 수 20% 축소, 물약 드랍률 10% 수준 조정, 레벨별 아데나(기본 50~100A / 고레벨 150~250A)
  - 고전 1.63 드랍 테이블 (오크·고블린·코볼트=아데나만, 해골=아데나+빨물만, 스파토이=청동 판금 갑옷, 구울·웅골·버그·킹버그 이상=젤/데이)
  - 종족별 몬스터 피격/사망 효과음 & 피치 차별화
  - 무기/갑옷 마법 주문서 클래식 아이콘(`91.tbt`) 복구
- **던전 이동 주문서 시스템**
  - 필드/던전 진입 포탈 제거, 마을 상인(판도라 / 글루딘 상인) 주문서 탭에서 층별 이동 주문서 구매·사용
  - 말던 1~2층 · 사던 1~4층(개미굴 3~4층 추가) · 본던 1~7층 (총 13종)

## 구조
- `server.mjs` — Node.js 정적 서버 (Cloud Run 배포용, MIME 타입 지원)
- `public/index.html` — 메인 게임 클라이언트 및 UI
- `public/real_assets.js` — 추출된 스프라이트/아이콘/타일/UI 아틀라스 (`?v=8`)
- `public/maps/` — 실사 맵 WebP 17종 및 충돌 메타데이터 (`maps_meta.js`)
- `public/sfx/`, `public/bgm/` — 효과음 52종 및 배경음 4종
- `public/sw.js` — PWA 서비스 워커 (`lineage163-shell-v7`)
- `scripts/build_real_assets.py`, `scripts/build_real_maps.py` — 클라이언트 `.pak`/`.idx` 추출 빌드 스크립트
- `firestore.rules`, `firebase-applet-config.json` — Firebase 보안 규칙 및 웹 설정

## 실행
```bash
node server.mjs
```
