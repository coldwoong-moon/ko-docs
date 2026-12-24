<!-- 원문: https://docs.astral.sh/ruff/rules/shared-clock-mock/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# shared-clock-mock

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.3">0.17.3</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27shared-clock-mock%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fshared_clock_mock.rs#L56" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`time`과 `asyncio`에 있는 공유 시계 및 슬립 함수에 대한 패치, 대입, 삭제를 검사합니다.

## 왜 나쁜가요?

`worker`가 `import time`을 사용하면 `worker.time`과 `time`은 같은 모듈을 가리킵니다. `worker.time.sleep`을 패치하면 다른 스레드가 `time.sleep`을 호출할 때 `assert_called_once()` 검사가 실패할 수 있습니다. 다른 태스크가 패치된 `asyncio.sleep`을 호출할 때도 같은 일이 일어날 수 있습니다.

패치를 `worker` 안으로 한정하려면 `worker.time` 또는 `worker.asyncio`를 `worker`가 사용하는 함수를 제공하는 객체로 바꾸세요.

## 예제

```python
from unittest.mock import Mock, patch

from example import worker

sleep = Mock()
with patch.object(worker.time, "sleep", sleep):
    worker.retry()
```

다음과 같이 고칩니다.

```python
from types import SimpleNamespace
from unittest.mock import Mock, patch

from example import worker

sleep = Mock()
with patch.object(worker, "time", SimpleNamespace(sleep=sleep)):
    worker.retry()
```

## 알려진 문제

픽스처가 `worker.time`을 전용 시계로 바꾼 경우에도 Ruff는 `worker.time.sleep`에 대한 패치를 지적할 수 있습니다. 대상이 동적으로 만들어진 문자열이거나 테스트가 `clock = worker.time`을 대입한 뒤 `clock.sleep`을 패치하는 경우에는 패치를 놓칠 수 있습니다.

## 참고 자료

- [Python 문서: 패치할 위치](https://docs.python.org/3/library/unittest.mock.html#where-to-patch)
- [pytest 문서: Monkeypatching](https://docs.pytest.org/en/stable/how-to/monkeypatch.html)
