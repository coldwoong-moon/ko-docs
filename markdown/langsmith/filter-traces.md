<!-- 원문: https://docs.langchain.com/langsmith/filter-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 필터링하기

검색 창에 필터 쿼리를 작성해 LangSmith 에이전트 환경에서 특정 스레드, 트레이스, 실행을 찾습니다.

필터링을 사용하면 [트레이스 컨테이너](observability-concepts.md#trace-containers)의 [실행](observability-concepts.md#runs)을 오류가 난 대화, 느린 도구 호출, 피드백 점수가 낮은 실행처럼 주의가 필요한 것으로 좁힐 수 있습니다. 검색 창에 쿼리를 작성한 다음, [트레이스](observability-concepts.md#traces) 또는 [스레드](observability-concepts.md#threads) 계층의 어떤 실행을 쿼리와 대조할지 선택합니다.

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](#)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

이 페이지에서는 다음 내용을 설명합니다.

- 검색 창에서 [쿼리 만들기](#build-a-query)
- 범위로 [필터의 일치 대상 선택하기](#choose-what-a-filter-matches)
- [쿼리 구문](#query-syntax)과 필터링에 사용할 수 있는 [필드](#fields)
- 복사해서 수정할 수 있는 [예제](#examples)
- **Shortcuts** 패널에서 [클릭 한 번으로 필터링하기](#filter-with-shortcuts)
- [필터를 보기로 저장하기](#save-a-filter)
- [트레이스 안의 실행 필터링하기](#filter-the-runs-in-a-trace)
- 필드 값 대신 자연어로 [AI 검색하기](#search-with-ai)(베타)
- [전문 검색이 인덱싱하는 내용](#full-text-search-indexing)
- [쿼리 문제 해결하기](#troubleshoot-a-query)

쿼리가 SmithDB를 사용하면 SDK와 REST API에서도 검색 창 구문을 사용할 수 있습니다. ClickHouse에 쿼리하는 셀프 호스팅 배포에서는 [레거시 함수 스타일 구문](trace-query-syntax.md#filter-query-language)을 사용합니다. 코드 예제는 [SDK로 트레이스 쿼리하기](export-traces.md)를 참고하세요.

## 쿼리 만들기

쿼리는 절로 구성되며, 각 절은 필드와 연산자, 값을 짝지은 것입니다.

```text
status:error
```

![에이전트 환경의 Tracing 페이지에 있는 검색 창. 범위 선택기에는 'in root run'이 표시되고 status:error 절이 있습니다. 그 아래에 제안 목록이 열려 있습니다. 맨 위에는 Beta로 표시되고 Search in plain language로 설명된 AI search가 강조되어 있고, 이어서 Run attributes, Content, Identity로 묶인 필드가 나옵니다. 목록 아래쪽에는 Navigate, Select, Docs 힌트가 있습니다](../../langsmith/img/filter-search-bar-light.png.webp)

쿼리를 만들려면 검색 창을 클릭하고 입력을 시작합니다.

1. **필드 선택**

    필드 이름을 입력하거나 제안 목록에서 선택합니다. 제안은 카테고리별로 묶여 있으며, **Recents**에는 이전에 실행한 쿼리가 나열됩니다. 화살표 키로 목록을 이동하고 `Enter`를 눌러 선택합니다.

    조직에서 AI 검색을 사용할 수 있으면 제안 목록의 맨 위에 **AI search**가 표시됩니다. [AI로 검색하기](#search-with-ai)를 참고하세요.

2. **연산자 선택**

    `:`를 입력하면 필드가 지원하는 연산자가 각각의 예와 함께 표시됩니다.

3. **값 입력**

    실행 이름과 태그처럼 LangSmith가 값을 인덱싱하는 필드에서는 에이전트 환경에서 가장 흔한 값이 제안 목록에 표시됩니다.

완성된 각 절은 검색 창에서 칩이 됩니다. 칩을 클릭하면 편집할 수 있고, 제거 아이콘을 클릭하면 삭제됩니다. 칩 뒤에 계속 입력하면 다른 절이 추가됩니다.

검색 창 밖의 두 컨트롤도 결과에 영향을 줍니다.

- **시간 범위 컨트롤**은 쿼리와 함께 적용됩니다. 결과는 시간 범위 안에 있으면서 쿼리와 일치해야 합니다.
- **Threads, Traces, Runs 선택**은 테이블의 각 행이 무엇을 나타내는지 설정하며, 쿼리에서 사용할 수 있는 [범위](#choose-what-a-filter-matches)도 결정합니다.

## 필터의 일치 대상 선택하기

트레이스는 실행의 트리이고, 스레드는 일련의 트레이스입니다. `status:error` 같은 절은 그 계층에서 어떤 실행에 적용되는지 지정하기 전까지는 모호합니다. 트레이스를 시작한 실행일 수도, 트레이스 안 어딘가의 임의의 실행일 수도, 스레드 전체일 수도 있습니다. 이를 지정하는 곳이 검색 창 왼쪽의 범위 선택기입니다.

네 가지 범위를 사용할 수 있습니다.

- **Thread**: 전체 스레드와 일치시킵니다.
- **Root run**: 진입 실행과만 일치시킵니다.
- **Single run**: 실행 자체와 일치시킵니다.
- **Any run**: 트리의 어느 곳에서든 일치시킵니다.

범위 드롭다운은 샘플 트레이스로 각 옵션을 미리 보여 주므로, 선택하기 전에 어떤 실행이 포함되는지 확인할 수 있습니다.

![Threads 선택에서 열린 범위 드롭다운. Any run, Root run, Thread가 각각 한 줄 설명과 함께 표시됩니다. 옵션 옆에는 세 개의 에이전트 턴이 있고 두 번째 턴 안에 LLM 실행과 도구 실행이 중첩된 샘플 스레드의 미리 보기가 있습니다](../../langsmith/img/filter-scope-selector-light.png.webp)

제공되는 범위와 기본으로 선택되는 범위는 테이블 선택에 따라 다릅니다.

| 테이블 선택 | 기본 범위 | 사용 가능한 범위 |
| --------------- | ------------- | ---------------- |
| **Threads** | Any run | Thread, Root run, Any run |
| **Traces** | Root run | Root run, Any run |
| **Runs** | Single run | Single run, Root run, Any run |

쿼리 구문을 작성하는 대신 원하는 내용을 일상 언어로 설명하려면 [AI 검색](#search-with-ai)을 사용하세요.

### 범위 결합하기

한 번에 둘 이상의 범위로 필터링하려면 마지막 행의 끝에 있는 **Add filter scope** 아이콘을 클릭합니다. 그러면 자체 범위 선택기와 검색 창이 있고 **AND** 레이블이 붙은 행이 추가됩니다. 행은 `AND`로 결합되므로 스레드, 트레이스, 실행이 테이블에 나타나려면 모든 행을 충족해야 합니다.

각 범위에는 행을 하나만 둘 수 있으므로 **Threads**와 **Runs** 선택에서는 필터 행을 세 개까지, **Traces**에서는 두 개까지 사용할 수 있습니다. 사용 가능한 모든 범위를 쓰고 있으면 **Add filter scope**가 비활성화됩니다. 행을 제거하려면 행 옆의 **Remove filter**를 클릭하세요.

예를 들어 **Threads** 보기에서 20턴보다 길고 실패한 도구 호출이 있는 스레드를 찾습니다.

| 범위 | 쿼리 |
| ----- | ----- |
| Thread | `turn_count:>20` |
| Any run | `run_type:tool AND status:error` |

![검색 창에 있는 두 개의 필터 행. 첫 번째 행은 범위가 'in thread'이고 turn_count가 20보다 크다는 절이 있으며 AI 검색 아이콘으로 끝납니다. AND 레이블이 붙은 두 번째 행은 범위가 'in any run'이고 run_type tool AND status error가 있으며 Add filter scope 아이콘으로 끝납니다. 검색 창 아래에는 Threads 선택이 활성화되어 있습니다](../../langsmith/img/filter-multiple-scopes-light.png.webp)

### 테이블 선택에서 사용할 수 없는 범위

테이블 선택을 바꾸면 새 선택에서 지원하지 않는 범위에 행이 남을 수 있습니다. 예를 들어 **Runs**에서 **Threads**로 전환한 뒤의 **Single run** 행이 그렇습니다. 이 행은 **Not applied** 배지와 함께 계속 표시되며, 쿼리는 보존되지만 적용되지 않습니다. 다시 적용하려면 행의 범위를 바꾸거나 호환되는 테이블 선택으로 돌아가세요.

## 쿼리 구문

### 연산자

필드가 받는 연산자는 필드의 타입에 따라 다릅니다.

| 연산자 | 구문 | 일치 대상 |
| -------- | ------ | ------- |
| is | `field:value` | 값과 정확히 일치하는 것. |
| is not | `-field:value` | 정확히 일치하는 것을 제외한 모든 것. |
| matches | `field:~value` | 필드의 전문 검색 결과. 구문을 검색하려면 값을 따옴표로 묶습니다. |
| does not match | `-field:~value` | 전문 검색과 일치하지 않는 모든 것. |
| wildcard | `field:value*` | 패턴. `*`는 임의의 문자 시퀀스를 나타냅니다. |
| exists | `field:*` | 필드가 설정된 레코드. |
| does not exist | `-field:*` | 필드가 설정되지 않은 레코드. |
| comparison | `field:>value` | 주어진 값보다 큰 값. `>=`, `<`, `<=`도 사용할 수 있습니다. |
| inclusive range | `field:[10 TO 20]` | 양쪽 경계를 포함한 10부터 20까지의 값. |
| exclusive range | `field:{10 TO 20}` | 양쪽 경계를 제외한 10과 20 사이의 값. |
| mixed range | `field:[10 TO 20}` | 10부터 20 미만까지의 값. 구분자를 서로 바꾸면 포함되는 경계가 반대로 됩니다. |

일부 필드는 이 연산자 중 일부만 받습니다.

- **전문 검색 필드**: `input`, `output`, `metadata`, `error`는 `~`만 받습니다.
- **비교 및 범위 연산자**: `latency`와 `total_tokens` 같은 숫자 필드, `first_token_time` 같은 타임스탬프 필드, 숫자인 [`metadata` 경로](#match-a-json-key)에 적용됩니다.

여러 값 중 하나와 일치시키려면 `status:error OR status:interrupted`처럼 `OR`로 절을 결합합니다. 한 절 안에 여러 값을 나열하는 것은 지원하지 않습니다.

### 절 결합하기

`AND`, `OR`, `NOT`과 괄호로 절을 결합합니다.

- **`AND`**: 두 절이 모두 일치해야 합니다. 두 절 사이의 공백은 `AND`로 동작하므로 `status:error run_type:llm`과 `status:error AND run_type:llm`은 같습니다.
- **`OR`**: 둘 중 하나의 절이 일치해야 합니다.
- **`NOT`**: 뒤따르는 절을 부정합니다. `-` 접두사도 같은 역할을 하므로 `NOT status:error`와 `-status:error`는 같습니다.
- **괄호**: 절을 묶어 우선순위를 제어합니다.

`AND`는 `OR`보다 우선순위가 높으므로 `a OR b AND c`는 `a OR (b AND c)`와 일치합니다. 이를 바꾸려면 `(a OR b) AND c`처럼 절을 묶으세요.

키워드는 대소문자를 구분하지 않습니다.

### 값을 따옴표로 묶기

값에 공백이나 콜론이 있거나 문자 그대로 일치시킬 문자가 있으면 값을 큰따옴표로 묶습니다.

```text
name:"docs agent"
tags:"env:prod"
```

따옴표로 묶으면 와일드카드 일치도 꺼지므로 `name:"docs*"`는 리터럴 문자열 `docs*`와 일치합니다. 따옴표 대신 `name:docs\ agent`처럼 백슬래시로 문자를 이스케이프할 수도 있습니다.

실행 범위에서는 공백이 있는 값을 따옴표로 묶지 않으면 두 개의 절로 나뉩니다. 따라서 `name:docs agent`는 이름이 `docs`이고 인덱싱된 콘텐츠에 `agent`가 있는 실행과 일치합니다.

### 필드 이름 없이 검색하기

**Single run**, **Root run**, **Any run** 범위에서 필드 없이 쓴 용어는 모든 [인덱싱된 필드](#full-text-search-indexing)를 검색합니다.

```text
"capital of France"
```

**Thread** 범위는 필드 없는 용어 검색을 지원하지 않습니다.

## 필드

제안 목록은 필드를 카테고리로 묶습니다. 사용할 수 있는 필드는 필터 행의 [범위](#choose-what-a-filter-matches)에 따라 다릅니다.

### 실행 필드

다음 필드는 **Single run**, **Root run**, **Any run** 범위에서 사용할 수 있습니다.

**실행 어트리뷰트**

| 필드 | 설명 |
| ----- | ----------- |
| `name` | 실행 이름. 와일드카드를 지원합니다. |
| `status` | 실행 상태: `pending`, `success`, `error`, `cancelled`, `interrupted`. [실행 상태](ls-metadata-parameters.md#run-status-cancelled-and-interrupted)를 참고하세요. |
| `run_type` | [실행의 유형](run-data-format.md#run-types). 예: `llm`, `chain`, `tool`, `retriever`. |
| `tags` | 실행 태그. 실행의 태그 중 하나라도 일치하면 절이 일치합니다. |

**콘텐츠**

| 필드 | 설명 |
| ----- | ----------- |
| `input` | 실행 입력. `~`로 텍스트를 검색하거나 `input.<key>`로 JSON 키와 일치시킵니다. |
| `output` | 실행 출력. `~`로 텍스트를 검색하거나 `output.<key>`로 JSON 키와 일치시킵니다. |
| `metadata` | 실행 메타데이터. `metadata.<key>`로 JSON 키와 일치시키거나 `~`로 메타데이터 값을 검색합니다. |
| `error` | 오류 텍스트. `~`로 텍스트를 검색합니다. |
| `attachments` | 첨부 파일 이름. |

**식별 정보**

| 필드 | 설명 |
| ----- | ----------- |
| `id`, `trace_id`, `thread_id`, `parent_run_id` | ID로 특정 실행, 트레이스, 스레드, 부모 실행과 일치시킵니다. |
| `user_id` | 애플리케이션의 최종 사용자. `metadata.user_id`의 줄임 표현입니다. [사용자 추적하기](users.md)를 참고하세요. |
| `ls_user_id` | 실행이 귀속된 LangSmith 사용자. |

**성능**

| 필드 | 설명 |
| ----- | ----------- |
| `latency` | 초 단위의 실행 시간. |
| `first_token_time` | 첫 번째 토큰이 생성된 시각. |
| `prompt_tokens`, `completion_tokens`, `total_tokens` | 실행의 토큰 수. |
| `prompt_cost`, `completion_cost`, `total_cost` | 실행의 비용. |
| `prompt_token_details`, `completion_token_details` | 토큰 세부 내역. 점 표기법으로 구성 요소를 지정합니다. 예: `prompt_token_details.cache_read` 또는 `completion_token_details.reasoning`. |
| `prompt_cost_details`, `completion_cost_details` | 비용 세부 내역. 구성 요소는 토큰 세부 내역과 같습니다. |

**피드백**

| 필드 | 설명 |
| ----- | ----------- |
| `feedback` | 실행에 대한 피드백. [피드백으로 필터링하기](#filter-on-feedback)를 참고하세요. |

메타데이터와 태그에는 무엇을 넣을지 직접 제어할 수 있으므로 보통 필터링에 가장 효과적인 필드입니다. [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md)를 참고하세요.

### 스레드 필드

**Thread** 범위는 스레드 전체의 어트리뷰트로 필터링하므로 지원하는 필드가 다릅니다. 제안 목록에서 이 그룹에는 **Thread attributes** 레이블이 붙습니다.

| 필드 | 설명 |
| ----- | ----------- |
| `thread_id` | 스레드 ID. |
| `turn_count` | 스레드의 턴 수. |
| `num_errored_turns` | 오류로 끝난 턴의 수. |
| `thread_duration` | 첫 턴의 시작부터 마지막 턴의 끝까지의 시간. |
| `trace_latency_p50` | 턴 지연 시간의 중앙값. |
| `trace_latency_p99` | P99 턴 지연 시간. |
| `total_tokens` | 스레드 전체의 토큰 수. |
| `total_cost` | 스레드 전체의 비용. |
| `prompt_token_details`, `completion_token_details`, `prompt_cost_details`, `completion_cost_details` | 스레드 전체의 토큰 및 비용 세부 내역. |

!!! note

    `name`, `status`, `input` 같은 실행 필드는 **Thread** 범위에서 사용할 수 없습니다. 스레드에 포함된 실행의 어트리뷰트로 스레드를 필터링하려면 **Any run** 범위에 두 번째 필터 행을 추가하세요. [범위 결합하기](#combine-scopes)를 참고하세요.

### JSON 키와 일치시키기

`input`, `output`, `metadata`에는 JSON이 들어 있습니다. 점 표기법으로 그 안의 키를 지정합니다.

```text
metadata.env:production
input.user_id:abc123
output.status:success
```

중첩된 경로도 같은 방식으로 동작합니다. 예를 들어 `metadata.config.temperature:0.7`과 같습니다. 점이 들어 있는 키는 `metadata."my.key":production`처럼 따옴표로 묶습니다.

`metadata` 경로만 비교 및 범위 연산자를 지원하며, 값이 숫자인 경우에만 가능합니다.

```text
metadata.retries:>=3
```

### 피드백으로 필터링하기

점 표기법으로 피드백 키와 그 하위 필드 중 하나를 지정합니다.

```text
feedback.correctness.score:>=0.5
feedback.relevance.value:pass
feedback.quality.comment:~helpful
```

사용할 수 있는 하위 필드는 `key`, `score`, `value`, `comment`, `source`, `error`입니다. **Thread** 범위에서는 `key`, `score`, `value`만 사용할 수 있습니다.

피드백이 하나라도 있는 레코드와 일치시키려면 `feedback:*`를 사용합니다. 값과 관계없이 특정 피드백 키가 있는 레코드와 일치시키려면 `feedback.<key>:*`를 사용합니다. 값을 비교하려면 하위 필드의 이름을 지정해야 하므로 `feedback.correctness:0.5`는 유효하지 않습니다.

`feedback:{...}`로 피드백 조건을 묶습니다.

```text
feedback:{correctness.score:>0.5}
```

## 예제

복사해서 수정할 수 있는 쿼리입니다. 별도로 언급하지 않으면 각 쿼리는 해당 테이블 선택의 기본 범위를 가정합니다.

**오류가 났고 느리기도 했던 LLM 호출.** **Runs** 선택을 사용합니다.

```text
run_type:llm AND status:error AND latency:>10
```

**평가자가 낮은 점수를 준 실행.** **Runs** 선택을 사용합니다.

```text
run_type:llm AND feedback.correctness.score:<0.5
```

**성공하지 못한 프로덕션 트래픽.** **Traces** 선택을 사용합니다.

```text
metadata.env:production AND -status:success
```

**특정 주제를 언급했고 잘못된 방향으로 간 대화.** **Threads** 선택을 사용합니다.

```text
input:~"refund" AND status:error
```

<a id="example-filtering-for-tool-calls"></a>

**특정 도구를 호출한 트레이스.** 진입 실행이 아니라 트레이스의 모든 실행과 절을 대조하도록 **Traces** 선택과 **Any run** 범위를 사용합니다.

```text
run_type:tool AND name:search_documents
```

**비용이 많이 든 트레이스.** **Traces** 선택을 사용합니다.

```text
total_cost:>0.5
```

## Shortcuts로 필터링하기

테이블 왼쪽의 **Shortcuts** 패널에는 에이전트 환경에서 가장 흔한 값이 **Status**, **Run Name**, **Run Type**, **Tag**, **Metadata**, **Feedback**으로 묶여 나열됩니다. 이 그룹은 `status`, `name`, `run_type`, `tags`, `metadata`, `feedback` 필드에 해당합니다. 값을 선택하면 일치하는 절이 검색 창에 추가되므로, 가장 흔한 필터는 쿼리를 입력하는 대신 클릭 한 번으로 적용할 수 있습니다.

각 그룹 헤더에는 활성화된 값의 개수가 표시됩니다. 피드백 키를 찾으려면 **Feedback** 그룹의 검색 상자를 사용하세요.

![실행 테이블 왼쪽의 Shortcuts 패널. Status, Run Name, Run Type, Tag 그룹이 있습니다. error 값이 선택되어 있고, Status 그룹 헤더에는 '1 active'가 표시되며, 위쪽 검색 창에는 이에 해당하는 status:error 절이 있습니다](../../langsmith/img/filter-shortcuts-panel-light.png.webp)

테이블 공간을 더 넓히려면 **Hide shortcuts**를 클릭하고, 패널을 다시 표시하려면 **Show shortcuts**를 클릭합니다. 오른쪽의 **Stats** 패널도 같은 방식으로 **Hide stats**와 **Show stats**로 접고 펼칠 수 있습니다.

## 필터 저장하기

저장된 보기는 재사용할 수 있도록 필터를 보관합니다. 보기는 만든 사람이 아니라 하나의 [환경](agent-environments.md)에 속하므로, 환경에 접근할 수 있는 사람은 누구나 선택할 수 있습니다. **Production**에 저장한 보기는 **Staging**에 제공되지 않으며, 모든 환경에서 사용하려는 필터는 각 환경에 저장해야 합니다.

현재 필터를 저장하려면 다음을 수행합니다.

1. [쿼리를 만듭니다](#build-a-query).
1. **Save View**를 클릭합니다.
1. 이름과 설명을 입력하고 저장합니다.

그러면 보기가 **Views** 드롭다운에 **Default view**와 함께 표시됩니다. 각 항목에는 필터가 사용하는 범위가 나열되므로 현재 테이블 선택에 적용되는지 한눈에 알 수 있습니다.

저장된 보기를 업데이트하려면 보기를 선택하고 쿼리를 변경한 다음 **Save View**를 클릭합니다. 보기의 이름을 바꾸거나 삭제하려면 **Views** 드롭다운에서 보기 옆의 아이콘을 클릭합니다.

저장하지 않은 변경 사항을 버리고 선택한 보기로 돌아가려면 **Reset**을 클릭합니다.

### 이전 구문으로 저장한 보기

이 필터링 환경이 출시되기 전에 저장한 보기도 계속 동작합니다. 이러한 보기를 선택하면 필터가 이 페이지의 구문으로 변환되고, LangSmith가 변환된 보기를 저장할지 묻습니다.

## 트레이스 안의 실행 필터링하기

열려 있는 트레이스 안에서 필터링하면 일치하는 실행이 강조되므로, 큰 트레이스에서 중요한 실행을 찾을 수 있습니다. 스레드나 트레이스를 열어 [Details 보기](view-traces.md#details-view)로 이동한 다음 실행 목록 위의 **Filter runs**를 사용하세요.

일치하는 실행은 제자리에서 강조되고 트레이스의 나머지 부분은 그 주위에 계속 표시되므로, 일치하는 실행을 설명해 주는 맥락이 유지됩니다. **Any run** 범위에 적용한 필터는 자동으로 이어지므로, 테이블에서 스레드나 트레이스를 열면 필터와 일치한 실행이 강조됩니다.

![스레드의 Details 보기. 왼쪽 Turns 창에는 input contains list라는 필터가 있고, 이와 일치하는 실행이 전체가 그대로 표시된 주변 트레이스 트리 안에서 강조되어 있습니다. 선택한 실행은 오른쪽에 표시됩니다](../../langsmith/img/filter-trace-highlighting-light.png.webp)

이 검색 창은 환경의 **Tracing** 페이지에 있는 **Single run** 범위와 같은 필드와 구문을 받습니다. 항상 열려 있는 트레이스 안의 개별 실행과 일치시키므로 범위 선택기가 없습니다. 필터를 제거하려면 필터 상자의 지우기 아이콘을 클릭하세요.

실행 목록 위의 아이콘 뒤에 있는 **Visibility** 옵션인 **Most relevant**와 **Show All**은 필터가 적용되어 있는 동안 비활성화됩니다.

## AI로 검색하기

AI 검색은 일상 언어로 쓴 설명을 검색으로 바꿉니다. 원하는 내용을 설명하면 LangSmith가 필터, 테이블 선택, 시간 범위, 대화에서 일어나는 일에 대한 조건을 알아냅니다. 예를 들면 다음과 같습니다.

- `threads with more than 5 turns where the user got confused`
- `llm calls that errored in the last 2 days`
- `threads where agent didn't complete the task and spent more than $1`

설명에는 상태, 비용, 지연 시간, 턴 수처럼 [쿼리 구문](#query-syntax)으로 표현할 수 있는 조건과, 사용자가 불만스러워했는지 또는 에이전트가 작업을 완료했는지처럼 메시지의 의미에 따라 달라지는 조건을 함께 쓸 수 있습니다.

!!! note

    AI 검색은 [베타](https://docs.langchain.com/langsmith/release-stages) 상태이며 모든 [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud) SaaS 인스턴스에서 사용할 수 있습니다. 조직 관리자가 활성화하면 **Threads**, **Traces**, **Runs** 선택에서 동작합니다. [AI 검색 활성화하기](#enable-ai-search)를 참고하세요.

AI로 검색하려면 다음을 수행합니다.

1. 다음 방법 중 하나로 AI 검색을 엽니다.

    - 첫 번째 필터 행의 **AI search** 아이콘을 클릭합니다.
    - 검색 창 제안 목록의 맨 위에서 **AI search**를 선택합니다. 이미 입력한 텍스트는 설명의 시작 부분으로 이어집니다.

    필터가 이미 적용되어 있으면 LangSmith가 그 필터에 대한 설명으로 필드를 채우므로 이를 다듬을 수 있습니다.

1. 찾으려는 내용을 설명합니다. 필드가 비어 있는 동안에는 아래의 팁에 예시가 표시됩니다. 예시를 선택하면 검색하지 않고 필드만 채워지므로 먼저 편집할 수 있습니다.
1. `Enter`를 누르거나 **Search** 버튼을 클릭합니다.

검색하면 LangSmith가 설명을 해석하고 결과를 적용합니다.

- **필터**: 구조화된 조건은 해당하는 [범위](#choose-what-a-filter-matches)의 필터가 됩니다. `the user got confused`처럼 대화의 의미에 대한 조건은 각 [궤적](#what-ai-search-matches)과 대조하는 AI 조건이 됩니다.
- **테이블 선택**: LangSmith가 설명에 맞는 **Threads**, **Traces**, **Runs** 선택으로 전환합니다.
- **시간 범위**: `in the last 2 days`처럼 설명에 있는 기간은 시간 범위 컨트롤을 업데이트합니다.

검색 창 아래의 **Showing results for:**에는 LangSmith가 각 범위에 적용한 내용이 나열되므로, 설명을 어떻게 해석했는지 확인할 수 있습니다. 설명이 모호하면 LangSmith는 검색하는 대신 고를 수 있는 옵션과 함께 **Did you mean?**을 표시합니다.

새 설명을 입력해도 테이블이 지워지지 않으므로 다시 검색할 때까지 현재 결과가 계속 표시됩니다. 새 설명을 작성하려면 **Clear AI search**를 클릭하세요.

결과에 AI 조건이 포함되면 **Confidence** 열이 함께 표시됩니다. 이 열은 각 스레드, 트레이스, 실행이 조건과 얼마나 강하게 일치했는지를 백분율로 보여 줍니다. 점수가 없는 결과에는 대시가 표시됩니다.

### 적용된 필터 편집하기

LangSmith가 적용한 내용을 조정하려면 **AI search** 칩에서 **Exit AI search**를 클릭합니다. 검색 창이 적용된 필터가 있는 [필터 행](#build-a-query)으로 돌아가며, 이 필터를 직접 편집할 수 있습니다. AI 조건은 읽기 전용 행으로 남습니다. AI 검색으로 돌아가려면 다시 여세요. 필터를 변경하지 않았다면 LangSmith가 마지막 설명을 복원합니다.

결과는 적용된 모든 필터, AI 조건, 시간 범위와 일치해야 합니다. 설명은 최대 2,000바이트까지 쓸 수 있습니다.

### SDK에서 AI로 검색하기

SDK의 스트리밍 쿼리 메서드는 실행, 트레이스, 스레드에 대해 `ai_search`를 받습니다. LangSmith는 UI와 같은 방식으로 설명을 해석합니다. 구조화된 조건은 필터가 되고, 설명에 있는 기간은 시간 경계를 설정하며, 대화에 대한 조건은 각 궤적과 대조됩니다. 범위는 호출하는 메서드가 설정합니다. SDK의 AI 검색에는 UI와 같은 [조직의 사전 동의 및 데이터 처리 요구 사항](#enable-ai-search)이 적용됩니다.

!!! note

    다음 예제를 실행하려면 Python은 `langsmith>=0.14.14`, TypeScript는 `langsmith>=0.11.3`이 필요합니다.

=== "Python"

    ```python
    from langsmith import Langsmith

    client = Langsmith()

    for thread in client.threads.streaming.query_items(
        project_id="<project-id>",
        ai_search="threads where the agent didn't complete the task and spent more than $1",
    ):
        print(thread.thread_id)
    ```

    실행이나 트레이스를 검색하려면 해당하는 메서드를 호출합니다.

    - **실행**: `client.runs.streaming.query_v2_items(project_ids=["<project-id>"], ai_search="llm calls that errored in the last 2 days")`
    - **트레이스**: `client.traces.streaming.query_items(project_id="<project-id>", ai_search="traces where the user got confused")`

    `AsyncLangsmith`에서는 같은 메서드를 `async for`와 함께 사용합니다.

`ai_search`를 전달할 때는 다음 사항이 적용됩니다.

- 설명은 비어 있지 않아야 하며 최대 2,000 UTF-8 바이트까지 가능합니다.
- `filter`, `trace_filter`, `tree_filter`, `thread_filter`를 함께 전달하지 마세요. LangSmith가 설명에서 이 필터를 만들며, 둘 다 설정한 요청은 HTTP `400`을 반환합니다. 선택한 필드와 페이지 크기 같은 다른 매개변수는 평소처럼 적용됩니다.
- 설명에 있는 기간은 `min_start_time`과 `max_start_time`을 대체합니다. 설명에서 언급하지 않은 경계는 전달한 값이나 메서드의 기본값을 유지합니다.

`query_v2_items` / `queryV2Items`와 `query_items` / `queryItems` 메서드는 페이지네이션 커서를 따라가며 조립된 실행, 트레이스, 스레드를 반환합니다. 더 저수준인 `query_v2` / `queryV2`와 `query` 메서드는 대신 JSON 패치가 들어 있는 서버 전송 이벤트를 반환합니다.

AI 검색에는 `Accept: text/event-stream`이 필요하며, 스트리밍 메서드가 이를 자동으로 설정합니다. 스트리밍이 아닌 쿼리에 `ai_search`를 전달하면 HTTP `406`이 반환됩니다. 쿼리를 레거시 v1 백엔드로 라우팅하는 배포는 HTTP `501`을 반환합니다.

터미널에서 사용하는 방법은 [CLI에서 AI로 검색하기](langsmith-cli.md#search-with-ai)를 참고하세요.

### 결과가 일치한 이유 검토하기

AI 검색 결과에서 스레드, 트레이스, 실행을 열면 LangSmith는 설명과 일치한 메시지 위치에서 [Trajectory 보기](view-traces.md#trajectory-view)로 열어 일치한 이유를 보여 줍니다. 스레드는 처음으로 일치한 트레이스에서 열립니다. 일치 항목을 검토하려면 실행 입력과 출력을 볼 수 있는 권한이 필요합니다.

보기 위쪽의 도구 모음에는 설명, 결과의 일치 신뢰도, **Evidence N of M**이 표시됩니다. LangSmith는 일치한 각 메시지를 강조하고 **Evidence N of M** 레이블을 붙입니다. 이 개수에는 LangSmith가 대화에서 위치를 찾을 수 있는 일치 항목만 포함됩니다. Trajectory 보기에 표시되지 않는 메시지나 대화에서 반복되는 텍스트처럼 위치를 찾을 수 없는 일치 항목은 표시되지 않습니다.

도구 모음의 위쪽 및 아래쪽 화살표로 일치 항목 사이를 이동하고, 아이콘으로 증거 모드에서 나갑니다.

### AI 검색의 제한 사항

- **저장된 보기**: AI 검색이 포함된 필터는 [보기](#save-a-filter)로 저장할 수 없습니다. 나머지 필터를 저장하려면 AI 검색을 종료하고 AI 조건을 제거하세요. 저장된 보기를 선택하면 AI 검색이 지워집니다.
- **링크**: AI 검색 설명은 페이지 URL에 저장되지 않으므로 복사한 링크에 포함되지 않습니다.
- **Recents**: AI 검색이 포함된 필터는 검색 창 제안 목록의 **Recents**에 표시되지 않습니다.
- **Stats**: **Stats** 패널에는 **Stats unavailable for AI search**가 표시되고 **Shortcuts** 패널에서는 값의 개수가 숨겨집니다. AI 조건을 제거하고 통계를 복원하려면 **Stats** 패널에서 **Clear AI filters**를 클릭하세요.
- **속도 제한**: AI 검색 요청에는 워크스페이스별 속도 제한이 적용됩니다.

### AI 검색의 일치 대상

검색의 AI 조건은 [궤적](observability-concepts.md#trajectories), 즉 LangSmith가 트레이스에서 만드는 순서가 있는 사람, AI, 도구 메시지 목록에 대해 동작합니다. 설명의 대화 관련 부분을 각 궤적과 대조한 다음, 연결된 궤적이 일치한 스레드, 트레이스, 실행을 반환합니다.

LangSmith는 LLM 실행에서 궤적 메시지를 만들기 때문에, 실행에 대한 AI 조건은 LLM 실행만 반환합니다. **Single run** 범위의 `run_type:tool`처럼 다른 실행 유형을 대상으로 실행 자체를 필터링하면 결과가 반환되지 않습니다. **Any run** 필터는 트레이스의 다른 실행과 일치시키므로 여전히 동작합니다.

AI 조건은 궤적만 읽습니다. 실행 상태, 비용, 지연 시간, 턴 수처럼 궤적에 없는 내용에 대한 조건은 대신 [구조화된 필터](#edit-the-applied-filters)가 됩니다. **Showing results for:**에서 조건이 필터로 적용되었는지 확인하세요. 적용되지 않았다면 `status:error`나 `name:docs_agent`처럼 [쿼리로 작성](#build-a-query)합니다.

AI 조건은 메인 에이전트의 대화를 읽습니다. 서브에이전트, 미들웨어, 압축(compaction) 메시지의 내용은 읽지 않으므로 그 안에서 일어난 일과 설명을 대조할 수 없습니다.

AI 검색이 예상한 스레드, 트레이스, 실행을 반환하지 않으면 시간 범위와 **Showing results for:** 아래에 나열된 필터를 확인하세요. 이들은 AI 조건과 함께 적용됩니다. 둘 다 제외 원인이 아니라면 LangSmith가 해당 트레이스를 궤적으로 올바르게 파싱하지 못했을 수 있습니다.

### AI 검색 활성화하기

AI 검색은 조직 관리자가 활성화할 때까지 꺼져 있습니다. LangChain이 관리하는 추론에서 실행되므로 모델 제공자 API 키가 필요하지 않습니다. 활성화하면 조직의 모든 구성원에게 적용됩니다.

AI 검색을 활성화하면 조직의 트레이스 데이터가 미국으로 전송되어 [LangChain의 하위 처리자](https://trust.langchain.com/subprocessors)를 포함한 주체에 의해 미국에서 처리되도록 허용할 권한이 있으며, 호스팅과 데이터 상주에 미치는 영향을 이해한다는 것을 확인하는 것입니다.

!!! warning

    보호 대상 건강 정보(PHI)에는 AI 검색을 사용하지 마세요. AI 검색은 현재 조직이 LangChain과 체결한 어떤 사업 제휴 계약(BAA)의 적용도 받지 않습니다.

조직 설정에서 AI 검색을 활성화하려면 조직 관리자 권한이 필요합니다. 활성화하려면 다음을 수행합니다.

1. 조직 설정에서 **Settings** > **AI search**로 이동합니다.
1. **Enable AI search**를 켭니다.

사용을 중단하려면 토글을 끕니다.

추적 페이지에서도 AI 검색을 활성화할 수 있습니다. 활성화되기 전까지 AI 검색 필드에는 검색 필드 대신 **Admin must opt in to enable AI search**가 표시됩니다. 이 알림을 클릭해 활성화 대화 상자를 엽니다.

- **조직 관리자**: **Enable AI search**를 클릭합니다. 그러면 AI 검색 필드에 설명을 입력할 수 있습니다.
- **다른 구성원**: **Ask an admin to enable AI search**를 클릭합니다. LangSmith가 조직 관리자에게 이메일을 보내고, 대화 상자에서 요청이 제출되었음을 확인해 줍니다.

## 전문 검색 인덱싱

`~` 연산자와 [필드 없는 용어 검색](#search-without-naming-a-field)은 저장된 실행 데이터가 아니라 파생된 검색 인덱스와 대조합니다. LangSmith는 실행의 입력, 출력, 오류에 있는 문자열 값에서 검색 토큰을 재귀적으로 추출해 이 인덱스를 만듭니다. 객체 키는 인덱싱되지 않으며, 길이 때문에 값이 거부되거나 잘리는 일은 없습니다.

인덱스에는 다음 제한이 적용됩니다.

- **필드당 토큰 수**: LangSmith는 인덱싱된 필드마다 최대 200,000개의 서로 다른 후보에서 선택한 최대 2,000개의 서로 다른 검색 토큰을 유지합니다.
- **중첩 깊이**: LangSmith는 중첩된 데이터를 최대 깊이 30까지 처리합니다.
- **토큰 길이**: 검색 토큰의 길이는 ASCII 텍스트 기준 2자에서 44자 사이입니다. 이 범위를 벗어난 문자열은 인덱싱되지 않으며, ASCII가 아닌 텍스트는 문자 수가 아니라 차지하는 공간으로 측정합니다.
- **제외되는 콘텐츠**: URL, 이미지 데이터 URL, 숫자로만 된 토큰, "the"와 "of" 같은 일반적인 불용어는 인덱싱되지 않습니다.

이 제한은 검색 인덱스에만 적용됩니다. 실행 데이터는 전체가 저장되므로 인덱스에서 빠진 값도 트레이스 자체에서는 계속 볼 수 있습니다.

메타데이터와 키 경로는 별도로 인덱싱됩니다. 키 경로 필터링에는 전문 검색 토큰 제한이 적용되지 않으며, LangSmith는 현재 이에 대한 별도의 제한을 공개하지 않습니다. `input.<key>`나 `metadata.<key>` 같은 필터는 특정 경로의 값을 찾으므로 전문 검색 인덱스에서 빠진 값과도 일치할 수 있습니다. [JSON 키와 일치시키기](#match-a-json-key)를 참고하세요.

## 쿼리 문제 해결하기

**검색 창이 쿼리를 유효하지 않다고 표시합니다.** 검색 창은 입력하는 동안 유효성을 검사하고 알 수 없는 필드 이름, 짝이 맞지 않는 따옴표나 괄호, 공백으로 콜론과 떨어져 있는 연산자 등의 문제를 인라인으로 알려 줍니다. 지적된 절을 수정하세요.

**쿼리는 유효하지만 일치하는 항목이 없습니다.** 다음을 순서대로 확인합니다.

1. **시간 범위를 확인합니다.** 시간 범위는 쿼리와 함께 적용되므로, 일치하는 실행이 기간 밖에 있으면 필터가 올바르더라도 아무것도 반환되지 않습니다.
1. **범위를 확인합니다.** 가장 흔한 원인은 계층의 잘못된 수준에서 절을 검사하는 것입니다. **Root run** 범위에서 `run_type:llm`으로 트레이스를 필터링하면 진입 실행이 LLM 호출인 트레이스만 일치하는데, 이는 원하는 결과가 아닌 경우가 대부분입니다. 해당 행을 **Any run**으로 전환하세요.
1. **Not applied 배지가 있는지 확인합니다.** 현재 테이블 선택에서 지원하지 않는 범위의 행은 보존되지만 적용되지 않습니다.
1. **값이 인덱싱되는지 확인합니다.** 전문 검색은 URL, 불용어, 숫자로만 된 토큰, 매우 짧거나 매우 긴 토큰을 건너뜁니다. 대신 이러한 제한이 적용되지 않는 [JSON 키](#match-a-json-key)로 필터링하세요.

## 함께 보기

- [트레이스 보기](view-traces.md)
- [스레드 설정하기](threads.md)
- [사용자 추적하기](users.md)
- [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md)
- SDK와 REST API 쿼리 언어에 대한 [트레이스 쿼리 구문](trace-query-syntax.md)
- [SDK로 트레이스 쿼리하기](export-traces.md)
