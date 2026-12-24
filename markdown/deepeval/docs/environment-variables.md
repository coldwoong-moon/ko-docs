<!-- 원문: https://deepeval.com/docs/environment-variables | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 환경 변수

`deepeval`은 dotenv 파일에서 `.env` → `.env.{APP_ENV}` → `.env.local`(우선순위가 가장 높음) 순서로 환경 변수를 자동으로 로드합니다. 기존 프로세스 환경 변수는 절대 덮어쓰지 않으며, 항상 프로세스 환경이 우선합니다.

## 불리언 플래그

불리언 환경 변수를 활성화하려면 `1`, 비활성화하려면 `0`을 사용하세요. 이 두 값은 이 페이지의 모든 불리언 변수에서 작동하므로 모든 예제에서 이를 사용합니다.

규칙:
- 값은 대소문자를 구분하지 않고 비교하며, 둘러싼 따옴표나 공백은 무시합니다.
- 값이 **설정되지 않았거나** 인식할 수 있는 토큰과 일치하지 않으면, `deepeval`은 해당 설정의 기본값으로 되돌아갑니다.

`true`/`false`, `yes`/`no`, `y`/`n`, `t`/`f`, `on`/`off`, `enable`/`disable`, `enabled`/`disabled` 같은 다른 표기도 허용되지만, `1`과 `0`을 권장합니다.

<!-- -->

=== "Python"

    잘못된 값은 시작할 때 예외를 발생시키므로, 오타가 조용히 기본값으로 되돌아가지 않고 분명하게 실패합니다.

=== "TypeScript"

    잘못된 값은 `Ignoring invalid value for <NAME>`을 로그에 남기고 해당 설정의 기본값으로 되돌아갑니다.

<!-- -->

## 일반 설정

`deepeval`의 동작, 파일 경로, 실행 식별자를 제어하는 핵심 설정입니다.

