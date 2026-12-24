<!-- 원문: https://deepeval.com/docs/evaluation-flags-and-configs | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 플래그와 구성

때로는 `evaluate()`와 `assert_test()`의 여러 설정에 대한 동작을 사용자 지정하고 싶을 수 있으며, 이는 "configs"(구성의 줄임말)와 "flags"(플래그)를 사용해 할 수 있습니다.

!!! note "Note"
    예를 들어 평가에 사용자 지정 LLM 심사자를 사용한다면, 유효한 JSON을 만들지 못한 모델이 전체 실행을 중단시키지 않도록 오류를 무시하거나, 최대 동시성을 낮춰 속도 제한 오류를 아예 피하고 싶을 수 있습니다.

## `evaluate()`의 구성

<!-- -->

=== "Python"

    각 구성은 `deepeval.evaluate`에서 임포트하는 데이터클래스이며, 각각 자체 키워드 인수로 `evaluate()`에 전달합니다.

=== "TypeScript"

    구성은 `evaluate()`의 세 번째 인수이며 평범한 옵션 객체입니다. 임포트할 클래스가 없고 모든 필드가 선택 사항입니다.

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, {
      asyncConfig: { maxConcurrent: 10 },
      errorConfig: { ignoreErrors: true },
    });
    ```

<!-- -->

### 비동기 구성

`AsyncConfig`는 `evaluate()` 중에 작업을 얼마나 동시에 디스패치할지 제어합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.evaluate import AsyncConfig
    from deepeval import evaluate

    evaluate(async_config=AsyncConfig(), ...)
    ```

    `AsyncConfig`를 만들 때 선택적 매개변수는 **3개**입니다.

    - [선택 사항] `run_async`: `True`로 설정하면 테스트 케이스**와** 지표의 동시 평가를 활성화하는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `throttle_value`: 각 테스트 케이스의 평가를 얼마나 오래(초 단위) 지연시킬지 결정하는 정수입니다. 평가 모델에서 속도 제한 오류가 발생한다면 이 값을 늘릴 수 있습니다. 기본값은 0입니다.
    - [선택 사항] `max_concurrent`: 어느 시점에든 병렬로 실행할 수 있는 테스트 케이스의 최대 개수를 결정하는 정수입니다. 평가 모델에서 속도 제한 오류가 발생한다면 이 값을 줄일 수 있습니다. 기본값은 `20`입니다.

    `throttle_value`와 `max_concurrent` 매개변수는 `run_async`가 `True`로 설정된 경우에만 사용됩니다. 평가를 실행할 때 LLM 심사자나 LLM 애플리케이션의 속도 제한 오류를 처리하는 가장 좋은 방법은 `throttle_value`와 `max_concurrent`를 조합하는 것입니다.

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, { asyncConfig: { maxConcurrent: 20 } });
    ```

    `asyncConfig`에는 선택적 필드가 **1개** 있습니다.

    - [선택 사항] `maxConcurrent`: 한 번에 평가하는 지표의 최대 개수를 결정하는 숫자입니다. 평가 모델에서 속도 제한 오류가 발생한다면 이 값을 줄일 수 있습니다. 기본값은 `20`입니다.

    주어진 테스트 케이스의 지표는 최대 `maxConcurrent`개까지 동시에 디스패치되며, 테스트 케이스 자체는 한 번에 하나씩 평가됩니다.

<!-- -->

### 표시 구성

`DisplayConfig`는 `evaluate()` 중에 결과와 중간 실행 단계를 표시하는 방법을 제어합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.evaluate import DisplayConfig
    from deepeval import evaluate

    evaluate(display_config=DisplayConfig(), ...)
    ```

    `DisplayConfig`를 만들 때 선택적 매개변수는 **10개**입니다.

    - [선택 사항] `verbose_mode`: `None`이 **아니면** 각 [지표의 `verbose_mode` 값](metrics-introduction.md#debug-a-metric-judgement)을 재정의하는 선택적 불리언입니다. 기본값은 `None`입니다.
    - [선택 사항] `display`: `"all"`, `"failing"`, `"passing"` 중 하나인 문자열이며, 최종 결과로 표시할 테스트 케이스의 유형을 선택할 수 있게 합니다. 기본값은 `"all"`입니다.
    - [선택 사항] `show_indicator`: `True`로 설정하면 개별 지표마다 평가 진행 표시기를 보여 주는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `print_results`: `True`로 설정하면 각 평가의 결과를 출력하는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `results_folder`: `evaluate()`(또는 `evals_iterator()`)를 호출할 때마다 `test_run_<YYYYMMDD_HHMMSS>.json` 파일로 저장할 디렉터리의 문자열 경로입니다. 기본값은 `None`(로컬에 저장하지 않음)입니다. 아래의 [테스트 실행을 로컬에 저장하기](#saving-test-runs-locally)를 참고하세요.
    - [선택 사항] `results_subfolder`: `results_folder`와 함께 설정하면 `test_run_*.json` 파일을 `results_folder/results_subfolder/` 아래에 중첩하는 선택적 문자열입니다. 기본값은 `None`(평평한 구조)입니다.
    - [선택 사항] `truncate_passing_cases`: `True`로 설정하면 통과한 테스트 케이스의 터미널 출력을 줄이는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `inspect_after_run`: `True`로 설정하면 `evals_iterator()` 실행이 끝날 때 포착한 추적을 [`deepeval inspect`](command-line-interface.md#inspect) TUI에서 열지 묻는 불리언입니다. 최소 하나의 테스트 케이스에 추적이 있을 때 대화형 터미널에서만 동작합니다. 호출별로 끄려면 `False`로 설정하고, (예: CI에서) 전역으로 끄려면 `DEEPEVAL_NO_INSPECT_PROMPT=1`을 내보내세요. 기본값은 `True`입니다.
    - [선택 사항] `file_type`: `"html"`이나 `"md"` 중 하나인 문자열이며, 평가 대시보드를 파일로 내보낼 수 있게 합니다. 기본값은 `None`입니다.
    - [선택 사항] `file_output_dir`: 설정하면 `file_type`에 지정한 형식으로 평가 대시보드를 지정한 디렉터리에 쓰는 문자열입니다. 기본값은 `None`입니다.

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, {
      displayConfig: { truncatePassingCases: false },
    });
    ```

    `displayConfig`에는 선택적 필드가 **6개** 있습니다.

    - [선택 사항] `verboseMode`: 설정하면 각 [지표의 `verboseMode` 값](metrics-introduction.md#debug-a-metric-judgement)을 재정의하는 불리언입니다. 생략하면 각 지표가 생성될 때의 값을 유지합니다.
    - [선택 사항] `showIndicator`: `true`로 설정하면 개별 지표마다 평가 진행 표시기를 보여 주는 불리언입니다. 기본값은 `true`입니다.
    - [선택 사항] `printResults`: `true`로 설정하면 각 평가의 결과를 출력하는 불리언입니다. 기본값은 `true`입니다.
    - [선택 사항] `truncatePassingCases`: `true`로 설정하면 통과한 테스트 케이스의 터미널 출력을 줄이는 불리언입니다. 기본값은 `true`입니다.
    - [선택 사항] `fileOutputDir`: 설정하면 `fileType`에 지정한 형식으로 평가 보고서를 지정한 디렉터리에 쓰는 문자열입니다.
    - [선택 사항] `fileType`: `"md"`나 `"mdx"` 중 하나인 문자열이며, `fileOutputDir`가 사용하는 형식을 설정합니다. 기본값은 `"md"`입니다.

<!-- -->

#### 테스트 실행을 로컬에 저장하기

<!-- -->

실행을 구조화된 `TestRun` JSON으로 디스크에 저장할 수 있습니다. 하이퍼파라미터, 테스트 케이스별 점수, 지표 이유가 모두 Confident AI가 사용하는 것과 같은 스키마로 각 파일에 직렬화되며, 추가 설정이 필요 없습니다. SQLite 대안을 포함해 `deepeval`이 로컬에 쓰는 모든 것의 개요는 [여기](evaluation-local-backend-storage.md)를 참고하세요.

=== "Python"

    모든 `evaluate()`(또는 `evals_iterator()`) 호출을 저장하려면 `results_folder`를 설정하세요.

    ```python
    from deepeval import evaluate
    from deepeval.evaluate import DisplayConfig

    for temp in [0.0, 0.4, 0.8]:
        evaluate(
            test_cases=test_cases,
            metrics=metrics,
            hyperparameters={"model": "gpt-4o-mini", "temperature": temp},
            display_config=DisplayConfig(results_folder="./evals/prompt-v3"),
        )
    ```

=== "TypeScript"

    모든 `npx deepeval test run`을 저장하려면 `DEEPEVAL_RESULTS_FOLDER` 환경 변수를 설정하세요.

    ```bash
    DEEPEVAL_RESULTS_FOLDER=./evals/prompt-v3 npx deepeval test run llm_app.test.ts
    ```

    이와 관계없이 각 실행은 `.deepeval/.latest_test_run.json`에도 기록되며, `npx deepeval view`가 업로드하고 `npx deepeval inspect`가 읽는 것이 이 파일입니다.

<!-- -->

몇 번 실행하고 나면 폴더는 평평한 구조이며 원시 테스트 실행만 있습니다.

```
./evals/prompt-v3/
  test_run_20260421_140114.json
  test_run_20260421_140132.json
  test_run_20260421_140151.json
```

타임스탬프 접두사 덕분에 `ls` 순서가 시간순과 일치하므로, AI 에이전트(Cursor, Claude Code)가 실행이 일어난 순서대로 폴더를 순회할 수 있습니다.

<!-- -->

=== "Python"

    두 실행이 같은 초에 끝나면 기록기가 파일 이름에 `_2`, `_3`, …를 붙이므로 아무것도 덮어쓰지 않습니다.

    추가 디렉터리 아래에 실행을 중첩하려면 `results_subfolder`를 설정하세요. 상위 폴더에 이미 다른 아티팩트가 있을 때 유용합니다.

    ```python
    DisplayConfig(results_folder="./evals/prompt-v3", results_subfolder="test_runs")
    ```

    ```
    ./evals/prompt-v3/
      test_runs/
        test_run_20260421_140114.json
        test_run_20260421_140132.json
    ```

    `results_folder`를 설정하지 않았지만 `DEEPEVAL_RESULTS_FOLDER` 환경 변수가 있으면, `deepeval`은 하위 호환성을 위해 그 경로를 대신 사용합니다.

<!-- -->

JSON 파일 폴더보다 쿼리할 수 있는 단일 데이터베이스를 선호하나요? [`DEEPEVAL_LOCAL_STORE=sqlite`](environment-variables.md#sqlite-local-store)를 설정하면 각 실행이 대신 같은 `results_folder`(설정하지 않았으면 `.deepeval/`)의 `deepeval.db`에 추가되며, 테스트 케이스, 추적, 스팬, 지표 점수가 각각 자체 테이블에 저장됩니다. 데이터베이스는 처음 쓸 때 만들어지며 다른 것을 설치할 필요가 없습니다. (TypeScript: Node 24 이상이 필요합니다. 이전 런타임에서는 대체하지 않고 오류와 함께 설정을 거부합니다.)

!!! info "Cursor / Claude Code로 결과 읽기"
    에이전트에게 폴더를 알려 주고 `ls`를 실행해 `test_run_*.json` 파일을 직접 열도록 요청하세요. 하이퍼파라미터, 프롬프트, 지표 점수, 실패 이유 등 에이전트에 필요한 모든 것이 각 파일 안에 있으므로 추가 색인이나 요약이 필요 없습니다.

    **테스트 실행**은 평가 실행 하나입니다. [실험](evaluation-introduction.md)은 나중에 서로 다른 프롬프트나 모델 등에 걸친 여러 테스트 실행을 *비교*해 만들어집니다.

### 오류 구성

`ErrorConfig`는 `evaluate()`에서 오류를 처리하는 방법을 제어합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.evaluate import ErrorConfig
    from deepeval import evaluate

    evaluate(error_config=ErrorConfig(), ...)
    ```

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, {
      errorConfig: { ignoreErrors: true },
    });
    ```

<!-- -->

선택적 매개변수는 **2개**입니다.

- [선택 사항] `skip_on_missing_params`: 활성화하면 매개변수가 누락된 테스트 케이스에 대한 모든 지표 실행을 건너뛰는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `ignore_errors`: 활성화하면 각 테스트 케이스의 지표를 실행하는 동안 발생한 모든 예외를 무시하는 불리언입니다. 기본값은 `False`입니다.

둘 다 활성화하면 `skip_on_missing_params`가 우선합니다. 즉, 지표에 필요한 테스트 케이스 매개변수가 누락되면 최종 테스트 실행에 무시된 오류로 나타나는 대신 건너뛰게 됩니다(결과가 없음).

### 캐시 구성

`CacheConfig`는 `evaluate()`의 캐싱 동작을 제어합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.evaluate import CacheConfig
    from deepeval import evaluate

    evaluate(cache_config=CacheConfig(), ...)
    ```

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, {
      cacheConfig: { useCache: true },
    });
    ```

<!-- -->

선택적 매개변수는 **2개**입니다.

- [선택 사항] `use_cache`: 활성화하면 캐시된 테스트 실행 결과를 대신 사용하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `write_cache`: 활성화하면 테스트 실행 결과를 **디스크**에 쓰는 불리언입니다. 기본값은 `True`입니다.

결과의 키는 테스트 케이스 내용과 지표 구성이므로, 캐시된 결과는 둘 다 바뀌지 않았을 때만 재사용됩니다. `write_cache` 매개변수는 디스크에 쓰므로 환경에서 오류를 일으킨다면 비활성화해야 합니다.

## 하이퍼파라미터

어떤 구성이 어떤 점수를 만들었는지 알 수 있도록 각 테스트 실행과 함께 모델, 프롬프트, 기타 구성 값을 기록하세요.

<!-- -->

=== "Python"

    `str | int | float` 또는 [`Prompt`](evaluation-prompts.md) 값의 딕셔너리로 `evaluate()`에 직접 전달하세요.

    ```python
    from deepeval import evaluate

    evaluate(
        test_cases=test_cases,
        metrics=metrics,
        hyperparameters={"model": "gpt-4.1", "temperature": 0.7, "prompt": prompt},
    )
    ```

    `deepeval test run`에서는 값을 전달할 `evaluate()` 호출이 없으므로, 대신 테스트 파일 어디에서나 `@deepeval.log_hyperparameters` 데코레이터를 사용하세요.

    ```python title="test_llm_app.py"
    import deepeval

    @deepeval.log_hyperparameters
    def hyperparameters():
        return {"model": "gpt-4.1", "temperature": 0.7}
    ```

=== "TypeScript"

    `string | number | boolean` 또는 `Prompt` 값의 객체로 `evaluate()`에 직접 전달하세요.

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, {
      hyperparameters: { model: "gpt-4.1", temperature: 0.7, prompt },
    });
    ```

    `npx deepeval test run`에서는 값을 전달할 `evaluate()` 호출이 없으므로, 대신 테스트 파일 어디에서나 `logHyperparameters()`를 호출하세요.

    ```typescript title="llm_app.test.ts"
    import { logHyperparameters } from "deepeval";

    logHyperparameters({ model: "gpt-4.1", temperature: 0.7 });
    ```

    `Prompt`는 참조로 기록되므로 하이퍼파라미터로 전달하기 전에 가져오세요. 가져오지 않은 프롬프트에는 플랫폼이 가리킬 버전이 없으므로 경고와 함께 건너뜁니다.

