<!-- 원문: https://docs.langchain.com/langsmith/view-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 보기

Trajectory 보기나 Details 보기를 사용해 LangSmith에서 에이전트 스레드를 살펴봅니다.

환경의 트레이스를 보려면 에이전트를 선택하고 **Tracing**으로 이동해 [환경](agent-environments.md)을 선택합니다. **Threads**, **Traces**, **Runs** 탭을 사용해 테이블에 나타나는 내용을 바꿉니다. 특정 행으로 좁히려면 [필터를 적용](filter-traces.md)하세요. 아무 행이나 클릭하면 측면 패널이 열립니다.

측면 패널은 [스레드](observability-concepts.md#threads)를 탐색의 기본 단위로 구성됩니다. UI는 각 [실행](observability-concepts.md#runs)을 고립된 객체로 다루는 대신 주변 대화를 계속 표시하므로, 실행이 에이전트의 더 넓은 실행 과정에서 어디에 해당하는지 이해할 수 있습니다.

!!! note

    Threads 탭과 Turns 보기는 `thread_id` 메타데이터 필드로 계측된 실행에서만 사용할 수 있습니다. 스레드 계측이 없으면 트레이스가 개별 실행으로 표시되며 Turns 보기에 접근할 수 없습니다.

측면 패널 위쪽에서 세 가지 보기를 사용할 수 있습니다.

- [**Trajectory**](#trajectory-view): 대화 계층입니다. [궤적](observability-concepts.md#trajectories)을 입력, 출력, 추론, 도구 호출, 서브에이전트 활동으로 훑어봅니다. 어디를 봐야 할지 찾을 때 사용합니다. 이 보기로 전환하려면 `T`를 누릅니다.
- [**Turns**](#turns-view): 턴별 요약입니다. 스레드의 각 턴을 입력과 출력이 표시되고 펼치거나 접을 수 있는 카드로 봅니다. 전체 대화를 렌더링하지 않고 구조를 개괄하고 싶을 때 사용합니다.
- [**Details**](#details-view): 디버깅 계층입니다. 특정 실행으로 들어가 입력, 출력, 시간, 토큰 수, 오류, 메타데이터를 살펴봅니다. 실행의 특정 시점에 무슨 일이 있었는지 이해할 때 사용합니다. 이 보기로 전환하려면 `D`를 누릅니다.

!!! note

    렌더링할 수 있는 메시지가 없는 스레드에서는 Trajectory 탭이 비활성화됩니다. 측면 패널의 기본값은 Details 보기입니다. LangSmith Cloud에서는 [트레이스 읽기를 제한하는 접근 정책](https://docs.langchain.com/langsmith/abac#threads-under-trace-conditions)이 사용할 수 있는 스레드 보기도 제한합니다.

Trajectory 보기로 대화의 흐름을 파악하고 집중할 곳을 찾은 다음, Details 보기로 전환해 특정 실행을 살펴보세요.

1. **Trajectory 보기에서 시작하기**

    스레드를 열고 Trajectory 보기로 전환해 전체 대화를 봅니다.

2. **조사하기**

    궤적을 훑어보며 잘못된 도구 결과, 예상치 못한 서브에이전트 핸드오프, 지연 시간 급증 같은 예상치 못한 동작을 파악합니다.

3. **실행 살펴보기**

    관련 메시지나 도구 호출을 클릭하면 그것을 만든 바로 그 실행에서 Details 보기가 열립니다. 입력, 출력, 시간, 오류, 메타데이터를 검토합니다.

4. **궤적으로 돌아가기**

    Trajectory 보기로 다시 전환해 대화를 계속 훑어봅니다.

## Trajectory 보기

특정 실행으로 들어가기 전에 Trajectory 보기를 사용해 전체 [궤적](observability-concepts.md#trajectories)을 훑어보고 잘못된 도구 결과, 예상치 못한 서브에이전트 핸드오프, 지연 시간 급증 같은 예상치 못한 동작을 파악하세요.

### Trajectory 보기에 표시되는 내용

궤적의 각 턴은 모델의 응답, 모델이 트리거한 도구 호출, 도구가 반환한 결과를 담은 하나의 블록으로 렌더링됩니다. 자식 실행을 열지 않고도 전체 궤적을 훑어보고 에이전트의 동작을 읽을 수 있습니다.

각 블록의 메타데이터 행에는 다음이 표시됩니다.

- **토큰 사용량:** 호출의 총 토큰
- **비용:** 호출의 총비용
- **모델 이름**
- [Details 보기](#details-view)의 해당 실행으로 연결되는 **LLM call** 링크(AI 메시지에 보이는 텍스트가 있을 때만 표시)

모델이 확장된 사고를 사용하면 **Thought** 블록이 어시스턴트 메시지와 함께 인라인으로 나타나며 기본적으로 접혀 있습니다. 클릭하면 그 턴에 대한 모델의 사고 과정이 펼쳐집니다.

**서브에이전트**는 대화에 별개의 동작으로 인라인 표시됩니다. 서브에이전트를 클릭하면 해당 서브에이전트의 메시지가 중첩된 보기로 열립니다. 뒤로를 클릭하면 부모 스레드로 돌아갑니다.

**도구 호출**은 이를 트리거한 어시스턴트 메시지와 함께 나타납니다. 각 도구 호출 카드에는 [Details 보기](#details-view)의 실행으로 연결되는 링크가 있습니다. 에이전트가 같은 도구를 반복하거나 여러 다른 도구를 병렬로 함께 호출하면 그 호출들은 하나의 묶인 행으로 접힙니다. 묶음을 펼치면 각 호출을 볼 수 있습니다.

스레드를 Markdown 파일로 다운로드하려면 Trajectory 보기의 다운로드 버튼을 사용하세요. 내보낸 파일에는 사람과 AI 턴, 도구 호출, 도구 결과가 있는 전체 대화 기록이 포함되며, 어떤 Markdown 뷰어에서든 읽을 수 있는 형식입니다.

### Trajectory 보기 사용자 지정하기

개별 실행의 메타데이터 키를 사용해 실행이 Trajectory 보기에 나타나는 방식을 제어할 수 있습니다.

- `ls_agent_type`: 에이전트와 유사한 실행의 메시지가 나타나는 위치를 제어합니다. 허용되는 값은 다음과 같습니다.

    | 값 | Trajectory 보기 동작 |
    |---|---|
    | `"root"` | 이 실행의 메시지가 기본 Trajectory 보기에 나타납니다. |
    | `"subagent"` | 이 실행의 메시지가 대화 스레드에서 서브에이전트 동작으로 나타납니다. |

    ```python
    @traceable(metadata={"ls_agent_type": "root"})
    def my_agent():
        ...
    ```

- `ls_message_format`: 자동 형식 감지를 재정의합니다. 허용되는 값은 다음과 같습니다.

    - `"langchain"`: LangChain 메시지 형식으로 파싱
    - `"completions"`: OpenAI Chat Completions 형식으로 파싱
    - `"responses"`: OpenAI Responses API 형식으로 파싱
    - `"anthropic"`: Anthropic 메시지 형식으로 파싱

- `LS_MESSAGE_VIEW_EXCLUDE`: 개별 실행을 Trajectory 보기에서 제외합니다. `langsmith`(Python과 JS)에서 상수를 임포트하거나 리터럴 문자열 `"ls_message_view_exclude"`를 사용하세요. 코드 예제는 [Trajectory 보기에서 실행 제외하기](trajectory-view-integrations.md#exclude-runs-from-the-trajectory-view)를 참고하세요.

    - `@traceable` / `traceable()`의 경우: 태그가 지정된 실행의 추적 컨텍스트 안에서 실행되는 자식 실행은 제외 설정을 상속합니다.
    - `wrap_openai` / `wrapOpenAI`, `wrapAISDK`, `RunTree.createChild`, LangChain `RunnableConfig`의 경우: 숨기려는 각 실행에 키를 설정하세요. 이 경우에는 자식 실행으로의 상속이 보장되지 않습니다.

이 메타데이터를 자동으로 설정하는 통합은 [Trajectory 보기 통합](trajectory-view-integrations.md)을 참고하세요.

## Turns 보기

Trajectory 보기처럼 전체 대화를 렌더링하지 않고 스레드의 구조를 한 턴씩 훑어보려면 Turns 보기를 사용하세요. 스레드의 각 턴은 루트 실행의 입력과 출력을 보여 주는 카드로 나타납니다. 카드의 화살표를 클릭하면 내용을 펼치거나 접을 수 있습니다.

Turns 보기는 다음과 같은 경우에 유용합니다.

- 스레드에 렌더링할 수 있는 메시지가 없는 경우(예: Trajectory 보기가 지원하지 않는 통합의 트레이스).
- 어떤 턴을 자세히 볼지 결정하기 전에 스레드의 구조를 빠르게 개괄하려는 경우.
- 채팅 형식의 대화로 정규화하지 않은, 턴별 원시 입력과 출력을 보려는 경우.

아무 턴이나 클릭하면 그 턴을 만든 실행에서 [Details 보기](#details-view)가 열립니다.

### Turns 보기 사용자 지정하기

기본적으로 LangSmith는 휴리스틱을 사용해 각 턴 카드에 표시할 입력과 출력 필드를 고릅니다. 표시되는 필드를 재정의하려면 스레드 위쪽의 **Format** 버튼을 클릭해 형식 창을 열고, 표시할 입력과 출력 경로를 선택한 다음 저장하세요. 선택은 에이전트 환경에 대해 유지됩니다.

## Details 보기

Details 보기는 디버깅 계층입니다. 특정 실행을 클릭해도 주변 스레드 맥락을 계속 사용할 수 있으므로 그 실행이 더 넓은 대화에서 어디에 해당하는지 이해할 수 있습니다. 스레드를 놓치지 않고 입력, 출력, 메타데이터, 시간, 오류, 자식 실행을 살펴보세요.

### 실행 세부 정보에서 검색하기

**Find in loaded content**는 입력, 출력, 태그, 메타데이터를 포함해 선택한 실행을 검색합니다. 각 필드나 메시지를 직접 펼치지 않고 텍스트를 찾을 때 사용하세요. 찾기는 트레이스의 다른 실행을 검색하지 않습니다.

실행에서 텍스트를 찾으려면 다음과 같이 합니다.

1. 트레이스를 열고 **Details** 보기에서 실행을 선택합니다.
2. 실행 세부 정보 탭 오른쪽의 **Find in loaded content**를 클릭합니다. 실행 창에 포커스가 있을 때 macOS에서는 `Cmd+F`, Windows와 Linux에서는 `Ctrl+F`를 눌러도 됩니다.

    ![실행 세부 정보 탭 오른쪽의 돋보기와 Find in loaded content 툴팁.](../../langsmith/img/trace-search-entry.png.webp)

3. 검색 표시줄에 텍스트를 입력합니다. 현재 일치 항목과 총 일치 수가 표시됩니다.
4. **Next match** 또는 **Previous match**를 클릭해 결과 사이를 이동합니다. 검색 표시줄에 포커스가 있을 때 `Enter`를 누르면 다음 일치 항목으로, `Shift+Enter`를 누르면 이전 일치 항목으로 이동합니다. LangSmith는 일치하는 필드나 메시지를 펼치고 강조된 텍스트로 스크롤합니다.

    ![hello를 검색해 1개 중 1번째 일치 항목을 표시하고 입력 값의 hello를 강조한 찾기.](../../langsmith/img/trace-search-match.png.webp)

5. **Close find**를 클릭하거나 검색 표시줄에 포커스가 있을 때 `Escape`를 눌러 실행 세부 정보 탭으로 돌아갑니다.

찾기는 렌더링된 메시지와 JSON 및 YAML 보기를 포함한 구조화된 필드를 지원합니다. 실행에 검색할 콘텐츠가 너무 많거나 쿼리가 1,000번 넘게 일치하면 검색 표시줄에 결과 대신 검색 한도 경고가 표시됩니다.

### 강조한 텍스트로 필터링하기

실행 세부 정보에서 텍스트를 선택하면 선택한 값으로 필터를 만들 수 있습니다. 쿼리를 입력하지 않고 테이블을 일치하는 콘텐츠로 좁힐 때 사용하세요. 찾기와 달리 텍스트 선택은 열린 실행 안을 검색하는 것이 아니라 테이블을 필터링합니다.

강조한 텍스트로 필터링하려면 [트레이스 필터링하기](filter-traces.md)에서 설명하는 단일 검색 표시줄이 필요합니다. 테이블이 대신 필터 칩을 사용하는 경우 텍스트를 선택해도 도구 모음이 열리지 않습니다.

값으로 필터링하려면 다음과 같이 합니다.

1. 하나의 입력, 출력, 메타데이터 값 안에서 텍스트를 선택합니다. 둘 이상의 값에 걸친 선택은 도구 모음을 열지 않습니다. 렌더링된 Markdown, 코드 편집기, 구조화된 필드에서 텍스트를 선택할 수 있습니다. LangSmith는 단어의 일부를 선택하면 전체 단어로 확장합니다.
2. 선택 영역 위의 도구 모음에서 작업을 선택합니다.

    - **Add filter**: 기존 필터를 유지하고 선택한 텍스트를 기반으로 조건을 추가합니다.
    - **Exclude**: 기존 필터를 유지하고 선택한 텍스트와 일치하는 항목을 제외합니다.
    - **Replace all filters**: 현재 쿼리 필터를 선택한 텍스트 기반 필터로 대체합니다.

    LangSmith가 필터를 적용하고 트레이스를 닫은 다음 테이블로 돌아갑니다.

    ![선택한 텍스트에 Add filter, Exclude, Replace all filters 도구 모음이 열린 모습. Add filter 툴팁이 쿼리를 미리 보여 줍니다.](../../langsmith/img/trace-highlight-filter.png.webp)

3. 테이블에서 일치하는 행을 검토합니다. 조건을 바꾸거나 제거하려면 [검색 표시줄의 필터](filter-traces.md)를 편집하세요.

**Runs** 탭에서 필터는 개별 실행과 일치합니다. 다른 탭에서는 루트 실행에서 선택하면 **Root run** 범위로, 자식 실행에서 선택하면 **Any run** 범위로 필터링합니다. 자세한 내용은 [필터가 일치하는 대상 선택하기](filter-traces.md#choose-what-a-filter-matches)를 참고하세요.

입력과 출력을 선택하면 텍스트 포함 필터가 만들어집니다. 메타데이터 값 전체를 선택하면 정확한 값 필터가 만들어집니다. 메타데이터 문자열의 일부를 선택하면 텍스트 포함 필터가 만들어집니다.

### Details 보기 사용자 지정하기

실행에 `run_type="llm"`을 설정하면 Details 보기가 그 실행의 토큰 수와 지연 시간을 렌더링합니다. 전체 메시지 형식 사양은 [LLM 트레이스 기록하기](log-llm-trace.md)를 참고하세요.

실행의 `run_type`이 `tool`이면 도구 메시지가 자동으로 펼쳐집니다.

실행에 `run_type="retriever"`를 설정하면 Details 보기가 검색된 각 문서를 내용 및 메타데이터와 함께 인라인으로 렌더링합니다. 필요한 반환 형식은 [검색기 트레이스 기록하기](log-retriever-trace.md)를 참고하세요.

### 작업

Details 보기에서는 다음도 할 수 있습니다.

- **트레이스 공유하기:** 트레이스의 공개 링크를 생성합니다. [트레이스 관리하기](manage-trace.md#share-a-trace)를 참고하세요.
- **서버 로그 보기:** LangSmith 배포가 생성한 트레이스와 연결된 서버 로그에 접근합니다. [트레이스 관리하기](manage-trace.md#view-server-logs)를 참고하세요.
- **데이터셋에 추가하기:** 평가에 사용할 수 있도록 실행을 데이터셋의 예제로 저장합니다. [애플리케이션에서 데이터셋 관리하기](manage-datasets-in-application.md#manually-from-an-agent-environment)를 참고하세요.
- **주석 대기열에 추가하기:** 사람의 검토와 피드백을 위해 실행이나 전체 [스레드](observability-concepts.md#threads)를 대기열로 보냅니다. [주석 대기열](annotation-queues.md#assign-runs-and-threads-to-a-single-run-queue)을 참고하세요.
