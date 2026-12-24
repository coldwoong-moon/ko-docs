<!-- 원문: https://deepeval.com/docs/command-line-interface | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI 설정

## 빠른 요약

`deepeval`은 일반적인 작업을 터미널에서 직접 관리할 수 있는 CLI를 제공합니다. 다음과 같은 용도로 사용할 수 있습니다.

- 코딩 에이전트로 첫 번째 평가 설정(`deepeval setup`)
- 로그인/로그아웃 및 테스트 실행 보기
- 테스트 파일의 평가 실행
- 프로젝트가 거버넌스 정책을 충족하는지 확인(`deepeval gate`)
- 환경 진단(`deepeval diagnose`): 기본 모델, 적용 중인 설정, 각 값의 출처
- 디버그 활성화/비활성화
- 실험적 기능 사용 신청(`deepeval set-mode experimental`)
- LLM-as-a-judge 지표에서 누가 결정할지 선택: LLM 또는 System One 모델(`deepeval set-eval-mode`)
- 음성 지표가 표시된 이벤트를 오디오 결정 모델로 다시 확인할지 선택(`deepeval set-voice-eval-mode`)
- LLM 제공자 선택(OpenAI, Azure OpenAI, Gemini, Grok, DeepSeek, OpenRouter, 로컬/Ollama)
- 제공자별 옵션 설정/해제(모델, 엔드포인트, 배포 등)
- 모든 deepeval 설정 나열 및 업데이트(`deepeval settings -l`, `deepeval settings --set KEY=VALUE`)
- 설정과 비밀 정보를 `.env` 파일에 영구 저장
- 터미널 TUI에서 저장된 테스트 실행 살펴보기(`deepeval inspect`)

<!-- -->

=== "Python"

    - 문서, 컨텍스트, 처음부터 생성, 기존 골든을 바탕으로 한 합성 골든 생성
    - 임베딩 제공자 선택(Azure OpenAI, 로컬, Ollama)

<!-- -->

!!! tip "Tip"
    어떤 명령이든 플래그의 전체 최신 목록을 보려면 명령에 `--help`를 붙이세요.

## 설치 및 업데이트

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval
    ```

    사용할 수 있는 명령을 살펴보려면 CLI 내장 도움말을 참고하세요.

    ```bash
    deepeval --help
    ```

=== "TypeScript"

    ```bash
    npm install --save-dev deepeval
    ```

    패키지에 `deepeval` 바이너리가 포함되어 있으므로 아래의 모든 명령은 `npx`로 실행합니다. 사용할 수 있는 명령을 살펴보려면 CLI 내장 도움말을 참고하세요.

    ```bash
    npx deepeval --help
    ```

<!-- -->

## 설정 읽기 및 쓰기

deepeval은 기존 프로세스 환경 변수를 덮어쓰지 않고 현재 작업 디렉터리의 dotenv 파일에서 설정을 읽습니다. dotenv 우선순위(낮음 → 높음)는 `.env` → `.env.<APP_ENV>` → `.env.local`입니다.

deepeval은 **비밀이 아닌** 키를 위해 `.deepeval/.deepeval`에 있는 레거시 JSON 키 저장소도 사용합니다. 이 키 저장소는 대체 수단으로 취급됩니다(dotenv/프로세스 환경이 우선). 비밀 정보는 JSON 키 저장소에 절대 기록되지 않습니다.

!!! tip "Tip"
    `ENV_DIR_PATH=/path/to/project`로 `deepeval`이 다른 디렉터리를 가리키게 하거나, `DEEPEVAL_DISABLE_DOTENV=1`로 dotenv 자동 로드를 완전히 비활성화할 수 있습니다(CI에서 임포트할 때 로컬 `.env*` 파일을 로드하지 않게 하는 데 유용).

## 핵심 명령

### `setup`

`deepeval setup`을 사용하면 코딩 에이전트로 프로젝트의 첫 번째 평가를 설정할 수 있습니다. GitHub 릴리스에서 최신 설정 마법사를 내려받고(macOS 및 Linux), 체크섬을 검증하고, 캐시한 뒤, 대화형 터미널에서 실행합니다. 무엇을 하는지는 [바이브 코더 빠른 시작](vibe-coder-quickstart.md#run-the-setup-wizard)을 참고하세요. 마법사 옵션은 그대로 전달됩니다.

| 옵션 | 설명 |
| --- | --- |
| `--project-dir <path>` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--org-id <id>` | 이 Confident AI 조직을 요구합니다. |
| `--proj-id <id>` | 이 Confident AI 프로젝트를 선택합니다. |

<!-- -->

