# Issue #925 실패·미검증 원장

선행 환경과 SCOPED 실험을 제품 검증과 분리한다. 최초 관측을 보존하고 후속 결과만 추가한다. 운영 DB·백업·원시 로그는 공개하지 않는다.

## F925-001 — 인수 환경에서 DNS 실패 및 Docker/gh 부재

- LOCAL_PREP/BLOCKED, SCOPED. 선행 ChatGPT 환경;제품검증 미실행
- 원본: LOCAL:925-wip-preserved. 환경이 다른 SCOPED 인수, 로컬 재검증 필요. 실행하지 않은 제품 검증·게시·종료는 완료로 표시하지 않는다.

## F925-002 — 선행 SQLite3.46.1 합성 실험은 제품 migration admission이 아님

- SQLITE/NOT TESTED, SCOPED. Owner 전달 합성6PASS;명령/원본 bytes 미수신
- 원본: LOCAL:925-wip-preserved. 제품 better-sqlite3/full schema fresh/upgrade/rollback 필요. 실행하지 않은 제품 검증·게시·종료는 완료로 표시하지 않는다.

## F925-003 — 관계 계약 폐기 후 기존 타입·positive fixture와 schema 기대 목록의 전환 불일치

- UNIT/FAIL, SCOPED. WIP db01=23PASS/2FAIL;db02=26PASS/10FAIL;db03=29PASS/7FAIL. 명시 columns·PI primary 조건 및 제거 schema/index 기대 목록 교정 중
- 원본: LOCAL:925-wip-preserved. WIP source;최종 정확 source 전체 검증 필요. 실행하지 않은 제품 검증·게시·종료는 완료로 표시하지 않는다.

### F925-003 후속 — WIP 교정과 회복

- 전체 WIP 첫 실행4040PASS/49FAIL/3기존opt-inSKIP, 후속4101PASS/0FAIL/3기존SKIP를 구분 보존한다. 이후 신규 경계/문서/version 변경 뒤 final source 전체 검증이 필요하다.
- 보조 AST argument/regex·TS import/interop·새 테스트 scope와 UNKNOWN23·미존재 spec3은 준비 오류로 보존하고 실존 spec/직접 server import 및 기존 실행기를 사용했다. gate/timeout/retry/skip 완화 없음.

## F925-004 — 독립 DB QA의 미커버 복원/legacy fixture

- 외부 read-only qa_docs1회(gpt-6.2-sol/high 명시 요청, 실제 세부 메타데이터 미제공). 독립 자체 native6실험과41개 checksum 동일 관측은 SCOPED. #623 old-schema seed·복원본의 폐기 관계 포함 완전 비교 누락·fresh의 inherited0039 FK OFF 설명을 FAIL/BLOCKED로 지적했다.
- Manager는 historical SQL fixture seam·완전한0041 rows/schema/ledger 복원 비교·ledger INSERT 실패 rollback을 보강했다. native 및 인접 소비자49PASS/0FAIL은 SCOPED 회복이다. 0042는 새 FK toggle/부모 DROP을 요청하지 않고 41→42에서 FK ON이다. fresh/구버전 pending0039의 기존 runner 일시 FK OFF는 commit 전 전체 FK 검사·원상복귀와 데이터 보존을 검증하며 이를 모든 DDL 구간 FK ON으로 보고하지 않는다.
- 최종 exact source의 독립 후속 검토/전체 workflow 결과는 실제 실행 뒤 Issue FINAL에 결속한다.

## F925-005 — 실제 recovery key root 경로 준비 차단

- 최초 #912 keygen은 PATH_MISSING/BLOCKED였다. 기존 private parent 아래 새 root로 재실행했으며 이전 시도/키/암호문을 임의 삭제하지 않았다.
- 승인된 운영 readonly Online Backup→AES-GCM backup/verify/격리 restore와 대응 이전 exact digest의 실제 API/auth/SQLite restart smoke PASS. backup ID와 image/source pair는 기계 인덱스에 연결했다. 운영 원본 쓰기0·운영 컨테이너 교체0이며 복원 사본에만 합성 자료를 썼다.
- runtime은 schema40/source111a897b이며 최신main0041 fixture와 구분한다. 기존 digest/key/암호문은 보존하고 자기 격리 container/volume만 정리했다. 새 candidate upgrade/게시 및 운영 적용은 별도 gate다.

