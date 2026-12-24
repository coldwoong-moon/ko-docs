<!-- 원문: https://tenacity.readthedocs.io/en/latest/api.html | Tenacity 9.2.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API 레퍼런스

## 재시도 주요 API

**tenacity.retry(*func: Callable[[P], R]*) → _RetryDecorated[P, R]**

**tenacity.retry(*, *sleep: Callable[[int | float], Awaitable[None]]*, *stop: StopBaseT = ...*, *wait: WaitBaseT = ...*, *retry: RetryBaseT | tasyncio.retry.RetryBaseT = ...*, *before: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Awaitable[None] | None] = ...*, *after: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Awaitable[None] | None] = ...*, *before_sleep: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Awaitable[None] | None] | None = ...*, *reraise: bool = ...*, *retry_error_cls: type[RetryError] = ...*, *retry_error_callback: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Any | Awaitable[Any]] | None = ...*, *enabled: bool = ...*) → _AsyncRetryDecorator**

**tenacity.retry(*sleep: Callable[[int | float], None] = sleep*, *stop: StopBaseT = stop_never*, *wait: WaitBaseT = wait_none()*, *retry: RetryBaseT | tasyncio.retry.RetryBaseT = retry_if_exception_type()*, *before: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Awaitable[None] | None] = before_nothing*, *after: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Awaitable[None] | None] = after_nothing*, *before_sleep: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Awaitable[None] | None] | None = None*, *reraise: bool = False*, *retry_error_cls: type[RetryError] = RetryError*, *retry_error_callback: Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], Any | Awaitable[Any]] | None = None*, *enabled: bool = True*) → Callable[[Callable[[P], R]], _RetryDecorated[P, R]]**
  함수를 새 Retrying 객체로 감쌉니다.

  **매개변수:**
    - **dargs** – Retrying 객체에 전달되는 위치 인자
    - **dkw** – Retrying 객체에 전달되는 키워드 인자

**class tenacity.Retrying(*sleep: ~typing.Callable[[int | float], None] = <function sleep>, stop: StopBaseT = <tenacity.stop._stop_never object>, wait: WaitBaseT = <tenacity.wait.wait_none object>, retry: RetryBaseT = <tenacity.retry.retry_if_exception_type object>, before: ~typing.Callable[[RetryCallState], None] = <function before_nothing>, after: ~typing.Callable[[RetryCallState], None] = <function after_nothing>, before_sleep: ~typing.Callable[[RetryCallState], None] | None = None, reraise: bool = False, retry_error_cls: type[~tenacity.RetryError] = <class 'tenacity.RetryError'>, retry_error_callback: ~typing.Callable[[RetryCallState], ~typing.Any] | None = None, name: str | None = None, enabled: bool = True*)**
  재시도 컨트롤러.

**class tenacity.AsyncRetrying(*sleep: ~typing.Callable[[int | float], ~typing.Awaitable[None] | None] = <function _portable_async_sleep>, stop: StopBaseT = <tenacity.stop._stop_never object>, wait: WaitBaseT = <tenacity.wait.wait_none object>, retry: SyncRetryBaseT | RetryBaseT = <tenacity.retry.retry_if_exception_type object>, before: ~typing.Callable[[RetryCallState], ~typing.Awaitable[None] | None] = <function before_nothing>, after: ~typing.Callable[[RetryCallState], ~typing.Awaitable[None] | None] = <function after_nothing>, before_sleep: ~typing.Callable[[RetryCallState], ~typing.Awaitable[None] | None] | None = None, reraise: bool = False, retry_error_cls: type[RetryError] = <class 'tenacity.RetryError'>, retry_error_callback: ~typing.Callable[[RetryCallState], ~typing.Any | ~typing.Awaitable[~typing.Any]] | None = None, name: str | None = None, enabled: bool = True*)**
  **wraps(*fn: Callable[[P], R]*) → _RetryDecorated[P, R]**
    재시도를 위해 함수를 감쌉니다.

    **매개변수:**
      **f** – 재시도를 위해 감쌀 함수.

**class tenacity.tornadoweb.TornadoRetrying(*sleep: typing.Callable[[float], Future[None]] = <function sleep>, kwargs: ~typing.Any*)**

