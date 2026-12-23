# 친구 5인 온라인 월드 (첫 번째 통합 버전)

기본 URL의 기존 솔로 플레이와 저장은 유지한다. 같은 URL을 열고 솔로 월드에 들어가면 서로 보이지 않는다. 캐릭터 생성 화면의 **온라인 (5인) 접속**, 상단 **친구 월드 (5인) 접속** 또는 `/online`을 사용한다. 두 사람은 반드시 같은 방 코드와 서로 다른 Google 계정을 사용한다. 같은 Google 계정의 재접속은 기존 연결을 종료한다. 온라인은 Google 계정 확인 + 친구 방 코드로 접속하며 서버에서 새 캐릭터를 생성한다. 솔로 저장 데이터(UID를 제외한 경험치·아이템·장비·보스)는 온라인으로 복사되지 않는다.

## 구현 범위
- 최대 5개 서로 다른 인증 계정 동시 접속, 6번째 거절. 재접속 시 동일 캐릭터 복원 및 기존 연결 종료.
- 기존 맵/몬스터/아이템 카탈로그와 충돌 마스크 기반 서버 권위 이동, 같은 지역 유저 표시, 일반 공격·초기 공격/회복 마법, 공유 몬스터 스폰, 수동 드롭 획득, 몬스터 EXP, 물약, 지역별 이동 주문서, 상점 구매/판매, 장비 착용/해제, 주문서 선사용 후 장비 클릭 강화 및 채팅.
- 본던 7층 데스나이트와 사던 4층 흑기사대장의 각각 한 마리만 존재. 사망 후 단일 재출현 시각을 기록하고 같은 층에 알림 전송. 서버 재시작/재접속에도 타이머 복원. 일반몹의 개체별 리젠과 실제 지정 11개 층 스폰 수 적용.
- 거래: 근접 상대 클릭 또는 목록에서 교환 요청, `/교환 캐릭터이름`도 지원. 수락 후 아이템·아데나 제시, 양쪽이 동일한 최신 제안에 최종 확인해야 원자적으로 이동. 제안 변경 시 양쪽 확인 해제; 취소·접속 종료·거리 초과·이동·사망·시간 만료 때 제안만 폐기하고 보유물 유지. 서버가 실제 소유 수량과 대상, 거리, 인증을 검증. 같은 아이템을 두 번 지급하지 않도록 직렬 처리 및 단일 Firestore 트랜잭션 적용. 임의로 추가한 온라인 운영 한도(가방 최대 100종·무게 500)는 역사적 수치가 아니며 교환 후 양쪽 용량을 검사한다. 착용 중인 장비는 가방에 해제해야 교환할 수 있다.
- 채팅 명령: /교환 이름, /who 또는 /누구, /loc 또는 /위치, /귓말 이름 메시지. F4 줍기와 F9~F12 보유 마법 바로 시전 지원.
- 기존 솔로 HUD의 모든 마법·효과·창고·자동 기능·퀘스트 및 파티/혈맹/PK가 온라인에 전부 옮겨진 것은 아니다. 첫 번째 5인 월드의 기본 사냥/교환에 초점을 맞춘다. 주문서로 강화할 때 대상 선택 전에는 소비하지 않으며, 강화한 장비의 수치는 가방·장착·거래·저장에 유지된다. 안전/축복/저주 확률은 기존 솔로 구현의 기본값을 적용하고 역사적 수치라고 단정하지 않는다. 기존 데이터에 없는 게임 밸런스는 별도 조정해야 한다.

## Google Cloud 활성화 (Cloud Run인 경우)
기본 배포 시 온라인을 비활성으로 두어 현재 솔로 서비스가 기존처럼 작동하게 한다. 기존 Cloud Run 서비스를 확인한 뒤 아래 설정을 적용해 새 리비전을 배포한다. 기존 계정에서 권한 및 과금이 발생할 수 있으므로 생략하거나 자동 활성화하지 않는다.