### F925-003 후속 — 요청 음성 경계 보강

최종 준비의 신규4경계 테스트에서46PASS/4FAIL을 관측했다. 폐기 field 거부가 설비 PATCH 대신 무관한 공정 POST에 들어가 설비 수정에서 조용히 무시되는 원인을 확인하고 올바른 parser로 이동했다. null/문자열/배열 입력과 revision·원본 무변경을 재검증하며 검사 완화 없이 final source 검증을 요구한다.

### F925-003 후속 — 신규 Chromium 증거 fixture 교정

SCOPED #925 edit/readonly×3언어 최초6건은 숨겨진 Gantt에 toBeVisible을 요구해 FAIL했다. 먼저 일정에 진입해 인스턴스를 기억하고 실제 뒤로가기로 systems 복귀 후 숨은 동일 DOM을 비교하도록 수정했다. 증거 AC 식별자는 기존 v2 규격 AC01/AC05/AC07을 사용한다. 최초 trace/화면은 private 보존하며 final source 전체 Chromium 재검증 전 PASS로 표시하지 않는다.

### F925-004 후속 — 동일 upgrade DB와 공통 WBS 연결

독립 후속 qa_docs2회차는 기존 DB 지적의 보강을 확인했지만 AC4의 동일 업그레이드 DB→공통 WBS 연결 누락을 FAIL로 반환했다. 기존0041 fixture에 MCS→ACS A/B·ACS→설비·비활성 legacy를 유지한 채 직접·Summary subtree·Target archive·세 경로 공유 Task/Assignment를 넣어 0042 후 실제 queryWbsView를 실행하도록 기존 migration suite를 확장했다. 신규 assertion 최초12PASS/1FAIL은 기존 seed Task에도 유효 MCS 직접 연결이 남아 기대 Task4개와 달랐기 때문이며, 이 검사의 기존 seed는 시스템 링크를 비워 설비-only 음성 사례로 명시했다. 후속13PASS/0FAIL에서 유효 Task4/Assignment4/4MD·다른 ACS/설비 Task 제외·유지 행 동등/FK0를 확인했다(SCOPED). 고정 source 독립 재검토와 final workflow는 별도다.

### F925-003 후속 — browser history fixture

두 번째 SCOPED browser는6FAIL/기존음성1PASS였다. 제품의 탭 전환은 replaceState이므로 실제 history entry를 생성하지 않은 뒤로가기가 이전 문서로 이탈했다. 테스트에서 명시 history.pushState+popstate로 일정 entry를 만든 후 실제 goBack을 사용하도록 수정했다. 제품 navigation/history 정책은 바꾸지 않았다.

### F925-003 후속 — 정식 준비 포트/원장 metadata 차단

925-exact01은 clean ca33aeca에서 UNKNOWN0/missing0/선정136이지만 별도 작업의 localhost3100 서버 점유로 prepare BLOCKED였다. 제품 검사는 미실행이며 browser03 역시 포트 점유로 미실행이다. 다른 작업의 서버/DB/process를 건드리지 않고 해제 후 재실행한다. 신규 원장 event stage CHROMIUM은 validator의 기존 PLAYWRIGHT로 바로잡았으며 관측/실패 본문은 보존했다.

### F925-004 후속 — 독립 AC4 소스 검토 PASS（범위 한정）

세 번째 read-only qa_docs 검토는 immutable ca33aeca84e90d08e9996077f236b683555b570f의 동일0041 관계DB→0042→공통 queryWbsView 경로와 정확 Task4/Assignment4/4MD·다른 ACS/설비-only 제외·모든 유지 행 비교를 PASS로 반환했다. 실제 제품 재실행/admission·GHCR·Owner UAT를 수행했다고 주장하지 않았다. 이전 두 FAIL은 보존한다. 외부 역할 동시최대1/누적3, native spawn0, gpt-6.2-sol/high 명시 요청이며 세부 실제 metadata 미제공이다. Manager만 코드를 작성했다.

### F925-003 후속 — Next history state 보존

