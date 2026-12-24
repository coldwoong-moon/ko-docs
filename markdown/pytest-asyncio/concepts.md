<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/concepts.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 개념

## asyncio 이벤트 루프

pytest-asyncio의 동작 방식을 이해하려면 pytest 수집기(collector)의 동작 방식을 알아 두는 것이 도움이 됩니다. pytest 수집기를 이미 알고 있다면 [다음 내용으로 건너뛰세요](#pytest-asyncio-event-loops). 그렇지 않다면 계속 읽어 보세요. 비동기이든 아니든 테스트 하나가 들어 있는 *test_all_the_things.py*라는 파일로 이루어진 테스트 스위트가 있다고 가정해 보겠습니다.

```python
import asyncio

import pytest

@pytest.mark.asyncio
async def test_runs_in_a_loop():
    assert asyncio.get_running_loop()
```

*test_all_the_things.py* 파일은 Python 테스트 함수가 하나 있는 Python 모듈입니다. pytest를 실행하면 테스트 러너는 실제로 실행할 테스트인지와 관계없이 모든 테스트를 찾기 위해 Python 패키지, 모듈, 클래스 안으로 내려갑니다. pytest는 이 과정을 *테스트 수집(test collection)*이라고 부릅니다. 이 예에서 pytest는 테스트 모듈과 테스트 함수를 찾습니다. `pytest --collect-only`를 실행하면 수집 결과를 눈으로 확인할 수 있습니다:

```python
<Module test_all_the_things.py>
  <Function test_runs_in_a_loop>
```

이 예는 테스트 스위트의 코드가 계층적임을 보여 줍니다. pytest는 계층의 각 단계에 이른바 *수집기*를 사용합니다. 일부러 단순하게 만든 이 테스트 스위트는 *Module* 수집기와 *Function* 수집기를 사용하지만, 실제 테스트 코드에는 *Package* 수집기나 *Class* 수집기를 통해 계층 단계가 더 있을 수 있습니다. 계층의 최상위에는 특별한 *Session* 수집기도 있습니다. 각 단계가 사용할 수 있는 [pytest 픽스처의 스코프](https://docs.pytest.org/en/7.4.x/how-to/fixtures.html#scope-sharing-fixtures-across-classes-modules-packages-or-session)와 비슷하다는 점을 알아차렸을 수도 있습니다.

pytest-asyncio는 pytest 수집기마다 asyncio 이벤트 루프를 하나씩 제공합니다. 기본적으로 각 테스트는 *Function* 수집기가 제공하는 이벤트 루프에서 실행됩니다. 즉, 테스트는 가장 좁은 스코프의 루프를 사용합니다. 이렇게 하면 테스트 사이의 격리 수준이 가장 높아집니다. 둘 이상의 테스트에 공통 상위 수집기가 있으면, *asyncio* 마크에 알맞은 *loop_scope* 키워드 인수를 전달해 그 테스트들이 상위 수집기의 루프에서 실행되도록 설정할 수 있습니다. 예를 들어 다음 두 테스트는 *Module* 수집기가 제공하는 asyncio 이벤트 루프를 사용합니다.

```python
import asyncio

import pytest

loop: asyncio.AbstractEventLoop

@pytest.mark.asyncio(loop_scope="module")
async def test_remember_loop():
    global loop
    loop = asyncio.get_running_loop()

@pytest.mark.asyncio(loop_scope="module")
async def test_runs_in_a_loop():
    global loop
    assert asyncio.get_running_loop() is loop
```

서로 이웃한 테스트는 같은 이벤트 루프 스코프를 사용하는 것을 강력히 권장합니다. 예를 들어 한 클래스나 모듈 안의 모든 테스트는 같은 스코프를 사용해야 합니다. 이웃한 테스트에 서로 다른 이벤트 루프 스코프를 지정하면 테스트 코드를 따라가기 어려워질 수 있으므로 권장하지 않습니다.

## 테스트 탐색 모드

pytest-asyncio는 테스트 탐색을 위해 *strict*와 *auto* 두 가지 모드를 제공합니다. 이 모드는 pytest의 `--asyncio-mode` 명령줄 플래그나 설정 파일로 지정할 수 있습니다.

strict 모드auto 모드

```toml
[tool.pytest.ini_options]
asyncio_mode = "strict"
```

strict 모드에서 pytest-asyncio는 *asyncio* 마커가 있는 테스트만 실행하고, `@pytest_asyncio.fixture`로 데코레이트한 비동기 픽스처만 평가합니다. 이런 마커와 데코레이터가 없는 테스트 함수와 픽스처는 pytest-asyncio가 처리하지 않습니다.

이 모드는 여러 비동기 프로그래밍 라이브러리를 지원하려는 프로젝트를 위한 것입니다. pytest-asyncio가 같은 코드베이스에서 다른 비동기 테스트 플러그인과 공존할 수 있기 때문입니다.

pytest는 설치된 플러그인을 자동으로 활성화합니다. 따라서 pytest 플러그인은 기본 설정 상태에서 서로 문제없이 공존해야 합니다. strict 모드가 기본 모드인 이유가 바로 이것입니다.

```toml
[tool.pytest.ini_options]
asyncio_mode = "auto"
```

*auto* 모드에서 pytest-asyncio는 모든 비동기 테스트 함수에 *asyncio* 마커를 자동으로 추가합니다. 또한 `@pytest.fixture`로 데코레이트했는지 `@pytest_asyncio.fixture`로 데코레이트했는지와 관계없이 모든 비동기 픽스처를 맡아 처리합니다.

이 모드는 *asyncio*를 유일한 비동기 프로그래밍 라이브러리로 사용하는 프로젝트를 위한 것입니다. auto 모드는 테스트와 픽스처 설정이 가장 간단하며, 권장하는 기본 선택입니다.

*asyncio*와 *trio*처럼 여러 비동기 프로그래밍 라이브러리를 지원하려는 경우에는 strict 모드가 더 알맞습니다.

## 테스트 실행과 동시성

pytest-asyncio는 pytest가 동기 테스트를 실행하는 방식과 똑같이 비동기 테스트를 순차적으로 실행합니다. 각 비동기 테스트는 자신에게 할당된 이벤트 루프 안에서 실행됩니다. 예를 들어 다음 두 테스트를 살펴보세요.

```python
import asyncio

import pytest

@pytest.mark.asyncio
async def test_first():
    await asyncio.sleep(2)  # Takes 2 seconds

@pytest.mark.asyncio
async def test_second():
    await asyncio.sleep(2)  # Takes 2 seconds

# Total execution time: ~4 seconds, not ~2 seconds
```

이러한 순차 실행은 의도된 것이며 테스트 격리를 유지하는 데 중요합니다. 테스트를 동시에 실행하면 한 테스트가 다른 테스트를 방해하는 경쟁 상태와 부작용이 생겨 테스트 결과를 신뢰할 수 없고 디버깅하기 어려워질 수 있습니다.
