<!-- 원문: https://docs.astral.sh/ruff/rules/print/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# print (T201)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.57">v0.0.57</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27print%27%20OR%20T201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_print%2Frules%2Fprint_call.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-print](../rules.md#flake8-print-t20)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`print` 문을 검사합니다.

## 왜 나쁜가요?

디버깅에 사용한 `print` 문은 프로덕션 코드에서 제외해야 합니다. 이런 문은 실수로 로그에 민감한 정보가 포함되는 결과로 이어질 수 있으며, `logging` 문과 달리 클라이언트가 구성할 수 없습니다.

명령줄 인터페이스 프로그램의 일부로 출력을 생성하는 데 사용하는 `print` 문은 보통 문제가 되지 않습니다.

## 예제

```python
def sum_less_than_four(a, b):
    print(f"Calling sum_less_than_four")
    return a + b < 4
```

자동 수정은 print 문을 완전히 제거합니다.

```python
def sum_less_than_four(a, b):
    return a + b < 4
```

로깅 목적으로 해당 줄을 유지하려면 대신 다음과 같은 코드를 사용하세요.

```python
import logging

logger = logging.getLogger(__name__)


def sum_less_than_four(a, b):
    logger.debug("Calling sum_less_than_four")
    return a + b < 4


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
```

## 수정 안전성

이 규칙의 수정은 디버깅 이외의 목적으로 사용되는 `print` 문도 제거하므로 안전하지 않은 것으로 표시됩니다.
