<!-- 원문: https://tenacity.readthedocs.io/en/latest/changelog.html | Tenacity 9.2.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 변경 이력

## 9.2.1

### 버그 수정

- 이제 호출 가능한 `wait` 전략이 거짓으로 평가되더라도(예: 빈 컨테이너나 사용자 정의 `__bool__`이 있는 객체) 호출됩니다. `None`과 `0`만 여전히 “대기 없음”을 의미합니다.

- 거짓으로 평가되는 `wait` 값에 대한 지원을 복원했습니다. `Retrying(wait=None)`, `Retrying(wait=0)`, `wait=sum([])`는 대기하지 않는 대신 재시도 루프 안에서 `TypeError`를 발생시켰습니다. `AsyncRetrying`도 마찬가지였습니다. 이 오류는 실제로 재시도가 일어날 때만 나타났으므로, 정상 경로 테스트를 빠져나갔습니다.

- `callable + wait_strategy`를 복원했습니다. 일반 콜러블은 유효한 `WaitBaseT`이지만, 왼쪽에 더하면 `wait_combine`을 만드는 대신 `TypeError`가 발생했습니다.

- 이제 `wait_combine`은 `BaseRetrying`이 `wait`를 호출하는 방식에 맞춰 재시도 상태를 위치 인자로 전달합니다. 이전에는 키워드 `retry_state=`로 전달하여, 매개변수 이름이 다른 모든 콜러블에서 충돌이 발생했습니다.

- `tenacity.tornado = None`을 설정하는 것 – 다운스트림 테스트 스위트가 tornado가 아닌 코드 경로를 강제하는 일반적인 방법 – 은 `@retry` 데코레이터에서 `AttributeError: 'NoneType' object has no attribute 'gen'`을 발생시켰습니다. Tornado의 사용 가능 여부를 임포트 시점의 스냅숏이 아니라 다시 실시간으로 읽습니다.

- 배포 업로드를 막는 지시자가 있는 Sphinx 문서 소스를 사용하는 대신, PyPI와 호환되는 패키지 설명을 복원했습니다.

- 이제 wait_base.__radd__는 sum()이 제공하는 int 시드를 받는 것으로 어노테이션되어, 대기 전략 리스트에 대한 sum()이 리스트 항목에 type: ignore 없이 타입 검사를 통과합니다. 이제 0이 아닌 왼쪽 피연산자는 NotImplemented를 반환하므로, 호출될 때 실패하는 대기 전략을 만드는 대신 덧셈 시점에 TypeError가 발생합니다.

## 9.2.0

### 새 기능

- `wait_exponential`과의 일관성을 위해 `wait_exponential_jitter`에 `multiplier` 매개변수를 추가했습니다.

- `wait_exponential`과의 일관성을 위해, 최소 대기 시간의 하한을 설정하는 `min` 매개변수를 `wait_exponential_jitter`에 추가했습니다. 또한 `max`, `jitter`, `min` 매개변수에 `timedelta`를 받습니다.

### 사용 중단 안내

- `wait_exponential_jitter`의 `initial` 매개변수는 `wait_exponential`과의 일관성을 위해 `multiplier`로 대체되어 사용이 중단되었습니다. `initial`을 전달하면 여전히 동작하지만 `DeprecationWarning`이 발생합니다.

### 버그 수정

- `@retry`로 데코레이트된 인스턴스 메서드의 정적 타이핑을 수정했습니다. `_RetryDecorated` 프로토콜이 `__get__`을 구현하지 않아서, mypy와 pyright/pylance 같은 타입 검사기가 `instance.method`를 바인딩되지 않은 `Class.method`와 똑같이 취급하여, 명시적인 `self` 인자를 요구하고 `instance.method(value=1)`과 같은 일반 호출에 대해 잘못된(`Unknown`/`Any`) 반환 타입을 보고했습니다. 이는 순전히 정적 분석 문제였습니다. 래퍼는 런타임에 실제 함수이며 항상 올바르게 바인딩되었습니다.

- 이제 `retry_if_exception_message`(와 그 반대인 `retry_if_not_exception_message`)는 빈 `message=""`를 받으며, 인자 없는 `RuntimeError()`처럼 `str()`이 비어 있는 예외와 일치합니다. 이전에는 참/거짓 검사가 `message=""`를 “메시지가 주어지지 않음”으로 취급하여 생성 시점에 잘못된 `TypeError`를 발생시켰으므로, 빈 메시지를 제외한 모든 메시지만 일치시킬 수 있었습니다.

- `wait_exponential`이 구성된 최대 대기 시간에 도달한 후에는 점점 커지는 거듭제곱을 계산하지 않도록 했습니다.