공유 포트와 분리한3102의 SCOPED browser04에서 첫 matrix1건은 실제 뒤로가기 후 Gantt identity 변경으로 FAIL했다. 수동 history fixture가 Next가 소유한 history.state를 빈 객체로 교체해 router 전이를 유발했다. 제품의 replaceState(window.history.state)와 같은 기존 Next state를 보존한 pushState로 fixture를 교정하고 실제 goBack·동일 DOM assertion은 유지한다. 이 대체 포트 진단은 정식 실행기/admission을 대신하지 않는다.

### F925-003 후속 — history 원인 확정과 진단 격리

진단06은3FAIL/4PASS였다. edit×3언어와 기존음성은PASS였고 readonly×3언어만 identity가 달랐다. 이전 Next state 가설만으로 해결되지 않았음을 보존한다. 실제 원인은 기존 ProjectPermissionRecheckBoundary가 popstate에서 readonly/만료 권한이면 의도적으로 hard reload하는 보안 계약이다. 제품 권한/복귀 정책은 변경하지 않았다. matrix의 화면 내 탭/폭 전환은 모두 같은 Gantt DOM을 요구하고, 실제 구URL history 복귀는 edit만 같은 DOM·readonly는 새 DOM과 올바른 systems 복귀를 요구하도록 보안 계약에 맞췄다.

final01-fast는 자체 보존한 진단 snapshot의 생성 JS가 루트 ESLint 탐색에 섞여 lint에서 중단됐다. 해당 실행기의 자체 lint process만 종료했고 보고서는 FAIL로 보존했다. 자기 진단5개 worktree 및 결과를 전용 private root로 git worktree move해 원본을 보존했으며 다른 작업/서버는 변경하지 않았다. ESLint ignore나 gate를 수정하지 않았다. 이전 source fast/admission은 재사용하지 않고 새 source에서 실행한다.

### F925-003 후속 — 기본 parent 원장 비교 차단

final02-fast는 version/discovery/Markdown PASS 뒤 원장 단계에서 FAIL했다. 바로 이전 commit의 잘못된 신규 event sourceSha=null을 실제 report SHA로 정정한 변경을 기본 HEAD^ append-only 비교가 감지했다. 잘못된 값/교정 이력은 Git과 최초 보고서에 보존하며, 이전 event의 사실을 지우지 않았다. 정정 후 본 후속을 append한 source에서 기본 parent 및 고정 main 비교를 모두 실제 실행하고 새 fast를 수행한다.

## F925-006 — 공유 임시 경로에서 백업 Git 경계 거부

final03-fast는 version/discovery/문서/원장/dependency/typecheck/lint PASS 뒤 전체 Unit에서4106PASS/2FAIL/기존opt-in3SKIP였다. 실패는 #912 실제CLI keygen과 다음 fixture의 outsideGit 경계 GIT_DESTINATION_REFUSED이며 그 외 제품 회귀는 PASS였다. 즉시 같은 source의 해당16건 분리 실행은16PASS/0FAIL이었다. 원본 guard/최초보고/stack은 보존한다. 원시 경로를 출력하지 않는 기존 CLI이므로 오염한 실제 프로세스·정확 경로는 확인하지 못했고 특정 다른 작업이 원인이라고 주장하지 않는다.

공유 host의 기본 임시 루트 의존성을 제거하기 위해 Git 밖 소유자0700 새 전용 TMPDIR를 만들고 모든 최종 fast/targeted/docker/admit/publisher를 동일 env TMPDIR·controlled Node launcher·source/base/fixture로 실행한다. 별도 작업/서버/기존 자료는 변경하지 않는다. 보안 guard·assertion·skip·timeout·retry·실행기는 그대로다. 새로운 격리 환경에서 전체 검사를 실제 실행하기 전 회복 PASS/admission으로 승격하지 않는다.

### F925-006 후속 — 실행 도구 런타임 교체로 중단

전용TMPDIR의 final04-fast는 version/discovery/문서/원장/dependency/typecheck PASS 후 lint SIGTERM으로 Interrupted/BLOCKED였다. 도구가 exec runtime 교체를 알렸으며 source/environment는 안정적이었다. Unit 이후 검사는 미실행이다. 중단 전 결과를 admission으로 재사용하지 않는다. 포트가 해제되면 같은 전용TMPDIR와 새 exact source로 우선 workflow를 다시 실행한다.