<!-- -->

문자열이 아닌 값은 문자열로 변환되고, 값이 비어 있는 키는 버려집니다. 로그인했다면 값이 Confident AI의 실행에도 첨부됩니다.

## `deepeval test run`의 플래그

### 병렬화

<!-- -->

=== "Python"

    `-n` 플래그에 사용할 프로세스 수를 지정하면 각 테스트 케이스를 병렬로 평가합니다.

    ```
    deepeval test run test_example.py -n 4
    ```

=== "TypeScript"

    Vitest는 기본적으로 테스트 파일을 병렬로 실행하므로 이를 켜는 플래그는 없습니다. 사용하는 워커 수를 바꾸려면 Vitest 자체의 [풀 옵션](https://vitest.dev/config/#pooloptions)을 사용하세요.

    워커 안에서 한 번에 평가하는 지표의 수를 제한하려면 `--max-concurrent`를 사용하세요.

    ```
    npx deepeval test run llm_app.test.ts --max-concurrent 4
    ```

    기본값은 `100`입니다.

<!-- -->

### 캐시

같은 지표로 테스트 케이스를 다시 평가하는 대신 로컬 `deepeval` 캐시에서 읽으려면 `-c` 플래그를 (인수 없이) 제공하세요.

<!-- -->

=== "Python"

    ```
    deepeval test run test_example.py -c
    ```

=== "TypeScript"

    ```
    npx deepeval test run llm_app.test.ts -c
    ```

<!-- -->

!!! info "Info"
    많은 양의 테스트 케이스를 실행할 때 매우 유용합니다. 예를 들어 테스트 케이스 1000개를 실행하다가 999번째 테스트 케이스에서 오류가 발생했다고 해 보겠습니다. 캐시 기능을 사용하면 이전에 평가한 999개 테스트 케이스를 모두 건너뛰고 남은 하나만 평가할 수 있습니다.

### 오류 무시

테스트 실행 중에 지표 실행의 오류를 무시합니다. 사용자 지정 LLM을 사용하는데 유효하지 않은 JSON을 자주 생성해 전체 테스트 실행을 중단시키는 경우에 도움이 됩니다.

<!-- -->

=== "Python"

    `-i` 플래그(인수 없음)입니다.

    ```
    deepeval test run test_example.py -i
    ```

    !!! tip "Tip"
        `-i`, `-c`, `-n` 플래그처럼 여러 플래그를 조합해, 오류를 무시하면서 캐시되지 않은 테스트 케이스를 병렬로 실행할 수 있습니다.

        ```
        deepeval test run test_example.py -i -c -n 2
        ```

=== "TypeScript"

    `--ignore-errors` 플래그(인수 없음)입니다.

    ```
    npx deepeval test run llm_app.test.ts --ignore-errors
    ```

    !!! note "Note"
        `-i`는 `--identifier`에 할당되어 있으므로 `--ignore-errors`에는 짧은 형태가 없습니다.

<!-- -->

### 상세 모드

`-v` 플래그(인수 없음)를 사용하면 [모든 지표의 `verboseMode`](metrics-introduction.md#debug-a-metric-judgement)를 켤 수 있습니다. `-v` 플래그를 제공하지 않으면 각 지표의 `verboseMode`는 인스턴스화할 때의 값을 기본으로 사용합니다.

<!-- -->

=== "Python"

    ```
    deepeval test run test_example.py -v
    ```

=== "TypeScript"

    ```
    npx deepeval test run llm_app.test.ts -v
    ```

<!-- -->

!!! note "Note"
    지표의 `verboseMode`를 활성화하면 평가 중에 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력합니다.

### 테스트 케이스 건너뛰기

`-s` 플래그(인수 없음)를 사용하면 평가에 필요한 매개변수(예: `retrieval_context`)가 테스트 케이스에 누락되었거나 부족한 경우 지표 실행을 건너뛸 수 있습니다. `ContextualPrecisionMetric` 같은 지표를 사용하지만 검색 컨텍스트가 비어 있을 때는 적용하고 싶지 않은 경우에 도움이 됩니다.

<!-- -->

=== "Python"

    ```
    deepeval test run test_example.py -s
    ```

=== "TypeScript"

    ```
    npx deepeval test run llm_app.test.ts -s
    ```

<!-- -->

### 식별자

테스트 실행에 이름을 붙여 더 잘 식별할 수 있게 합니다. 로그인했다면 Confident AI에서도 마찬가지입니다. 자동화된 배포 파이프라인을 실행하거나, 배포 ID가 있거나, 비교를 위해 어떤 테스트 실행이 어떤 것인지 식별할 방법이 필요한 경우에 도움이 됩니다.

<!-- -->

=== "Python"

    문자열이 뒤따르는 `-id` 플래그입니다.

    ```
    deepeval test run test_example.py -id "My Latest Test Run"
    ```

    대신 `evaluate()`로 평가할 때는 `identifier`를 전달하면 같은 결과를 얻습니다.

    ```python
    from deepeval import evaluate

    evaluate(test_cases=[...], metrics=[...], identifier="My Latest Test Run")
    ```

=== "TypeScript"

    문자열이 뒤따르는 `-i` 플래그입니다.

    ```
    npx deepeval test run llm_app.test.ts -i "My Latest Test Run"
    ```

    대신 `evaluate()`로 평가할 때는 `identifier`를 전달하면 같은 결과를 얻습니다.

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, { identifier: "My Latest Test Run" });
    ```

<!-- -->

### 표시 모드

"all", "passing", "failing" 중 하나의 문자열이 뒤따르는 `-d` 플래그를 사용하면 터미널에 특정 테스트 케이스만 표시할 수 있습니다. 예를 들어 실패한 테스트 케이스에만 관심이 있다면 "failing"만 표시할 수 있습니다.

<!-- -->

=== "Python"

    ```
    deepeval test run test_example.py -d "failing"
    ```

=== "TypeScript"

    ```
    npx deepeval test run llm_app.test.ts -d "failing"
    ```

    로그인했다면 모든 테스트 케이스가 여전히 Confident AI에 게시됩니다. `-d`는 터미널 출력만 필터링합니다.

<!-- -->

=== "Python"

    ### 반복

    `-r` 플래그에 각 테스트 케이스를 다시 실행할 횟수를 지정하면 각 테스트 케이스를 반복합니다.

    ```
    deepeval test run test_example.py -r 2
    ```

<!-- -->

### 공식 테스트 실행

`--official` 플래그(또는 `-o`)는 결과 테스트 실행을 Confident AI에서 **공식 테스트 실행**으로 표시합니다. 공식 실행은 회귀 테스트의 비교 기준으로 사용됩니다. `CONFIDENT_API_KEY`가 필요합니다.

<!-- -->

=== "Python"

    ```
    deepeval test run test_example.py --official
    ```

    대신 `evaluate()`로 평가할 때는 `official=True`를 전달하면 같은 결과를 얻습니다.

    ```python
    from deepeval import evaluate

    evaluate(test_cases=[...], metrics=[...], official=True)
    ```

=== "TypeScript"

    ```
    npx deepeval test run llm_app.test.ts --official
    ```

    대신 `evaluate()`로 평가할 때는 `official`을 전달하면 같은 결과를 얻습니다.

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate(testCases, metrics, { official: true });
    ```

<!-- -->

=== "Python"

    ### 훅

    `deepeval`의 Pytest 통합을 사용하면 `@deepeval.on_test_run_end` 데코레이터를 통해 각 평가가 끝날 때 사용자 지정 코드를 실행할 수 있습니다.

    ```python title="test_example.py"
    ...

    @deepeval.on_test_run_end
    def function_to_be_called_after_test_run():
        print("Test finished!")
    ```

<!-- -->

## 자주 묻는 질문

??? question "`evaluate()`의 구성과 테스트 러너의 플래그는 무엇이 다른가요?"
    구성은 코드에서 `evaluate()`에 전달합니다(`AsyncConfig`, `DisplayConfig`, `ErrorConfig`, `CacheConfig`). 플래그는 `deepeval test run` 명령에 전달하는 명령줄 옵션입니다. 이들은 평가를 실행하는 두 가지 방법에서 동시성, 표시, 오류, 캐싱이라는 같은 동작을 제어합니다.

??? question "평가를 더 빠르게 실행하려면 어떻게 하나요?"
    `AsyncConfig`를 사용해 `evaluate()`의 동시성을 높이거나, 테스트 러너로 테스트 파일을 병렬로 실행하세요. 캐싱을 사용하면 바뀌지 않은 테스트 케이스에 지표를 다시 실행하지 않습니다.

??? question "실패한 테스트 케이스 하나가 전체 실행을 중단시키지 않게 하려면 어떻게 하나요?"
    오류가 난 테스트 케이스가 실행을 멈추는 대신 건너뛰고 보고되도록 (`evaluate()`의 경우) `ErrorConfig`나 (테스트 러너의 경우) 오류 무시 플래그를 사용하세요.

??? question "캐싱은 무엇을 하나요?"
    `CacheConfig`나 캐시 플래그를 사용하면 `deepeval`이 동일한 테스트 케이스에 대한 이전 지표 결과를 재사용하므로, 이미 실행한 평가를 다시 실행할 때 시간과 LLM 비용이 절약됩니다.

??? question "하이퍼파라미터는 무엇에 사용하나요?"
    테스트 실행과 함께 모델 이름, 프롬프트 템플릿, 온도 같은 임의의 설정을 기록할 수 있으므로, 어떤 구성이 가장 좋은 점수를 냈는지 비교할 수 있습니다.

??? question "나중에 쉽게 찾을 수 있도록 실행에 식별자를 붙일 수 있나요?"
    네. `identifier` 구성(과 플래그)은 테스트 실행에 레이블을 붙여, 예를 들어 자동화된 파이프라인의 배포 ID로 쉽게 찾을 수 있게 합니다. 로그인했다면 레이블이 Confident AI의 실행에도 표시됩니다. 어느 쪽이든 로컬에서 실행은 똑같이 동작합니다.