- 구성된 최대 대기 시간을 큰 승수로 나눈 값이 0으로 언더플로될 때 `wait_exponential`이 `ValueError`를 발생시키지 않도록 했습니다.

- `reraise=True`이고 `except` 블록 안에서 `TryAgain`이 발생하면, 이제 시도가 소진되었을 때 불투명한 `TryAgain` 센티널 대신 재시도를 유발한 기저 예외가 다시 발생합니다. 활성 예외 없이 발생한 단독 `TryAgain`은 이전과 같이 계속 `TryAgain`을 다시 발생시킵니다.

- `@retry`로 데코레이트된 함수가 다른 데코레이터(예: `functools.wraps`를 사용하는 타이밍 데코레이터)로 한 번 더 감싸졌을 때도 `func.statistics`가 보이도록 유지합니다. 이제 통계 딕셔너리는 호출마다 다시 바인딩되는 대신 제자리에서 재사용되므로, 비어 보이지 않고 바깥 래퍼의 복사된 `__dict__`를 통해 계속 접근할 수 있습니다.

- 이제 `wait_chain()`은 전략 없이 호출되면, 처음 사용될 때 `__call__`에서 혼란스러운 `IndexError`를 발생시키는 대신 생성 시점에 `ValueError`를 발생시킵니다. 빈 대기 체인에는 유용한 동작이 없으므로, 일찍 실패하는 것이 더 명확한 오류 메시지를 제공합니다.

## 9.1.4

### 버그 수정

- `sleep=` 매개변수(예: `sleep=trio.sleep`)에 대한 `@retry` 데코레이터의 타입 오버로드가 개선되었습니다. 이전에는 비동기 sleep 오버로드가 반환 타입 바운드로 모호한 `R | Awaitable[R]`을 사용했습니다. `async def f() -> T`에 대해, pyright가 `R = T` 대신 `R = Coroutine[Any, Any, T]`로 추론할 수 있어서 다운스트림 코드에서 거짓 양성 타입 오류가 발생했습니다.

## 9.1.3

### 새 기능

- Python 3.14 지원이 추가되었습니다.

### 업그레이드 안내

- Python 3.9는 수명이 종료되어 더 이상 지원되지 않습니다. 이제 지원되는 최소 버전은 Python 3.10입니다.

### 버그 수정

- 비동기 `sleep` 콜러블(예: `trio.sleep`)을 `@retry`에 전달하면, 이제 데코레이트된 함수가 동기 함수이더라도 올바르게 `AsyncRetrying`을 사용합니다. 이전에는 비동기 sleep이 조용히 대기되지 않아 재시도 사이에 지연이 없었습니다.

### 기타 안내

- 무언가를 로깅하는 도우미에서 비표준 로거를 받습니다(예: structlog, loguru…)

## 9.1.0

### 버그 수정

- 허용되는 일치 타입에 re.Pattern을 추가했습니다.

## 9.0.0

### 버그 수정

- wait_random_exponential의 min 인자를 준수합니다

## 8.5.0

### 버그 수정

- 래핑된 함수의 retry 어트리뷰트 값을 복원합니다. 또한 해당 어트리뷰트는 쓰기 전용이며 통계는 함수 어트리뷰트에서 직접 읽어야 함을 명확히 합니다.

## 8.4.2

### 버그 수정

- retry 데코레이터를 적용할 때 로컬 컨텍스트를 덮어쓰지 않도록 합니다.

## 8.4.1

### 버그 수정

- 릴리스 배포판에 tenacity.asyncio 패키지를 포함하도록 setuptools 구성을 수정합니다.

## 8.4.0

### 새 기능

- 재시도에 비동기 함수를 사용하는 기능을 추가했습니다. 이렇게 하면 이제 재시도 전략 조건자에 asyncio 코루틴을 사용할 수 있습니다.