## F925-007 — 간접 Chromium 소비자의 폐기 mode 기대/선정 누락

정식 exact03의 source4ffbf189는 공통 전체4108PASS/0FAIL/기존opt-in3SKIP·production build PASS였다. targeted Unit도PASS였으나 추가 source inventory에서 #730/#737의 systemView 정상 응답 기대, 일부 KPI mock/밀도 fixture·Milestone warm-up의 폐기 필드, Milestone HTTP fixture의 구 mode 전달을 발견했다. 이 알려진 소비자 drift를 남긴 채 게시하지 않도록 자기 workflow/Chromium만 중단했다.38개 browser PASS·0FAIL은 partial이며 나머지 미실행/중단·snapshot audit BLOCKED를 보존하고 final admission에 사용하지 않는다.

기존 #730/#737 비교는 폐기 mode/metadata 부재와 systemIds 생략=미연결 포함 전체라는 현행 의미로 전환했고 raw Task/Assignment·진척·공수·범위·원본 무변경 단언을 유지했다. live API 거부와 legacy 저장 변환 음성은 유지한다. KPI mock의 폐기 응답/진단 필드·내부 positive mode와 warm-up query를 제거했다. Milestone fixture 실제11개 import 소비자를 전부 선정하고 기존 selector가 신규 fixture importer 누락을 검출하는 검사를 추가했다. SCOPED76PASS/0FAIL은 영향 매핑·KPI 교정 확인이다. 새 exact source 전체 workflow는 별도다.

### F925-007 source 범위 보충

76건 SCOPED 교정 검사는 HEAD4ffbf189 위의 dirty 소비자/매핑 변경에서 실행했다. event의 sourceSha는 당시 HEAD이며 exact bytes PASS나 admission을 뜻하지 않는다. 일부 준비 event에서 상속된 sourceNote의 원본 보고서 문구보다 각 event의 실제 command/actual/sourceScope 및 본 보충을 우선한다. 최초event/오류본문/Git교정이력은보존하고, 새 clean source에서는 필수 검사를 전부 실제 재실행한다. 최종서로다른source·fixture·환경의PASS를합치지 않는다.

## F925-008 — 기존 Chromium 기대와 폐기 후 계약 불일치

exact04(bb231d06)의 공통 전체4109PASS/0FAIL/기존opt-in3SKIP·buildPASS, targetedUnitPASS 뒤 Chromium은452PASS/4FAIL/기존before캡처1SKIP였다. source/environment stable이며 후속 docker/admit는 미실행이다. #719는 기존 #917 nullable 공정의 정상 dialog를 경고로 기대했고, #917 geometry는 삭제한 관계 action을 포함한4개를 기대했으며, request-state는 제거한 system aggregation selector를 조작했다. 공정 미지정 dialog·도움말 복귀, 유지 edit/roles/delete3개, 기존 horizon 입력 변경을 통한 정확4회조회·stale drilldown 잠금으로 교정한다. 기존 geometry/언어/데이터/키보드 단언을 유지한다.

기존 #454 before 전용 baseline 캡처1건은 LOGISTICS_CAPTURE=before일 때만 실행하는 역사 비교다. 현행 after 5폭 검사는 실제 PASS이며 해당 기존 skip 조건은 변경하지 않는다. 최종 보고에서 통과 case와 이 미실행 캡처를 구분한다. 원본 Chromium 결과·trace·snapshot audit를 private 보고서에 보존한다.

## F925-009 — 대량 Gantt geometry 검사 시간초과

같은 exact04의 #551 1000Task+2000Milestone peer Timeline 왕복·splitter·fullscreen·1024px resize 검사는 마지막 identity probe에서 기존30초를 초과해 FAIL했다. trace에는 이전 동작들이 완료돼 있고 단계별 rendering/RAF·splitter 지연이 관측됐지만 원인을 제품 회귀 또는 환경으로 단정하지 않는다. 기존5초 coordinator readiness·각5frame·전체3000행·30초·retry0·모든 identity/scroll/geometry/쓰기0 단언을 유지해 분리 재현한다. timeout 증가/skip/fixture 축소로 통과시키지 않는다. 새 final source 전체 검증은 별도다.

### F925-008/009 후속 — 분리 case4PASS와 audit 차단 분리

