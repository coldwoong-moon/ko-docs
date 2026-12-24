<!-- 원문: https://deepeval.com/docs/evaluation-local-backend-storage | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 백엔드 저장소

그렇게 구성하면 `deepeval`은 모든 테스트 실행을 자체 디스크에 씁니다. 이 페이지에서는 각 로컬 백엔드가 무엇을 저장하는지, 데이터를 어디에 저장하는지, 프로젝트에 알맞은 백엔드를 선택하는 방법을 설명합니다.

!!! tip "Confident AI"
    [Confident AI](https://www.confident-ai.com/products/llm-observability)에 로그인했다면 테스트 실행이 그곳에도 업로드됩니다. 어떤 로컬 백엔드를 고르든 모든 실행의 자체 사본을 유지합니다.

    [Confident AI에서 전체 안내 보기](https://www.confident-ai.com/docs/getting-started/setup): 첫 평가를 실행하고 분석하는 전체 과정을 안내합니다.

## 선택할 수 있는 옵션

`deepeval set-local-store`로 백엔드를 고르세요.

| 백엔드            | 명령                                                                                        | 저장하는 것                                                             | 언제 사용하는가                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| JSON **(기본값)** | `deepeval set-local-store json`(또는 아무것도 하지 않음) | 저장하는 테스트 실행마다 `test_run_<timestamp>.json` 파일을 하나씩 만듭니다.   | Git에서 실행을 비교하거나 AI 에이전트에게 디렉터리를 주려면 JSON을 선택하세요.       |
| SQLite             | `deepeval set-local-store sqlite`          | 테이블로 구성된 `deepeval.db` 파일 하나에 모든 테스트 실행을 추가합니다. | 많은 실행을 쿼리하거나, 긴 기록을 보관하거나, 데이터를 BI 도구로 내보내려면 SQLite를 선택하세요. |

두 백엔드는 같은 테스트 실행 데이터를 저장합니다. 나중에 백엔드를 바꿀 수 있지만, 기존 파일은 원래의 형식과 위치에 그대로 남습니다.

## 무엇이 어디에 기록되나요

지정한 곳에 저장되는 테스트 실행을 제외하면 모든 것은 작업 디렉터리의 `.deepeval/` 아래에 있습니다(`DEEPEVAL_CACHE_FOLDER`로 변경).

<!-- -->

=== "Python"

    | 경로                                                      | 담긴 내용                                                                                                   |
    | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
    | `.deepeval/.latest_run_full.json`                         | JSON 모드에서 가장 최근 실행이 담긴 파일입니다. 인수 없이 `deepeval inspect`를 실행하면 이 파일을 엽니다. |
    | `<results_folder>/test_run_<YYYYMMDD_HHMMSS>.json`        | JSON 모드에서 `results_folder`를 설정하면 테스트 실행마다 이 파일이 하나씩 만들어집니다.                             |
    | `<results_folder>/deepeval.db` 또는 `.deepeval/deepeval.db` | SQLite 데이터베이스가 담긴 파일입니다.                                                                            |
    | `.deepeval/.deepeval-cache.json`                          | `deepeval test run -c`를 위해 지표 결과를 캐시하는 파일이며, 테스트 실행의 기록이 아닙니다.                  |

=== "TypeScript"

    | 경로                                                               | 담긴 내용                                                                                                          |
    | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
    | `.deepeval/.latest_test_run.json`                                  | 가장 최근 실행이 담긴 파일입니다. `npx deepeval view`가 업로드하고 `npx deepeval inspect`가 여는 파일입니다. |
    | `<DEEPEVAL_RESULTS_FOLDER>/test_run_<YYYYMMDD_HHMMSS>.json`        | JSON 모드에서 `DEEPEVAL_RESULTS_FOLDER`를 설정하면 테스트 실행마다 이 파일이 하나씩 만들어집니다.                             |
    | `<DEEPEVAL_RESULTS_FOLDER>/deepeval.db` 또는 `.deepeval/deepeval.db` | SQLite 데이터베이스가 담긴 파일입니다.                                                                                   |
    | `.deepeval/.deepeval-cache.json`                                   | `npx deepeval test run -c`를 위해 지표 결과를 캐시하는 파일이며, 테스트 실행의 기록이 아닙니다.                     |

<!-- -->

API 키는 이 파일들 중 어디에도 기록되지 않습니다. 모든 로컬 파일 시스템 쓰기를 비활성화하려면 `DEEPEVAL_FILE_SYSTEM=READ_ONLY`를 설정하세요.

## JSON(기본값)

JSON 실행의 기록을 보관하려면 결과 폴더를 구성하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval import evaluate
    from deepeval.evaluate import DisplayConfig

    evaluate(
        test_cases=test_cases,
        metrics=metrics,
        display_config=DisplayConfig(results_folder="./evals/prompt-v3"),
    )
    ```

    `deepeval test run`의 경우 대신 `DEEPEVAL_RESULTS_FOLDER=./evals/prompt-v3`를 설정하세요.

=== "TypeScript"

    ```bash
    DEEPEVAL_RESULTS_FOLDER=./evals/prompt-v3 npx deepeval test run llm_app.test.ts
    ```

<!-- -->

```
./evals/prompt-v3/
  test_run_20260421_140114.json
  test_run_20260421_140132.json
  test_run_20260421_140151.json
```

각 파일에는 하이퍼파라미터, 점수와 이유가 있는 모든 테스트 케이스, 첨부된 추적을 포함한 완전한 테스트 실행이 담겨 있습니다. `results_folder`에 대한 자세한 내용은 [테스트 실행을 로컬에 저장하기](evaluation-flags-and-configs.md#saving-test-runs-locally)를 참고하세요.

## SQLite

프로젝트에 SQLite를 선택하려면 `--save=dotenv`와 함께 다음 명령을 실행하세요. 그 뒤로 각 테스트 실행은 같은 데이터베이스에 추가됩니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-local-store sqlite --save=dotenv
    deepeval test run test_llm_app.py
    # Test run saved to .deepeval/deepeval.db (run id 3)
    ```

    Python 구현은 내장 `sqlite3` 모듈을 사용하므로 다른 의존성을 설치할 필요가 없습니다.

=== "TypeScript"

    ```bash
    npx deepeval set-local-store sqlite --save=dotenv
    npx deepeval test run llm_app.test.ts
    # ✅ Test run saved to: .deepeval/deepeval.db (run id 3)
    ```

    TypeScript 구현은 내장 `node:sqlite` 모듈을 사용하므로 다른 의존성을 설치할 필요가 없습니다.

    !!! caution "Node.js 24 이상"
        이전 버전의 Node.js에서는 `set-local-store sqlite`가 업그레이드하거나 JSON을 계속 사용하라고 알리는 오류와 함께 종료됩니다. `deepeval`은 알리지 않고 JSON으로 대체하는 일이 없습니다.

<!-- -->

`results_folder`를 구성하면 `deepeval.db`는 그 디렉터리에 저장됩니다. 그렇지 않으면 `.deepeval/`에 저장됩니다. 병렬 `test run` 워커가 데이터베이스를 공유할 수 있으며, Python 프로젝트와 TypeScript 프로젝트도 공유할 수 있습니다.

### 스키마

SQLite 데이터베이스는 각 테스트 실행을 `test_runs`, `test_cases`, `traces`, `spans`, `metric_data`의 다섯 테이블로 구성합니다. 각 테이블은 필터링하거나 조인에 가장 자주 사용할 필드를 이름이 있는 열로 노출합니다. 직렬화된 전체 객체는 `payload_json`에 있으며 [`json_extract`](https://sqlite.org/json1.html)로 쿼리할 수 있습니다. 데이터베이스의 스키마를 출력하려면 `sqlite3 deepeval.db .schema`를 실행하세요.

`test_runs.payload_json`에는 항상 완전한 테스트 실행이 들어 있으며, `deepeval inspect`가 읽는 값이 이것입니다. 기본적으로 `test_cases`, `traces`, `spans` 테이블의 `payload_json` 열은 `NULL`입니다. 각 행에 전체 객체를 저장하려면 다음 환경 변수를 설정하세요.

```bash
export DEEPEVAL_SQLITE_INCLUDE_ROW_JSON=1
```

*row JSON on*으로 표시된 예제에는 이 설정이 필요합니다.

!!! warning "더 큰 데이터베이스"
    행 JSON은 전체 테스트 실행 페이로드에 이미 저장된 데이터를 중복하므로, `deepeval.db`가 동등한 JSON 내보내기의 두세 배 크기가 될 수 있습니다. 행 수준 페이로드 필드를 쿼리해야 하는 경우가 아니라면 이 설정을 비활성화한 채로 두세요.

#### 테스트 실행

`test_runs` 테이블은 테스트 실행마다 행 하나를 저장합니다. `id` 열에는 실행이 끝난 뒤 출력되고 `deepeval inspect --run-id`가 받는 실행 ID가 들어 있습니다.

```sql
CREATE TABLE test_runs (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at           TEXT    NOT NULL,   -- ISO 8601, UTC
    identifier           TEXT,               -- from -id / DEEPEVAL_IDENTIFIER
    test_file            TEXT,
    dataset_alias        TEXT,
    dataset_id           TEXT,
    test_passed          INTEGER,
    test_failed          INTEGER,
    run_duration         REAL,               -- seconds
    evaluation_cost      REAL,               -- USD, judge model spend
    official             INTEGER NOT NULL DEFAULT 0,
    confident_test_run_id TEXT,              -- set once the run is uploaded to Confident AI
    hyperparameters_json TEXT,               -- {"model": "...", "temperature": ...}
    prompts_json         TEXT,
    metrics_scores_json  TEXT,               -- per-metric aggregates for the run
    payload_json         TEXT    NOT NULL    -- the full TestRun
);
```

로그인한 상태에서 업로드가 성공하면 `confident_test_run_id`가 로컬 행을 Confident AI의 대응하는 테스트 실행에 연결합니다. 다음 쿼리는 각 로컬 실행의 통과율을 계산합니다.

```sql
SELECT id, created_at, identifier,
       round(100.0 * test_passed / (test_passed + test_failed), 1) AS pass_pct,
       json_extract(hyperparameters_json, '$.model') AS model
FROM test_runs ORDER BY id DESC;
```

#### 테스트 케이스

`test_cases` 테이블은 테스트 케이스마다 행 하나를 저장합니다. `kind` 열은 `LLMTestCase`의 경우 `single-turn`, `ConversationalTestCase`의 경우 `multi-turn`입니다. 멀티턴 테스트 케이스에서는 `input`에 `scenario`가, `expected_output`에 `expectedOutcome`이 들어 있고, `payload_json`에는 `turns` 아래에 턴이 들어 있습니다.

```sql
CREATE TABLE test_cases (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    test_run_id     INTEGER NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
    kind            TEXT    NOT NULL,        -- 'single-turn' | 'multi-turn'
    "order"         INTEGER,                 -- position within the run
    name            TEXT,
    input           TEXT,
    actual_output   TEXT,
    expected_output TEXT,
    success         INTEGER,                 -- 1 if every metric passed
    run_duration    REAL,
    evaluation_cost REAL,
    tags_json       TEXT,
    payload_json    TEXT                     -- full test case; only with DEEPEVAL_SQLITE_INCLUDE_ROW_JSON=1
);
```

행 JSON을 활성화하면 다음 쿼리는 멀티턴 테스트 케이스의 턴마다 행 하나를 반환합니다.

```sql
SELECT tc.id AS test_case_id,
       json_extract(t.value, '$.order')   AS turn_order,
       json_extract(t.value, '$.role')    AS role,
       json_extract(t.value, '$.content') AS content
FROM test_cases tc, json_each(tc.payload_json, '$.turns') AS t
WHERE tc.kind = 'multi-turn'
ORDER BY tc.id, turn_order;
```

#### 추적

`traces` 테이블은 테스트 케이스에 첨부된 추적마다 행 하나를 저장합니다. 각 추적 안의 스팬은 `spans` 테이블에도 따로 저장됩니다.

```sql
CREATE TABLE traces (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    test_run_id   INTEGER NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
    test_case_id  INTEGER NOT NULL REFERENCES test_cases(id) ON DELETE CASCADE,
    uuid          TEXT    NOT NULL,          -- trace uuid as seen in tracing
    name          TEXT,
    status        TEXT,                      -- 'SUCCESS' | 'ERRORED'
    start_time    TEXT,
    end_time      TEXT,
    thread_id     TEXT,
    user_id       TEXT,
    environment   TEXT,
    input_json    TEXT,
    output_json   TEXT,
    metadata_json TEXT,
    tags_json     TEXT,
    payload_json  TEXT                       -- full trace, spans included; only with DEEPEVAL_SQLITE_INCLUDE_ROW_JSON=1
);
```

#### 스팬

`spans` 테이블은 스팬마다 행 하나를 저장합니다. `type` 열은 스팬 유형을 식별하고, `parent_uuid`는 스팬 트리를 재구성할 수 있게 하며 루트 스팬에서는 `NULL`입니다. LLM 스팬에만 적용되는 열은 다른 모든 스팬 유형에서 `NULL`입니다.

```sql
CREATE TABLE spans (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    trace_id           INTEGER NOT NULL REFERENCES traces(id) ON DELETE CASCADE,
    uuid               TEXT    NOT NULL,
    parent_uuid        TEXT,                 -- NULL for the root span
    type               TEXT    NOT NULL,     -- 'base' | 'agent' | 'llm' | 'retriever' | 'tool'
    name               TEXT,
    status             TEXT,                 -- 'SUCCESS' | 'ERRORED'
    start_time         TEXT,
    end_time           TEXT,
    error              TEXT,
    model              TEXT,                 -- llm spans
    provider           TEXT,                 -- llm spans
    input_token_count  REAL,                 -- llm spans
    output_token_count REAL,                 -- llm spans
    input_json         TEXT,
    output_json        TEXT,
    payload_json       TEXT                  -- full span; only with DEEPEVAL_SQLITE_INCLUDE_ROW_JSON=1
);
```

다음 쿼리는 모델별로 토큰 사용량을 집계합니다.

```sql
SELECT model, count(*) AS calls,
       sum(input_token_count)  AS input_tokens,
       sum(output_token_count) AS output_tokens
FROM spans WHERE type = 'llm'
GROUP BY model ORDER BY input_tokens + output_tokens DESC;
```

#### 지표 데이터

`metric_data` 테이블은 지표 결과마다 행 하나를 저장합니다. `owner_type` 열은 지표가 테스트 케이스, 추적, 스팬 중 무엇에 점수를 매겼는지 나타내고, `owner_id`에는 그 테이블의 대응하는 행 ID가 들어 있습니다.

```sql
CREATE TABLE metric_data (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    test_run_id      INTEGER NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
    owner_type       TEXT    NOT NULL,       -- 'test_case' | 'trace' | 'span'
    owner_id         INTEGER NOT NULL,       -- id in the owner_type table
    name             TEXT    NOT NULL,
    score            REAL,
    threshold        REAL,
    success          INTEGER,
    flaky            INTEGER NOT NULL DEFAULT 0,
    strict_mode      INTEGER NOT NULL DEFAULT 0,
    reason           TEXT,
    error            TEXT,                   -- set when the metric itself failed
    evaluation_model TEXT,
    evaluation_cost  REAL,
    input_tokens     INTEGER,
    output_tokens    INTEGER
);
```

다음 쿼리는 저장된 모든 실행에서 각 지표의 평균 점수를 계산합니다.

```sql
SELECT r.id, r.identifier, m.name, round(avg(m.score), 3) AS avg_score
FROM metric_data m JOIN test_runs r ON r.id = m.test_run_id
WHERE m.owner_type = 'test_case'
GROUP BY r.id, m.name ORDER BY r.id;
```

### 스키마 버전

각 `deepeval.db` 파일은 스키마 버전을 기록합니다. 새 버전의 `deepeval`이 이전 데이터베이스를 열면 데이터베이스를 제자리에서 자동으로 업그레이드합니다. 이전 버전의 `deepeval`은 더 새로운 스키마의 데이터베이스를 열기를 거부하고 업그레이드하라고 요청합니다. 따라서 데이터베이스를 공유할 때는 읽는 쪽의 `deepeval` 버전이 쓰는 쪽의 버전 이상이어야 합니다.

### 다른 플랫폼으로 내보내기

`deepeval.db`는 표준 SQLite 파일이므로 SQLite를 지원하는 어떤 도구로든 열 수 있습니다.

**CSV:**

```bash
sqlite3 -header -csv .deepeval/deepeval.db \
  "SELECT r.id AS run, r.identifier, m.name, m.score, m.success, m.reason
   FROM metric_data m JOIN test_runs r ON r.id = m.test_run_id" > metric_scores.csv
```

**데이터프레임:**

<!-- -->

=== "Python"

    ```python
    import sqlite3
    import pandas as pd
    from deepeval.sqlite_store import resolve_db_path

    with sqlite3.connect(resolve_db_path()) as conn:
        scores = pd.read_sql(
            "SELECT test_run_id, name, score, success FROM metric_data WHERE owner_type = 'test_case'",
            conn,
        )

    scores.groupby(["test_run_id", "name"]).score.mean().unstack().plot()
    ```

=== "TypeScript"

    ```typescript
    import { DatabaseSync } from "node:sqlite";
    import { resolveDbPath } from "deepeval/sqlite-store";

    const db = new DatabaseSync(resolveDbPath(), { readOnly: true });
    const scores = db
      .prepare(
        "SELECT test_run_id, name, score, success FROM metric_data WHERE owner_type = 'test_case'"
      )
      .all();
    db.close();

    console.table(scores);
    ```

<!-- -->

**BI 도구와 웨어하우스:** [DuckDB](https://duckdb.org/docs/stable/core_extensions/sqlite)는 SQLite 파일을 직접 연결하고 `COPY`로 쿼리 결과를 Snowflake, BigQuery, S3를 위한 Parquet으로 내보낼 수 있습니다. Metabase, Grafana, Datasette는 `.db` 파일을 기본으로 열 수 있습니다.

**Confident AI:** 로그인했다면 선택한 로컬 백엔드와 관계없이 테스트 실행이 평소처럼 업로드됩니다. SQLite 데이터베이스는 직접 소유하는 로컬 사본이며 업로드된 실행을 대체하지 않습니다.

## 결과 다시 읽기

[`deepeval inspect`](command-line-interface.md#inspect)는 저장된 실행을 터미널 인터페이스에서 열어 추적과 스팬을 살펴볼 수 있게 합니다. 인수 없이 명령을 실행하면 활성 백엔드에서 가장 최근 실행을 엽니다.

<!-- -->

=== "Python"

    ```bash
    deepeval inspect                              # latest run
    deepeval inspect ./evals/prompt-v3            # latest test_run_*.json in a folder
    deepeval inspect --list                       # SQLite: table of stored runs
    deepeval inspect --run-id 7                   # SQLite: open a specific run
    ```

    또는 코드에서 할 수 있습니다.

    ```python
    from deepeval.sqlite_store import list_test_runs, load_test_run, resolve_db_path

    db = resolve_db_path()
    runs = list_test_runs(db, limit=10)    # newest first
    run_id, test_run = load_test_run(db)   # latest run as a `TestRun`
    ```

=== "TypeScript"

    ```bash
    npx deepeval inspect                          # latest run
    npx deepeval inspect ./evals/prompt-v3        # latest test_run_*.json in a folder
    npx deepeval inspect --list                   # SQLite: table of stored runs
    npx deepeval inspect --run-id 7               # SQLite: open a specific run
    ```

    또는 코드에서 할 수 있습니다.

    ```typescript
    import {
      listTestRuns,
      loadTestRunPayload,
      resolveDbPath,
    } from "deepeval/sqlite-store";

    const db = resolveDbPath();
    const runs = listTestRuns(db, 10); // newest first
    const { runId, payload } = loadTestRunPayload(db); // latest run
    ```

<!-- -->

테스트 실행이 예상하지 않은 곳에 저장되고 있다면, `deepeval diagnose`가 각 설정의 출처와 함께 활성 백엔드와 결과 폴더를 보여 줍니다. `deepeval set-local-store json`으로 언제든 JSON으로 되돌릴 수 있습니다.
