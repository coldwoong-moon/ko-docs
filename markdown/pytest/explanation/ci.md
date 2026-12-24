<!-- 원문: https://docs.pytest.org/en/stable/explanation/ci.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# CI 파이프라인

## 근거

CI 파이프라인에서 테스트하는 목적은 로컬에서 테스트하는 목적과 다릅니다. 자신의 컴퓨터에서는 코드를 빠르게 수정하고 테스트를 다시 실행할 수 있지만 CI 파이프라인에서는 그럴 수 없습니다. CI 파이프라인은 별도의 서버에서 실행되며 특정 동작에 의해 시작됩니다.

이런 점을 바탕으로 pytest는 CI 환경에 있는지 감지해 일부 동작을 조정할 수 있습니다.

## CI를 감지하는 방법

pytest는 다음 환경 변수 중 하나가 비어 있지 않은 값으로 설정되어 있으면 CI 환경에 있다고 판단합니다.

- [`CI`](../reference/reference.md#envvar-CI): 많은 CI 시스템에서 사용합니다.
- [`BUILD_NUMBER`](../reference/reference.md#envvar-BUILD_NUMBER): Jenkins에서 사용합니다.

## CI에서의 영향

현재 CI 환경에 있다는 사실이 pytest에 주는 영향은 제한적입니다.

CI 환경이 감지되면 짧은 테스트 요약 정보의 출력을 더 이상 터미널 크기에 맞춰 자르지 않습니다. 즉 메시지 전체가 표시됩니다.

> ```python
> # content of test_ci.py
> import pytest
>
>
> def test_db_initialized():
>     pytest.fail(
>         "deliberately failing for demo purpose, Lorem ipsum dolor sit amet, "
>         "consectetur adipiscing elit. Cras facilisis, massa in suscipit "
>         "dignissim, mauris lacus molestie nisi, quis varius metus nulla ut ipsum."
>     )
> ```

추가 옵션 없이 로컬에서 실행하면 다음과 같이 출력됩니다.

> ```pytest
> $ pytest test_ci.py
> ...
> ========================= short test summary info ==========================
> FAILED test_ci.py::test_db_initialized - Failed: deliberately f...
> ```

*(텍스트가 잘린 점에 주목하세요)*

CI에서 실행하면 다음과 같이 출력됩니다.

> ```pytest
> $ export CI=true
> $ pytest test_ci.py
> ...
> ========================= short test summary info ==========================
> FAILED test_ci.py::test_db_initialized - Failed: deliberately failing
> for demo purpose, Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras
> facilisis, massa in suscipit dignissim, mauris lacus molestie nisi, quis varius
> metus nulla ut ipsum.
> ```
