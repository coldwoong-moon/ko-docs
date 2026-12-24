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

[`logging.captureWarnings`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.captureWarnings)

## 기본 설정 함수

[`logging.set_verbosity_error`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity_error)

[`logging.set_verbosity_warning`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity_warning)

[`logging.set_verbosity_info`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity_info)

[`logging.set_verbosity_debug`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity_debug)

## 기타 함수

[`logging.get_verbosity`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.get_verbosity)

[`logging.set_verbosity`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity)

[`logging.get_logger`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.get_logger)

[`logging.enable_default_handler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.enable_default_handler)

[`logging.disable_default_handler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.disable_default_handler)

[`logging.enable_explicit_format`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.enable_explicit_format)

[`logging.reset_format`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.reset_format)

[`logging.enable_progress_bar`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.enable_progress_bar)

[`logging.disable_progress_bar`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.disable_progress_bar)
