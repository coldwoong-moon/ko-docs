<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SmithDB 기반 API로 마이그레이션하기

더 빠른 에이전트 관측성을 위해 기존 LangSmith SDK 메서드를 SmithDB 기반의 대응 메서드로 마이그레이션합니다.

## 배경

2026년 5월, LangChain은 최신 AI 에이전트를 위해 만든 새로운 관측성 데이터베이스인 [SmithDB](https://www.langchain.com/blog/introducing-smithdb?utm_source=docs)를 출시했습니다. SmithDB는 모든 주요 관측성 워크로드에서 업계 최고 수준의 성능을 제공해 LangSmith의 핵심 경험을 획기적으로 빠르게 만듭니다.

SmithDB로 트레이스를 쿼리하려면 새 SDK 메서드가 필요합니다. 이 가이드는 코드베이스를 마이그레이션하는 데 도움을 줍니다.

이 마이그레이션은 LangSmith에서 데이터를 다시 읽거나 [영향을 받는 메서드와 엔드포인트](#affected-methods-and-endpoints)를 호출하는 코드에만 영향을 줍니다. 트레이스 전송은 영향을 받지 않습니다. `@traceable`, `traceable`, 프레임워크 통합, OpenTelemetry 등으로 추적만 하는 코드는 이 마이그레이션을 위해 변경하거나 SDK를 업그레이드할 필요가 없습니다. 같은 코드에서 실행을 쿼리하거나, 기존 실험을 평가하거나, 피드백을 만들거나, 실행을 공유하거나, 주석 대기열을 사용한다면 그 호출을 마이그레이션하세요.

!!! note

    셀프 호스팅에서 새 메서드를 사용하려면 배포가 트레이스를 ClickHouse에 저장하든 SmithDB에 저장하든 LangSmith 버전 0.16 이상이 필요합니다. SmithDB를 먼저 설치할 필요는 없습니다. 0.16으로 업그레이드하는 즉시 코드 마이그레이션을 시작하세요. 일부 작업에는 이후 릴리스나 추가 매개변수가 필요합니다.

    - **주석 대기열 항목**: 항목 엔드포인트에는 메서드에 따라 v0.16.14에서 v0.17.1까지의 버전이 필요합니다. [주석 대기열: 실행 추가](smithdb-sdk-migration-feedback.md#annotation-queues-add-runs)와 [주석 대기열: 실행 읽기](smithdb-sdk-migration-feedback.md#annotation-queues-read-runs)를 참고하세요.
    - **`runs.retrieve`**: v0.18 미만의 SmithDB 전용 배포에서는 `start_time`을 전달하세요. [실행: 조회](smithdb-sdk-migration-runs.md#runs-retrieve)를 참고하세요.
    - **피드백 만들기**: v0.18 미만의 SmithDB 전용 배포에서는 실행의 `start_time`을 전달하세요. [피드백: 만들기](smithdb-sdk-migration-feedback.md#feedback-create)를 참고하세요.

## 마이그레이션해야 하는 이유

- SmithDB에서는 쿼리가 최대 12배 빠르게 실행됩니다. [벤치마크](https://www.langchain.com/blog/introducing-smithdb?utm_source=docs#performance)를 참고하세요.
- LangSmith Cloud에서는 새 쿼리 엔드포인트의 속도 제한이 사용 중단된 엔드포인트보다 높습니다.
- [트레이스](smithdb-sdk-migration-traces.md)와 [스레드](smithdb-sdk-migration-threads.md) 전용 메서드가 실행을 직접 필터링하는 방식을 대체합니다.
- 사용 중단된 메서드는 LangSmith Cloud에서는 2027년 2월 15일에, 셀프 호스팅에서는 ClickHouse가 꺼질 때, 늦어도 v0.19에서 동작을 멈춥니다. 일찍 마이그레이션하면 막판에 서두르지 않아도 됩니다.

## AI 에이전트로 마이그레이션하기

다음 프롬프트를 코딩 에이전트에 복사하세요. 에이전트는 먼저 변경 사항을 쉬운 말로 요약하고 진행 승인을 기다립니다. 그런 다음 사용 중단된 엔드포인트에 대한 모든 SDK 메서드와 직접 API 호출을 찾고, 승인을 기다린 뒤 로컬에서 마이그레이션합니다. 승인한 경우에만 푸시하고 풀 리퀘스트를 엽니다.

??? note "사용 중단된 LangSmith 엔드포인트에서 마이그레이션하기"

    이 코드베이스를 사용 중단된 LangSmith API 엔드포인트에서 마이그레이션하도록 도와줘. LangSmith Cloud에서는 2027년 2월 15일에 동작을 멈춰. 셀프 호스팅에서는 ClickHouse가 꺼질 때, 늦어도 v0.19로 업그레이드할 때 동작을 멈춰. 호출은 LangSmith SDK(Python, TypeScript/JavaScript, Go, Java)를 거칠 수도 있고 HTTP로 직접 할 수도 있으니 모두 처리해.

    4단계로 순서대로 작업해. 단계에 STOP이라고 적힌 곳에서만 멈추고 내 진행 승인을 기다려. 내가 2단계를 승인하기 전에는 어떤 파일도 편집하지 마.

    **1단계: 쉬운 말로 요약하기(읽기 전용)**

    기준 자료: 먼저 https://docs.langchain.com/langsmith/smithdb-sdk-migration.md 를 가져와(언어별 최소 SDK 버전, 예외 변경, 중단된 메서드). 그런 다음 이 코드베이스에 필요한 영역 페이지만 가져와. 각 페이지에는 Python, TypeScript, Go, Java, cURL의 이전/이후 예제가 있어.

    - 프로젝트의 실행 검색하기: https://docs.langchain.com/langsmith/smithdb-sdk-migration-query-runs.md
    - ID로 실행 하나, 그 하위 실행, URL 가져오기: https://docs.langchain.com/langsmith/smithdb-sdk-migration-runs.md
    - 트레이스, 토큰 및 비용 집계, 한 트레이스의 실행 쿼리하기: https://docs.langchain.com/langsmith/smithdb-sdk-migration-traces.md
    - 스레드와 한 스레드의 트레이스 쿼리하기: https://docs.langchain.com/langsmith/smithdb-sdk-migration-threads.md
    - 데이터셋에 대한 실험의 실행 쿼리하기: https://docs.langchain.com/langsmith/smithdb-sdk-migration-experiments.md
    - 피드백, 주석 대기열, 공유된 실행: https://docs.langchain.com/langsmith/smithdb-sdk-migration-feedback.md

    그런 다음 이 코드베이스를 모르는 사람에게 설명해. 코드와 파일 경로 없이 짧은 항목 최대 5개로 작성해.

    - LangSmith가 무엇을 바꾸는지 한 문장으로.
    - 마이그레이션해야 하는 이유: LangSmith가 왜 이렇게 바꿨고 우리에게 어떤 이점이 있는지(가이드의 "Why migrate" 절 참고. 더 높은 속도 제한은 LangSmith Cloud에만 적용됨).
    - 사용 중단된 엔드포인트가 우리에게 언제 동작을 멈추는지(이 프롬프트의 맨 위 참고: Cloud는 날짜, 셀프 호스팅은 릴리스), 아무것도 하지 않으면 무엇이 깨지는지.
    - 빠르게 검색했을 때 이 코드베이스에서 영향을 받는 것으로 보이는 부분(예: "평가 스크립트").
    - 대략적인 작업 규모: 소, 중, 대.

    그런 다음 STOP하고 2단계로 진행할지 나에게 물어봐.

    **2단계: 목록 작성과 계획(읽기 전용)**

    저장소 전체(앱 코드, 스크립트, 노트북, 테스트, CI 및 인프라 구성, 사용하는 모든 언어)에서 가이드 개요 페이지의 "Affected methods and endpoints" 절에 있는 모든 SDK 메서드와 엔드포인트를 검색해.

    - Python, TypeScript/JavaScript, Go, Java/Kotlin의 SDK 호출. Go와 Java에서는 일부 대체 항목이 새 서비스 아래에서 비슷한 이름을 유지하므로, 이름만이 아니라 가이드의 이전/이후를 기준으로 대조해.
    - 피드백 만들기(`create_feedback`, `createFeedback`, `Feedback.New`, `feedback().create()`): 메서드와 엔드포인트는 이름을 유지하지만 이제 프로젝트(세션) ID가 필수야. 이를 전달하지 않는 호출을 모두 나열해.
    - `/api/v1`이 있든 없든, 원시 URL이든 조립한 URL이든, 어떤 HTTP 클라이언트(requests, httpx, fetch, axios, net/http, OkHttp, curl)로든 사용 중단된 경로를 직접 호출하는 HTTP 호출.
    - tests, fixtures, templates, task 폴더 아래의 파일도 실제 LangSmith를 대상으로 실행되면(스크립트, 빌드 단계, 노트북) 호출 위치로 간주해.
    - 호출 구문이 아니라 메서드 이름을 대조해. 메서드는 뒤에 괄호 없이 참조로 전달될 수 있어(`asyncio.to_thread`, `functools.partial`, 콜백, `getattr`).

    원시 HTTP 호출은 원시 HTTP 호출로 유지해. 가이드의 cURL 예제를 따라 경로, 요청 본문, 응답 처리, 페이지 처리만 변경해. SDK 메서드를 쓰면 더 간단해질 원시 호출은 4단계를 위해 적어 둬.

    다음 열이 있는 표를 보여 줘: 파일:줄, 언어, SDK 또는 HTTP, 현재 호출, 대체 항목, 위험.

    다음은 위험으로 표시해: 실행 쿼리에서 `total_tokens`, `total_cost`, `prompt_*`, `completion_*`을 읽는 코드(더 이상 하위 실행을 포함하지 않음. 프롬프트와 완성으로 나눈 실행별 합계를 유지하려면 `include_subtree_usage`를 전달하고, 트레이스 합계에는 트레이스 쿼리와 그 집계를 사용), 시작 시각을 전달하지 않는 실행 쿼리(v1은 전체 기록을 검색했지만 v2의 기본값은 지난 하루), 마이그레이션한 호출 주변에서 이전 예외 클래스를 잡는 코드(Python에서는 여전히 `Client`나 `AsyncClient`에서 직접 호출하는 메서드가 계속 `langsmith.utils` 클래스를 발생시킴. 가이드의 Exceptions 절 참고).

    언어별로 현재 버전, 최신 안정 버전, 가이드의 최소 버전을 나열해.

    호출 위치가 약 20개를 넘으면, PR별 호출 위치 수와 함께 작업을 영역별(폴더, 서비스, 패키지 하나씩)로 별도의 PR로 나누자고 제안하고 어느 것부터 할지 물어봐. 그러면 3단계는 내가 고른 PR만 다뤄.

    Python에서는 이벤트 루프 안이나 여러 스레드에서 실행되는 동기 코드(동기 웹 핸들러, 스레드 풀, 동기 LangGraph 노드 등)인 호출 위치를 각각 결정 사항으로 표시해. 새 메서드는 그곳에서 비동기야.

    나에게 필요한 모든 결정에 번호(1, 2, 3...)를 매기고 각각 제안하는 답을 함께 적어서, 내가 하나씩 승인하거나 거부할 수 있게 해(예: "1 예, 2 아니요, 3 예").

    그런 다음 STOP하고 내 승인을 기다려.

    **3단계: 마이그레이션(승인 후, 내가 승인한 범위와 결정만)**

    1. 사용 중인 각 LangSmith SDK를 최신 안정 릴리스로 업그레이드해(잠금 파일도 포함: uv.lock/poetry.lock, package-lock/pnpm-lock/yarn.lock, go.sum, Gradle/Maven). 가이드의 최소 버전은 하한일 뿐이야. 최신 릴리스가 이 마이그레이션과 무관한 것을 깨뜨리면 동작하는 가장 새로운 버전을 사용하되 최소 버전보다 낮추지 말고, PR에 이유를 적어.
    2. 표의 각 호출 위치를 마이그레이션해. v2 쿼리는 프로젝트 이름이 아니라 `project_ids`(UUID)를 받아. 일반 프로젝트는 가이드에 나온 대로 이름으로 확인해. 프로젝트가 에이전트 환경, 실험, 워크스페이스 평가자라면 https://docs.langchain.com/langsmith/resolve-an-agent 를 사용해 확인하자고 제안하고, 이 기능이 베타이며 더 새로운 SDK와 서버가 필요하다는 점을 표시해. Python에서는 `client.runs`, `client.threads`, `client.traces`, `client.datasets`, `client.annotation_queues`, `client.public` 등의 메서드가 비동기이고, `create_feedback` 같은 다른 `Client` 메서드는 동기로 유지돼. 비동기 코드(비동기 함수, FastAPI `async def` 핸들러, 비동기 LangGraph 노드, 노트북 등)에서는 `client.runs.query()`처럼 페이지로 나뉜 결과를 모든 페이지에 걸쳐 순회하려면 `async for`를 사용하고, 첫 페이지를 가져오려면 페이지네이터를 `await`해. 페이지로 나뉘지 않는 메서드에는 `await`를 사용해. 동기 스크립트에서는 마이그레이션한 호출을 하나의 `async def`에 넣고 `asyncio.run()`으로 한 번 실행해. 결정 사항으로 표시한 호출 위치는 내가 고른 대로 해. 가이드의 "Python troubleshooting" 절을 참고해.
    3. 변경한 모든 언어의 테스트, 린터, 빌드를 실행해. 2단계의 검색을 다시 실행해 아무것도 찾지 못한다는 것을 보여 주거나, 남은 항목을 각각 설명해.
    4. 변경은 로컬에 유지해. 커밋하되 푸시하지 마. 파일별로 무엇이 왜 바뀌었는지, 검토할 것이 남았는지 요약해 보여 줘. 그런 다음 STOP해. 내가 승인한 경우에만 푸시하고 풀 리퀘스트를 열어.

    **4단계: 피드백과 후속 작업**

    1. 2단계에서 적어 둔 원시 HTTP 호출 중 SDK 메서드를 대신 사용할 수 있는 것을 나열해. 각각에 대해 SDK가 그 호출 위치에 주는 이점을 설명해. 예를 들어 자동 페이지 처리, 속도 제한과 서버 오류에 대한 백오프 재시도, 필드 이름 변경을 잡아내는 타입이 지정된 매개변수, 엔드포인트가 제거되기 전의 사용 중단 경고, 환경에서 읽는 구성과 그 밖에 해당하는 모든 것. 그런 다음 별도의 변경으로 전환할지 물어봐. 해당하는 것이 없으면 건너뛰어.
    2. 가이드가 다루지 않았거나 잘못 설명한 내용을 LangChain에 보낼 수 있는 짧은 메모로 나열해. 비어 있더라도("보고할 내용 없음") 항상 이 메모로 끝내.

    **규칙**

    - 가이드가 호출 위치나 매개변수를 다루지 않으면 먼저 나머지 LangSmith 문서(https://docs.langchain.com/langsmith, API 레퍼런스 포함)를 검색해. 그런 다음 근거가 되는 문서 링크와 함께 대체 방안을 제안하며 나에게 묻거나, 아무것도 찾지 못했다고 말해. 다루지 않은 변경을 내 승인 없이 적용하지 마.
    - 테스트하는 동안 쓰기 엔드포인트를 호출하거나 LangSmith 데이터를 변경하지 마.
    - 내 승인 없이 브랜치를 푸시하거나, 풀 리퀘스트를 열거나, GitHub에 무엇이든 게시하지 마.

## 사용 중단과 제거

각 SDK 메서드와 그 기반 엔드포인트는 사용 중단 날짜가 같습니다.

| 배포 | 사용 중단 | 제거 |
|---|---|---|
| 모든 Cloud 리전 | 2026년 7월 말 | 2027년 2월 15일 |
| 셀프 호스팅 | `v0.16` | `v0.19` |

LangSmith가 API 엔드포인트와 SDK 메서드를 사용 중단하고 제거하는 방식에 대한 자세한 내용은 [API 및 SDK 사용 중단 정책](endpoint-deprecation.md)을 참고하세요.

## 최소 SDK 버전

새 SDK 메서드는 다음 SDK 버전부터 사용할 수 있습니다.

| 언어 | 패키지 | 최소 버전 |
|---|---|---|
| Python | `langsmith` | `>=0.10.15` |
| TypeScript | `langsmith` | `>=0.8.9` |
| Java | `langsmith-java` | `0.1.0-beta.22` |
| Go | `langsmith-go` | `v0.25.4` |
| CLI | `langsmith-cli` | `v0.2.44` |

[LangSmith CLI](langsmith-cli.md)는 같은 SmithDB 기반 엔드포인트를 쿼리하며 `v0.2.44` 이상이 필요합니다.

`langsmith` 0.12.0부터 Python 패키지는 `httpx`의 포크인 [`httpx2`](https://pypi.org/project/httpx2/)에 의존하며 더 이상 `httpx`를 설치하지 않습니다. 새 메서드는 `httpx2`로 요청을 보냅니다. 코드가 선언 없이 `httpx`를 임포트하거나 테스트에서 HTTP 호출을 모킹한다면 [테스트에서 새 메서드 모킹하기](#mocking-the-new-methods-in-tests)를 참고하세요.

## 셀프 호스팅 관련 참고

- [기존 설치를 SmithDB로 마이그레이션하기 시작](https://docs.langchain.com/langsmith/self-host-smithdb-install#before-you-begin)하기 전에 SDK와 API 마이그레이션을 완료하세요.
- ClickHouse가 비활성화되면 사용 중단된 메서드가 동작을 멈춥니다.
- 가능한 경우 SDK는 설명 없이 실패하는 대신 업그레이드할 버전을 알려 주는 경고나 오류를 발생시킵니다.

## 사용 중단된 엔드포인트의 호출자 찾기

**Deprecated API Usage** 보고서는 최근 사용 중단된 엔드포인트를 호출한 API 키와 그 키의 소유자를 보여 줍니다. 마이그레이션해야 하는 팀을 식별하는 데 사용하세요.

셀프 호스팅 LangSmith에서 이 보고서를 사용하려면 v0.18 이상이 필요합니다. 조직 관리자는 조직 설정에서, 워크스페이스 관리자는 워크스페이스 설정에서 열 수 있습니다.

소유자에게 연락하려면 다음과 같이 하세요.

1. **Settings** > **Deprecated API Usage**로 이동합니다.
2. **Reach owners** > **Export for mail merge**를 선택해 소유자 이메일 주소와 메시지 초안이 있는 CSV를 내려받습니다.
3. 소유자에게 메시지를 보내 팀이 사용 중단된 호출을 교체하도록 요청합니다. 보고서를 다시 확인해 새 호출이 멈췄는지 확인하세요.

## 영역별 메서드

각 메서드의 이전과 이후 변경 사항은 해당 영역의 페이지에 설명되어 있습니다.

- **[실행 쿼리하기](smithdb-sdk-migration-query-runs.md)**

    필터, 필드 프로젝션, 정렬, 페이지 처리로 프로젝트의 실행을 검색합니다. 마이그레이션에서 다루는 범위가 가장 넓습니다.

- **[실행 조회하기](smithdb-sdk-migration-runs.md)**

    ID로 실행 하나를 가져오고, 하위 실행을 불러오고, LangSmith UI에서 실행의 URL을 만듭니다.

- **[트레이스](smithdb-sdk-migration-traces.md)**

    프로젝트의 트레이스를 쿼리하고, 토큰과 비용 집계를 읽고, 한 트레이스에 속한 실행을 나열합니다.

- **[스레드](smithdb-sdk-migration-threads.md)**

    프로젝트의 스레드를 쿼리하고 한 스레드에 속한 트레이스(턴)를 나열합니다.

- **[데이터셋 실험 실행](smithdb-sdk-migration-experiments.md)**

    페이지 처리와 피드백 점수 정렬을 포함해, 데이터셋에 대한 실험이 기록한 실행을 쿼리합니다.

- **[피드백과 공유](smithdb-sdk-migration-feedback.md)**

    실행에 피드백을 만들고, 주석 대기열에 실행을 추가하고, 실행을 공유하거나 공유를 해제하고, 공개로 공유된 실행을 읽습니다.

## 영향을 받는 메서드와 엔드포인트

아래의 모든 SDK 메서드와 API 엔드포인트는 사용 중단되었으며 위의 제거 날짜에 동작을 멈춥니다. 코드베이스에서 모두 검색하세요. 엔드포인트 경로는 `/api/v1`을 기준으로 하며, 별도로 언급한 경우를 제외하고 영역 페이지에 각각의 이전/이후 예제가 있습니다.

### SDK 메서드

=== "Python"

    `Client`와 `AsyncClient`에서 사용 중단된 메서드는 다음과 같습니다.

    | 사용 중단됨 | 대체 항목 |
    |---|---|
    | `list_runs()` | `client.runs.query()` |
    | `read_run()` | `client.runs.retrieve()` |
    | `get_run_url()` | `client.runs.get_url()` |
    | `list_threads()` | `client.threads.query()` |
    | `read_thread()` | `client.threads.list_traces()` |
    | `share_run()` | `client.runs.share.create()` |
    | `unshare_run()` | `client.runs.share.delete()` |
    | `read_run_shared_link()`, `run_is_shared()` | `client.runs.retrieve(selects=["SHARE_URL"])` |
    | `list_shared_runs()` | `client.public.runs.query()` |
    | `read_shared_run()` | `client.public.runs.retrieve()` |
    | `get_experiment_results()` | `client.datasets.experiment_runs.query()` |
    | `add_runs_to_annotation_queue()` | `client.annotation_queues.items.create()` |
    | `list_runs_from_annotation_queue()`, `get_run_from_annotation_queue()` | `client.annotation_queues.items.list()` |
    | `delete_run_from_annotation_queue()` | `client.annotation_queues.items.delete_all()` |
    | `evaluate_run()`, `aevaluate_run()` | 대체 항목 없음: 평가자를 직접 실행하고 `create_feedback()`으로 결과를 기록하세요 |

    !!! note

        `evaluate()`와 `aevaluate()`는 계속 지원됩니다. `langsmith` 0.15.0부터 SmithDB가 쿼리를 처리하는 모든 곳에서 `POST /api/v2/runs/query`를 사용합니다. 이중 백엔드 동작, ClickHouse 전용 배포, 사용 중단 보고서는 [기존 실험 평가하기](#evaluate-existing-experiments)를 참고하세요.

    `client.<resource>` 대체 항목(`client.runs`, `client.threads` 등)은 `Client`에서 비동기이며, `create_feedback` 같은 다른 `Client` 메서드는 동기로 유지됩니다. `client.runs.query()`처럼 페이지로 나뉘는 메서드는 `AsyncPaginator`를 반환합니다. 모든 페이지의 개별 실행을 순회하려면 `async for`를 사용하고, 첫 페이지를 가져오려면 `await`하세요. `async for`를 사용하기 전에 페이지네이터를 `await`할 필요는 없습니다. 페이지로 나뉘지 않는 메서드에는 `await`를 사용하세요. 동기 코드에서는 같은 `Client`를 유지하고, 마이그레이션한 호출을 하나의 `async def`에 넣어 `asyncio.run()`으로 한 번 실행하세요([Python 문제 해결](#python-troubleshooting) 참고). 이 메서드들은 `selects`에 나열한 필드만 반환하므로 `"ID"`를 포함하세요.

### 엔드포인트

| 사용 중단됨 | 대체 항목 | 영역 |
|---|---|---|
| `POST /runs/query` | `POST /api/v2/runs/query` | [실행 쿼리하기](smithdb-sdk-migration-query-runs.md) |
| `GET /runs/{run_id}` | `GET /api/v2/runs/{run_id}` | [실행 조회하기](smithdb-sdk-migration-runs.md) |
| `POST /runs/group` | `POST /api/v2/threads/query` | [스레드](smithdb-sdk-migration-threads.md) |
| `GET /runs/{run_id}/share` | `GET /api/v2/runs/{run_id}?selects=SHARE_URL` | [피드백과 공유](smithdb-sdk-migration-feedback.md) |
| `PUT /runs/{run_id}/share` | `POST /api/v2/runs/{run_id}/share` | [피드백과 공유](smithdb-sdk-migration-feedback.md) |
| `DELETE /runs/{run_id}/share` | `DELETE /api/v2/runs/{trace_id}/share` (트레이스 ID를 받음) | [피드백과 공유](smithdb-sdk-migration-feedback.md) |
| `POST /datasets/{dataset_id}/runs` | `POST /api/v2/datasets/{dataset_id}/experiment-runs` | [데이터셋 실험 실행](smithdb-sdk-migration-experiments.md) |
| `GET /public/{share_token}/run/{run_id}` | `GET /api/v2/public/{share_token}/run/{run_id}` | [피드백과 공유](smithdb-sdk-migration-feedback.md) |
| `POST /public/{share_token}/runs/query` | `POST /api/v2/public/{share_token}/runs/query` | [피드백과 공유](smithdb-sdk-migration-feedback.md) |

주석 대기열 실행 엔드포인트는 `/api/v1/platform/annotation-queues` 아래의 대기열 항목 API로 옮겨졌습니다. 대기열에 실행을 추가하려면 [주석 대기열: 실행 추가](smithdb-sdk-migration-feedback.md#annotation-queues-add-runs)를 참고하세요. 대기열 항목을 나열하고 개수를 세려면 [주석 대기열: 실행 읽기](smithdb-sdk-migration-feedback.md#annotation-queues-read-runs)를 참고하세요. 다른 엔드포인트의 요청과 응답 형태는 [API 레퍼런스](https://docs.langchain.com/langsmith/smith-api)를 참고하세요.

| 사용 중단됨(`/annotation-queues/...`) | 대체 항목(`/api/v1/platform/annotation-queues/...`) |
|---|---|
| `POST /{queue_id}/runs`, `POST /{queue_id}/runs/by-key` | `POST /{queue_id}/items` |
| `GET /{queue_id}/runs`, `GET /{queue_id}/run/{index}` | `GET /{queue_id}/items` |
| `GET /{queue_id}/runs/resolve/{queue_run_id}` | `GET /{queue_id}/items/{item_id}/placement` |
| `PATCH /{queue_id}/runs/{queue_run_id}` | `PATCH /{queue_id}/items/{item_id}` |
| `DELETE /{queue_id}/runs/{queue_run_id}`, `POST /{queue_id}/runs/delete` | `POST /{queue_id}/items/delete` |
| `GET /{queue_id}/size`, `GET /{queue_id}/total_size`, `GET /{queue_id}/total_archived` | `GET /{queue_id}/items/count` |
| `POST /status/{annotation_queue_run_id}` | `POST /items/{queue_item_id}/status` |

v2 엔드포인트는 이름이 아니라 프로젝트 ID를 받습니다. 이름을 확인하려면 `GET /api/v2/sessions?name=<project-name>`을 호출하고 `items[0].id`를 읽으세요.

조직 범위 서비스 키로 API를 호출한다면 모든 요청에 대상 워크스페이스를 보내세요. `X-Tenant-Id` 헤더를 전달하거나, SDK의 경우 `LANGSMITH_WORKSPACE_ID`를 설정하거나, 클라이언트에 워크스페이스 ID를 전달하세요(Python에서는 `Client(workspace_id=...)`, TypeScript에서는 `new Client({ workspaceId })`). 이 값이 없으면 모든 v2 호출이 `403 Forbidden`을 반환합니다. 키 범위에 대한 자세한 내용은 [관리 개요](administration-overview.md)를 참고하세요.

## 예외

=== "Python"

    SmithDB 기반 메서드는 레거시 `langsmith.utils` 예외 클래스 대신 새 예외 클래스를 발생시킵니다.

    새 메서드(`client.runs.*`와 이 가이드의 다른 대체 항목)만 이 클래스를 발생시킵니다. `read_project()`처럼 `Client`나 `AsyncClient`에서 직접 호출하는 메서드는 여전히 `langsmith.utils`의 예외를 발생시킵니다. 둘 다 잡으려면 [Python 문제 해결](#python-troubleshooting)을 참고하세요.

    | 이전(`langsmith.utils`) | 이후(`langsmith`) | 참고 |
    |---|---|---|
    | `LangSmithError` | `LangsmithError` | SDK의 기본 예외 클래스. 대소문자가 변경되었습니다 |
    | `LangSmithAPIError` | `InternalServerError` | 5xx |
    | `LangSmithRequestTimeout` | `APITimeoutError` | 요청이 타임아웃되면 발생합니다 |
    | `LangSmithUserError` | *(제거됨)* | 직접 대응하는 항목이 없습니다. 조직 범위 키의 403은 이제 `PermissionDeniedError`를 발생시키고, 클라이언트 측 인수 검증은 이제 표준 `ValueError`나 `TypeError`를 발생시킵니다 |
    | `LangSmithRateLimitError` | `RateLimitError` | 429 |
    | `LangSmithAuthError` | `AuthenticationError` | 401 |
    | `LangSmithNotFoundError` | `NotFoundError` | 404 |
    | `LangSmithConflictError` | `ConflictError` | 409 |
    | `LangSmithConnectionError` | `APIConnectionError` | 클라이언트가 API에 연결할 수 없으면 발생합니다 |
    | `LangSmithExceptionGroup` | *(제거됨)* | 대응 항목 없음 |
    | *(사용할 수 없음)* | `APIError` | 신규: 모든 API 관련 오류의 기본 클래스. `message`, `request`, `body` 속성이 있습니다 |
    | *(사용할 수 없음)* | `APIStatusError` | 신규: 모든 4xx/5xx 상태 오류의 기본 클래스 |
    | *(사용할 수 없음)* | `BadRequestError` | 신규: 400 |
    | *(사용할 수 없음)* | `PermissionDeniedError` | 신규: 403 |
    | *(사용할 수 없음)* | `UnprocessableEntityError` | 신규: 422 |
    | *(사용할 수 없음)* | `APIResponseValidationError` | 신규: 응답이 예상 스키마와 일치하지 않으면 발생합니다 |

=== "cURL"

    변경 사항이 없습니다. 오류 처리는 이 마이그레이션의 영향을 받지 않습니다.

## 중단됨

다음 메서드는 중단되었습니다. 이 메서드들은 폐기된 `/feedback/formulas` 엔드포인트를 호출하며, 이 엔드포인트는 복합 피드백 v2에서 `410 Gone`을 반환하고 2026-08-20에 제거될 예정입니다. 복합 점수는 이제 [복합 평가자](composite-evaluators-ui.md)로 관리되며, 코드 평가자와 실행 규칙으로 복합 점수를 구현합니다. SDK 대체 항목은 없습니다.

### 피드백 공식 메서드

| Python | TypeScript |
|---|---|
| [`list_feedback_formulas`](https://reference.langchain.com/python/langsmith/client/Client/list_feedback_formulas) | NA |
| [`get_feedback_formula_by_id`](https://reference.langchain.com/python/langsmith/client/Client/get_feedback_formula_by_id) | NA |
| [`create_feedback_formula`](https://reference.langchain.com/python/langsmith/client/Client/create_feedback_formula) | NA |
| [`update_feedback_formula`](https://reference.langchain.com/python/langsmith/client/Client/update_feedback_formula) | NA |
| [`delete_feedback_formula`](https://reference.langchain.com/python/langsmith/client/Client/delete_feedback_formula) | NA |

## Python 문제 해결

### 기존 실험 평가하기

기존 실험을 `evaluate()`나 `aevaluate()`에 전달하거나 실험을 비교하면 Python SDK가 내부에서 실행을 불러옵니다. `langsmith` 0.15.0 이상에서는 ClickHouse도 쿼리를 처리하더라도 SmithDB가 쿼리를 처리하면 SDK가 `POST /api/v2/runs/query`를 사용합니다. ClickHouse만 쿼리를 처리하는 곳에서는 SDK가 여전히 `list_runs()`를 사용합니다.

이전 SDK 버전은 두 백엔드가 모두 활성화된 배포에서 `list_runs()`를 사용할 수 있습니다. SDK는 이러한 내부 호출의 사용 중단 경고를 표시하지 않지만, 워크스페이스의 사용 중단 보고서에 `POST /runs/query`로 나타날 수 있습니다.

SmithDB가 쿼리를 처리한다면 SDK를 업그레이드해 이러한 내부 호출을 마이그레이션하세요. `evaluate()`나 `aevaluate()` 호출은 변경할 필요가 없습니다. 직접 작성한 코드의 `list_runs()` 직접 호출은 별도로 마이그레이션하세요.

### 동기 코드에서 새 메서드 호출하기

같은 `Client`를 유지하고 코드가 실행되는 위치에 맞는 패턴을 고르세요.

- 동기 스크립트: 마이그레이션한 호출을 하나의 `async def`에 넣고 `asyncio.run()`으로 한 번 실행하세요.
- 노트북, 비동기 함수, FastAPI `async def` 핸들러, 비동기 LangGraph 노드 등: 페이지로 나뉜 결과의 모든 페이지에는 `async for`를, 첫 페이지나 페이지로 나뉘지 않는 호출에는 `await`를 사용하세요.
- 이벤트 루프가 이미 실행 중인 곳에서 `asyncio.run()`을 호출하면 `RuntimeError: asyncio.run() cannot be called from a running event loop`가 발생합니다. 대신 `async for`나 `await`를 직접 사용하세요.
- `Client`를 공유하는 여러 스레드(스레드 풀, FastAPI `def` 핸들러, 부하가 걸린 동기 LangGraph 노드 등)에서 `asyncio.run()`을 호출하면 `Event loop is closed`로 실패할 수 있습니다. 이 호출 경로에는 결정이 필요합니다. 비동기로 만들거나, 하나의 `asyncio.run()` 안에서 `asyncio.gather()`로 호출을 묶으세요.

```python
import asyncio

from langsmith import Client

client = Client()

async def fetch_runs(run_ids, project_id):
    return await asyncio.gather(
        *(client.runs.retrieve(run_id, project_id=project_id) for run_id in run_ids)
    )

runs = asyncio.run(fetch_runs(run_ids, project_id))
```

### 이전 메서드와 새 메서드의 오류 잡기

두 예외 계열은 `Exception` 외에 공통 기본 클래스가 없습니다. 두 종류의 호출을 모두 감싸는 코드는 둘 다 잡습니다.

```python
from langsmith import NotFoundError
from langsmith.utils import LangSmithNotFoundError

try:
    project = client.read_project(project_name="default")
    run = await client.runs.retrieve(run_id, project_id=str(project.id))
except (NotFoundError, LangSmithNotFoundError):
    ...
```

### 테스트에서 새 메서드 모킹하기

`langsmith` 0.12.0부터 새 메서드는 `httpx`가 아니라 [`httpx2`](https://pypi.org/project/httpx2/)로 요청을 보내므로 `respx`, `pytest-httpx`, `httpx.MockTransport`가 요청을 가로채지 못합니다. 대신 `client.runs`(또는 다른 리소스)의 메서드를 `AsyncMock`으로 패치하세요.

```python
from unittest.mock import AsyncMock, patch

from langsmith import Client

client = Client()

with patch.object(client.runs, "retrieve", AsyncMock(return_value=fake_run)):
    run = await client.runs.retrieve(run_id, project_id=project_id)
```