1. GitHub 최신 main으로 소스 재배포 (Node 22 이상, `npm ci`, `npm start`). 실행 환경에서 ADC 사용. 서비스 계정 JSON 키를 코드/저장소에 넣지 않는다.
2. 기존 Firebase 프로젝트 및 DB를 이용할 경우 **ONLINE_ENABLED=1**, **ONLINE_FIREBASE_PROJECT=skilled-hub-dg33w**, **ONLINE_FIRESTORE_DATABASE=lineage163-db**. 기존 프로젝트와 다르면 일치하는 실제 인증/DB 설정으로 변경해야 한다. **ONLINE_ROOM_CODE**에는 최소 8글자 이상의 추측하기 어려운 친구 방 코드를 Secret Manager로 연결(소스 및 URL에는 기록 금지). 선택적으로 **ONLINE_ALLOWED_EMAILS**를 쉼표로 구분해 허용된 Google 이메일만 받는다. 기본 Origin은 요청 Host와 동일해야 하며, 커스텀 프록시가 있다면 **ONLINE_ALLOWED_ORIGINS**에 정확한 HTTPS origin을 설정.
3. 실행 서비스 계정은 해당 Firebase 프로젝트에서 ID 토큰 검증 및 철회 확인에 필요한 조회 권한과 Firestore의 `onlineWorlds/friends-v1` 서버 읽기·쓰기 트랜잭션 권한이 필요하다. 기존 `saves/{uid}`는 수정하지 않는다. 기존 Firestore 보안 규칙의 나머지 경로 기본 금지 정책으로 일반 브라우저는 이 온라인 문서에 직접 접근할 수 없다. Admin 서비스 계정만 접근한다. 프로젝트 전체 Owner 권한이나 공개 Firestore 쓰기 허용은 필요 없다.
4. **최대 인스턴스 1**, 요청 동시 처리 10 이상, 요청 제한 3600초, 최소 인스턴스 0(상시 비용을 피할 경우). WebSocket 요청 시간 제한 종료 후 클라이언트는 재연결 및 계정 재인증을 수행한다. 서버 월드 문서의 임대 토큰은 리비전 중첩 중에도 같은 월드에서 경제 처리하는 서버가 동시에 두 개가 되는 것을 막는다. 기존 인스턴스 종료 또는 65초 임대 만료까지 새 서버는 진입을 제한할 수 있다. 실제 접속 중 Cloud Run CPU 및 네트워크, Firestore 쓰기/읽기 비용 발생 가능; 무료라고 보장할 수 없다. 네 PC는 계속 켜 둘 필요가 없다.
5. 배포 후 `/online/status`가 JSON인지 확인한다. `enabled:false,reason:"disabled"`는 온라인 플래그 OFF, `reason:"configuration"`은 초기 설정 오류(Cloud Run 로그 확인), `enabled:true,ready:false`는 최초 인증 접속 전에도 정상일 수 있다. `enabled:true`인 상태에서 실제 Google 사용자 2명으로 새 계정, 같은 맵 상호 표시, 교환, 연결 복원 검증. 접속 이후 `ready:true`인지 확인한다. 접속 인원을 5명까지 늘린다. 클라우드 저장소 권한이 부족하면 오류를 보여주고 경제 처리를 시작하지 않는다.
6. 서비스를 외부에 공유하기 전 기존 프로젝트 자산의 배포 권리 확인. 이번 업데이트에 새 원본 게임 자산이나 외부 서버팩은 추가하지 않았다.

공식 자료:
- https://docs.cloud.google.com/run/docs/triggering/websockets
- https://docs.cloud.google.com/run/docs/configuring/services/service-identity
- https://docs.cloud.google.com/run/docs/configuring/services/secrets
- https://firebase.google.com/docs/auth/admin/verify-id-tokens
- https://firebase.google.com/docs/auth/admin/manage-sessions

## 개발 검증
```sh
npm ci
npm run build:online
node scripts/build-online-catalog.mjs --check
npm test
# Chromium 설치 환경에서:
node tests/online-browser.cjs
# 실제 기본 URL에서 솔로/멀티 상태 UI 검증 (다른 터미널에서 온라인 OFF로 npm start 실행):
TEST_URL=http://127.0.0.1:8080 node tests/online-entry-browser.cjs
```
`scripts/build-online-catalog.mjs`는 저장소의 기존 게임 설정 및 두 JSON 표에서 온라인 카탈로그를 생성한다. 밸런스 변경 시 반드시 재생성한다. 테스트는 로컬 WebSocket + 메모리 저장소 및 테스트 인증기를 사용하며 실제 Google 계정·실제 Firestore에 연결하지 않는다. 5개 브라우저 동시 접속, 6번째 거절, 실제 UI 교환, 양쪽 변경 재확인, 재접속 저장, 보스 공유·중복 사망 방지 및 타이머 경계가 포함되어 있다. Cloud Run 배포·실계정과 장기간 플레이는 배포 후 별도 검증한다.