clean e624d34a의3102 private 분리실행은수정3건과변경없는대량Gantt를4PASS/0FAIL로반환했다. Gantt20.4초이며기존30초/3000행/5frame/5초readiness/단언은그대로다. 최초시간초과의근본원인은확정하지않는다. 진단snapshot을Git밖private경로로이동한orchestration의audit허용경로guard가BLOCKED를반환했으므로전체진단은BLOCKED다. 원본guard를완화하거나4PASS를admission으로전용하지않는다. 기존정식workflow의원래snapshot경로에서새finalsource전체검사·audit를실행한다.

### F925-003 후속 — 정식 Chromium 보고서의 trace viewer와 lint 탐색

exact05의clean88954a86는공통정적검사/typecheck후lint에서FAIL했다. 직전exact04가보존한HTMLtraceviewer의생성JS7파일을rootESLint가탐색해259errors를반환했다. 새제품회귀를PASS로숨기지않고Unit이후미실행으로보존한다. 자기exact04보고서전체를Git밖0700privatearchive로이동했으며모든파일의SHA256동등과원래경로mapping을검산·보존했다. lint설정/ignore/필수검사는변경하지않는다. 새source의전체workflow를재실행하며새로생긴정식최종증거는그원래보고경로에보존한다.

## F925-010 — 좁은 Grid reveal fixture의 오래된 page 좌표

clean bd8c1e86의정식exact06은공통4109PASS/0FAIL/기존opt-in3SKIP·buildPASS·targetedUnitPASS였고 Chromium455PASS/1FAIL/기존before캡처1SKIP였다. 기존수정3건과대량3000행Gantt(21.5초)는전체실행에서PASS였다. 새실패는#514의390px fullscreen에서두번째Task선택이다. trace의첫클릭77,318.5는Task의placeholder였지만다음클릭77,284.5는columnheader를가리켰고page.mouse.click가그절대좌표로클릭해선택단언이기존5초안에충족되지않았다. fixture가레이아웃사이에저장한page좌표를재사용했다. 제품Gantt변경이원인이라고확대하지않는다.

동일한visible Grid/cell intersection을현재cell상대좌표로전달하는locator.click의실제포인터입력으로교정해Playwright의stable/receives-events검사를받도록한다. force·timeout증가·retry·fixture축소·선택/날짜reveal/viewport/identity단언제거는없다. 모든5폭·일반/fullscreen검증을유지하고새clean source에서분리재현후정식전체workflow를다시실행한다. 최초report/trace/SHA256은소스밖privatearchive에원본그대로보존한다.

### F925-010 후속 — cell상대실제포인터 회복

clean c897e053의기존#514 narrow1case는390/768/1024/1440/1920px·fullscreen·각두Task선택/날짜reveal·넓은폭pageintersection등원본단언을그대로13.7초에PASS했다. 기존snapshot/dependency audit와원본sourceStable도PASS였다. 진단은기존허용보고경로에서audit후자기snapshot을소스밖으로이동보존했다. SCOPED이며새finalsource전체workflow/admission을대신하지않는다.

## F925-011 — legacy 화면/geometry 출력과 snapshot source guard

clean67721056의exact07은공통4109PASS/buildPASS/targetedUnitPASS/Chromium456PASS/0FAIL/기존before캡처1SKIP였으나snapshot audit에서BLOCKED였다. 실제root source/environment와snapshotHead/index/제품입력은안정적이었다. 이전에선정한55파일의8개legacyproducer가untracked55개와tracked역사증거123개를생성/변경했다. next-env.d.ts/tsconfig.json의별도허용생성변경과혼동하지않는다. 원본audit/trace/파일manifest를보존하고테스트456PASS만으로admission을허용하지않는다.

현행LOCAL_PREPR의#898출력경계를기존8producer에확장해새PNG/JSON을case별test.info().outputPath에생성하도록출력위치만이관한다. 역사자료·expected/input·화면/geometry단언·timeout/retry/skip·snapshot/의존성guard/ESLint ignore는변경하지않는다. 동일8파일을기존source/dependency검산으로SCOPED실행한뒤새finalsource에서필수전체workflow를다시실행한다.

