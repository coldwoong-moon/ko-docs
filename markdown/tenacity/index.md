<!-- 원문: https://tenacity.readthedocs.io/en/latest/index.html | Tenacity 9.2.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Tenacity

[![상태 배지](https://img.shields.io/pypi/v/tenacity.svg)](https://pypi.org/project/tenacity)
[![상태 배지](https://img.shields.io/pypi/pyversions/tenacity.svg)](https://pypi.org/project/tenacity)
[![상태 배지](https://github.com/jd/tenacity/actions/workflows/ci.yaml/badge.svg?branch=main)](https://github.com/jd/tenacity/actions/workflows/ci.yaml)
[![Mergify 상태](https://img.shields.io/endpoint.svg?url=https://api.mergify.com/badges/jd/tenacity&style=flat)](https://mergify.io)

**더 나은 경험을 위해** [tenacity 문서](https://tenacity.readthedocs.io/en/latest/)**를 참조하세요.**

Tenacity는 Python으로 작성된 Apache 2.0 라이선스의 범용 재시도 라이브러리로, 거의 모든 것에 재시도 동작을 추가하는 작업을 단순화합니다. 이 라이브러리는 안타깝게도 더 이상 [유지 관리](https://julien.danjou.info/python-tenacity/)되지 않는 [retrying의 포크](https://github.com/rholder/retrying/issues/65)에서 시작되었습니다. Tenacity는 retrying과 API가 호환되지 않지만, 중요한 새 기능을 추가하고 오래된 여러 버그를 수정합니다.

가장 간단한 사용 사례는 Exception이 발생할 때마다 값이 반환될 때까지 불안정한 함수를 재시도하는 것입니다.

```python
import random
from tenacity import retry

@retry
def do_something_unreliable():
    if random.randint(0, 10) > 1:
        raise IOError("Broken sauce, everything is hosed!!!111one")
    else:
        return "Awesome sauce!"

print(do_something_unreliable())
```

## 기능

- 범용 데코레이터 API
- 중지 조건 지정(예: 시도 횟수 제한)
- 대기 조건 지정(예: 시도 사이에 지수 백오프로 대기)
- 예외에 대한 재시도 사용자 정의
- 기대하는 반환 결과에 대한 재시도 사용자 정의
- 코루틴 재시도
- 컨텍스트 매니저로 코드 블록 재시도

## 설치

*tenacity*를 설치하려면 다음을 실행하면 됩니다:

```bash
$ pip install tenacity
```

## 예제

### 기본 재시도

위에서 본 것처럼, 기본 동작은 예외가 발생하면 대기하지 않고 영원히 재시도하는 것입니다.

```python
@retry
def never_gonna_give_you_up():
    print("Retry forever ignoring Exceptions, don't wait between retries")
    raise Exception
```

### 중지

조금 덜 끈질기게, 포기하기 전까지의 시도 횟수와 같은 경계를 설정해 봅시다.

```python
@retry(stop=stop_after_attempt(7))
def stop_after_7_attempts():
    print("Stopping after 7 attempts")
    raise Exception
```

온종일 기다릴 수는 없으니, 얼마 동안 재시도할지 경계를 설정해 봅시다.

```python
@retry(stop=stop_after_delay(10))
def stop_after_10_s():
    print("Stopping after 10 seconds")
    raise Exception
```

마감 시간이 촉박하고 지연 시간을 초과하면 안 되는 경우, 지연 시간을 초과하기 한 번 전의 시도에서 재시도를 포기할 수 있습니다.

```python
@retry(stop=stop_before_delay(10))
def stop_before_10_s():
    print("Stopping 1 attempt before 10 seconds")
    raise Exception
```

| 연산자를 사용하여 여러 중지 조건을 결합할 수 있습니다:

```python
@retry(stop=(stop_after_delay(10) | stop_after_attempt(5)))
def stop_after_10_s_or_5_retries():
    print("Stopping after 10 seconds or 5 retries")
    raise Exception
```

### 재시도 전 대기

대부분은 가능한 한 빠르게 폴링되는 것을 좋아하지 않으므로, 재시도 사이에 2초만 기다려 봅시다.

```python
@retry(wait=wait_fixed(2))
def wait_2_s():
    print("Wait 2 second between retries")
    raise Exception
```

어떤 것은 약간의 무작위성을 넣었을 때 가장 잘 동작합니다.

```python
@retry(wait=wait_random(min=1, max=2))
def wait_random_1_to_2_s():
    print("Randomly wait 1 to 2 seconds between retries")
    raise Exception
```

한편, 분산 서비스와 다른 원격 엔드포인트를 재시도할 때는 지수 백오프를 능가하기 어렵습니다.

```python
@retry(wait=wait_exponential(multiplier=1, min=4, max=10))
def wait_exponential_1():
    print("Wait 2^x * 1 second between each retry starting with 4 seconds, then up to 10 seconds, then 10 seconds afterwards")
    raise Exception
```

한편, 분산 서비스와 다른 원격 엔드포인트를 재시도할 때는 고정 대기와 지터를 결합하는 것(썬더링 허드(thundering herd)를 피하는 데 도움이 됩니다)도 능가하기 어렵습니다.

```python
@retry(wait=wait_fixed(3) + wait_random(0, 2))
def wait_fixed_jitter():
    print("Wait at least 3 seconds, and add up to 2 seconds of random delay")
    raise Exception
```

여러 프로세스가 공유 리소스를 두고 경합할 때, 지수적으로 증가하는 지터는 충돌을 최소화하는 데 도움이 됩니다.

```python
@retry(wait=wait_random_exponential(multiplier=1, max=60))
def wait_exponential_jitter():
    print("Randomly wait up to 2^x * 1 seconds between each retry until the range reaches 60 seconds, then randomly up to 60 seconds afterwards")
    raise Exception
```

때로는 일련의 백오프를 구성해야 합니다.

```python
@retry(wait=wait_chain(*[wait_fixed(3) for i in range(3)] +
                       [wait_fixed(7) for i in range(2)] +
                       [wait_fixed(9)]))
def wait_fixed_chained():
    print("Wait 3s for 3 attempts, 7s for the next 2 attempts and 9s for all attempts thereafter")
    raise Exception
```

### 재시도 여부

여기의 사례처럼, 특정 예외나 일반 예외를 발생시키는 재시도를 처리하기 위한 몇 가지 옵션이 있습니다.

```python
class ClientError(Exception):
    """Some type of client error."""

@retry(retry=retry_if_exception_type(IOError))
def might_io_error():
    print("Retry forever with no wait if an IOError occurs, raise any other errors")
    raise Exception

@retry(retry=retry_if_not_exception_type(ClientError))
def might_client_error():
    print("Retry forever with no wait if any error other than ClientError occurs. Immediately raise ClientError.")
    raise Exception
```

함수의 결과를 사용하여 재시도 동작을 변경할 수도 있습니다.

```python
def is_none_p(value):
    """Return True if value is None"""
    return value is None

@retry(retry=retry_if_result(is_none_p))
def might_return_none():
    print("Retry with no wait if return value is None")
```

다음 메서드도 참조하세요:

```python
retry_if_exception
retry_if_exception_type
retry_if_not_exception_type
retry_unless_exception_type
retry_if_result
retry_if_not_result
retry_if_exception_message
retry_if_not_exception_message
retry_any
retry_all
```

여러 조건을 결합할 수도 있습니다:

```python
def is_none_p(value):
    """Return True if value is None"""
    return value is None

@retry(retry=(retry_if_result(is_none_p) | retry_if_exception_type()))
def might_return_none():
    print("Retry forever ignoring Exceptions with no wait if return value is None")
```

자유롭게 섞어 쓸 수 있도록 중지, 대기 등의 모든 조합도 지원됩니다.

TryAgain 예외를 발생시켜 언제든지 명시적으로 재시도할 수도 있습니다:

```python
@retry
def do_something():
    result = something_else()
    if result == 23:
       raise TryAgain
```

### 오류 처리

일반적으로 함수가 마지막으로 실패하고 (설정에 따라 다시 재시도되지 않을 때) RetryError가 발생합니다. 코드에서 발생한 예외는 스택 트레이스의 *중간* 어딘가에 표시됩니다.

코드에서 발생한 예외를 (가장 잘 보이는) 스택 트레이스의 *끝*에서 보고 싶다면, reraise=True를 설정할 수 있습니다.

```python
@retry(reraise=True, stop=stop_after_attempt(3))
def raise_my_exception():
    raise MyException("Fail")

try:
    raise_my_exception()
except MyException:
    # timed out retrying
    pass
```

### 재시도 전과 후, 그리고 로깅

before 콜백 함수를 사용하여 함수를 호출하는 모든 시도 전에 동작을 실행할 수 있습니다:

```python
import logging
import sys

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)

logger = logging.getLogger(__name__)

@retry(stop=stop_after_attempt(3), before=before_log(logger, logging.DEBUG))
def raise_my_exception():
    raise MyException("Fail")
```

같은 방식으로, 실패한 호출 후에 실행할 수도 있습니다:

```python
import logging
import sys

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)

logger = logging.getLogger(__name__)

@retry(stop=stop_after_attempt(3), after=after_log(logger, logging.DEBUG))
def raise_my_exception():
    raise MyException("Fail")
```

재시도될 실패만 로그로 남길 수도 있습니다. 일반적으로 재시도는 대기 간격 후에 이루어지므로, 키워드 인자의 이름은 `before_sleep`입니다:

```python
import logging
import sys

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)

logger = logging.getLogger(__name__)

@retry(stop=stop_after_attempt(3),
       before_sleep=before_sleep_log(logger, logging.DEBUG))
def raise_my_exception():
    raise MyException("Fail")
```

### 통계

함수에 연결된 statistics 어트리뷰트를 사용하여 함수에 대해 이루어진 재시도의 통계에 접근할 수 있습니다:

```python
@retry(stop=stop_after_attempt(3))
def raise_my_exception():
    raise MyException("Fail")

try:
    raise_my_exception()
except Exception:
    pass

print(raise_my_exception.statistics)
```

### 사용자 정의 콜백

자신만의 콜백을 정의할 수도 있습니다. 콜백은 현재 재시도 호출에 대한 모든 정보를 담고 있는 `retry_state`라는 매개변수 하나를 받아야 합니다.

예를 들어, 예외를 발생시키지 않고 모든 재시도가 실패한 후에 사용자 정의 콜백 함수를 호출할 수 있습니다(또는 다시 발생시키거나 실제로 무엇이든 할 수 있습니다)

```python
def return_last_value(retry_state):
    """return the result of the last call attempt"""
    return retry_state.outcome.result()

def is_false(value):
    """Return True if value is False"""
    return value is False

# will return False after trying 3 times to get a different result
@retry(stop=stop_after_attempt(3),
       retry_error_callback=return_last_value,
       retry=retry_if_result(is_false))
def eventually_return_false():
    return False
```

### RetryCallState

`retry_state` 인자는 [`RetryCallState`](api.md#tenacity.RetryCallState "tenacity.RetryCallState") 클래스의 객체입니다. 가장 유용한 어트리뷰트는 다음과 같습니다:

- `attempt_number` — 현재 시도의 번호(1부터 시작)
- `outcome` — 마지막 결과나 예외를 담고 있는 `concurrent.futures.Future`
- `seconds_since_start` — 첫 번째 시도부터 마지막 결과까지 경과한 총 시간(초)(아직 결과가 없으면 `None`)
- `idle_for` — 시도 사이에 대기한 누적 시간(초)
- `start_time` — 첫 번째 시도의 `time.monotonic()` 타임스탬프

예를 들어, 모든 재시도 후에 총 경과 시간을 로그로 남기려면 다음과 같이 합니다:

```python
import logging

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)

logger = logging.getLogger(__name__)

def log_elapsed(retry_state):
    logger.info('Finished after %.3fs', retry_state.seconds_since_start)

@retry(stop=stop_after_attempt(3), after=log_elapsed)
def raise_my_exception():
    raise MyException("Fail")

try:
    raise_my_exception()
except RetryError:
    pass
```

### 다른 사용자 정의 콜백

다른 키워드 인자에 대한 사용자 정의 콜백을 정의할 수도 있습니다.

**my_stop(*retry_state*)**
  **매개변수:**
    **retry_state** ([*RetryCallState*](api.md#tenacity.RetryCallState "tenacity.RetryCallState")) – 현재 재시도 호출에 대한 정보

  **반환:**
    재시도를 중지해야 하는지 여부

  **반환 형식:**
    bool

**my_wait(*retry_state*)**
  **매개변수:**
    **retry_state** ([*RetryCallState*](api.md#tenacity.RetryCallState "tenacity.RetryCallState")) – 현재 재시도 호출에 대한 정보

  **반환:**
    다음 재시도 전에 대기할 시간(초)

  **반환 형식:**
    float

**my_retry(*retry_state*)**
  **매개변수:**
    **retry_state** ([*RetryCallState*](api.md#tenacity.RetryCallState "tenacity.RetryCallState")) – 현재 재시도 호출에 대한 정보

  **반환:**
    재시도를 계속해야 하는지 여부

  **반환 형식:**
    bool

**my_before(*retry_state*)**
  **매개변수:**
    **retry_state** ([*RetryCallState*](api.md#tenacity.RetryCallState "tenacity.RetryCallState")) – 현재 재시도 호출에 대한 정보

**my_after(*retry_state*)**
  **매개변수:**
    **retry_state** ([*RetryCallState*](api.md#tenacity.RetryCallState "tenacity.RetryCallState")) – 현재 재시도 호출에 대한 정보

**my_before_sleep(*retry_state*)**
  **매개변수:**
    **retry_state** ([*RetryCallState*](api.md#tenacity.RetryCallState "tenacity.RetryCallState")) – 현재 재시도 호출에 대한 정보

다음은 사용자 정의 `before_sleep` 함수를 사용하는 예입니다:

```python
import logging

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)

logger = logging.getLogger(__name__)

def my_before_sleep(retry_state):
    if retry_state.attempt_number < 1:
        loglevel = logging.INFO
    else:
        loglevel = logging.WARNING
    logger.log(
        loglevel, 'Retrying %s: attempt %s ended with: %s',
        retry_state.fn, retry_state.attempt_number, retry_state.outcome)

@retry(stop=stop_after_attempt(3), before_sleep=my_before_sleep)
def raise_my_exception():
    raise MyException("Fail")

try:
    raise_my_exception()
except RetryError:
    pass
```

### 일반적인 패턴

**재시도 사이에 설정 코드 실행하기** (예: 다시 연결하기):

```python
def reconnect(retry_state):
    print("Reconnecting before next attempt...")

@retry(stop=stop_after_attempt(3), before_sleep=reconnect)
def send_data():
    raise MyException("connection lost")

try:
    send_data()
except RetryError:
    pass
```

`before_sleep` 콜백은 실패한 시도 후, 대기하기 전에 실행되므로, 연결을 다시 설정하거나, 토큰을 갱신하거나, 다음 시도 전에 이루어져야 하는 다른 설정에 이상적입니다.

이터레이터 API를 사용하여 **함수 안에서 시도 번호에 접근하기**:

```python
from tenacity import Retrying

for attempt in Retrying(stop=stop_after_attempt(3)):
    with attempt:
        print(f"Attempt {attempt.retry_state.attempt_number}")
        if attempt.retry_state.attempt_number < 3:
            raise MyException("not yet")
```

### 런타임에 인자 변경하기

래핑된 함수에 연결된 retry_with 함수를 사용하여, 호출할 때 필요에 따라 retry 데코레이터의 인자를 변경할 수 있습니다:

```python
@retry(stop=stop_after_attempt(3))
def raise_my_exception():
    raise MyException("Fail")

try:
    raise_my_exception.retry_with(stop=stop_after_attempt(4))()
except Exception:
    pass

print(raise_my_exception.statistics)
```

변수를 사용하여 재시도 매개변수를 설정하고 싶다면, retry 데코레이터를 사용할 필요가 없습니다. 대신 Retrying을 직접 사용할 수 있습니다:

```python
def never_good_enough(arg1):
    raise Exception('Invalid argument: {}'.format(arg1))

def try_never_good_enough(max_attempts=3):
    retryer = Retrying(stop=stop_after_attempt(max_attempts), reraise=True)
    retryer(never_good_enough, 'I really do try')
```

불필요한 대기 시간을 피하기 위한 테스트처럼, 데코레이트된 함수의 동작을 일시적으로 변경하고 싶을 수도 있습니다. 함수에 연결된 retry 어트리뷰트를 수정/패치할 수 있습니다. 이것은 쓰기 전용 어트리뷰트이며, 통계는 함수의 statistics 어트리뷰트에서 읽어야 한다는 점에 유의하세요.

```python
@retry(stop=stop_after_attempt(3), wait=wait_fixed(3))
def raise_my_exception():
    raise MyException("Fail")

from unittest import mock

with mock.patch.object(raise_my_exception.retry, "wait", wait_fixed(0)):
    try:
        raise_my_exception()
    except Exception:
        pass

print(raise_my_exception.statistics)
```

### 재시도 비활성화하기

`enabled=False`를 전달하여 재시도를 완전히 비활성화할 수 있습니다. 비활성화되면, 데코레이트된 함수는 재시도 로직 없이 직접 호출됩니다. 이는 실패에 대한 빠른 피드백이 필요한 개발이나 테스트 중에 유용합니다:

```python
import os

@retry(
    enabled=os.getenv("ENABLE_RETRIES", "1") != "0",
    stop=stop_after_attempt(5),
    wait=wait_fixed(1),
)
def call_api():
    pass  # your code here

call_api()
```

`retry_with`를 사용하여 호출별로 재시도를 비활성화할 수도 있습니다:

```python
@retry(stop=stop_after_attempt(5))
def call_api():
    pass  # your code here

# In tests:
call_api.retry_with(enabled=False)()
```

### 코드 블록 재시도하기

Tenacity를 사용하면 코드 블록을 별도의 함수로 감쌀 필요 없이 재시도할 수 있습니다. 이렇게 하면 컨텍스트를 공유하면서 실패하는 블록을 쉽게 격리할 수 있습니다. 비결은 for 루프와 컨텍스트 매니저를 결합하는 것입니다.

```python
from tenacity import Retrying, RetryError, stop_after_attempt

try:
    for attempt in Retrying(stop=stop_after_attempt(3)):
        with attempt:
            raise Exception('My code is failing!')
except RetryError:
    pass
```

Retrying 객체를 구성하여 재시도 정책의 모든 세부 사항을 구성할 수 있습니다.

비동기 코드에서는 AsyncRetrying을 사용할 수 있습니다.

```python
from tenacity import AsyncRetrying, RetryError, stop_after_attempt

async def function():
   try:
       async for attempt in AsyncRetrying(stop=stop_after_attempt(3)):
           with attempt:
               raise Exception('My code is failing!')
   except RetryError:
       pass
```

두 경우 모두, `retry_if_result`와 같은 재시도 전략에서 결과를 사용할 수 있도록 시도에 결과를 설정하고 싶을 수 있습니다. 이는 `retry_state` 프로퍼티에 접근하여 수행할 수 있습니다:

```python
from tenacity import AsyncRetrying, retry_if_result

async def function():
   async for attempt in AsyncRetrying(retry=retry_if_result(lambda x: x < 3)):
       with attempt:
           result = 1  # Some complex calculation, function call, etc.
       if not attempt.retry_state.outcome.failed:
           attempt.retry_state.set_result(result)
   return result
```

### 비동기와 재시도

마지막으로, `retry`는 asyncio, Trio, Tornado 코루틴에서도 동작합니다. 대기도 비동기적으로 수행됩니다.

```python
@retry
async def my_asyncio_function():
    await asyncio.getaddrinfo('8.8.8.8', 53)
```

```python
@retry
async def my_async_trio_function():
    await trio.socket.getaddrinfo('8.8.8.8', 53)
```

```python
@retry
async def my_async_tornado_function(http_client, url):
    await http_client.fetch(url)
```

올바른 sleep 함수를 전달하여 다른 이벤트 루프를 사용할 수 있습니다:

```python
@retry(sleep=trio.sleep)
async def my_async_trio_function_with_sleep():
    ...
```

### 제너레이터

`retry`는 제너레이터나 비동기 제너레이터 함수를 지원하지 않습니다. 제너레이터를 `@retry`로 데코레이트해도 이터레이션 중에 발생한 예외에 대해 재시도하지 않습니다 — 데코레이터는 함수 호출 자체를 감싸는데, 제너레이터의 경우 이 호출은 본문을 전혀 실행하지 않고 단순히 제너레이터 객체를 반환합니다.

또한 재시도되는 함수에 *인자로* 전달된 제너레이터는 첫 번째 시도 후에 소진되며 재시도할 때 자동으로 되감기지 않는다는 점에 유의하세요. 제너레이터를 인자로 전달해야 한다면, 대신 팩토리 함수를 전달하는 것을 고려하세요:

```python
# Bad: generator will be exhausted after the first attempt
@retry
def process(items):
    for item in items:
        do_work(item)

process(my_generator())  # retries will see an empty generator

# Good: pass a factory so a fresh generator is created on each attempt
@retry
def process(items_factory):
    for item in items_factory():
        do_work(item)

process(my_generator)  # each retry gets a fresh generator
```

## 기여하기

1. 기능 아이디어나 버그에 대한 논의를 시작하려면 열린 이슈를 확인하거나 새 이슈를 여세요.
2. GitHub에서 [저장소](https://github.com/jd/tenacity)를 포크하여 **main** 브랜치(또는 그로부터 분기한 브랜치)에 변경을 시작하세요.
3. 버그가 수정되었거나 기능이 예상대로 동작함을 보여 주는 테스트를 작성하세요.
4. [changelog](#Changelogs)를 추가하세요
5. 문서를 더 좋게(또는 더 자세하게, 또는 더 읽기 쉽게, 또는 …) 만드세요

로컬에서 테스트 스위트 실행하기:

```python
uv run poe check    # run tests + build docs
uv run poe lint     # run ruff linter
uv run poe mypy     # run type checker
uv run poe all      # run everything
```