| 변수 | 값 | 효과 |
| --- | --- | --- |
| `CONFIDENT_API_KEY` | `string` / 설정 안 함 | Confident AI에 로그인합니다. 추적이 그곳으로 전송되고, 평가가 완료되면 테스트 결과가 업로드됩니다. |
| `CONFIDENT_REGION` | `US` / `EU` / 설정 안 함 (TypeScript: `US` / `EU` / `AU` / 설정 안 함) | Confident AI 데이터 리전. 설정하지 않으면 API 키 접두사에서 리전을 추론합니다. |
| `CONFIDENT_BASE_URL` | `string` / 설정 안 함 | Confident AI API 서버의 기본 URL(사용자 지정 또는 자체 호스팅 엔드포인트를 사용할 때만 설정). `CONFIDENT_REGION`보다 우선합니다. |
| `CONFIDENT_DISABLE_SSL` | `1` / `0` / 설정 안 함 | Confident AI API 서버에 대한 요청의 TLS 인증서 검증을 비활성화합니다. 자체 서명 인증서가 있는 자체 호스팅 엔드포인트에서만 사용하세요. |
| `CONFIDENT_OPEN_BROWSER` | `1` / `0` / 설정 안 함 | Confident AI 링크와 흐름에 대해 브라우저를 자동으로 엽니다. 기본적으로 켜져 있으며, CI와 헤드리스 컴퓨터에서는 `0`으로 설정하세요. |
| `CONFIDENT_TEST_RUN_STREAMING` | `1` / `0` / 설정 안 함 | 테스트가 실행되는 동안 테스트 실행을 Confident AI로 스트리밍하여 각 테스트 케이스와 지표가 실시간으로 표시되게 합니다. 기본적으로 켜져 있으며, 실행이 끝날 때만 업로드하려면 `0`으로 설정하세요. |
| `DEEPEVAL_DISABLE_DOTENV` | `1` / `0` / 설정 안 함 | 임포트할 때 dotenv 자동 로드를 비활성화합니다. CI에서 로컬 `.env*` 파일을 로드하지 않게 하는 데 유용합니다. |
| `ENV_DIR_PATH` | `path` / 설정 안 함 | `.env` 파일이 있는 디렉터리(기본값은 현재 작업 디렉터리). |
| `APP_ENV` | `string` / 설정 안 함 | 설정하면 `.env`와 `.env.local` 사이에 `.env.{APP_ENV}`를 로드합니다. |
| `DEEPEVAL_DEFAULT_SAVE` | `dotenv[:path]` / 설정 안 함 | `--save`를 생략했을 때 `deepeval set-* --save`의 기본 영구 저장 대상. |
| `DEEPEVAL_FILE_SYSTEM` | `READ_ONLY` / 설정 안 함 | `deepeval`이 자체 파일(키 저장소, dotenv 영구 저장, 지표 캐시, 최신 테스트 실행, 결과 내보내기)을 쓰지 않게 합니다. |
| `DEEPEVAL_RESULTS_FOLDER` | `path` / 설정 안 함 | 최신 테스트 실행의 타임스탬프가 붙은 JSON을 이 디렉터리로 내보냅니다(필요하면 생성). |
| `DEEPEVAL_LOCAL_STORE` | `json` / `sqlite` / 설정 안 함 | 완료된 테스트 실행을 로컬에 저장하는 백엔드. `json`(기본값)은 JSON 내보내기를 유지하고, `sqlite`는 대신 각 실행을 `deepeval.db` 데이터베이스에 추가합니다. [SQLite 로컬 저장소](#sqlite-local-store)를 참고하세요. |
| `DEEPEVAL_MODE` | `stable` / `experimental` / 설정 안 함 | 기능 채널. `stable`(기본값)은 확정된 동작만 실행하고, `experimental`은 릴리스 사이에 바뀌거나 깨질 수 있는 최신 기능을 사용하게 합니다. 인식할 수 없는 값은 `stable`을 뜻합니다. [DeepEval 모드](#deepeval-mode)를 참고하세요. |
| `DEEPEVAL_EVAL_MODE` | `llm` / `hybrid` / `system_one` / 설정 안 함 | LLM-as-a-judge 지표에서 누가 결정하는지: LLM이 처음부터 끝까지(`llm`, 기본값), LLM이 추출하고 System One 모델이 결정(`hybrid`), 또는 LLM 없이 System One 모델이 지표 전체를 실행(`system_one`). [DeepEval 평가 모드](#deepeval-eval-mode)를 참고하세요. |
| `DEEPEVAL_SQLITE_INCLUDE_ROW_JSON` | `1` / `0` / 설정 안 함 | SQLite 저장소 전용. 승격되지 않은 필드도 행별로 쿼리할 수 있도록 모든 테스트 케이스, 추적, 스팬 행에 전체 JSON 객체(`payload_json`)도 저장합니다. 기본적으로 꺼져 있으며, 데이터베이스 크기가 약 두 배가 됩니다. [여기](evaluation-local-backend-storage.md#schema)를 참고하세요. |
| `DEEPEVAL_VOICE_FOLDER` | `path` / 설정 안 함 | 음성 시뮬레이션이 대화 오디오를 쓰는 디렉터리(필요하면 생성). 기본값은 `.deepeval-voice-simulations`입니다. |
| `DEEPEVAL_IDENTIFIER` | `string` / 설정 안 함 | 실행의 기본 식별자(`deepeval test run -id ...`와 같은 개념). |
| `IGNORE_DEEPEVAL_ERRORS` | `1` / `0` / 설정 안 함 | 지표에서 오류가 나면 테스트 케이스를 실패시키지 않고 실행을 계속합니다. |
| `SKIP_DEEPEVAL_MISSING_PARAMS` | `1` / `0` / 설정 안 함 | 테스트 케이스에 지표가 요구하는 매개변수가 없으면 해당 지표를 건너뜁니다. |
| `ENABLE_DEEPEVAL_CACHE` | `1` / `0` / 설정 안 함 | 바뀌지 않은 테스트 케이스와 구성에 대해 캐시된 지표 결과를 재사용합니다. |

`DEEPEVAL_FILE_SYSTEM`은 `READ-ONLY`, `READONLY`, `RO`도 받습니다. 그 밖의 값은 거부됩니다.

<!-- -->

=== "Python"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `DEEPEVAL_DISABLE_LEGACY_KEYFILE` | `1` / `0` / 설정 안 함 | 레거시 `.deepeval/.deepeval` JSON 키 저장소를 환경으로 읽어 들이지 않게 합니다. |
    | `DEEPEVAL_NO_INSPECT_PROMPT` | `1` / `0` / 설정 안 함 | 최신 `evals_iterator()` 실행을 [`deepeval inspect`](command-line-interface.md#inspect)에서 열지 묻는 실행 후 프롬프트를 비활성화합니다. CI나 비대화형 스크립트에서 유용합니다. |

=== "TypeScript"

    `DEEPEVAL_FILE_SYSTEM=READ_ONLY`에서도 `deepeval`은 실행마다 임시 디렉터리를 만듭니다. `npx deepeval test run`이 이를 통해 워커 사이에 결과를 전달하기 때문입니다.

<!-- -->

#### SQLite 로컬 저장소

기본적으로 완료된 모든 실행은 JSON으로 기록됩니다. 대신 쿼리할 수 있는 실행 기록을 단일 SQLite 데이터베이스에 보관하려면 `DEEPEVAL_LOCAL_STORE=sqlite`를 설정하세요(또는 `deepeval set-local-store sqlite --save=dotenv`를 실행하세요). 두 백엔드의 전체 비교, 각 파일의 위치, 데이터베이스를 다른 플랫폼으로 내보내는 방법은 [여기](evaluation-local-backend-storage.md)에 있습니다.

<!-- -->

=== "Python"

    ```bash
    export DEEPEVAL_LOCAL_STORE=sqlite
    deepeval test run test_llm_app.py
    # Test run saved to .deepeval/deepeval.db (run id 3)
    ```

    데이터베이스는 `DEEPEVAL_RESULTS_FOLDER`(또는 `DisplayConfig(results_folder=...)`)가 설정되어 있으면 그 안의 `deepeval.db`에, 그렇지 않으면 `.deepeval` 캐시 폴더 안에 있습니다. 이 모드에서는 JSON 파일을 쓰지 않고 아무것도 업로드하지 않습니다. 순수한 로컬 저장소입니다.

=== "TypeScript"

    ```bash
    export DEEPEVAL_LOCAL_STORE=sqlite
    npx deepeval test run llm_app.test.ts
    # ✅ Test run saved to: .deepeval/deepeval.db (run id 3)
    ```

    데이터베이스는 `DEEPEVAL_RESULTS_FOLDER`가 설정되어 있으면 그 안의 `deepeval.db`에, 그렇지 않으면 `.deepeval` 캐시 폴더 안에 있습니다. 이 모드에서는 타임스탬프가 붙은 `test_run_*.json` 내보내기를 건너뜁니다. `npx deepeval view`가 `.deepeval/.latest_test_run.json`에서 업로드하므로 이 파일은 여전히 기록됩니다.

    !!! caution "Node.js 24 이상"
        TypeScript 저장소는 런타임에 내장된 `node:sqlite` 모듈을 기반으로 하며, 이 모듈은 Node 24부터만 안정적입니다. 더 오래된 Node에서 `DEEPEVAL_LOCAL_STORE=sqlite`를 설정하면 현재 버전을 알려 주고 업그레이드하거나 `json`으로 되돌리라는 오류와 함께 거부됩니다. `deepeval`은 절대 조용히 대체하지 않으므로, 결과가 모르는 사이에 다른 곳에 기록되지 않습니다.

<!-- -->

각 실행은 `test_runs`, `test_cases`, `traces`, `spans`, `metric_data`의 다섯 테이블로 나뉘므로 일반 SQL로 여러 실행에 걸쳐 쿼리할 수 있습니다. 한편 `test_runs` 행은 직렬화된 전체 실행을 `payload_json`에 유지합니다(`DEEPEVAL_SQLITE_INCLUDE_ROW_JSON=1`이면 모든 테스트 케이스, 추적, 스팬 행도 마찬가지입니다). 정확한 `CREATE TABLE` 문은 [여기](evaluation-local-backend-storage.md#schema)에 나열되어 있습니다. 스키마는 두 SDK에서 똑같으므로 Python 프로젝트와 TypeScript 프로젝트가 `deepeval.db` 하나를 공유할 수 있습니다.

예를 들어 모든 실행에 걸친 지표의 평균을 추적하려면 다음과 같이 합니다.

```bash
sqlite3 .deepeval/deepeval.db \
  "SELECT r.id, r.identifier, m.name, round(avg(m.score), 3)
   FROM metric_data m JOIN test_runs r ON r.id = m.test_run_id
   GROUP BY r.id, m.name ORDER BY r.id"
```

저장된 실행은 [`deepeval inspect`](command-line-interface.md#inspect) TUI에서 `--list`와 `--run-id <id>` 플래그로 나열하고 열거나, 코드에서 다시 로드할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.sqlite_store import list_test_runs, load_test_run, resolve_db_path

    db = resolve_db_path()                 # honours DEEPEVAL_RESULTS_FOLDER
    runs = list_test_runs(db, limit=10)    # newest first, summary columns only
    run_id, test_run = load_test_run(db)   # latest run as a `TestRun`
    ```

    이 저장소는 Python에 내장된 `sqlite3` 모듈만 사용하므로 추가로 설치할 것이 없으며, macOS, Linux, Windows, CI에서 똑같이 작동합니다.

=== "TypeScript"

    ```typescript
    import { listTestRuns, loadTestRunPayload, resolveDbPath } from "deepeval/sqlite-store";

    const db = resolveDbPath();                    // honours DEEPEVAL_RESULTS_FOLDER
    const runs = listTestRuns(db, 10);             // newest first, summary columns only
    const { runId, payload } = loadTestRunPayload(db); // latest run
    ```

    이 저장소는 Node에 내장된 `node:sqlite` 모듈만 사용하므로 컴파일할 네이티브 애드온이 없으며, macOS, Linux, Windows, CI에서 똑같이 작동합니다.

<!-- -->

쓰기는 30초의 사용 중 대기 시간이 있는 단일 트랜잭션이며, 저장소 실패(읽기 전용 파일 시스템, 잠긴 데이터베이스)는 평가를 실패시키지 않고 경고로 보고됩니다. 다른 모든 로컬 쓰기와 마찬가지로 `DEEPEVAL_FILE_SYSTEM=READ_ONLY`는 이를 완전히 비활성화합니다.

#### DeepEval 모드

`DEEPEVAL_MODE`는 기능 채널을 선택합니다. 확정된 동작만 사용하려면 설정하지 않거나 `stable`로 설정하세요. 확정되기 전의 최신 deepeval 기능을 사용하려면 `experimental`로 설정하세요(또는 `deepeval set-mode experimental --save=dotenv`를 실행하세요). 이 채널에 묶인 기능은 릴리스 사이에 바뀌거나 깨질 수 있으므로, 의도적으로 그 기능을 테스트하는 경우가 아니라면 CI에서는 꺼 두세요.

<!-- -->

=== "Python"

    ```bash
    export DEEPEVAL_MODE=experimental
    deepeval test run test_llm_app.py
    ```

    코드에서는 `is_experimental()`로 채널에 따라 분기하세요.

    ```python
    from deepeval.config.mode import is_experimental

    if is_experimental():
        ...
    ```

=== "TypeScript"

    ```bash
    export DEEPEVAL_MODE=experimental
    npx deepeval test run llm_app.test.ts
    ```

    코드에서는 `isExperimental()`로 채널에 따라 분기하세요.

    ```typescript
    import { isExperimental } from "deepeval";

    if (isExperimental()) {
      // ...
    }
    ```

<!-- -->

값은 대소문자를 구분하지 않습니다. `stable`이나 `experimental`이 아닌 값은 stderr에 한 번만 경고를 남기고 `stable`로 되돌아가므로, 오타 때문에 모르는 사이에 실험 채널을 사용하게 되는 일은 없습니다. `deepeval diagnose`는 현재 적용 중인 채널과 설정된 위치를 보여 줍니다.

#### DeepEval 평가 모드

`DEEPEVAL_EVAL_MODE`는 `deepeval`의 LLM-as-a-judge 지표와 분류기에서 누가 결정할지 선택하는 [평가 모드](evaluation-eval-modes.md)를 설정하며, TypeSafe AI의 System One 모델인 [Jev](https://deepeval.com/integrations/decision-models/typesafe-ai)가 평가에 참여하게 하는 방법입니다.

- `llm`(기본값): LLM이 지표 전체를 실행합니다.
- `hybrid`: LLM이 추출하고 이유를 작성하며, Jev가 결정 지점에 답합니다. 실행 도중 Jev 호출이 실패하면 LLM이 그 결정을 대신 내립니다.
- `system_one`: Jev가 원시 테스트 케이스에 대한 요청 한 번으로 지표 전체를 실행하고, 이유는 그 답으로 만듭니다. LLM을 사용하지 않으므로 LLM 키가 필요 없습니다.

<!-- -->

=== "Python"

    ```bash
    export DEEPEVAL_EVAL_MODE=system_one
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    deepeval test run test_llm_app.py
    ```

=== "TypeScript"

    ```bash
    export DEEPEVAL_EVAL_MODE=system_one
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    npx deepeval test run example.test.ts
    ```

<!-- -->

설정하지 않으면 `llm`을 뜻하므로 기존 설정은 전과 같이 작동하며, `DEEPEVAL_MODE` 기능 채널은 영향을 주지 않습니다. 지표의 `eval_mode` 인수가 이를 재정의하고, `deepeval set-eval-mode`가 이를 대신 설정해 줍니다. 인식할 수 없는 값은 설정하지 않은 것으로 봅니다. G-Eval 지표는 정의상 LLM-as-a-judge이므로 이를 무시합니다.

#### DeepEval 음성 평가 모드

`DEEPEVAL_VOICE_EVAL_MODE`는 오디오 확인이 있는 음성 지표가 결정하는 방식을 설정합니다.

| 값 | 동작 |
| --- | --- |
| `deterministic` | 기본값입니다. 지표 자체의 감지기가 결정하며 모델을 호출하지 않습니다. |
| `hybrid` | 오디오 결정 모델(기본값은 Hume)이 표시된 각 이벤트를 점수에 반영하기 전에 다시 확인합니다. |

```bash
export DEEPEVAL_VOICE_EVAL_MODE=hybrid
export HUME_API_KEY=<your-hume-api-key>
```

음성 지표의 `eval_mode` 인수가 이를 재정의하고, `deepeval set-voice-eval-mode`가 이를 대신 설정해 줍니다. 인식할 수 없는 값은 설정하지 않은 것으로 봅니다. `DEEPEVAL_EVAL_MODE`와는 별개입니다.

## 추적

<!-- -->

=== "Python"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `DEEPEVAL_AUTO_TRACE` | `1` / `0` / 설정 안 함 | `evals_iterator()`나 `deepeval test run`이 실행되는 동안, OpenAI SDK나 LangChain처럼 `deepeval`이 지원하는 설치된 모든 라이브러리를 `@observe`나 통합 없이 추적합니다. 기본적으로 켜져 있습니다. `@observe` 코드와 직접 설정한 통합만 추적하려면 `0`으로 설정하세요. |

<!-- -->

| 변수 | 값 | 효과 |
| --- | --- | --- |
| `DEEPEVAL_GLOBAL_TRACER_PROVIDER` | `1` / `0` / 설정 안 함 | 설정된 전역 OpenTelemetry 제공자가 없을 때 `deepeval`의 추적기 제공자를 전역 제공자로 설치하여, 앱 자체의 OpenTelemetry 스팬과 다른 계측도 추적되게 합니다. 기본적으로 꺼져 있으며, 이 경우 전역 제공자는 `deepeval`이 추적을 시작한 뒤에 구성하는 것을 포함해 여러분의 OpenTelemetry 설정에 맡깁니다. |

<!-- -->

=== "Python"

    기본적으로 Strands, AgentCore, Google ADK, OpenInference 통합과 `instrument_pydantic_ai()`는 여전히 전역 제공자를 사용합니다. 해당 프레임워크가 그곳에 스팬을 만들기 때문입니다. 설정된 제공자가 없으면 `deepeval`의 제공자를 전역 제공자로 설치합니다. 앱이 먼저 자체 제공자를 설정했다면 거기에 `deepeval`의 스팬 프로세서를 추가하므로, 내보내기는 해당 스팬을 계속 받고 `deepeval` 자체의 스팬은 섞이지 않습니다. `DeepEvalInstrumentationSettings`는 전역 제공자 없이 자신의 에이전트를 추적합니다.

    자동 추적은 전역 제공자를 절대 사용하지 않습니다. 통합을 설정하지 않으면 이러한 프레임워크 자체의 스팬을 기록하지 않습니다.

=== "TypeScript"

    기본적으로 `deepeval`은 앱이 먼저 자체 제공자를 등록한 경우에도 계속 추적합니다. `1`이면 그 제공자에 연결할 수 없어 추적을 끕니다. OpenInference 계측기는 전역 제공자에 스팬을 만들므로, 설정된 제공자가 없으면 OpenInference 통합은 여전히 `deepeval`의 제공자를 전역 제공자로 설치합니다.

<!-- -->

## 로깅

| 변수 | 값 | 효과 |
| --- | --- | --- |
| `DEEPEVAL_VERBOSE_MODE` | `1` / `0` / 설정 안 함 | 모든 지표의 상세 로그를 활성화합니다. |
| `DEEPEVAL_LOG_STACK_TRACES` | `1` / `0` / 설정 안 함 | 로그에 기록된 오류에 스택 추적을 포함합니다. |
| `DEEPEVAL_RETRY_BEFORE_LOG_LEVEL` | 로그 수준 / 설정 안 함 | 재시도하기 전에 로그를 남길 때 사용하는 수준(기본값은 `LOG_LEVEL`, 없으면 `INFO`). |
| `DEEPEVAL_RETRY_AFTER_LOG_LEVEL` | 로그 수준 / 설정 안 함 | 재시도를 모두 소진했을 때 사용하는 수준(기본값은 `ERROR`). |
| `DEEPEVAL_GRPC_LOGGING` | `1` / `0` / 설정 안 함 | OTLP 추적 내보내기의 추가 gRPC 로깅을 활성화합니다. |

## 재시도

<!-- -->

=== "Python"

    이 설정은 LLM 제공자 호출의 재시도와 백오프를 제어합니다.

    | 변수 | 타입 | 기본값 | 참고 |
    | --- | --- | --- | --- |
    | `DEEPEVAL_RETRY_MAX_ATTEMPTS` | `int` | `2` | 총 시도 횟수이므로 기본값은 재시도 한 번입니다. |
    | `DEEPEVAL_RETRY_INITIAL_SECONDS` | `float` | `1.0` | 초기 백오프. |
    | `DEEPEVAL_RETRY_EXP_BASE` | `float` | `2.0` | 지수의 밑(≥ 1). |
    | `DEEPEVAL_RETRY_JITTER` | `float` | `2.0` | 재시도마다 추가하는 무작위 지터(초). |
    | `DEEPEVAL_RETRY_CAP_SECONDS` | `float` | `5.0` | 재시도 사이의 최대 대기 시간. `0`이면 백오프 대기를 완전히 비활성화합니다. |
    | `DEEPEVAL_SDK_RETRY_PROVIDERS` | `list` / 설정 안 함 | 설정 안 함 | 재시도를 제공자 SDK에 위임할 제공자 슬러그. `["*"]`를 지원합니다. |

=== "TypeScript"

    `deepeval`은 LLM 호출에 자체 재시도 계층을 추가하지 않습니다. 재시도는 각 제공자의 SDK가 처리하므로 전달하는 클라이언트에서 구성하세요. `openai`와 `@anthropic-ai/sdk` 클라이언트는 기본적으로 자체 백오프로 두 번 재시도합니다.

    ```typescript
    import OpenAI from "openai";

    const client = new OpenAI({ maxRetries: 5 });
    ```

    Confident AI API에 대한 요청은 일시적인 네트워크 오류가 발생하면 자동으로 재시도됩니다. 이 동작은 구성할 수 없습니다.

<!-- -->

=== "Python"

    ## 시간 초과 / 동시성

    이 옵션으로 병렬 실행과 제공자 호출의 시간 제한과 동시성을 조정할 수 있습니다.

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `DEEPEVAL_DISABLE_TIMEOUTS` | `1` / `0` / 설정 안 함 | `deepeval`이 적용하는 시간 제한(시도별, 작업별, gather)을 비활성화합니다. |
    | `DEEPEVAL_PER_ATTEMPT_TIMEOUT_SECONDS_OVERRIDE` | `float` / 설정 안 함 | 제공자 호출의 시도별 시간 제한 재정의(권장 재정의 키). |
    | `DEEPEVAL_PER_TASK_TIMEOUT_SECONDS_OVERRIDE` | `float` / 설정 안 함 | 지표/테스트 케이스의 외부 시간 예산 재정의(권장 재정의 키). |
    | `DEEPEVAL_TASK_GATHER_BUFFER_SECONDS_OVERRIDE` | `float` / 설정 안 함 | 작업이 완료된 뒤 gather/drain에 추가하는 여유 시간을 재정의합니다. |
    | `DEEPEVAL_MAX_CONCURRENT_DOC_PROCESSING` | `int` | 동시 문서 처리 작업의 최대 수(기본값: 2). |
    | `DEEPEVAL_TIMEOUT_THREAD_LIMIT` | `int` | 시간 제한 장치가 사용하는 최대 스레드 수(기본값: 128). |
    | `DEEPEVAL_TIMEOUT_SEMAPHORE_WARN_AFTER_SECONDS` | `float` | 시간 제한 세마포어를 얻는 데 너무 오래 걸리면 경고합니다(기본값: 5.0). |
    | `DEEPEVAL_PER_ATTEMPT_TIMEOUT_SECONDS` | `float`(계산됨) | 읽기 전용 계산 값. 재정의하려면 `DEEPEVAL_PER_ATTEMPT_TIMEOUT_SECONDS_OVERRIDE`를 설정하세요. |
    | `DEEPEVAL_PER_TASK_TIMEOUT_SECONDS` | `float`(계산됨) | 읽기 전용 계산 값. 재정의하려면 `DEEPEVAL_PER_TASK_TIMEOUT_SECONDS_OVERRIDE`를 설정하세요. |
    | `DEEPEVAL_TASK_GATHER_BUFFER_SECONDS` | `float`(계산됨) | 읽기 전용 계산 값. 재정의하려면 `DEEPEVAL_TASK_GATHER_BUFFER_SECONDS_OVERRIDE`를 설정하세요. |

    ## 표시 / 잘라내기

    이 설정은 로그와 표시에서 텍스트를 잘라내는 방식을 제어합니다.

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `DEEPEVAL_MAXLEN_TINY` | `int` | "tiny" 축약에 사용하는 최대 길이(기본값: 40). |
    | `DEEPEVAL_MAXLEN_SHORT` | `int` | "short" 축약에 사용하는 최대 길이(기본값: 60). |
    | `DEEPEVAL_MAXLEN_MEDIUM` | `int` | "medium" 축약에 사용하는 최대 길이(기본값: 120). |
    | `DEEPEVAL_MAXLEN_LONG` | `int` | "long" 축약에 사용하는 최대 길이(기본값: 240). |
    | `DEEPEVAL_SHORTEN_DEFAULT_MAXLEN` | `int` / 설정 안 함 | `shorten(...)`이 사용하는 기본 최대 길이를 재정의합니다(설정하지 않으면 `DEEPEVAL_MAXLEN_LONG`으로 되돌아감). |
    | `DEEPEVAL_SHORTEN_SUFFIX` | `string` | `shorten(...)`이 사용하는 접미사(기본값: `...`). |

<!-- -->

## 텔레메트리 / 디버그

| 변수 | 값 | 효과 |
| --- | --- | --- |
| `DEEPEVAL_TELEMETRY_OPT_OUT` | `1` / `0` / 설정 안 함 | 익명 텔레메트리를 거부합니다. 설정하지 않으면 텔레메트리가 활성화됩니다. |
| `DEEPEVAL_HOME` | `path` / 설정 안 함 | 익명 텔레메트리 ID를 포함한 `deepeval`의 로컬 상태를 보관하는 디렉터리(기본값: `~/.deepeval`). |
| `CONFIDENT_TRACE_INTERNAL` | `1` / `0` / 설정 안 함 | `@observe` 스팬 안에서 `deepeval` 자체의 지표와 모델 메서드도 추적합니다. `deepeval` 자체를 디버깅할 때 유용하며, 그 외에는 노이즈가 많습니다. |

<!-- -->

=== "Python"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `DEEPEVAL_DEBUG_ASYNC` | `1` / `0` / 설정 안 함 | asyncio 디버그 모드를 활성화합니다. |
    | `DEEPEVAL_UPDATE_WARNING_OPT_IN` | `1` / `0` / 설정 안 함 | 오래된 버전에 대한 경고를 받습니다. |

<!-- -->

## 모델 설정

환경 변수(API 키, 모델 이름, 제공자 플래그 등)를 조합해 모델 제공자를 구성할 수 있습니다. 하지만 이 변수들을 대신 설정해 주는 [CLI 명령](command-line-interface.md#model-provider-configs)을 사용하는 것을 권장합니다.

!!! info "Info"
    예를 들어 다음을 실행하면:

    <!-- -->

    === "Python"

        ```bash
        deepeval set-openai --model=gpt-4o
        ```

    === "TypeScript"

        ```bash
        npx deepeval set-openai --model=gpt-4o
        ```

    <!-- -->

    `OPENAI_API_KEY`, `OPENAI_MODEL_NAME`, `USE_OPENAI_MODEL=1`이 자동으로 설정됩니다.

명시적 생성자 인수(예: `OpenAIModel(api_key=...)`)는 항상 환경 변수보다 우선합니다. 토큰 비용도 같은 순서로 해석됩니다. 먼저 생성자 인수, 다음으로 제공자의 `*_COST_PER_*_TOKEN` 변수, 그다음으로 해당 모델에 대한 `deepeval`의 내장 가격입니다.

`TEMPERATURE`를 설정해 모든 모델 인스턴스의 기본 온도를 지정할 수도 있습니다.

| 변수 | 값 | 효과 |
| --- | --- | --- |
| `DEEPEVAL_MODEL_THINKING` | `1` / `0` / 설정 안 함 | 사고 매개변수를 제공하는 모델이 답하기 전에 사고하게 합니다. 사고는 **기본적으로 비활성화**되어 있으므로 심사자가 토큰 예산 전체를 판정에 사용합니다. |

`DEEPEVAL_MODEL_THINKING=1`을 설정하지 않으면 사고는 꺼져 있으며, 사고 매개변수가 없는 모델은 이를 무시합니다. 제공자는 사고 토큰을 응답과 같은 `max_tokens` 상한에 포함해 계산하므로, 활성화하면 추론할 공간을 확보하기 위해 기본 출력 예산이 늘어납니다. 명시적 값은 여전히 우선하며, 둘을 모두 담기에 너무 작은 값은 잘린 판정을 반환하는 대신 오류를 발생시킵니다.

`claude-fable-5`처럼 항상 사고하는 모델은 끌 수 없으며 설정과 관계없이 추론합니다. Claude Opus 4.7 이상은 고정된 사고 예산을 거부하므로, `deepeval`은 이 모델들에서 대신 적응형 사고를 켜고 얼마나 추론할지 모델이 결정하게 합니다.

### 변수 옵션

`USE_{PROVIDER}_MODEL`(예: `USE_OPENAI_MODEL`)을 `1`로 설정하면 모델을 명시적으로 전달하지 않았을 때 LLM-as-a-judge 지표에 어떤 제공자를 사용할지 `deepeval`에 알려 줍니다.

각 제공자에는 API 키, 모델 이름, 그 밖의 제공자별 옵션을 위한 자체 변수 집합도 있습니다. 제공자별 전체 목록을 보려면 아래 섹션을 펼치세요.

!!! caution "Caution"
    이 변수들을 직접 만지지 **마세요**. 오직 디버깅 용도로만 사용해야 합니다. `deepeval`이 이 변수들을 대신 관리하므로 CLI를 사용하세요.

??? note "AWS / Amazon Bedrock"

    `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`를 설정하지 않으면 AWS SDK의 기본 자격 증명 체인을 사용합니다.

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_AWS_BEDROCK_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) Bedrock을 기본 LLM 제공자로 우선 사용합니다. |
    | `AWS_ACCESS_KEY_ID` | `string` / 설정 안 함 | 인증을 위한 AWS 액세스 키 ID(선택 사항). |
    | `AWS_SECRET_ACCESS_KEY` | `string` / 설정 안 함 | 인증을 위한 AWS 비밀 액세스 키(선택 사항). |
    | `AWS_BEDROCK_MODEL_NAME` | `string` / 설정 안 함 | Bedrock 모델 ID(예: `anthropic.claude-sonnet-4-5-20250929-v1:0`). |
    | `AWS_BEDROCK_REGION` | `string` / 설정 안 함 | AWS 리전(예: `us-east-1`). |
    | `AWS_BEDROCK_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `AWS_BEDROCK_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

??? note "Anthropic"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `ANTHROPIC_API_KEY` | `string` / 설정 안 함 | Anthropic API 키. |
    | `ANTHROPIC_MODEL_NAME` | `string` / 설정 안 함 | 기본 Anthropic 모델 이름(선택 사항). |
    | `ANTHROPIC_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `ANTHROPIC_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

??? note "Azure OpenAI"

    Azure는 비용 보고에 `OPENAI_COST_PER_INPUT_TOKEN`과 `OPENAI_COST_PER_OUTPUT_TOKEN`을 재사용합니다.

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_AZURE_OPENAI` | `1` / `0` / 설정 안 함 | (해당하는 경우) Azure OpenAI를 기본 LLM 제공자로 우선 사용합니다. |
    | `AZURE_OPENAI_API_KEY` | `string` / 설정 안 함 | Azure OpenAI API 키. |
    | `AZURE_OPENAI_AD_TOKEN` | `string` / 설정 안 함 | API 키 대신 사용하는 Microsoft Entra ID 토큰. |
    | `AZURE_OPENAI_ENDPOINT` | `string` / 설정 안 함 | Azure OpenAI 엔드포인트 URL. |
    | `OPENAI_API_VERSION` | `string` / 설정 안 함 | Azure OpenAI API 버전. |
    | `AZURE_DEPLOYMENT_NAME` | `string` / 설정 안 함 | Azure 배포 이름. |
    | `AZURE_MODEL_NAME` | `string` / 설정 안 함 | 가격 책정과 보고에 사용하는 Azure 모델 이름. |
    | `AZURE_MODEL_VERSION` | `string` / 설정 안 함 | Azure 모델 버전(선택 사항, 메타데이터/보고용). |

??? note "OpenAI"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_OPENAI_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) OpenAI를 기본 LLM 제공자로 우선 사용합니다. |
    | `OPENAI_API_KEY` | `string` / 설정 안 함 | OpenAI API 키. |
    | `OPENAI_MODEL_NAME` | `string` / 설정 안 함 | 기본 OpenAI 모델 이름(선택 사항). |
    | `OPENAI_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `OPENAI_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

??? note "DeepSeek"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_DEEPSEEK_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) DeepSeek를 기본 LLM 제공자로 우선 사용합니다. |
    | `DEEPSEEK_API_KEY` | `string` / 설정 안 함 | DeepSeek API 키. |
    | `DEEPSEEK_MODEL_NAME` | `string` / 설정 안 함 | 기본 DeepSeek 모델 이름(선택 사항). |
    | `DEEPSEEK_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `DEEPSEEK_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

??? note "Gemini"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_GEMINI_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) Gemini를 기본 LLM 제공자로 우선 사용합니다. |
    | `GOOGLE_API_KEY` | `string` / 설정 안 함 | Google API 키. |
    | `GEMINI_MODEL_NAME` | `string` / 설정 안 함 | 기본 Gemini 모델 이름(선택 사항). |
    | `GEMINI_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `GEMINI_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |
    | `GOOGLE_GENAI_USE_VERTEXAI` | `1` / `0` / 설정 안 함 | 설정하면 Gemini Developer API 대신 Vertex AI를 사용합니다. |
    | `GOOGLE_CLOUD_PROJECT` | `string` / 설정 안 함 | GCP 프로젝트(선택 사항, Vertex AI). |
    | `GOOGLE_CLOUD_LOCATION` | `string` / 설정 안 함 | GCP 위치/리전(선택 사항, Vertex AI). |
    | `GOOGLE_SERVICE_ACCOUNT_KEY` | `string` / 설정 안 함 | 서비스 계정 키(선택 사항, Vertex AI). |
    | `VERTEX_AI_MODEL_NAME` | `string` / 설정 안 함 | Vertex AI 모델 이름(선택 사항). `GOOGLE_GENAI_USE_VERTEXAI`가 켜져 있으면 `GEMINI_MODEL_NAME`보다 우선합니다. |

    <!-- -->

    === "TypeScript"

        `GEMINI_API_KEY`도 `GOOGLE_API_KEY`의 별칭으로 사용할 수 있습니다.

    <!-- -->

??? note "Grok"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_GROK_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) Grok을 기본 LLM 제공자로 우선 사용합니다. |
    | `GROK_API_KEY` | `string` / 설정 안 함 | Grok API 키. |
    | `GROK_MODEL_NAME` | `string` / 설정 안 함 | 기본 Grok 모델 이름(선택 사항). |
    | `GROK_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `GROK_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

??? note "Kimi (Moonshot)"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_MOONSHOT_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) Moonshot을 기본 LLM 제공자로 우선 사용합니다. |
    | `MOONSHOT_API_KEY` | `string` / 설정 안 함 | Moonshot API 키. |
    | `MOONSHOT_MODEL_NAME` | `string` / 설정 안 함 | 기본 Moonshot 모델 이름(선택 사항). |
    | `MOONSHOT_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `MOONSHOT_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

    <!-- -->

    === "TypeScript"

        `MOONSHOT_BASE_URL`은 Moonshot의 기본 URL을 재정의합니다.

    <!-- -->

??? note "로컬 모델"

    `LOCAL_MODEL_BASE_URL`은 LM Studio와 vLLM을 포함한 모든 OpenAI 호환 서버를 가리킬 수 있습니다.

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_LOCAL_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) 로컬 모델 어댑터를 기본 LLM 제공자로 우선 사용합니다. |
    | `LOCAL_MODEL_BASE_URL` | `string` / 설정 안 함 | 로컬 모델 엔드포인트의 기본 URL. |
    | `LOCAL_MODEL_API_KEY` | `string` / 설정 안 함 | 로컬 모델 엔드포인트의 API 키(선택 사항, 필요한 경우). |
    | `LOCAL_MODEL_NAME` | `string` / 설정 안 함 | 기본 로컬 모델 이름(선택 사항). |
    | `LOCAL_MODEL_FORMAT` | `string` / 설정 안 함 | 로컬 모델 통합을 위한 형식 힌트(선택 사항). |

??? note "Ollama"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `OLLAMA_MODEL_NAME` | `string` / 설정 안 함 | 기본 Ollama 모델 이름(선택 사항). |

??? note "Portkey"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_PORTKEY_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) Portkey를 기본 LLM 제공자로 우선 사용합니다. |
    | `PORTKEY_API_KEY` | `string` / 설정 안 함 | Portkey API 키. |
    | `PORTKEY_MODEL_NAME` | `string` / 설정 안 함 | Portkey에 전달하는 기본 모델 이름(선택 사항). |
    | `PORTKEY_BASE_URL` | `string` / 설정 안 함 | Portkey 기본 URL(선택 사항). |
    | `PORTKEY_PROVIDER_NAME` | `string` / 설정 안 함 | 제공자 이름(선택 사항, Portkey 라우팅). |