=== "Python"

    ### `generate`

    `deepeval generate`를 사용하면 터미널에서 골든 합성기로 합성 골든을 생성할 수 있습니다. 이 명령에는 두 가지 선택자가 필요합니다.

    - `--method`: 골든의 출처: `docs`, `contexts`, `scratch`, `goldens`
    - `--variation`: 생성할 대상: `single-turn` 또는 `multi-turn`

    문서에서 단일 턴 골든을 생성합니다.

    ```bash
    deepeval generate \
      --method docs \
      --variation single-turn \
      --documents example.txt \
      --documents another.pdf \
      --output-dir ./synthetic_data
    ```

    처음부터 멀티턴 골든을 생성합니다.

    ```bash
    deepeval generate \
      --method scratch \
      --variation multi-turn \
      --num-goldens 25 \
      --scenario-context "Users asking support questions" \
      --conversational-task "Help users solve product issues" \
      --participant-roles "User and assistant"
    ```

    공통 옵션은 다음과 같습니다.

    | 옵션 | 설명 |
    | --- | --- |
    | `--method docs\|contexts\|scratch\|goldens` | 생성 방법을 선택합니다. |
    | `--variation single-turn\|multi-turn` | `Golden`과 `ConversationalGolden` 중 무엇을 생성할지 선택합니다. |
    | `--output-dir` | 생성된 골든을 저장하는 디렉터리. 기본값은 `./synthetic_data`입니다. |
    | `--file-type json\|csv\|jsonl` | 출력 파일 유형. 기본값은 `json`입니다. |
    | `--file-name` | 확장자를 뺀 출력 파일 이름(선택 사항). |
    | `--model` | 생성에 사용할 모델. |
    | `--async-mode / --sync-mode` | 동시 생성을 활성화하거나 비활성화합니다. |
    | `--max-concurrent` | 동시 생성 작업의 최대 수. |
    | `--include-expected / --no-include-expected` | 예상 출력/결과를 생성하거나 건너뜁니다. |
    | `--cost-tracking` | 모델이 지원하면 생성 비용을 출력합니다. |

    방법별 옵션은 다음과 같습니다.

    | 방법 | 필수 옵션 | 유용한 선택적 옵션 |
    | --- | --- | --- |
    | `docs` | `--documents` | `--max-goldens-per-context`, `--max-contexts-per-document`, `--min-contexts-per-document`, `--chunk-size`, `--chunk-overlap`, `--context-quality-threshold`, `--context-similarity-threshold`, `--max-retries` |
    | `contexts` | `--contexts-file` | `--max-goldens-per-context` |
    | `scratch` | `--num-goldens`와 스타일 지정 옵션 | 단일 턴: `--scenario`, `--task`, `--input-format`, `--expected-output-format`. 멀티턴: `--scenario-context`, `--conversational-task`, `--participant-roles`, `--scenario-format`, `--expected-outcome-format` |
    | `goldens` | `--goldens-file` | `--max-goldens-per-golden` |

    더 자세한 안내는 [골든 합성기](golden-synthesizer.md#generate-goldens-from-the-cli) 문서를 참고하세요.

<!-- -->

### `test`

<!-- -->

=== "Python"

    `deepeval test run`을 사용하면 `deepeval` pytest 플러그인을 활성화한 상태에서 `pytest`로 평가 테스트 파일을 실행할 수 있습니다.

    ```bash
    deepeval test --help
    deepeval test run --help
    ```

    단일 테스트 파일을 실행합니다.

    ```bash
    deepeval test run test_chatbot.py
    ```

    테스트 디렉터리를 실행합니다.

    ```bash
    deepeval test run tests/evals
    ```

    특정 테스트를 실행합니다.

    ```bash
    deepeval test run test_chatbot.py::test_answer_relevancy
    ```

    유용한 옵션은 다음과 같습니다.

    | 옵션 | 설명 |
    | --- | --- |
    | `--verbose`, `-v` | 자세한 pytest 출력을 표시하고 `deepeval` 상세 모드를 켭니다. |
    | `--exit-on-first-failure`, `-x` | 첫 번째 테스트 실패 후 중지합니다. |
    | `--show-warnings`, `-w` | pytest 경고를 비활성화하지 않고 표시합니다. |
    | `--identifier`, `-id` | 테스트 실행에 식별자를 붙입니다. |
    | `--num-processes`, `-n` | 여러 pytest-xdist 프로세스로 테스트를 실행합니다. |
    | `--repeat`, `-r` | 각 테스트 케이스를 지정한 횟수만큼 다시 실행합니다. |
    | `--use-cache`, `-c` | `--repeat`를 설정하지 않았을 때 캐시된 평가 결과를 사용합니다. |
    | `--ignore-errors`, `-i` | `deepeval` 평가 오류가 발생해도 계속합니다. |
    | `--skip-on-missing-params`, `-s` | 지표 매개변수가 누락된 테스트 케이스를 건너뜁니다. |
    | `--display`, `-d` | 최종 결과 표시를 제어합니다. 기본적으로 모든 결과를 표시합니다. |
    | `--mark`, `-m` | pytest 마커 표현식과 일치하는 테스트를 실행합니다. |
    | `--official`, `-o` | 이 테스트 실행을 Confident AI의 공식 기준선으로 표시합니다. |

    `deepeval` 옵션 뒤에 추가 pytest 플래그를 전달할 수 있습니다. 예를 들면 다음과 같습니다.

    ```bash
    deepeval test run tests/evals \
      --mark "not slow" \
      --exit-on-first-failure \
      -- --tb=short
    ```

=== "TypeScript"

    `npx deepeval test run`을 사용하면 `deepeval` 리포터를 활성화한 상태에서 [Vitest](https://vitest.dev)로 평가 테스트 파일을 실행할 수 있습니다.

    ```bash
    npx deepeval test --help
    npx deepeval test run --help
    ```

    단일 테스트 파일을 실행합니다.

    ```bash
    npx deepeval test run chatbot.test.ts
    ```

    테스트 디렉터리를 실행합니다.

    ```bash
    npx deepeval test run tests/evals
    ```

    유용한 옵션은 다음과 같습니다.

    | 옵션 | 설명 |
    | --- | --- |
    | `--verbose`, `-v` | 모든 지표의 상세 로그를 켭니다. |
    | `--identifier`, `-i` | 테스트 실행에 식별자를 붙입니다. |
    | `--use-cache`, `-c` | 가능하면 캐시된 지표 결과를 재사용합니다. |
    | `--ignore-errors` | `deepeval` 평가 오류가 발생해도 계속합니다. |
    | `--skip-on-missing-params`, `-s` | 지표 매개변수가 누락된 테스트 케이스를 건너뜁니다. |
    | `--display`, `-d` | 최종 결과 표시를 제어합니다(`all`, `passing`, `failing`). |
    | `--max-concurrent` | 한 번에 평가하는 지표의 최대 수(기본값: 100). |
    | `--official`, `-o` | 이 테스트 실행을 Confident AI의 공식 기준선으로 표시합니다. |

    !!! note "Note"
        `-i`가 `--identifier`에 연결되어 있으므로 여기에서 `--ignore-errors`에는 짧은 형식이 없습니다.

    첫 실패에서 중지, 테스트 이름으로 필터링, 리포터 변경처럼 Vitest가 이미 처리하는 것에는 Vitest 구성이나 일반 `vitest` 호출에서 고유 플래그(`--bail=1`, `-t`, `--reporter`)를 사용하세요. Vitest는 기본적으로 테스트 파일도 병렬로 실행합니다.

<!-- -->

### `inspect`

`deepeval inspect`를 사용하면 저장된 테스트 실행을 터미널 TUI에서 열 수 있습니다. 이 TUI는 지표 점수, 이유, 입력/출력, 도구 호출, 검색기 컨텍스트를 터미널을 벗어나지 않고 모두 볼 수 있는 추적 트리 뷰어입니다.

이 TUI는 **추적** 뷰어이므로, 계측된 앱의 추적을 캡처한 테스트 케이스가 있는 실행에만 유용합니다. 그런 실행은 모두 git에서 무시되는 `.deepeval` 캐시 디렉터리에 계속 갱신되는 스냅샷을 기록하므로, 인수 없는 형식은 가장 최근 스냅샷을 자동으로 선택합니다.

<!-- -->

=== "Python"

    추적은 `@observe`로 계측한 에이전트에 대한 `evals_iterator()`에서 나옵니다([단일 턴 종단 간 평가](evaluation-end-to-end-single-turn.md#approach-1-evals_iterator-with-tracing-recommended) 참고). 호출할 때마다 `.deepeval/.latest_run_full.json`을 다시 씁니다.

    ```bash
    deepeval inspect
    ```

=== "TypeScript"

    추적은 `observe()`로 계측한 앱에서 나옵니다([단일 턴 종단 간 평가](evaluation-end-to-end-single-turn.md#approach-1-evals_iterator-with-tracing-recommended) 참고). 실행할 때마다 `.deepeval/.latest_test_run.json`을 다시 씁니다.

    ```bash
    npx deepeval inspect
    ```

<!-- -->

특정 파일이나 폴더를 가리키게 할 수도 있습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval inspect ./experiments/test_run_20260512_174200.json
    deepeval inspect ./experiments          # latest test_run_*.json inside
    deepeval inspect --folder ./experiments # same, via explicit flag
    ```

=== "TypeScript"

    ```bash
    npx deepeval inspect ./experiments/test_run_20260512_174200.json
    npx deepeval inspect ./experiments          # latest test_run_*.json inside
    npx deepeval inspect --folder ./experiments # same, via explicit flag
    ```

<!-- -->

이렇게 하면 로컬 컴퓨터에서 추적과 스팬을 살펴볼 수 있습니다.

![왼쪽에는 에이전트 추적의 스팬 트리, 오른쪽에는 오케스트레이터의 Task Completion 점수와 이유가 표시된 deepeval inspect TUI](../../../deepeval/media/screenshots/deepeval/inspect-trace-tree.webp)

<!-- -->

=== "Python"

    `↑`/`↓` 또는 `j`/`k`로 이동하고, `h`/`l`로 스팬을 접고, `←`/`→` 또는 `n`/`p`로 추적 사이를 순환합니다. 이름으로 스팬을 필터링하려면 `/`, 선택한 노드를 JSON으로 복사하려면 `y`(추적 전체는 `Y`), 키 바인딩 목록을 보려면 `?`, 종료하려면 `q`를 누르세요.

    경로를 전달하지 않았을 때의 해석 순서는 `--folder` → `DEEPEVAL_RESULTS_FOLDER` → `.deepeval/deepeval.db`(`DEEPEVAL_LOCAL_STORE=sqlite`일 때) → `.deepeval/.latest_run_full.json` → `./experiments`(레거시 대체 경로)입니다.

    이 TUI에는 선택적 추가 번들(Textual + 클립보드 지원)이 필요합니다.

    ```bash
    pip install 'deepeval[inspect]'
    ```

=== "TypeScript"

    `↑`/`↓` 또는 `j`/`k`로 이동하고, `←`/`→` 또는 `h`/`l`로 스팬을 접고, `n`/`p`로 추적 사이를 순환합니다. 긴 세부 정보 창을 스크롤하려면 `PgUp`/`PgDn`, 맨 위나 맨 아래로 이동하려면 `g`/`G`, 종료하려면 `q`를 누르세요. 전체 키는 바닥글에 나열됩니다.

    경로를 전달하지 않았을 때의 해석 순서는 `--folder` → `DEEPEVAL_RESULTS_FOLDER` → `.deepeval/deepeval.db`(`DEEPEVAL_LOCAL_STORE=sqlite`일 때) → `.deepeval/.latest_test_run.json`입니다.

    이 TUI는 선택적 의존성으로 선언된 [Ink](https://github.com/vadimdemedes/ink)를 기반으로 만들어졌습니다. `npm install`은 기본적으로 Ink를 함께 설치하므로 보통 추가로 할 일이 없지만, `--omit=optional`로 설치했다면 다시 추가하세요.

    ```bash
    npm install ink react
    ```

<!-- -->

[`DEEPEVAL_LOCAL_STORE=sqlite`](environment-variables.md#sqlite-local-store)로 실행을 저장하면 `inspect`는 대신 데이터베이스에서 읽습니다(JSON과 SQLite 백엔드의 차이는 [여기](evaluation-local-backend-storage.md)에서 설명합니다). 인수 없는 형식은 최신 실행을 열고, 폴더 인수는 그 안의 `deepeval.db`를 우선합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval inspect --list                       # table of stored runs: id, time, pass/fail, cost
    deepeval inspect --run-id 7                   # open a specific run
    deepeval inspect ./evals/deepeval.db#7        # same, addressing the run inline
    deepeval inspect ./evals --run-id 7           # folder containing a deepeval.db
    ```

=== "TypeScript"

    ```bash
    npx deepeval inspect --list                   # table of stored runs: id, time, pass/fail, cost
    npx deepeval inspect --run-id 7               # open a specific run
    npx deepeval inspect ./evals/deepeval.db#7    # same, addressing the run inline
    npx deepeval inspect ./evals --run-id 7       # folder containing a deepeval.db
    ```

<!-- -->

| 옵션 | 설명 |
| --- | --- |
| `-f`, `--folder` | 최신 실행을 찾을 폴더. `DEEPEVAL_RESULTS_FOLDER`를 재정의합니다. |
| `--run-id <id>` | 최신 실행 대신 SQLite 저장소에서 이 실행 ID를 엽니다. |
| `--list` | 해석된 SQLite 저장소의 실행을 출력하고 종료합니다(TUI 없음). |

<!-- -->

=== "Python"

    !!! tip "Tip"
        대화형 터미널에서 `evals_iterator()` 실행이 끝나고 테스트 케이스가 하나 이상 추적을 캡처했다면, deepeval이 TUI에서 열지 물어봅니다. 호출별로는 `DisplayConfig(inspect_after_run=False)`로, 전역으로는 `DEEPEVAL_NO_INSPECT_PROMPT=1`로 비활성화할 수 있습니다(예: CI). [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.

<!-- -->

### `diagnose`

`deepeval diagnose`를 사용하면 환경이 실제로 해석되는 구성과 각 값의 출처를 출력할 수 있습니다. 평가가 잘못된 모델, 자격 증명, 데이터 리전을 사용하고 있거나 어떤 `.env` 파일이 우선하는지 확실하지 않을 때 사용하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval diagnose
    ```

=== "TypeScript"

    ```bash
    npx deepeval diagnose
    ```

<!-- -->

보고서에는 다음이 표시됩니다.

- **버전**: `deepeval`과 이를 실행하는 런타임.
- **평가 모델**: 명시적 모델 없이 지표(또는 합성기, 시뮬레이터 등)를 만들 때 `deepeval`이 사용할 모델과 그 모델이 선택된 이유. 기본 임베딩 모델이 함께 나열되고, 그 아래에 선택된 텍스트 음성 변환 및 음성 텍스트 변환 모델이 각각 무엇에 사용되는지와 함께 표시됩니다.
- **구성 출처**: 모든 변수를 독립적으로 해석하는 우선순위(프로세스 환경 → `.env.local` → `.env.<APP_ENV>` → `.env` → JSON 키 저장소 → 내장 기본값), 로드된 dotenv 파일, 키 저장소의 위치.
- **구성된 설정**: 명시적으로 설정된 모든 deepeval 설정. 비밀 정보는 가려지며(마지막 6자만 표시) 각 설정의 **우선 적용된 출처**가 표시됩니다. 보고서는 런타임과 같은 해석기를 사용하므로, 보이는 것이 곧 평가가 받는 값입니다. 저장소 설정인 `DEEPEVAL_RESULTS_FOLDER`와 [`DEEPEVAL_LOCAL_STORE`](environment-variables.md#sqlite-local-store)도 여기에 포함되므로, 실행이 `test_run_*.json` 파일 대신 `deepeval.db`에 저장된다면(또는 그 반대라면) 어떤 값이 우선했고 어디에서 왔는지 여기에서 확인하세요. 인식할 수 없는 `DEEPEVAL_LOCAL_STORE` 값은 실행 시점에 stderr에 경고를 남기고 `json`으로 되돌아가므로, 오타는 여기에서 밀려난 값으로 나타납니다. (TypeScript: 현재 Node 버전(Node 24 미만의 모든 버전)이 따를 수 없는 `DEEPEVAL_LOCAL_STORE=sqlite`는 조용히 버려지지 않고 무시된 잘못된 값으로 이유와 함께 보고됩니다.)
- **평가 모드**: 적용 중인 [평가 모드](evaluation-eval-modes.md)(`llm`(기본값), `hybrid`, `system_one`)와 설정된 위치. 인식할 수 없는 [`DEEPEVAL_EVAL_MODE`](environment-variables.md#deepeval-eval-mode) 값은 런타임이 되돌아가는 값인 `llm`으로 보고됩니다. (TypeScript: **모드**: 적용 중인 기능 채널(`stable`(기본값) 또는 `experimental`)과 설정된 위치. 인식할 수 없는 [`DEEPEVAL_MODE`](environment-variables.md#deepeval-mode) 값은 런타임이 되돌아가는 값인 `stable`로 보고됩니다. **평가 모드**: 적용 중인 [평가 모드](evaluation-eval-modes.md)(`llm`(기본값), `hybrid`, `system_one`)와 설정된 위치, 그리고 모드가 Jev를 사용할 때 Jev 모델과 `TYPESAFE_API_KEY`의 설정 여부.)
- **Confident AI**: 로그인 상태, 가려진 API 키, 데이터 리전, API 엔드포인트. OTEL 엔드포인트도 표시되며, 어느 엔드포인트든 API 키와 다른 리전에 속한 것으로 보이면 경고합니다.

옵션은 다음과 같습니다.

| 옵션 | 설명 |
| --- | --- |
| `--json` | 전체 보고서를 JSON으로 출력합니다(기계가 읽을 수 있으며 비밀 정보는 가려진 상태로 유지). |

!!! tip "Tip"
    `--json`은 CI나 버그 보고에서 편리합니다. 모든 비밀 정보가 가려지므로 공유해도 안전합니다.

## Confident AI 명령

다음 명령으로 `deepeval`을 운영 환경의 앱을 위한 AI 모니터링인 [Confident AI](https://www.confident-ai.com/products/llm-observability)에 연결하세요. 연결하면 테스트 실행이 그곳에도 업로드됩니다. 아직 계정이 없다면 [여기에서 가입하세요](https://cloud.confident-ai.com?utm_source=deepeval&utm_medium=docs&utm_content=cli_confident_commands_signup&ref_page=/docs/command-line-interface).

### `login` & `logout`

- `deepeval login [--api-key ...] [--save=dotenv[:path]]`
  : Confident AI에 로그인합니다. 대화형 흐름은 인증을 위해 브라우저를 연 다음,
  터미널로 돌아와 조직과 첫 번째 프로젝트를 만들거나 기존 프로젝트를 선택합니다.
  `deepeval`은 전용 프로젝트 API 키를 만들어 `CONFIDENT_API_KEY`로 저장합니다.
  CI, 헤드리스 자동화, 수동 대체 수단에는 `--api-key`를 사용하세요.
- `deepeval logout [--save=dotenv[:path]]`: 로컬 영구 저장소, 즉 JSON 키 저장소와 deepeval이 자동 로드하는 모든 dotenv 파일(`.env`, `.env.<APP_ENV>`, `.env.local`)에서 Confident AI 자격 증명을 제거합니다. 셸 자체에서 `CONFIDENT_API_KEY`를 내보냈다면 deepeval이 이를 해제할 수 없으므로 `unset CONFIDENT_API_KEY`를 실행하라고 알려 줍니다.

### `view`

`deepeval view`는 브라우저에서 Confident AI의 최신 테스트 실행을 엽니다. 필요하면 캐시된 실행 아티팩트를 먼저 업로드합니다. 플래그는 받지 않습니다.

### `set-confident-region`

프로젝트의 데이터가 저장되는 데이터 리전을 설정합니다. 이 리전은 deepeval이 통신하는 Confident AI 엔드포인트도 결정합니다. 각 리전의 의미는 [데이터 상주](https://www.confident-ai.com/docs/settings/data-residency?utm_source=deepeval&utm_medium=docs&utm_content=cli_set_confident_region&ref_page=/docs/command-line-interface)를 참고하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval set-confident-region EU --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-confident-region EU --save=dotenv
    ```

<!-- -->

| 옵션 | 설명 |
| --- | --- |
| `REGION` | 위치 인수. `US` 또는 `EU` 중 하나입니다. (TypeScript: `US`, `EU`, `AU` 중 하나입니다.) |
| `--save`, `-s` | `CONFIDENT_REGION`을 dotenv 파일에 영구 저장합니다. 사용법: `dotenv[:path]`. |
| `--quiet`, `-q` | 터미널에 출력하지 않습니다(CI에 유용). |

### `set-local-store`

완료된 테스트 실행을 로컬에 저장하는 방식을 `json` 파일(기본값)과 단일 SQLite 데이터베이스 중에서 선택합니다. 각 백엔드가 무엇을 제공하는지는 [로컬 백엔드 저장소](evaluation-local-backend-storage.md)를 참고하세요.

내부적으로는 [`DEEPEVAL_LOCAL_STORE`](environment-variables.md#sqlite-local-store) 환경 변수를 설정하지만, 값을 대신 검증해 주므로 이 명령을 사용하는 편이 좋습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-local-store sqlite --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-local-store sqlite --save=dotenv
    ```

    `sqlite`에는 Node.js 24 이상이 필요합니다. 더 오래된 Node에서는 명령이 오류와 함께 종료되고 설정은 바뀌지 않습니다.

<!-- -->

| 옵션 | 설명 |
| --- | --- |
| `BACKEND` | 위치 인수. `json` 또는 `sqlite` 중 하나입니다. |
| `--save`, `-s` | `DEEPEVAL_LOCAL_STORE`를 dotenv 파일에 영구 저장합니다. 사용법: `dotenv[:path]`. |
| `--quiet`, `-q` | 터미널에 출력하지 않습니다(CI에 유용). |

!!! caution "Caution"
    API 키는 단일 리전에 대해 발급됩니다. 키가 속하지 않는 리전을 `deepeval`이 가리키게 하면 인증에 실패합니다. 현재 적용 중인 리전과 엔드포인트를 보려면 `diagnose`를 실행하세요.

### `set-mode`

deepeval 기능 채널을 선택합니다. `stable`(기본값)은 확정된 동작만 실행합니다. `experimental`은 확정되기 전의 최신 기능을 사용하게 하므로, 이 채널에 묶인 기능은 릴리스 사이에 바뀌거나 깨질 수 있습니다.

내부적으로는 [`DEEPEVAL_MODE`](environment-variables.md#deepeval-mode) 환경 변수를 설정하지만, 값을 대신 검증해 주므로 이 명령을 사용하는 편이 좋습니다. 설정하지 않았거나 인식할 수 없는 값은 항상 `stable`을 뜻합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-mode experimental --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-mode experimental --save=dotenv
    ```

<!-- -->

| 옵션 | 설명 |
| --- | --- |
| `MODE` | 위치 인수. `stable` 또는 `experimental` 중 하나입니다. |
| `--save`, `-s` | `DEEPEVAL_MODE`를 dotenv 파일에 영구 저장합니다. 사용법: `dotenv[:path]`. |
| `--quiet`, `-q` | 터미널에 출력하지 않습니다(CI에 유용). |

사용을 중단하려면 `deepeval set-mode stable`을 실행하세요.

### `set-eval-mode`

`deepeval`의 LLM-as-a-judge 지표와 분류기에서 누가 결정할지 선택하는 [평가 모드](evaluation-eval-modes.md)를 설정합니다. TypeSafe AI의 System One 모델인 [Jev](https://deepeval.com/integrations/decision-models/typesafe-ai)를 평가에 사용하는 방법입니다.

- `llm`(기본값): LLM이 지표 전체를 처음부터 끝까지 실행합니다.
- `hybrid`: LLM이 추출하고 이유를 작성하며, Jev가 결정 지점에 답합니다. 실행 도중 Jev 호출이 실패하면 LLM이 그 결정 하나를 대신 내립니다. `TYPESAFE_API_KEY`나 SDK가 없으면 지표를 만들 때 여전히 실패합니다.
- `system_one`: Jev가 원시 테스트 케이스에 대한 요청 한 번으로 지표 전체를 실행하고, 이유는 그 답으로 만듭니다. LLM을 만들거나 호출하지 않으므로 LLM 키가 필요 없습니다. Jev에 너무 큰 테스트 케이스는 `llm`으로 실행하라는 메시지와 함께 실패하며, 그 밖의 Jev 오류는 그대로 발생합니다.

내부적으로는 [`DEEPEVAL_EVAL_MODE`](environment-variables.md#deepeval-eval-mode)를 설정합니다. 설정하지 않으면 `llm`을 뜻하며, [기능 채널](#set-mode)은 영향을 주지 않습니다. 지표의 `eval_mode` 인수가 이를 재정의합니다. 현재 적용 중인 평가 모드와 그 출처를 보려면 `deepeval diagnose`를 실행하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval set-eval-mode system_one --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-eval-mode system_one --save=dotenv
    ```

<!-- -->

| 옵션 | 설명 |
| --- | --- |
| `MODE` | 위치 인수. `llm`, `hybrid`, `system_one` 중 하나입니다. |
| `--save`, `-s` | `DEEPEVAL_EVAL_MODE`를 dotenv 파일에 영구 저장합니다. 사용법: `dotenv[:path]`. |
| `--quiet`, `-q` | 터미널에 출력하지 않습니다(CI에 유용). |

모든 내장 LLM-as-a-judge 지표와 분류기는 평가 모드를 따릅니다. `GEval`, `ConversationalGEval`, `ArenaGEval`은 정의상 LLM-as-a-judge이므로 이를 무시합니다. Jev가 결정하는 사용자 지정 지표에는 [`JevEval`](metrics-jev-eval.md)을 사용하세요. DAG 지표의 작업 노드에는 LLM이 필요하므로 `system_one`에서는 `hybrid`로 실행됩니다.

### `set-voice-eval-mode`

오디오 확인이 있는 음성 지표(에코, 갑작스러운 잘림, 배경 소음, 에이전트 끼어들기, 사용자 끼어들기, 턴 교대 자연스러움)가 결정하는 방식을 설정합니다.

- `deterministic`(기본값): 지표 자체의 감지기가 결정합니다. 모델을 호출하지 않습니다.
- `hybrid`: 오디오 결정 모델이 표시된 각 이벤트의 짧은 클립을 듣고 실제가 아니라고 판단한 이벤트를 기각합니다. 지표에 다른 `audio_decision_model`을 지정하지 않으면 `HumeDecisionModel`을 사용하며, `HUME_API_KEY`가 없으면 지표를 만들 때 실패합니다.

내부적으로는 [`DEEPEVAL_VOICE_EVAL_MODE`](environment-variables.md#deepeval-voice-eval-mode)를 설정합니다. 지표의 `eval_mode` 인수가 이를 재정의합니다. 위의 음성 지표가 무시하는 [`set-eval-mode`](#set-eval-mode)와는 별개입니다.

```bash
deepeval set-voice-eval-mode hybrid --save=dotenv
```

| 옵션 | 설명 |
| --- | --- |
| `MODE` | 위치 인수. `deterministic` 또는 `hybrid` 중 하나입니다. |
| `--save`, `-s` | `DEEPEVAL_VOICE_EVAL_MODE`를 dotenv 파일에 영구 저장합니다. 사용법: `dotenv[:path]`. |
| `--quiet`, `-q` | 터미널에 출력하지 않습니다(CI에 유용). |

### `gate`

프로젝트가 거버넌스 정책을 충족하는지 확인하고, 통과하지 못하면 0이 아닌 코드로 종료합니다. 따라서 CI 게이트로 사용할 수 있습니다. 정책을 정의하는 방법은 [정책](https://www.confident-ai.com/docs/ai-governance/policies?utm_source=deepeval&utm_medium=docs&utm_content=cli_gate&ref_page=/docs/command-line-interface)을 참고하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval gate
    ```

=== "TypeScript"

    ```bash
    npx deepeval gate
    ```

<!-- -->

| 옵션 | 설명 |
| --- | --- |
| `--quiet`, `-q` | 출력하지 않습니다. 종료 코드는 여전히 판정을 반영합니다. |

!!! note "Note"
    프로젝트가 거버넌스 정책과 연결되어 있어야 합니다. 그렇지 않으면 명령이 0이 아닌 코드로 종료되고 조직 관리자에게 문의하라고 알려 줍니다.

## 영구 저장 및 비밀 정보

모든 `set-*` / `unset-*` 명령은 같은 규칙을 따릅니다.

- 비밀이 아닌 값(모델 이름, 엔드포인트, 배포 등)은 `.deepeval/.deepeval`에 함께 기록될 수 있습니다.
- 비밀 정보(API 키)는 `.deepeval/.deepeval`에 절대 기록되지 않습니다.
- 설정(비밀 정보 포함)을 dotenv 파일에 쓰려면 `--save=dotenv[:path]`를 전달하세요(기본값: `.env.local`).
- `--save`를 생략하면 `deepeval`은 `DEEPEVAL_DEFAULT_SAVE`가 설정된 경우 이를 사용하고, 그렇지 않으면 dotenv 파일을 쓰지 않습니다(`login` 같은 일부 명령은 여전히 `.env.local`을 기본값으로 사용).
- 한 제공자를 해제하면 해당 제공자의 키만 제거됩니다. 다른 제공자의 남은 자격 증명(예: `OPENAI_API_KEY`)은 그 자체로 아무것도 선택하지 않으며, 어떤 제공자가 활성인지는 `USE_*` 플래그가 결정합니다.

!!! tip "Tip"
    `DEEPEVAL_DEFAULT_SAVE=dotenv:.env.local`로 기본 저장 대상을 설정하면 매번 `--save`를 전달할 필요가 없습니다.

!!! info "Info"
    토큰 비용은 **토큰당 USD**로 표시합니다. 공개된 가격이 **$/MTok**(백만 토큰) 단위라면 **1,000,000**으로 나누세요.
    예를 들어 **&#36;3 / MTok = 0.000003**입니다.

Anthropic의 모델과 토큰 비용을 설정한 다음 기록된 설정을 보려면 다음을 실행합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-anthropic -m claude-3-7-sonnet-latest -i 0.000003 -o 0.000015 --save=dotenv
    Saved environment variables to .env.local (ensure it's git-ignored).
    🙌 Congratulations! You're now using Anthropic `claude-3-7-sonnet-latest` for all evals that require an LLM.
    ```

    ```bash
    deepeval settings -l anthropic
                                                                                    Settings
    ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
    ┃ Name                            ┃ Value                    ┃ Description                                                                                      ┃
    ┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
    │ ANTHROPIC_API_KEY               │ ********                 │ Anthropic API key.                                                                               │
    │ ANTHROPIC_COST_PER_INPUT_TOKEN  │ 3e-06                    │ Anthropic input token cost (used for cost reporting).                                            │
    │ ANTHROPIC_COST_PER_OUTPUT_TOKEN │ 1.5e-05                  │ Anthropic output token cost (used for cost reporting).                                           │
    │ ANTHROPIC_MODEL_NAME            │ claude-3-7-sonnet-latest │ Anthropic model name (e.g. 'claude-3-...').                                                      │
    │ USE_ANTHROPIC_MODEL             │ True                     │ Select Anthropic as the active LLM provider (USE_* flags are mutually exclusive in CLI helpers). │
    └─────────────────────────────────┴──────────────────────────┴──────────────────────────────────────────────────────────────────────────────────────────────────┘
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-anthropic -m claude-3-7-sonnet-latest -i 0.000003 -o 0.000015 --save=dotenv
    Saved environment variables to .env.local (ensure it's git-ignored).
    🙌 Congratulations! You're now using Anthropic `claude-3-7-sonnet-latest` for all evals that require an LLM.
    ```

    ```bash
    npx deepeval settings -l anthropic

    Settings
    Name                              Value                      Description
    ──────────────────────────────────────────────────────────────────────────────────────────
    ANTHROPIC_API_KEY                 ********                   Anthropic API key.
    ANTHROPIC_COST_PER_INPUT_TOKEN    0.000003                   USD per input token for the
                                                                 Anthropic model.
    ANTHROPIC_COST_PER_OUTPUT_TOKEN   0.000015                   USD per output token for the
                                                                 Anthropic model.
    ANTHROPIC_MODEL_NAME              claude-3-7-sonnet-latest   Anthropic model name.
    USE_ANTHROPIC_MODEL               true                       Use Anthropic as the LLM provider.
    ```

<!-- -->

## 디버그 제어

구조화된 로그, gRPC 와이어 추적, Confident 추적을 켜는 데 사용합니다(모두 선택 사항).

<!-- -->

=== "Python"

    ```bash
    deepeval set-debug \
      --log-level DEBUG \
      --debug-async \
      --retry-before-level INFO \
      --retry-after-level ERROR \
      --grpc --grpc-verbosity DEBUG --grpc-trace list_tracers \
      --trace-env staging \
      --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-debug \
      --log-level DEBUG \
      --log-stack-traces \
      --retry-before-level INFO \
      --retry-after-level ERROR \
      --grpc --grpc-verbosity DEBUG --grpc-trace list_tracers \
      --trace-env staging \
      --save=dotenv
    ```

<!-- -->

- 현재 프로세스에 **즉시 적용**
- `--save=dotenv[:path]`를 통한 **선택적 영구 저장**
- **무작업 방지**: 바뀌는 것이 없으면 **No changes to save …**가 표시됩니다(아무것도 기록되지 않음).

!!! info "Info"
    사용할 수 있는 모든 디버그 플래그를 보려면 `deepeval set-debug --help`를 실행하세요.

이름으로 설정을 필터링(부분 문자열 일치)하고 각 설정의 현재 값과 설명을 표시하려면 `settings -l`에 필터를 전달하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval settings -l log-level
                                                                Settings
    ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
    ┃ Name                            ┃ Value ┃ Description                                                                  ┃
    ┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
    │ DEEPEVAL_RETRY_AFTER_LOG_LEVEL  │ 20    │ Log level for 'after retry' logs (defaults to ERROR).                        │
    │ DEEPEVAL_RETRY_BEFORE_LOG_LEVEL │ 20    │ Log level for 'before retry' logs (defaults to LOG_LEVEL if set, else INFO). │
    │ LOG_LEVEL                       │ 40    │ Global logging level (e.g. DEBUG/INFO/WARNING/ERROR/CRITICAL or numeric).    │
    └─────────────────────────────────┴───────┴──────────────────────────────────────────────────────────────────────────────┘
    ```

=== "TypeScript"

    ```bash
    npx deepeval settings -l log-level

    Settings
    Name                              Value   Description
    ──────────────────────────────────────────────────────────────────────────────
    DEEPEVAL_RETRY_AFTER_LOG_LEVEL    ERROR   Log level used when retries are
                                              exhausted (defaults to ERROR).
    DEEPEVAL_RETRY_BEFORE_LOG_LEVEL   INFO    Log level used before a retry attempt
                                              (defaults to LOG_LEVEL, else INFO).
    LOG_LEVEL                         DEBUG   Global log level
                                              (DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTSET).
    ```

<!-- -->

기본값을 복원하고 영구 저장된 값을 정리하려면 다음과 같이 합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval unset-debug --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval unset-debug --save=dotenv
    ```

<!-- -->

## 모델 제공자 구성

모든 제공자 명령은 쌍으로 제공됩니다.

<!-- -->

=== "Python"

    - `deepeval set-<provider> [provider-specific flags] [--save=dotenv[:path]] [--quiet]`
    - `deepeval unset-<provider> [--save=dotenv[:path]] [--quiet]`

=== "TypeScript"

    - `npx deepeval set-<provider> [provider-specific flags] [--save=dotenv[:path]] [--quiet]`
    - `npx deepeval unset-<provider> [--save=dotenv[:path]] [--quiet]`

<!-- -->

이렇게 하면 **해당 계열 안에서** 활성 제공자가 전환됩니다.

- `USE_ANTHROPIC_MODEL` 같은 해당 제공자의 `USE_*` 플래그를 설정하고,
- 같은 계열의 다른 `USE_*` 플래그를 꺼서 계열마다 한 번에 제공자 하나만 활성화되게 합니다.

<!-- -->

=== "Python"

    네 가지 계열은 LLM 심사자, 임베딩, 텍스트 음성 변환, 음성 텍스트 변환입니다. 서로 독립적이므로 `deepeval set-openai`는 구성된 임베딩이나 음성 제공자를 그대로 두며, 각 계열은 플래그가 하나도 설정되지 않으면 OpenAI로 되돌아갑니다.

=== "TypeScript"

    여기의 모든 `USE_*` 플래그는 LLM 계열에 속하므로 한 제공자를 설정하면 다른 제공자가 모두 꺼집니다. 아무것도 설정하지 않으면 `deepeval`은 OpenAI로 되돌아갑니다.

<!-- -->

제공자를 **해제**하면 해당 제공자의 `USE_*` 플래그만 비활성화되고 다른 플래그는 모두 그대로 유지됩니다. 환경 변수를 직접 설정하거나 dotenv 파일을 편집하면 한 계열 안에서 여러 `USE_*` 플래그가 활성화된 상태가 될 수 있습니다.

!!! caution "Caution"
    `deepeval`이 모델 관련 환경 변수를 관리하는 방식 때문에, **CLI를 사용하는 것이 `deepeval`에서 평가 모델을 구성하는 100% 권장되는 방법입니다.** CLI가 필요한 모든 환경 변수를 대신 처리하여 여러 제공자에서 일관되고 올바르게 설정되도록 합니다.

    `deepeval`이 내부적으로 관리하는 환경 변수를 보려면 [모델 설정](environment-variables.md#model-settings) 문서를 참고하세요.

### 전체 모델 목록

<!-- -->

=== "Python"

    | 제공자(LLM) | 설정 | 해제 |
    | --- | --- | --- |
    | OpenAI | `set-openai` | `unset-openai` |
    | Azure OpenAI | `set-azure-openai` | `unset-azure-openai` |
    | Anthropic | `set-anthropic` | `unset-anthropic` |
    | AWS Bedrock | `set-bedrock` | `unset-bedrock` |
    | Ollama(로컬) | `set-ollama` | `unset-ollama` |
    | 로컬 HTTP 모델 | `set-local-model` | `unset-local-model` |
    | Grok | `set-grok` | `unset-grok` |
    | Moonshot(Kimi) | `set-moonshot` | `unset-moonshot` |
    | DeepSeek | `set-deepseek` | `unset-deepseek` |
    | Gemini | `set-gemini` | `unset-gemini` |
    | LiteLLM | `set-litellm` | `unset-litellm` |
    | Portkey | `set-portkey` | `unset-portkey` |
    | OpenRouter | `set-openrouter` | `unset-openrouter` |

    **임베딩:**

    | 제공자(임베딩) | 설정 | 해제 |
    | --- | --- | --- |
    | Azure OpenAI | `set-azure-openai-embedding` | `unset-azure-openai-embedding` |
    | 로컬(HTTP) | `set-local-embeddings` | `unset-local-embeddings` |
    | Ollama | `set-ollama-embeddings` | `unset-ollama-embeddings` |

    **음성(음성 시뮬레이션):**

    음성은 제공자마다 명령을 따로 두는 대신 제공자를 인수로 받으며, 텍스트 음성 변환과 음성 텍스트 변환은 서로, 그리고 LLM과 독립적으로 선택합니다.

    | 계열 | 설정 | 해제 |
    | --- | --- | --- |
    | 텍스트 음성 변환 | `set-tts <openai\|elevenlabs\|cartesia\|deepgram>` | `unset-tts` |
    | 음성 텍스트 변환 | `set-stt <openai\|elevenlabs\|cartesia\|deepgram\|assemblyai>` | `unset-stt` |

    ```bash
    deepeval set-stt deepgram --model nova-3
    ```

    모델 이름은 선택 사항이며 기본값은 해당 제공자 자체의 기본값입니다. 제공자가 명령 이름의 일부가 아니라 인수이므로 `unset-tts`와 `unset-stt`는 제공자 하나가 아니라 계열 전체를 지웁니다.

=== "TypeScript"

    | 제공자(LLM) | 설정 | 해제 |
    | --- | --- | --- |
    | OpenAI | `set-openai` | `unset-openai` |
    | Azure OpenAI | `set-azure-openai` | `unset-azure-openai` |
    | Anthropic | `set-anthropic` | `unset-anthropic` |
    | AWS Bedrock | `set-bedrock` | `unset-bedrock` |
    | Ollama(로컬) | `set-ollama` | `unset-ollama` |
    | 로컬 HTTP 모델 | `set-local-model` | `unset-local-model` |
    | Grok | `set-grok` | `unset-grok` |
    | Moonshot(Kimi) | `set-moonshot` | `unset-moonshot` |
    | DeepSeek | `set-deepseek` | `unset-deepseek` |
    | Gemini | `set-gemini` | `unset-gemini` |
    | Portkey | `set-portkey` | `unset-portkey` |
    | OpenRouter | `set-openrouter` | `unset-openrouter` |

    위에 항목이 없는 제공자로 평가하려면 아무 [Vercel AI SDK](https://deepeval.com/integrations/models/ai-sdk) `LanguageModel`이나 `AISDKModel`로 감싸 코드에서 지표에 전달하세요.

<!-- -->

!!! tip "Tip"
    제공자별 플래그를 보려면 위의 `set-*` 명령 중 아무것이나 `--help`와 함께 실행하세요.

## 흔한 문제

- **아무것도 출력되지 않나요?** `set-*` / `unset-*` / `set-debug`에서 출력 없이 정상 종료되었다면 대개 `--quiet` / `-q` 플래그를 전달했다는 뜻입니다.
- **해제한 뒤에도 제공자가 여전히 활성인가요?** 해제하면 해당 제공자의 `USE_*` 플래그만 꺼집니다. 같은 계열의 다른 제공자 플래그가 아직 켜져 있으면 그 제공자가 해당 계열의 활성 제공자가 됩니다. 계열에 활성화된 플래그가 없으면 `deepeval`은 그 계열에서 OpenAI로 되돌아갑니다. 특정 제공자를 강제하려면 해당 `set-<provider>` 명령을 실행하세요.
- **dotenv 편집이 반영되지 않나요?** `deepeval`은 기본적으로 현재 작업 디렉터리에서, `ENV_DIR_PATH`가 설정되어 있으면 그곳에서 dotenv 파일을 로드합니다. 프로세스가 그 컨텍스트에서 실행되는지 확인하세요.

아직 해결되지 않았다면 별도의 [문제 해결](troubleshooting.md) 페이지에서 더 깊은 디버깅(TLS 오류, 로깅, 시간 초과, dotenv 로드, 구성 캐싱)을 다룹니다.