**class tenacity.RetryCallState(*retry_object: BaseRetrying*, *fn: WrappedFn | None*, *args: Any*, *kwargs: Any*)**
  Retrying으로 감싼 단일 호출과 관련된 상태.

  **args**
    이 재시도 호출로 감싼 함수의 인자

  **attempt_number: int**
    현재 시도의 번호

  **fn**
    이 재시도 호출로 감싼 함수

  **get_fn_name() → str**
    재시도되는 함수의 이름을 가져옵니다.

    데코레이터로 사용될 때는 래핑된 함수의 정규화된 전체 이름을, 컨텍스트 매니저로 사용될 때는 재시도 객체에 전달된 `name`을, 둘 다 사용할 수 없으면 `"<unknown>"`을 반환합니다.

  **idle_for: float**
    재시도에서 대기하는 데 소요된 시간

  **kwargs**
    이 재시도 호출로 감싼 함수의 키워드 인자

  **next_action: RetryAction | None**
    재시도 관리자가 결정한 다음 동작

  **outcome: Future | None**
    함수가 생성한 마지막 결과(반환 결과 또는 예외)

  **outcome_timestamp: float | None**
    마지막 결과의 타임스탬프

  **retry_object**
    재시도 관리자 객체

  **start_time**
    재시도 호출 시작 타임스탬프

  **upcoming_sleep: float**
    재시도 관리자가 결정한 다음 대기 시간.

## After 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 after 키워드 인자로 사용할 수 있습니다.

**tenacity.after.after_log(*logger: LoggerProtocol*, *log_level: int*, *sec_format: str = '%.3g'*) → Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], None]**
  완료된 시도를 로거에 기록하는 호출 후 전략.

**tenacity.after.after_nothing(*retry_state: [RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")*) → None**
  아무것도 하지 않는 호출 후 전략.

## Before 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 before 키워드 인자로 사용할 수 있습니다.

**tenacity.before.before_log(*logger: LoggerProtocol*, *log_level: int*) → Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], None]**
  시도를 로거에 기록하는 호출 전 전략.

