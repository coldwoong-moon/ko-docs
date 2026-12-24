<!-- 원문: https://docs.langchain.com/langsmith/trace-query-syntax | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 쿼리 구문

[LangSmith SDK](https://reference.langchain.com/python/langsmith/)와 [REST API](smith-api-ref.md)에서는 일련의 필터 인수와 구조화된 필터 쿼리 언어를 사용해 [실행](observability-concepts.md#runs)을 프로그래밍 방식으로 필터링하고, 쿼리하고, 내보낼 수 있습니다. 이 페이지에서는 필터 인수와 쿼리 언어를 일반적인 쿼리 예제와 함께 설명합니다.

이 필터를 SDK와 결합한 실행 가능한 전체 예제는 [SDK로 트레이스 쿼리하기](export-traces.md)를 참고하세요.

## V2 필터 구문

`filter`, `trace_filter`, `tree_filter`에 v2 구문을 사용합니다. 예를 들어 `run_type:llm`은 LLM 실행과 일치합니다. [구문 레퍼런스](filter-traces.md#query-syntax)와 [SDK 예제](export-traces.md#use-filter-query-language)를 참고하세요.

!!! note

    **ClickHouse를 사용하는 셀프 호스팅 LangSmith.** `eq(run_type, "llm")` 같은 [레거시 함수 스타일 구문](#filter-query-language)을 사용하세요. ClickHouse에서 v2 필터를 사용하면 [실행 쿼리](https://docs.langchain.com/langsmith/smith-api/runs/query-runs)가 HTTP `501`을 반환합니다. 설정과 버전 요구 사항은 [SmithDB 기능 제공 여부](https://docs.langchain.com/langsmith/self-host-smithdb-features#check-whether-queries-use-smithdb)와 [SmithDB 기반 API로 마이그레이션하기](https://docs.langchain.com/langsmith/smithdb-sdk-migration)를 참고하세요.

## 필터 인수

| 키 | 설명 |
| ----------------------------- | ------------------------------ |
| `project_id` / `project_name` | 실행을 가져올 프로젝트. 단일 프로젝트 또는 프로젝트 리스트입니다. |
| `trace_id` | 특정 트레이스에 속하는 실행을 가져옵니다. |
| `run_type` | 가져올 [실행 유형](run-data-format.md#run-types). 예: `llm`, `chain`, `tool`, `retriever`. |
| `dataset_name` / `dataset_id` | 지정한 데이터셋의 예제 행과 연결된 실행을 가져옵니다. 특정 데이터셋에서 프롬프트나 모델을 비교할 때 유용합니다. |
| `reference_example_id` | 특정 예제 행과 연결된 실행을 가져옵니다. 특정 입력에 대해 프롬프트나 모델을 비교할 때 유용합니다. |
| `parent_run_id` | 주어진 실행의 자식인 실행을 가져옵니다. 컨텍스트 관리자로 묶은 실행을 가져오거나 에이전트 궤적을 가져올 때 유용합니다. |
| `error` | 오류가 났거나 나지 않은 실행을 가져옵니다. |
| `run_ids` | 주어진 실행 ID 목록에 해당하는 실행을 가져옵니다. 참고: **다른 모든 필터링 인수는 무시됩니다.** |
| `filter` | 주어진 구조화된 필터 문과 일치하는 실행을 가져옵니다. 자세한 내용은 [v2 필터 구문](#v2-filter-syntax)을 참고하세요. |
| `trace_filter` | 트레이스의 루트 실행에 적용되는 필터입니다. `filter`와 함께 사용해 루트 실행의 어트리뷰트로 범위를 좁힙니다. |
| `tree_filter` | 트레이스 트리의 임의의 실행(루트, 형제, 자식)에 적용되는 필터입니다. `filter`와 함께 사용해 트레이스 안 임의 실행의 어트리뷰트로 범위를 좁힙니다. |
| `is_root` | 루트 실행만 반환합니다. |
| `select` | 응답에 반환할 필드를 선택합니다. 기본적으로 모든 필드가 반환됩니다. 사용할 수 있는 필드는 [실행 데이터 형식](run-data-format.md)을 참고하세요. |

!!! note

    **성능 팁**: `select` 매개변수를 전달하고 목록에서 `inputs`와 `outputs`를 제외하면 특히 큰 실행에서 쿼리 성능이 크게 향상되고 응답 크기가 줄어듭니다.

## 필터 쿼리 언어

다음 절에서는 레거시 함수 스타일 필터 구문을 설명합니다. SDK나 API로 트레이스를 프로그래밍 방식으로 쿼리할 때 특히 유용합니다. 예를 들어 [평가](evaluation.md) 파이프라인, 모니터링 스크립트, 이전 [트레이스](observability-concepts.md#traces)를 검사하는 에이전트 워크플로에서 사용할 수 있습니다.

### 비교 연산자

필터링 문법은 실행 객체의 필드에 적용되는 비교 함수를 기반으로 합니다.

| 비교 연산자 | 설명 | 예 |
| ---------- | ------------------------ | ------- |
| `eq` | 같음 | `eq(run_type, "llm")` |
| `neq` | 같지 않음 | `neq(status, "error")` |
| `gt` | 보다 큼 | `gt(latency, "5s")` |
| `gte` | 크거나 같음 | `gte(latency, 1.5)` |
| `lt` | 보다 작음 | `lt(start_time, "2024-01-01T00:00:00Z")` |
| `lte` | 작거나 같음 | `lte(feedback_score, 0.5)` |
| `like` | 패턴 일치. `%`는 임의의 문자열과 일치 | `like(metadata_value, "%prod%")` |
| `notlike` | `like`의 반대 | `notlike(metadata_value, "%staging%")` |
| `has` | 실행에 태그나 메타데이터 키-값이 있는지 확인 | `has(tags, "production")` |
| `search` | 모든 문자열 필드에서 부분 문자열 검색 | `search("invoice")` |
| `in` | 필드 값이 목록에 있는지 확인 | `in(metadata_key, ["session_id", "thread_id"])` |

### 와일드카드 패턴 일치

`like`와 `notlike`는 필드 값을 패턴과 대조합니다. 패턴이 적용되는 방식은 필드에 따라 다릅니다.

- **`name`, `metadata_key`, `metadata_value`**: `%`는 빈 문자열을 포함한 임의의 문자열과 일치합니다. 대소문자를 구분합니다. `%`가 없으면 `like`는 `eq`와 마찬가지로 정확한 값하고만 일치합니다.
- **`inputs`, `outputs`, `error`**: 대소문자를 구분하지 않고 항상 부분 문자열과 일치하므로 `%`는 선택 사항입니다. LangSmith는 패턴을 구문으로 취급하지 않고 각 단어를 따로 일치시킬 수 있으므로, 이 필드에서 정확한 구문을 찾는 데 `like`에 의존하지 마세요.

예를 들면 다음과 같습니다.

- `like(metadata_value, "%prod%")`는 `production`이나 `eu-prod-1`처럼 `prod`가 포함된 모든 값과 일치합니다.
- `notlike(metadata_value, "%staging%")`는 `staging`이 포함되지 않은 모든 값과 일치합니다.

UI 필터 작성기에서 **contains**와 **does not contain** 연산자는 `like`와 `notlike` 필터를 만듭니다. 검색 표시줄 쿼리를 변환하려면 [UI와 API 연산자 대응표](#ui-to-api-operator-map)를 참고하세요.

### 논리 연산자

여러 비교 연산자를 결합하려면 `and`와 `or`를 사용합니다.

```text
and(eq(run_type, "llm"), gt(latency, "2s"))
or(eq(status, "error"), and(eq(feedback_key, "score"), lt(feedback_score, 0.5)))
```

### 필터링할 수 있는 필드

| 필드 | 타입 | 비고 |
| ----------------- | --------------- | ----- |
| `id` | string (UUID) | 실행 ID |
| `name` | string | 실행의 이름 |
| `run_type` | string | `llm`, `chain`, `tool`, `retriever`, `embedding`, `prompt`, `parser` 중 하나 |
| `status` | string | `"success"`, `"error"`, `"cancelled"`, `"interrupted"`, `"pending"` 중 하나. 오류가 난 실행과 성공한 실행을 필터링할 때 사용합니다. [실행 상태](ls-metadata-parameters.md#run-status-cancelled-and-interrupted)를 참고하세요. |
| `start_time` | ISO 8601 문자열 | 예: `"2024-01-15T00:00:00Z"` |
| `end_time` | ISO 8601 문자열 | |
| `latency` | 기간 문자열 또는 숫자 | 초 단위. 예: `"5s"`, `"1.5s"` 또는 `1.5`. `s` 접미사만 지원됩니다. |
| `tags` | 문자열 리스트 | `has(tags, "value")`를 사용 |
| `metadata_key` | string | 실행의 메타데이터 딕셔너리에 있는 키 |
| `metadata_value` | string | 실행의 메타데이터 딕셔너리에 있는 값 |
| `feedback_key` | string | 피드백 점수의 이름 |
| `feedback_score` | number | 피드백 점수의 숫자 값 |

### 값 형식

- **문자열**: 큰따옴표나 작은따옴표로 감쌉니다. `eq(name, "MyChain")` 또는 `eq(name, 'MyChain')`.
- **타임스탬프**: ISO 8601 형식. `"2024-06-01T00:00:00Z"`.
- **기간**: 초 단위이며 숫자나 `s` 접미사가 붙은 문자열로 나타냅니다. `"5s"`, `"1.5s"`, `"90s"` 또는 `1.5`. 다른 단위 접미사(`m`, `h`)는 지원되지 않습니다.
- **리스트**: JSON 배열 구문. `["session_id", "thread_id"]`.

## UI와 API 연산자 대응표

LangSmith UI의 검색 표시줄은 [트레이스 필터링하기](filter-traces.md#operators)에 설명된 자체 구문을 사용합니다. 다음 표는 각 검색 표시줄 연산자를 이 언어에서 같은 일을 하는 비교 연산자에 대응시킵니다.

| 검색 표시줄 연산자 | 검색 표시줄 구문 | API 비교 연산자 |
| ------------------- | ----------------- | -------------- |
| is | `name:value` | `eq(name, "value")` |
| is not | `-name:value` | `neq(name, "value")` |
| wildcard | `name:*value*` | `like(name, "%value%")`. 각 `*`를 `%`로 바꿉니다. |
| matches | `input:~value` | `like(inputs, "%value%")`. `outputs`와 `error`에도 적용됩니다. |
| does not match | `-input:~value` | `notlike(inputs, "%value%")` |
| comparison | `latency:>5` | `gt(latency, 5)`. `>=`, `<`, `<=`에는 `gte`, `lt`, `lte`를 사용합니다. |
| exists | `metadata.env:*` | `eq(metadata_key, "env")` |

## 알림 필터

알림 규칙은 `filter`와 `denominator_filter` 필드에 같은 필터 쿼리 언어를 받습니다.

- **`filter`**: 알림에 집계되는 실행을 선택합니다.
- **`denominator_filter`**: 비율 기반 알림의 기준 모집단을 선택합니다. 비어 있으면 모든 실행이 기준에 포함됩니다.

알림 필터는 `and`만 받습니다. 조건을 `or`로 결합하는 것은 지원되지 않습니다.

다음은 `env` 메타데이터 값에 `staging`이 포함되지 않은 실행과 일치하는 알림 필터의 예입니다.

```text
and(eq(metadata_key, "env"), notlike(metadata_value, "%staging%"))
```

## 빠른 참조 예제

다음 예제는 레거시 함수 스타일 필터를 사용합니다. 이 문자열을 `client.runs.query()`나 `POST /api/v2/runs/query` API 엔드포인트의 `filter`, `trace_filter` 또는 `tree_filter` 인수로 전달하세요.

!!! tip

    Python, TypeScript, Java 코드가 포함된 전체 SDK 예제는 [SDK로 트레이스 쿼리하기](export-traces.md#use-filter-query-language)를 참고하세요.

### 실행 이름으로 필터링

```text
eq(name, "my_chain")
```

### 오류 상태로 필터링

```text
# Runs that errored
eq(status, "error")

# Runs that did not error
eq(status, "success")
```

### 지연 시간으로 필터링

```text
# Runs slower than 5 seconds
gt(latency, "5s")

# Runs faster than 1 second
lt(latency, "1s")
```

### 시간 범위로 필터링

```text
and(gt(start_time, "2024-01-01T00:00:00Z"), lt(start_time, "2024-02-01T00:00:00Z"))
```

### 태그로 필터링

```text
has(tags, "production")

# Multiple tags (any match)
or(has(tags, "production"), has(tags, "staging"))
```

### 메타데이터 키나 값으로 필터링

```text
# Runs with a "user_id" metadata key
eq(metadata_key, "user_id")

# Runs with a specific user ID value
and(eq(metadata_key, "user_id"), eq(metadata_value, "usr_abc123"))

# Runs from the production environment
and(eq(metadata_key, "environment"), eq(metadata_value, "production"))

# Runs whose "env" metadata value contains "prod" (like: contains)
and(eq(metadata_key, "env"), like(metadata_value, "%prod%"))

# Runs whose "env" metadata value does not contain "staging" (notlike: does not contain)
and(eq(metadata_key, "env"), notlike(metadata_value, "%staging%"))
```

### 스레드 ID로 필터링

```text
and(in(metadata_key, ["session_id", "thread_id"]), eq(metadata_value, "<your_thread_id>"))
```

### 피드백 점수로 필터링

```text
# Runs with a "thumbs_up" score of 1
and(eq(feedback_key, "thumbs_up"), eq(feedback_score, 1))

# Runs with a "correctness" score below 0.5
and(eq(feedback_key, "correctness"), lt(feedback_score, 0.5))
```

### 모든 문자열 필드에서 전문 검색

```text
search("my search term")
```

### 조건 결합하기

```text
# Errors that started after a specific time
and(gt(start_time, "2024-06-01T00:00:00Z"), eq(status, "error"))

# Slow LLM runs with low correctness feedback
and(gt(latency, "10s"), eq(feedback_key, "correctness"), lt(feedback_score, 0.5))

# Complex: errors OR low score, both starting after a timestamp
and(gt(start_time, "2023-07-15T12:34:56Z"), or(eq(status, "error"), and(eq(feedback_key, "Correctness"), eq(feedback_score, 0.0))))
```

### trace_filter와 tree_filter 사용하기

`filter`는 반환되는 실행에 적용됩니다. `trace_filter`는 트레이스의 루트 실행에 적용됩니다. `tree_filter`는 트레이스 트리 어디에 있든 임의의 실행에 적용됩니다.

```text
# filter: the run you want
eq(name, "RetrieveDocs")

# trace_filter: condition on the root run (e.g. human feedback on the overall trace)
and(eq(feedback_key, "user_score"), eq(feedback_score, 1))

# tree_filter: condition on any run in the trace tree
eq(name, "ExpandQuery")
```

!!! note

    `tree_filter`는 트레이스 트리의 어느 곳에 있는 실행에든 같은 쿼리 구문을 적용합니다. 반환된 `inputs`, `outputs`, `extra` 페이로드 경로처럼 중첩된 자식 실행의 임의 필드에 대한 조건은, 먼저 서버 측 필터로 후보를 좁힌 다음 루트 트레이스에 자식 실행을 채워 로컬에서 순회하세요. [자식 실행 조건으로 트레이스 트리 쿼리하기](export-traces.md#query-trace-trees-with-child-run-predicates)를 참고하세요.
