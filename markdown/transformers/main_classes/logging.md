<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로깅

🤗 Transformers에는 중앙 집중식 로깅 시스템이 있어 라이브러리의 상세 출력 수준을 쉽게 설정할 수 있습니다.

현재 라이브러리의 기본 상세 출력 수준은 `WARNING`입니다.

상세 출력 수준을 변경하려면 직접 설정하는 함수 중 하나를 사용하면 됩니다. 예를 들어 INFO 수준으로 변경하는 방법은 다음과 같습니다.

```python
import transformers

transformers.logging.set_verbosity_info()
```

환경 변수 `TRANSFORMERS_VERBOSITY`를 사용해 기본 상세 출력 수준을 재정의할 수도 있습니다. `debug`, `info`, `warning`, `error`, `critical`, `fatal` 중 하나로 설정할 수 있습니다. 예를 들면 다음과 같습니다.

```bash
TRANSFORMERS_VERBOSITY=error ./myprogram.py
```

또한 환경 변수 `TRANSFORMERS_NO_ADVISORY_WARNINGS`를 *1* 같은 참인 값으로 설정하면 일부 `warnings`를 비활성화할 수 있습니다. 이렇게 하면 `logger.warning_advice`로 기록되는 모든 경고가 비활성화됩니다. 예를 들면 다음과 같습니다.

```bash
TRANSFORMERS_NO_ADVISORY_WARNINGS=1 ./myprogram.py
```

다음은 자신의 모듈이나 스크립트에서 라이브러리와 같은 로거를 사용하는 예제입니다.

```python
from transformers.utils import logging

logging.set_verbosity_info()
logger = logging.get_logger("transformers")
logger.info("INFO")
logger.warning("WARN")
```

이 로깅 모듈의 모든 메서드는 아래에 문서화되어 있습니다. 주요 메서드는 로거의 현재 상세 출력 수준을 가져오는 [`logging.get_verbosity`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.get_verbosity)와 상세 출력 수준을 원하는 값으로 설정하는 [`logging.set_verbosity`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity)입니다. 수준은 (출력이 가장 적은 것부터 가장 많은 것 순으로, 괄호 안은 해당하는 정숫값) 다음과 같습니다.

- `transformers.logging.CRITICAL` 또는 `transformers.logging.FATAL`(정숫값 50): 가장 심각한 오류만 보고합니다.
- `transformers.logging.ERROR`(정숫값 40): 오류만 보고합니다.
- `transformers.logging.WARNING` 또는 `transformers.logging.WARN`(정숫값 30): 오류와 경고만 보고합니다. 라이브러리가 사용하는 기본 수준입니다.
- `transformers.logging.INFO`(정숫값 20): 오류, 경고, 기본 정보를 보고합니다.
- `transformers.logging.DEBUG`(정숫값 10): 모든 정보를 보고합니다.

기본적으로 모델을 내려받는 동안 `tqdm` 진행률 표시줄이 표시됩니다. [`logging.disable_progress_bar`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.disable_progress_bar)와 [`logging.enable_progress_bar`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.enable_progress_bar)를 사용해 이 동작을 끄거나 켤 수 있습니다.

## `logging`과 `warnings`

Python에는 함께 자주 사용되는 로깅 시스템이 두 가지 있습니다. 하나는 위에서 설명한 `logging`이고, 다른 하나는 경고를 특정 범주로 더 세분할 수 있는 `warnings`입니다. 예를 들어 `FutureWarning`은 이미 사용 중단된 기능이나 경로를 나타내고, `DeprecationWarning`은 곧 있을 사용 중단을 나타냅니다.

`transformers` 라이브러리에서는 둘 다 사용합니다. `logging`의 `captureWarnings` 메서드를 활용하고 조정해, 위의 상세 출력 수준 설정 함수로 이 경고 메시지를 관리할 수 있게 합니다.

라이브러리 개발자에게 이것은 무엇을 뜻할까요? 다음 원칙을 따라야 합니다.

- `warnings`는 라이브러리 개발자와 `transformers`에 의존하는 라이브러리를 대상으로 할 때 우선 사용해야 합니다.
- `logging`은 일상적인 프로젝트에서 라이브러리를 사용하는 최종 사용자를 대상으로 사용해야 합니다.

아래 `captureWarnings` 메서드의 레퍼런스를 참고하세요.


### `transformers.logging.captureWarnings` {#transformers.logging.captureWarnings}