**tenacity.before.before_nothing(*retry_state: [RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")*) → None**
  아무것도 하지 않는 호출 전 전략.

## Before Sleep 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 before_sleep 키워드 인자로 사용할 수 있습니다.

**tenacity.before_sleep.before_sleep_log(*logger: LoggerProtocol*, *log_level: int*, *exc_info: bool = False*, *sec_format: str = '%.3g'*) → Callable[[[RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")], None]**
  시도를 로거에 기록하는 대기 전 전략.

**tenacity.before_sleep.before_sleep_nothing(*retry_state: [RetryCallState](#tenacity.RetryCallState "tenacity.RetryCallState")*) → None**
  아무것도 하지 않는 대기 전 전략.

## Nap 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 sleep 키워드 인자로 사용할 수 있습니다.

**tenacity.nap.sleep(*seconds: float*) → None**
  주어진 시간(초) 동안 실행을 지연시키는 대기 전략.

  이것은 기본 전략이며, 단위 테스트를 위해 모킹할 수 있습니다.

**class tenacity.nap.sleep_using_event(*event: threading.Event*)**
  이벤트가 설정되기를 기다리는 대기 전략.

## Retry 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 retry 키워드 인자로 사용할 수 있습니다.

**class tenacity.retry.retry_all(retries: RetryBaseT*)**
  모든 재시도 조건이 유효하면 재시도합니다.

**class tenacity.retry.retry_any(retries: RetryBaseT*)**
  재시도 조건 중 하나라도 유효하면 재시도합니다.

**class tenacity.retry.retry_base**
  재시도 전략의 추상 기본 클래스.

**class tenacity.retry.retry_if_exception(*predicate: Callable[[BaseException], bool]*)**
  예외가 조건자(predicate)를 만족하면 재시도하는 재시도 전략.

**class tenacity.retry.retry_if_exception_cause_type(*exception_types: type[BaseException] | tuple[type[BaseException], ...] = <class 'Exception'>*)**
  발생한 예외의 원인 중 하나라도 하나 이상의 지정된 타입에 해당하면 재시도합니다.

  예외 원인의 타입 검사는 재귀적으로 수행됩니다(체인에서 `__cause__`가 없는 예외를 찾거나 순환이 감지될 때까지).

**class tenacity.retry.retry_if_exception_message(*message: str | None = None*, *match: str | Pattern[str] | None = None*)**
  예외 메시지가 같거나 일치하면 재시도합니다.

**class tenacity.retry.retry_if_exception_type(*exception_types: type[BaseException] | tuple[type[BaseException], ...] = <class 'Exception'>*)**
  하나 이상의 지정된 타입의 예외가 발생하면 재시도합니다.

**class tenacity.retry.retry_if_not_exception_message(*message: str | None = None*, *match: str | Pattern[str] | None = None*)**
  예외 메시지가 같거나 일치할 때까지 재시도합니다.

**class tenacity.retry.retry_if_not_exception_type(*exception_types: type[BaseException] | tuple[type[BaseException], ...] = <class 'Exception'>*)**
  하나 이상의 지정된 타입의 예외가 발생한 경우를 제외하고 재시도합니다.

**class tenacity.retry.retry_if_not_result(*predicate: Callable[[Any], bool]*)**
  결과가 조건자를 만족하지 않으면 재시도합니다.

**class tenacity.retry.retry_if_result(*predicate: Callable[[Any], bool]*)**
  결과가 조건자를 만족하면 재시도합니다.

**class tenacity.retry.retry_unless_exception_type(*exception_types: type[BaseException] | tuple[type[BaseException], ...] = <class 'Exception'>*)**
  하나 이상의 지정된 타입의 예외가 발생할 때까지 재시도합니다.

## Stop 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 stop 키워드 인자로 사용할 수 있습니다.

**class tenacity.stop.stop_after_attempt(*max_attempt_number: int*)**
  이전 시도 >= max_attempt이면 중지합니다.

**class tenacity.stop.stop_after_delay(*max_delay: int | float | timedelta*)**
  첫 번째 시도부터의 시간 >= 제한이면 중지합니다.

  참고: max_delay는 초과될 수 있으므로, wait와 함께 사용하면 max_delay를 초과하기 전 마지막 대기 시간의 일부만큼 실제 총 지연 시간이 max_delay보다 길어집니다.

  대기에 더 엄격한 타이밍이 필요하다면, 대신 stop_before_delay를 고려하세요.

**class tenacity.stop.stop_all(stops: [stop_base](#tenacity.stop.stop_base "tenacity.stop.stop_base")*)**
  모든 중지 조건이 유효하면 중지합니다.

**class tenacity.stop.stop_any(stops: [stop_base](#tenacity.stop.stop_base "tenacity.stop.stop_base")*)**
  중지 조건 중 하나라도 유효하면 중지합니다.

**class tenacity.stop.stop_base**
  중지 전략의 추상 기본 클래스.

**class tenacity.stop.stop_before_delay(*max_delay: int | float | timedelta*)**
  첫 번째 시도부터의 시간 >= 제한이 된 후에 다음 시도가 이루어지게 될 경우, 그 직전에 중지합니다.

  wait_random_exponential과 같은 wait 함수를 사용하지만 max_delay를 초과하지 않도록 해야 할 때 가장 유용합니다.

**class tenacity.stop.stop_when_event_set(*event: threading.Event*)**
  주어진 이벤트가 설정되면 중지합니다.

## Wait 함수

이 함수들은 [`tenacity.retry()`](#module-tenacity.retry "tenacity.retry")의 wait 키워드 인자로 사용할 수 있습니다.

**class tenacity.wait.wait_base**
  대기 전략의 추상 기본 클래스.

**class tenacity.wait.wait_chain(strategies: [wait_base](#tenacity.wait.wait_base "tenacity.wait.wait_base")*)**
  둘 이상의 대기 전략을 연결합니다.

  모든 전략이 소진되면, 그 이후에는 맨 마지막 전략이 사용됩니다.

  예를 들면 다음과 같습니다:

  ```python
  @retry(wait=wait_chain(*[wait_fixed(1) for i in range(3)] +
                         [wait_fixed(2) for j in range(5)] +
                         [wait_fixed(5) for k in range(4)]))
  def wait_chained():
      print("Wait 1s for 3 attempts, 2s for 5 attempts and 5s "
            "thereafter.")
  ```

**class tenacity.wait.wait_combine(strategies: WaitBaseT*)**
  여러 대기 전략을 결합합니다.

**class tenacity.wait.wait_exception(*predicate: Callable[[BaseException], float]*)**
  조건자가 반환한 시간만큼 기다리는 대기 전략.

  조건자에는 예외 객체가 전달됩니다. 사용자는 예외에 따라 재시도 전에 얼마나 기다릴지 결정할 수 있습니다.

  예를 들면 다음과 같습니다:

  ```python
  def http_error(exception: BaseException) -> float:
      if (
          isinstance(exception, requests.HTTPError)
          and exception.response.status_code == requests.codes.too_many_requests
      ):
          return float(exception.response.headers.get("Retry-After", "1"))
      return 60.0

  @retry(
      stop=stop_after_attempt(3),
      wait=wait_exception(http_error),
  )
  def http_get_request(url: str) -> None:
      response = requests.get(url)
      response.raise_for_status()
  ```

**class tenacity.wait.wait_exponential(*multiplier: float = 1*, *max: int | float | timedelta = 4.611686018427388e+18*, *exp_base: float = 2*, *min: int | float | timedelta = 0*)**
  지수 백오프를 적용하는 대기 전략.

  사용자 정의 승수를 허용하며, 상한과 하한을 특정 최댓값과 최솟값으로 제한할 수 있습니다.

  간격은 고정되어 있으므로(즉, 지터가 없습니다), 이 전략은 필요한 리소스를 알 수 없는 기간 동안 사용할 수 없을 때 재시도와 지연 시간의 균형을 맞추는 데 적합하지만, 공유 리소스에 대한 여러 프로세스 간의 경합을 해결하는 데는 적합하지 *않습니다*. 후자의 경우에는 wait_random_exponential을 사용하세요.

**class tenacity.wait.wait_exponential_jitter(*initial: float = 1*, *max: int | float | timedelta = 4.611686018427388e+18*, *exp_base: float = 2*, *jitter: int | float | timedelta = 1*, *min: int | float | timedelta = 0*, *multiplier: float = 1*)**
  지수 백오프와 지터를 적용하는 대기 전략.

  사용자 정의 승수, 최대 대기 시간, 지터, 최솟값을 허용합니다.

  이것은 여기에 설명된 전략을 구현합니다: <https://cloud.google.com/storage/docs/retry-strategy>

  대기 시간은 max(min, min(multiplier * 2**n + random.uniform(0, jitter), maximum))이며, 여기서 n은 재시도 횟수입니다.

**class tenacity.wait.wait_fixed(*wait: int | float | timedelta*)**
  각 재시도 사이에 고정된 시간만큼 기다리는 대기 전략.

**class tenacity.wait.wait_incrementing(*start: int | float | timedelta = 0*, *increment: int | float | timedelta = 100*, *max: int | float | timedelta = 4.611686018427388e+18*)**
  각 시도 후에 점점 늘어나는 시간만큼 기다립니다.

  시작 값에서 시작하여 시도마다 특정 값만큼 증가합니다(그리고 상한을 특정 최댓값으로 제한합니다).

**class tenacity.wait.wait_none**
  재시도 전에 전혀 기다리지 않는 대기 전략.

**class tenacity.wait.wait_random(*min: int | float | timedelta = 0*, *max: int | float | timedelta = 1*)**
  min/max 사이의 임의의 시간만큼 기다리는 대기 전략.

**class tenacity.wait.wait_random_exponential(*multiplier: float = 1*, *max: int | float | timedelta = 4.611686018427388e+18*, *exp_base: float = 2*, *min: int | float | timedelta = 0*)**
  지수적으로 넓어지는 구간을 사용하는 임의 대기.

  분산 시스템의 공유 리소스에 대해 조율되지 않은 여러 프로세스 간의 경합을 중재하는 데 사용되는 지수 백오프 전략입니다. 이는 예를 들어 이더넷 네트워킹에서 말하는 “지수 백오프”의 의미이며, 다음 블로그 게시물에 설명된 “Full Jitter” 알고리즘에 해당합니다:

  <https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/>

  각 재시도는 기하급수적으로 확장되는 간격 내의 임의의 시점에 발생합니다. 사용자 정의 승수를 허용하며, 임의 간격의 상한을 특정 최댓값으로 제한할 수 있습니다.

  예:

  ```python
  wait_random_exponential(multiplier=0.5,  # initial window 0.5s
                          max=60)          # max 60s timeout
  ```

  공유 리소스에 대한 경합을 해결하려는 것이 아니라, 사용할 수 없는 리소스가 다시 사용 가능해지기를 기다리는 경우에는, (고정 간격을 사용하는) wait_exponential 전략이 더 나을 수 있습니다.