??? note "OpenRouter"

    | 변수 | 값 | 효과 |
    | --- | --- | --- |
    | `USE_OPENROUTER_MODEL` | `1` / `0` / 설정 안 함 | (해당하는 경우) OpenRouter를 기본 LLM 제공자로 우선 사용합니다. |
    | `OPENROUTER_API_KEY` | `string` / 설정 안 함 | OpenRouter API 키. |
    | `OPENROUTER_MODEL_NAME` | `string` / 설정 안 함 | OpenRouter에 전달하는 기본 모델 이름(선택 사항). |
    | `OPENROUTER_BASE_URL` | `string` / 설정 안 함 | OpenRouter 기본 URL(선택 사항). |
    | `OPENROUTER_COST_PER_INPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 입력 토큰 비용(선택 사항). |
    | `OPENROUTER_COST_PER_OUTPUT_TOKEN` | `float` / 설정 안 함 | 비용 보고에 사용하는 출력 토큰 비용(선택 사항). |

<!-- -->

=== "Python"

    ??? note "LiteLLM"

        | 변수 | 값 | 효과 |
        | --- | --- | --- |
        | `USE_LITELLM` | `1` / `0` / 설정 안 함 | (해당하는 경우) LiteLLM을 기본 LLM 제공자로 우선 사용합니다. |
        | `LITELLM_API_KEY` | `string` / 설정 안 함 | LiteLLM에 전달하는 API 키(선택 사항). |
        | `LITELLM_MODEL_NAME` | `string` / 설정 안 함 | 기본 LiteLLM 모델 이름. |
        | `LITELLM_API_BASE` | `string` / 설정 안 함 | LiteLLM 엔드포인트의 기본 URL(선택 사항). |
        | `LITELLM_PROXY_API_BASE` | `string` / 설정 안 함 | 프록시 기본 URL(선택 사항, 프록시를 사용하는 경우). |
        | `LITELLM_PROXY_API_KEY` | `string` / 설정 안 함 | 프록시 API 키(선택 사항, 프록시를 사용하는 경우). |

    ??? note "임베딩"

        | 변수 | 값 | 효과 |
        | --- | --- | --- |
        | `USE_AZURE_OPENAI_EMBEDDING` | `1` / `0` / 설정 안 함 | (해당하는 경우) Azure OpenAI 임베딩을 기본 임베딩 제공자로 우선 사용합니다. |
        | `AZURE_EMBEDDING_DEPLOYMENT_NAME` | `string` / 설정 안 함 | Azure 임베딩 배포 이름. |
        | `USE_LOCAL_EMBEDDINGS` | `1` / `0` / 설정 안 함 | (해당하는 경우) 로컬 임베딩을 기본 임베딩 제공자로 우선 사용합니다. |
        | `LOCAL_EMBEDDING_API_KEY` | `string` / 설정 안 함 | 로컬 임베딩 엔드포인트의 API 키(선택 사항, 필요한 경우). |
        | `LOCAL_EMBEDDING_MODEL_NAME` | `string` / 설정 안 함 | 기본 로컬 임베딩 모델 이름(선택 사항). |
        | `LOCAL_EMBEDDING_BASE_URL` | `string` / 설정 안 함 | 로컬 임베딩 엔드포인트의 기본 URL. |

    ??? note "음성 모델(TTS/STT)"

        텍스트 음성 변환과 음성 텍스트 변환은 [음성 시뮬레이션](https://deepeval.com/docs/multi-turn-conversation-simulation)에서 사용하는 서로 독립적인 두 계열입니다. `USE_*_TTS` 플래그 하나와 `USE_*_STT` 플래그 하나를 동시에 켤 수 있으며, 플래그를 설정하지 않으면 각 계열은 OpenAI로 되돌아갑니다. [`deepeval set-tts`](command-line-interface.md#model-provider-configs)와 `deepeval set-stt`로 설정하세요.

        | 변수 | 값 | 효과 |
        | --- | --- | --- |
        | `USE_OPENAI_TTS` | `1` / `0` / 설정 안 함 | 텍스트 음성 변환에 OpenAI를 우선 사용합니다. |
        | `USE_ELEVENLABS_TTS` | `1` / `0` / 설정 안 함 | 텍스트 음성 변환에 ElevenLabs를 우선 사용합니다. |
        | `USE_CARTESIA_TTS` | `1` / `0` / 설정 안 함 | 텍스트 음성 변환에 Cartesia를 우선 사용합니다. |
        | `USE_DEEPGRAM_TTS` | `1` / `0` / 설정 안 함 | 텍스트 음성 변환에 Deepgram을 우선 사용합니다. |
        | `DEEPEVAL_TTS_MODEL` | `string` / 설정 안 함 | 선택한 TTS 제공자의 모델 이름(기본값은 해당 제공자 자체의 기본 모델). |
        | `USE_OPENAI_STT` | `1` / `0` / 설정 안 함 | 음성 텍스트 변환에 OpenAI를 우선 사용합니다. |
        | `USE_ELEVENLABS_STT` | `1` / `0` / 설정 안 함 | 음성 텍스트 변환에 ElevenLabs를 우선 사용합니다. |
        | `USE_CARTESIA_STT` | `1` / `0` / 설정 안 함 | 음성 텍스트 변환에 Cartesia를 우선 사용합니다. |
        | `USE_DEEPGRAM_STT` | `1` / `0` / 설정 안 함 | 음성 텍스트 변환에 Deepgram을 우선 사용합니다. |
        | `USE_ASSEMBLYAI_STT` | `1` / `0` / 설정 안 함 | 음성 텍스트 변환에 AssemblyAI를 우선 사용합니다. |
        | `DEEPEVAL_STT_MODEL` | `string` / 설정 안 함 | 선택한 STT 제공자의 모델 이름(기본값은 해당 제공자 자체의 기본 모델). |
        | `ELEVENLABS_API_KEY` | `string` / 설정 안 함 | ElevenLabs API 키. |
        | `CARTESIA_API_KEY` | `string` / 설정 안 함 | Cartesia API 키. |
        | `DEEPGRAM_API_KEY` | `string` / 설정 안 함 | Deepgram API 키. |
        | `ASSEMBLYAI_API_KEY` | `string` / 설정 안 함 | AssemblyAI API 키. |

<!-- -->
