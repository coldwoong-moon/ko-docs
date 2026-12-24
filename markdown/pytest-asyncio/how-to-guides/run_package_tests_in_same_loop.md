<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/run_package_tests_in_same_loop.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 패키지의 모든 테스트를 같은 이벤트 루프에서 실행하는 방법

테스트에 `pytest.mark.asyncio(loop_scope="package")` 마크를 붙이면 모든 테스트를 같은 이벤트 루프 안에서 실행할 수 있습니다. 테스트 패키지의 `__init__.py`에 다음 코드를 추가하세요.

```python
import pytest

pytestmark = pytest.mark.asyncio(loop_scope="package")
```

이 마커는 하위 패키지의 테스트에는 전달되지 않는다는 점에 유의하세요. 하위 패키지는 각각 별도의 패키지입니다.
