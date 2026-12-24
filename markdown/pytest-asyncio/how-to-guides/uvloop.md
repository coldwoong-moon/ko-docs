<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/uvloop.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# uvloop로 테스트하는 방법

*conftest.py*에 팩토리 이름을 루프 팩토리에 대응시키는 `pytest_asyncio_loop_factories` 훅을 정의합니다.

```python
import uvloop

def pytest_asyncio_loop_factories(config, item):
    return {
        "uvloop": uvloop.new_event_loop,
    }
```

더 보기

**[테스트에 사용자 지정 이벤트 루프 팩토리를 사용하는 방법](custom_loop_factory.md)**
  테스트별 팩토리 선택과 여러 팩토리를 사용한 매개변수화를 포함해 `pytest_asyncio_loop_factories` 훅에 대한 자세한 내용을 다룹니다.

## event_loop_policy 픽스처 사용하기

참고

`asyncio.AbstractEventLoopPolicy`는 Python 3.14부터 사용 중단되었으며(3.16에서 제거 예정), `uvloop.EventLoopPolicy`도 함께 제거될 예정입니다. pytest-asyncio에서 *event_loop_policy* 픽스처를 재정의하는 방식도 사용 중단되었습니다. 위의 훅 방식을 사용하는 것이 좋습니다.

이전 버전의 Python과 uvloop에서는 *conftest.py*에서 *event_loop_policy* 픽스처를 재정의할 수 있습니다.

```python
import pytest
import uvloop

@pytest.fixture(scope="session")
def event_loop_policy():
    return uvloop.EventLoopPolicy()
```

테스트의 일부만 uvloop로 실행하려면 픽스처의 스코프를 *package*, *module*, *class*로 제한할 수 있습니다.