- [Trio](https://trio.readthedocs.io)를 사용하는 경우, 이제 `@retry`가 자동으로 동작합니다. 더 이상 `sleep=trio.sleep`을 전달할 필요가 없습니다.

## 8.3.0

### 새 기능

- 새 중지 함수 stop_before_delay를 추가했습니다. 다음 대기 시간으로 인해 전체 지연이 지정된 지연을 초과하게 되면 실행을 중지합니다. 초과해서는 안 되는 재시도 시간의 상한이 있어서, 해당 타임아웃 후에 반환하는 것보다 그 전에 반환하는 것이 더 나은 사용 사례에 유용합니다.

### 버그 수정

- retry 데코레이터를 거쳐도 __defaults__와 __kwdefaults__를 보존합니다

### 기타 안내

- "test" extra를 추가합니다

- GitHub action 버전을 최신 상태로 유지하기 위해 매월(필요에 따라) PR을 제출하는 Dependabot 구성을 추가합니다.

## 8.2.3

### 업그레이드 안내

- Python 3.6에 대한 지원이 제거되었습니다.

### 버그 수정

- typeguard 3.x에서의 테스트 실패를 수정합니다

### 기타 안내

- 코드 조각이 제대로 렌더링되지 않아 문서 링크를 추가했습니다. index.rst에서 브랜치 이름을 main으로 변경했습니다

## 8.2.2

### 버그 수정

- wait 인자가 잘못 어노테이션되어 mypy 검사가 실패했습니다. 이제 typing.Union[wait_base, typing.Callable[[“RetryCallState”], typing.Union[float, int]]]로 어노테이션됩니다

### 기타 안내

- init.py의 __all__에 retry_if_exception_cause_type과 wait_exponential_jitter를 추가합니다

## 8.2.0

### 서문

reraise 키워드 인자의 사용법을 명확히 합니다

### 새 기능

- tenacity 루트 모듈에서 편의 심볼을 명시적으로 내보냅니다

- - `tenacity.stop.stop_after_delay`의 인자로 `datetime.timedelta` 인스턴스를 받습니다

### 버그 수정

- 결과를 사용할 수 있을 때 재시도 코드 블록이 있는 비동기 루프를 수정합니다.

- AsyncRetrying이 __iter__()를 잘못 구현하고 있어서, tenacity 재시도 메커니즘이 동작하기는 하지만 동기 방식으로 동작하고 예상대로 기다리지 않았습니다. 이 인터페이스는 제거되었으며, 대신 __aiter__()를 사용해야 합니다.

## 8.1.0

### 새 기능

- 발생한 예외의 원인 중 하나라도 특정 타입인지 재귀적으로 확인하는 retry_if_exception_cause_type이라는 새 retry_base 클래스를 추가합니다.

- 허용되는 대기 단위 타입으로 `datetime.timedelta`를 추가합니다.

- Google의 스토리지 재시도 가이드에 따라 wait.wait_exponential_jitter를 구현합니다. <https://cloud.google.com/storage/docs/retry-strategy> 를 참조하세요

### 버그 수정

- Sphinx가 정의되지 않은 클래스에 대해 오류를 내는 Sphinx 빌드 오류.

## 8.0.1

### 버그 수정

- after_log 로거 형식을 수정합니다: 함수 이름이 지연 시간 서식과 함께 사용되었습니다.

## 8.0.0

### 새 기능

- 발생한 예외가 주어진 예외와 일치하지 않으면 재시도할 수 있게 하는 `retry_if_not_exception_type()`을 추가합니다.

- 코드 대부분에 타입 어노테이션이 있습니다.

- Python 3.10 지원이 추가되었습니다.

- 더 쉬운 디버깅을 위해 `RetryCallState` 객체에 `__repr__` 메서드를 추가합니다.

### 업그레이드 안내

- BaseRetrying.call을 제거했습니다: 오랫동안 사용이 중단된 상태였으며 DeprecationWarning을 발생시켰습니다

- BaseRetrying.fn을 제거했습니다: 사용 중단된 것으로 표시되어 있었습니다

- API 변경: BaseRetrying.begin()은 BaseRetrying.fn을 설정하지 않으므로 더 이상 인자가 필요하지 않습니다

### 버그 수정

- 이슈 #288 수정: 비동기 함수의 __name__과 기타 어트리뷰트

- loguru와 같은 다른 로거와 로깅이 호환되도록 내부적으로 str.format을 사용하여 로그 서식을 지정합니다.

### 기타 안내

- 코드 서식에 black을 사용하고 black –check로 검증합니다. 코드 호환성: py26-py39.

- 최대 줄 길이를 120 심볼로 강제합니다

- 모든 공개 API를 포괄하도록 타입 어노테이션을 추가합니다.

- tenacity와 함께 테스트를 패키징하지 않습니다.

- 사용 중단된 Python 버전(2.7과 3.5)에 대한 지원을 중단합니다

- 릴리스가 Python 3 전용이라는 메타데이터와 일치하도록 PyPI에 게시된 wheel 태그를 수정했습니다.

## 6.3.0

### 기타 안내

- 이제 단위 테스트에서 모든 tenacity 사용 스타일의 테스트를 위해 `nap.sleep()`을 모킹할 수 있습니다

## 6.2.0

### 새 기능

- `before_sleep_log()` 전략에 `exc_info` 옵션을 추가합니다.

## 5.1.0

### 새 기능

- reno를 추가합니다(변경 이력 시스템)