F925-011보존범위: 최초report/runnerJSON/log/audit의before/after파일SHA256을원본으로보존했다. 소스경로에쓴PNG/JSON자체는기존runner의실패snapshot정리시제거됐으며그원시파일bytes가모두남아있다고주장하지않는다. 새출력경로에서는기존artifact수집으로검산한다. 제품/의존성입력은위guard와별도검산한다.

### F925-011 후속 — 기존8producer 전체파일112PASS와 audit PASS

clean ebd53de6의기존8파일전체case는112PASS/0FAIL이었다. 기존snapshot/dependency audit와root sourceStable도PASS이며새PNG/JSON은Playwright case출력에만생성됐다. 모든화면/geometry/키보드/데이터단언·예산/guard는동일하다. 진단snapshot은허용보고경로에서audit후소스밖에보존했다. SCOPED이며새finalsource의전체workflow/admission으로승계하지않는다.

## F925-012 — Chromium 캡처 시간초과와 호스트 재시작

`4acd49aa`의 exact08 공통 검증은 전체 Unit/Integration 4,109건과 production build를 통과했다. Chromium 부분 로그는 422 PASS와 4 FAIL을 기록했다. 리소스 캘린더 1건과 리소스 현황 3건에서 글꼴 준비가 끝난 뒤 화면 캡처가 기존 시간제한을 초과했다. 이후 호스트 재시작으로 workflow가 중단됐으며 종료 코드, 남은 케이스와 최종 snapshot audit는 확인되지 않았다. 자체 실행의 로그, 작업 사본과 당시 잠금 정보를 소스 밖에 보존했다.

재시작 후 동일 소스에서 캡처를 포함한 기존 4건을 분리 실행해 4 PASS와 기존 snapshot 및 의존성 audit PASS를 확인했다. 캡처 정체는 재현되지 않아 원인을 확정하지 못했다. 제품 코드와 테스트, 캡처 설정 및 시간제한을 유지하고 새 최종 소스에서 공식 전체 검증을 실행한다. 분리 결과는 SCOPED다.

## F925-013 — Git의 JSON 원장 읽기 버퍼 초과

exact09의 `93092246`은 버전·테스트 발견·Markdown을 통과하고 원장 Git 읽기에서 `ENOBUFS`로 종료했다. 1,052,756바이트의 JSON 인덱스가 Node의 기본 1MiB를 넘었다. 후속 검사는 실행되지 않았다. JSON 읽기에 기존 Markdown 원장과 같은 16MiB 상한을 적용했다. 1MiB 초과 합성 Git 인덱스에서 최초 오류를 재현하고, 수정 후 이전 이벤트 보존과 새 이벤트 추가를 포함한 원장 검사 23건이 통과했다. 기본 및 명시 main 기준 원장 검사도 통과했다. 전체 검증은 새 소스에서 수행한다.

## F925-014 — 390px Editor 진입 중 메뉴 닫힘

exact10의 `777c9e25`에서 공통 4,110건, production build 및 영향 Unit 1,237건이 통과했다. Chromium은 455 PASS, 1 FAIL, 기존 before 캡처 1 SKIP였다. 이전 캡처 실패 4건은 전부 통과했다. 신규 실패의 trace에서는 우클릭으로 작업 메뉴가 열린 뒤 문서 스크롤이 74px에서 52px로 바뀌며 메뉴가 닫혔다. 이후 수정 메뉴 항목을 찾지 못했다. 기존 메뉴는 문서 스크롤에 닫히도록 설계돼 있다. 첫 스크롤 이벤트의 정확한 콜백 순서는 미확인이다.

기존 fixture는 이미 보이는 Task도 화면 중앙으로 스크롤한 뒤 우클릭했다. 해당 준비를 필요한 거리만 이동하도록 교정했다. Case의 390px 폭, 두 높이, 실제 우클릭과 메뉴·Editor, geometry, 키보드와 기존 예산을 유지했다. 분리 Chromium은 기존 소스 3 PASS와 교정 소스 3 PASS였고 양쪽 snapshot audit도 통과했다. 교정 trace에서는 메뉴가 열린 뒤 최초 실패의 문서 이동과 닫힘이 나타나지 않았다. 원본과 분리 비교를 보존하고 새 최종 소스에서 전체 검증을 실행한다.
