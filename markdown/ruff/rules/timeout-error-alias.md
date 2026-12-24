<!-- 원문: https://docs.astral.sh/ruff/rules/timeout-error-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# timeout-error-alias (UP041)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27timeout-error-alias%27%20OR%20UP041)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Ftimeout_error_alias.rs#L48" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`TimeoutError`의 별칭인 예외의 사용을 검사합니다.

## 왜 나쁜가요?

`TimeoutError`는 시스템 함수가 시스템 수준에서 타임아웃되었을 때의 예외에 사용하는 내장 오류 타입입니다.

Python 3.10에서 `socket.timeout`은 `TimeoutError`의 별칭이 되었습니다. Python 3.11에서는 `asyncio.TimeoutError`가 `TimeoutError`의 별칭이 되었습니다.

이러한 별칭은 오래된 Python 버전과의 호환성을 위해 유지되지만 향후 버전에서 제거될 수 있습니다.

더 관용적이고 향후 버전에도 대비할 수 있도록 `TimeoutError`를 직접 사용하는 것이 좋습니다.

## 예제

```python
import asyncio

raise asyncio.TimeoutError
```

다음과 같이 고칩니다.

```python
raise TimeoutError
```

## 수정 안전성

예외 표현식 범위 안의 주석을 삭제하게 되는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `TimeoutError`](https://docs.python.org/3/library/exceptions.html#TimeoutError)