```python
transformers.logging.captureWarnings(capture)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L136)

logging 라이브러리의 `captureWarnings` 메서드를 호출해 `warnings` 라이브러리가 내보내는 경고를 관리할 수 있게 합니다.

이 메서드에 대한 자세한 내용은 다음을 참고하세요. https://docs.python.org/3/library/logging.html#integration-with-the-warnings-module

모든 경고는 `py.warnings` 로거를 통해 기록됩니다.

주의: 이 메서드는 이 로거에 핸들러가 아직 없으면 핸들러도 추가하고, 로거의 로깅 수준을 라이브러리 루트 로거의 로깅 수준으로 업데이트합니다.


## 기본 설정 함수


### `transformers.logging.set_verbosity_error` {#transformers.logging.set_verbosity_error}

```python
transformers.logging.set_verbosity_error()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L230)

상세 수준을 `ERROR` 수준으로 설정합니다.


### `transformers.logging.set_verbosity_warning` {#transformers.logging.set_verbosity_warning}

```python
transformers.logging.set_verbosity_warning()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L220)

상세 수준을 `WARNING` 수준으로 설정합니다.


### `transformers.logging.set_verbosity_info` {#transformers.logging.set_verbosity_info}

```python
transformers.logging.set_verbosity_info()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L215)

상세 수준을 `INFO` 수준으로 설정합니다.


### `transformers.logging.set_verbosity_debug` {#transformers.logging.set_verbosity_debug}

```python
transformers.logging.set_verbosity_debug()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L225)

상세 수준을 `DEBUG` 수준으로 설정합니다.


## 기타 함수


### `transformers.logging.get_verbosity` {#transformers.logging.get_verbosity}

```python
transformers.logging.get_verbosity() -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L173)

🤗 Transformers 루트 로거의 현재 수준을 int로 반환합니다.

**반환값:** `int`

로깅 수준.

!!! tip

    🤗 Transformers에는 다음과 같은 로깅 수준이 있습니다.

    - 50: `transformers.logging.CRITICAL` 또는 `transformers.logging.FATAL`
    - 40: `transformers.logging.ERROR`
    - 30: `transformers.logging.WARNING` 또는 `transformers.logging.WARN`
    - 20: `transformers.logging.INFO`
    - 10: `transformers.logging.DEBUG`


### `transformers.logging.set_verbosity` {#transformers.logging.set_verbosity}

```python
transformers.logging.set_verbosity(verbosity: int) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L196)

🤗 Transformers 루트 로거의 상세 수준을 설정합니다.

**매개변수:**

- **`verbosity`** (`int`):

    로깅 수준입니다. 예를 들어 다음 중 하나입니다.

    - `transformers.logging.CRITICAL` 또는 `transformers.logging.FATAL`
    - `transformers.logging.ERROR`
    - `transformers.logging.WARNING` 또는 `transformers.logging.WARN`
    - `transformers.logging.INFO`
    - `transformers.logging.DEBUG`


### `transformers.logging.get_logger` {#transformers.logging.get_logger}

```python
transformers.logging.get_logger(name: str | None = None) -> TransformersLogger
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L159)

지정한 이름의 로거를 반환합니다.

사용자 정의 transformers 모듈을 작성하는 경우가 아니라면 이 함수에 직접 접근하지 않아야 합니다.


### `transformers.logging.enable_default_handler` {#transformers.logging.enable_default_handler}

```python
transformers.logging.enable_default_handler() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L244)

HuggingFace Transformers 루트 로거의 기본 핸들러를 활성화합니다.


### `transformers.logging.disable_default_handler` {#transformers.logging.disable_default_handler}

```python
transformers.logging.disable_default_handler() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L235)

HuggingFace Transformers 루트 로거의 기본 핸들러를 비활성화합니다.


### `transformers.logging.enable_explicit_format` {#transformers.logging.enable_explicit_format}

```python
transformers.logging.enable_explicit_format() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L290)

모든 HuggingFace Transformers 로거에 명시적 형식을 활성화합니다. 명시적 포매터는 다음과 같습니다.

```
    [LEVELNAME|FILENAME|LINE NUMBER] TIME >> MESSAGE
```
현재 루트 로거에 연결된 모든 핸들러가 이 메서드의 영향을 받습니다.


### `transformers.logging.reset_format` {#transformers.logging.reset_format}

```python
transformers.logging.reset_format() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L305)

HuggingFace Transformers 로거의 형식을 초기화합니다.

현재 루트 로거에 연결된 모든 핸들러가 이 메서드의 영향을 받습니다.


### `transformers.logging.enable_progress_bar` {#transformers.logging.enable_progress_bar}

```python
transformers.logging.enable_progress_bar()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L410)

tqdm 진행률 표시줄을 활성화합니다.


### `transformers.logging.disable_progress_bar` {#transformers.logging.disable_progress_bar}

```python
transformers.logging.disable_progress_bar()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/logging.py#L417)

tqdm 진행률 표시줄을 비활성화합니다.
