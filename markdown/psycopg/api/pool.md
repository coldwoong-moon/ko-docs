<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/pool.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `psycopg_pool`: 커넥션 풀 구현

커넥션 풀은 제한된 수의 PostgreSQL 연결을 만들고 유지하는 데 사용하는 객체입니다. 프로그램이 동작하는 연결을 얻는 데 필요한 시간을 줄이고, 임의로 많은 수의 동시 스레드나 태스크가 서버의 자원을 통제된 양만큼 사용할 수 있게 해 줍니다. 자세한 내용과 사용 패턴은 [커넥션 풀](../advanced/pool.md#connection-pools)를 참고하세요.

이 패키지는 몇 가지 커넥션 풀 클래스를 제공합니다.

- [`ConnectionPool`](#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool")은 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection") 객체를 제공하는 동기 커넥션 풀이며 멀티스레드 애플리케이션에서 사용할 수 있습니다.
- [`AsyncConnectionPool`](#psycopg_pool.AsyncConnectionPool "psycopg_pool.AsyncConnectionPool")은 `ConnectionPool`과 비슷한 인터페이스를 갖지만 블로킹 함수 대신 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 함수를 사용하며, [`AsyncConnection`](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection") 인스턴스를 제공합니다.
- [`NullConnectionPool`](#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool")은 `ConnectionPool`의 서브클래스로, 부모와 같은 인터페이스를 제공하지만 사용하지 않는 연결을 보관하지 않습니다. 관련 사용 사례에 대한 자세한 내용은 [널 커넥션 풀](../advanced/pool.md#null-pool)을 참고하세요.
- [`AsyncNullConnectionPool`](#psycopg_pool.AsyncNullConnectionPool "psycopg_pool.AsyncNullConnectionPool")은 `NullConnectionPool`과 동작이 같지만 `AsyncConnectionPool`과 같은 비동기 인터페이스를 갖습니다.

참고

`psycopg_pool` 패키지는 메인 [`psycopg`](module.md#module-psycopg "psycopg") 패키지와 별도로 배포됩니다. 사용하려면 `pip install "psycopg[pool]"`이나 `pip install psycopg_pool`을 실행하세요. [커넥션 풀 설치하기](../basic/install.md#pool-installation)을 참고하세요.

이 페이지에 표시된 버전 번호는 [`psycopg`](module.md#module-psycopg "psycopg")가 아니라 `psycopg_pool` 패키지를 가리킵니다.

## `ConnectionPool` 클래스

**class psycopg_pool.ConnectionPool**
  이 클래스는 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection")(또는 그 서브클래스) 인스턴스를 제공하는 커넥션 풀을 구현합니다. 생성자에는 여러 인수가 있지만 기본적인 것은 `conninfo`와 `min_size`뿐입니다. 다른 모든 인수에는 의미 있는 기본값이 있으며, 필요하다면 나중에 조정할 수 있을 것입니다.

  **매개변수:**
    - **conninfo** (`str` or `Callable[[], str]`) – 연결 문자열. 자세한 내용은 [`connect()`](connections.md#psycopg.Connection.connect "psycopg.Connection.connect")를 참고하세요. 콜러블이면 연결을 시도할 때마다 호출됩니다.
    - **connection_class** (`type`, default: [`Connection`](connections.md#psycopg.Connection "psycopg.Connection")) – 제공할 연결의 클래스. `Connection`의 서브클래스여야 합니다.
    - **kwargs** (`dict[str, Any]` or `Callable[[], dict[str, Any]]`) – `connect()`에 전달할 추가 인수. 풀 생성자의 *딕셔너리 인수 하나*이며, `connect()` 키워드 매개변수로 펼쳐진다는 점에 유의하세요. 콜러블이면 연결을 시도할 때마다 호출됩니다.
    - **min_size** (`int`, default: 4) – 풀이 보유할 최소 연결 수. 일부 연결을 잃으면(닫히거나 망가지면) 풀은 적극적으로 새 연결을 만들려고 하며, `min_size` 아래로 내려가지 않으려고 합니다.
    - **max_size** (`int`, default: `None`) – 풀이 보유할 최대 연결 수. `None`이거나 `min_size`와 같으면 풀은 커지거나 줄어들지 않습니다. `min_size`보다 크면, 동시에 요청된 연결이 `min_size`개를 넘을 때 풀이 커질 수 있고, 추가 연결이 `max_idle`초보다 오래 사용되지 않으면 다시 줄어듭니다.
    - **open** (`bool`, default: `True`) – `True`이면 초기화할 때 필요한 연결을 만들면서 풀을 엽니다. `False`이면 `open()`을 호출하거나 풀 컨텍스트에 진입할 때 풀을 엽니다. 자세한 내용은 [`open()`](#psycopg_pool.ConnectionPool.open "psycopg_pool.ConnectionPool.open") 메서드 문서를 참고하세요.
    - **configure** (`Callable[[Connection], None]`) – 연결이 만들어진 뒤 설정하는 콜백. 예를 들어 어댑터를 설정하는 데 유용합니다. 연결을 사용해 (데이터베이스를 검사하기 위한) 내부 쿼리를 실행한다면, 함수를 빠져나가기 전에 열린 트랜잭션을 반드시 닫으세요.
    - **check** (`Callable[[Connection], None]`) – 풀에서 얻은 연결이 올바르게 동작하는지 확인하는 콜백. [`getconn()`](#psycopg_pool.ConnectionPool.getconn "psycopg_pool.ConnectionPool.getconn")이나 [`connection()`](#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection")을 호출할 때마다 이 콜백이 호출됩니다. 콜백이 예외를 일으키지 않을 때만 연결이 클라이언트에 전달됩니다. 기본적으로 연결에 대해 아무 확인도 하지 않습니다. 간단히 확인하려면 풀의 정적 메서드 [`check_connection()`](#psycopg_pool.ConnectionPool.check_connection "psycopg_pool.ConnectionPool.check_connection")을 제공할 수 있습니다.
    - **close_returns** (`bool`, default: `False`) – `True`이면 연결에서 [`close()`](connections.md#psycopg.Connection.close "psycopg.Connection.close")를 호출해도 실제로 닫지 않고, [`putconn()`](#psycopg_pool.ConnectionPool.putconn "psycopg_pool.ConnectionPool.putconn")처럼 연결을 풀에 반환합니다. SQLAlchemy와 함께 Psycopg 풀을 사용하려는 경우에 사용하세요. [SQLAlchemy와 통합하기](../advanced/pool.md#pool-sqlalchemy)를 참고하세요.
    - **reset** (`Callable[[Connection], None]`) – 연결이 풀에 반환된 뒤 초기화하는 콜백. 연결은 “idle” 상태(트랜잭션 없음)로 `reset()` 함수에 전달되는 것이 보장됩니다. `reset()` 함수를 빠져나갈 때 연결은 *idle* 상태여야 하며, 그렇지 않으면 폐기됩니다.
    - **name** (`str`) – 풀에 붙일 선택적인 이름. 예를 들어 둘 이상의 풀을 사용할 때 로그에서 풀을 식별하는 데 유용합니다. 지정하지 않으면 `pool-1`, `pool-2` 같은 순차적인 이름을 고릅니다.
    - **timeout** (`float`, default: 30 seconds) – 클라이언트가 ([`connection()`](#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection")이나 [`getconn()`](#psycopg_pool.ConnectionPool.getconn "psycopg_pool.ConnectionPool.getconn")을 사용해) 풀에서 연결을 받기 위해 기다릴 수 있는 기본 최대 시간(초). 이 메서드들에서 `timeout` 기본값을 재정의할 수 있다는 점에 유의하세요.
    - **max_waiting** (`int`, default: 0) – 풀의 큐에 넣을 수 있는 최대 요청 수. 이를 넘으면 새 요청은 [`TooManyRequests`](#psycopg_pool.TooManyRequests "psycopg_pool.TooManyRequests")를 발생시키며 실패합니다. 0은 큐에 제한이 없다는 뜻입니다.
    - **max_lifetime** (`float`, default: 1 hour) – 풀에 있는 연결의 최대 수명(초). 더 오래 사용된 연결은 닫히고 새 연결로 교체됩니다. 대량으로 제거되는 일을 피하기 위해 이 값은 최대 5%까지 무작위로 줄어듭니다.
    - **max_idle** (`float`, default: 10 minutes) – 연결이 닫히고 풀이 줄어들기 전까지, 연결이 풀에서 사용되지 않은 채로 있을 수 있는 최대 시간(초). `max_size` 때문에 풀이 커진 경우, `min_size`를 초과하는 연결에만 일어납니다.
    - **reconnect_timeout** (`float`, default: 5 minutes) – 풀이 연결을 만들려고 시도하는 최대 시간(초). 연결 시도가 실패하면 풀은 지수 백오프와, 시도가 한꺼번에 몰리는 일을 피하기 위한 약간의 무작위 요소를 사용해 몇 차례 다시 연결을 시도합니다. 반복된 시도가 실패하면 `reconnect_timeout`초 뒤에 연결 시도를 중단하고 `reconnect_failed()` 콜백을 호출합니다.
    - **reconnect_failed** (`Callable[[ConnectionPool], None]`) – 새 연결을 만들려는 시도가 `reconnect_timeout`초를 넘게 실패하면 호출되는 콜백. 예를 들어 사용자는 (`sys.exit()`를 실행해) 프로그램을 종료하기로 결정할 수 있습니다. 기본적으로는 아무것도 하지 않고, (연결 수가 `min_size` 아래로 떨어졌다면) 새로운 연결 시도를 다시 시작합니다.
    - **num_workers** (`int`, default: 3) – 풀의 상태를 유지하는 데 사용하는 백그라운드 워커 스레드의 수. 백그라운드 워커는 예를 들어 새 연결을 만들고, 풀에 반환된 연결을 정리하는 데 사용됩니다.

  버전 3.1에서 변경: 생성자에 `open` 매개변수를 추가했습니다.

  버전 3.2에서 변경: 생성자에 `check` 매개변수를 추가했습니다.

  버전 3.2에서 변경: 클래스가 제네릭이 되었으며, `connection_class`가 타입 변수를 제공합니다. [제네릭 풀 타입](../advanced/typing.md#pool-generic)을 참고하세요.

  버전 3.3에서 변경: 생성자에 `close_returns` 매개변수를 추가했습니다.

  버전 3.3에서 변경: `conninfo`와 `kwargs`가 콜러블일 수 있습니다.

  경고

  현재 `open` 매개변수의 기본값은 `True`입니다. 향후 버전에서 기본값이 `False`로 바뀔 예정입니다.

  풀을 컨텍스트 관리자로 사용하지 않더라도 생성할 때 열리기를 기대한다면 `open=True` 매개변수를 명시적으로 지정해야 합니다.

  psycopg_pool 3.2부터, 생성자에서 암시적으로 열리는 것을 기대하며 풀을 사용하는데 `open`이 지정되어 있지 않으면 경고가 발생합니다.

  **connection(*timeout: float | None = None*) → Iterator[CT]**
    풀에서 연결을 얻는 컨텍스트 관리자.

    사용할 수 있으면 연결을 즉시 반환하고, 그렇지 않으면 최대 *timeout* 또는 `self.timeout`초까지 기다린 뒤 제때 연결을 사용할 수 없으면 [`PoolTimeout`](#psycopg_pool.PoolTimeout "psycopg_pool.PoolTimeout")을 발생시킵니다.

    컨텍스트를 빠져나올 때 연결을 풀에 반환합니다. 일반적인 [연결 컨텍스트 동작](../basic/usage.md#with-connection)(성공/오류 시 트랜잭션 커밋/롤백)을 적용합니다. 연결이 더 이상 동작하는 상태가 아니면 새 연결로 교체합니다.

    ```python
    with my_pool.connection() as conn:
        conn.execute(...)

    # the connection is now back in the pool
    ```

    버전 3.2에서 변경: 반환되는 연결에는 `connection_class`에 정의된 대로 어노테이션이 붙습니다. [제네릭 풀 타입](../advanced/typing.md#pool-generic)을 참고하세요.

  **open(*wait: bool = False*, *timeout: float = 30.0*)**
    연결을 시작하고 클라이언트를 받아 풀을 엽니다.

    *wait*가 `False`이면 즉시 반환하고, [`min_size`](#psycopg_pool.ConnectionPool.min_size "psycopg_pool.ConnectionPool.min_size") > 0이면 백그라운드 워커가 풀을 채우게 합니다. 그렇지 않으면 요청한 수의 연결이 준비될 때까지 최대 *timeout*초 동안 기다립니다(자세한 내용은 [`wait()`](#psycopg_pool.ConnectionPool.wait "psycopg_pool.ConnectionPool.wait") 참고).

    이미 열려 있는 풀에서(메서드가 이미 호출되었거나, 풀 컨텍스트에 진입했거나, 풀이 *open* = `True`로 초기화되었기 때문에) `open()`을 다시 호출해도 안전합니다. 하지만 현재 닫힌 풀은 다시 열 수 없습니다.

    버전 3.1에 추가.

  **close(*timeout: float = 5.0*)**
    풀을 닫고 새 클라이언트가 사용할 수 없게 합니다.

    기다리는 클라이언트와 이후의 클라이언트는 모두 [`PoolClosed`](#psycopg_pool.PoolClosed "psycopg_pool.PoolClosed") 예외와 함께 연결을 얻는 데 실패합니다. 현재 사용 중인 연결은 풀에 반환될 때까지 닫히지 않습니다.

    *timeout*이 양수이면 스레드가 작업을 끝낼 때까지 그만큼의 초 동안 기다립니다. 타임아웃이 지나도 풀은 닫히지만, 종료할 때 경고가 발생할 수 있습니다.

  참고

  풀을 컨텍스트 관리자로 사용할 수도 있습니다. 이 경우 블록에 진입할 때 (필요하면) 열리고 빠져나올 때 닫힙니다.

  ```python
  with ConnectionPool(...) as pool:
      # code using the pool
  ```

  **closed: bool**
    풀이 닫혀 있으면 `True`.

  **wait(*timeout: float = 30.0*)**
    생성된 뒤 풀이 ([`min_size`](#psycopg_pool.ConnectionPool.min_size "psycopg_pool.ConnectionPool.min_size")개의 연결로) 가득 찰 때까지 기다립니다.

    *timeout*초 안에 준비되지 않으면 풀을 닫고 [`PoolTimeout`](#psycopg_pool.PoolTimeout "psycopg_pool.PoolTimeout")을 발생시킵니다.

    이 메서드를 반드시 호출해야 하는 것은 아닙니다. 풀을 만든 직후에 바로 사용해 볼 수 있습니다. 첫 번째 클라이언트는 연결이 준비되는 즉시 제공받습니다. 환경이 올바르게 설정되지 않았을 때 프로그램이 어떻게든 버티려고 하기보다 종료되는 편을 선호한다면 이 메서드를 사용할 수 있습니다.

  **name: str**
    생성할 때 설정한 풀의 이름. 설정하지 않았다면 자동으로 생성됩니다.

  **min_size: int**

  **max_size: int**
    풀의 현재 최소 크기와 최대 크기. 런타임에 변경하려면 [`resize()`](#psycopg_pool.ConnectionPool.resize "psycopg_pool.ConnectionPool.resize")를 사용하세요.

  **resize(*min_size: int*, *max_size: int | None = None*)**
    런타임에 풀의 크기를 변경합니다.

  **check()**
    현재 풀에 있는 연결의 상태를 확인합니다.

    각 연결을 테스트합니다. 동작하면 풀에 반환하고, 그렇지 않으면 폐기하고 새 연결을 만듭니다.

  **static check_connection(*conn: CT*)**
    연결이 아직 동작하는지 확인하는 간단한 검사.

    연결이 아직 동작하면 조용히 반환하고, 그렇지 않으면 예외를 발생시킵니다.

    내부적으로 [`check()`](#psycopg_pool.ConnectionPool.check "psycopg_pool.ConnectionPool.check")가 사용하지만, 클라이언트도 사용할 수 있습니다. 예를 들어 풀을 만들 때 `check` 콜백으로 사용할 수 있습니다.

    버전 3.2에 추가.

  **drain()**
    풀에서 모든 연결을 제거하고 새 연결을 만듭니다.

    현재 풀 밖에 있는 연결은 풀에 반환될 때 닫히고 새 연결로 교체됩니다.

    이 메서드는 예를 들어 풀이 만들어진 뒤 어댑터 맵이 변경되었을 때처럼 연결을 강제로 다시 설정하는 데 유용합니다.

    버전 3.3에 추가.

  **get_stats() → dict[str, int]**
    풀 사용에 대한 현재 통계를 반환합니다.

  **pop_stats() → dict[str, int]**
    풀 사용에 대한 현재 통계를 반환합니다.

    호출한 뒤 모든 카운터는 0으로 초기화됩니다.

    반환되는 지표는 [풀 통계](../advanced/pool.md#pool-stats)를 참고하세요.

  필요하지 않을 수도 있는 기능

  **getconn(*timeout: float | None = None*) → CT**
    풀에서 연결을 얻습니다.

    되도록 [`connection()`](#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection")을 사용해야 합니다. 연결을 컨텍스트 관리자로 사용할 수 없는 경우에만 이 함수를 사용하세요.

    이 함수를 사용한 뒤에는 *반드시* 대응하는 [`putconn()`](#psycopg_pool.ConnectionPool.putconn "psycopg_pool.ConnectionPool.putconn")을 호출해야 합니다. 그러지 않으면 풀이 고갈됩니다. 고갈된 풀은 슬픈 풀입니다. 풀이 고갈되기를 바라지는 않을 것입니다.

  **putconn(*conn: CT*)**
    연결을 풀의 따뜻한 품으로 돌려보냅니다.

    이 함수는 [`getconn()`](#psycopg_pool.ConnectionPool.getconn "psycopg_pool.ConnectionPool.getconn")과 짝을 이루어서만 사용하세요. 훨씬 편한 [`connection()`](#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection") 컨텍스트 관리자를 사용한다면 필요하지 않습니다.

## 풀 예외

**class psycopg_pool.PoolTimeout**
  풀이 허용되는 시간 안에 연결을 제공하지 못했습니다.

  [`OperationalError`](errors.md#psycopg.OperationalError "psycopg.OperationalError")의 서브클래스

**class psycopg_pool.PoolClosed**
  닫힌 풀에서 연결을 얻으려고 했습니다.

  [`OperationalError`](errors.md#psycopg.OperationalError "psycopg.OperationalError")의 서브클래스

**class psycopg_pool.TooManyRequests**
  풀의 연결을 기다리는 큐에 요청이 너무 많습니다.

  [`OperationalError`](errors.md#psycopg.OperationalError "psycopg.OperationalError")의 서브클래스

## `AsyncConnectionPool` 클래스

`AsyncConnectionPool`은 [`ConnectionPool`](#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 클래스와 인터페이스가 매우 비슷하지만 블로킹 메서드가 `async` 코루틴으로 구현되어 있습니다. [`AsyncConnection`](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")의 인스턴스를 반환하며, `connection_class` 매개변수에 지정했다면 그 서브클래스의 인스턴스를 반환합니다.

여기에는 `ConnectionPool`과 시그니처가 다른 함수와 매개변수만 나열합니다.

**class psycopg_pool.AsyncConnectionPool**
  **매개변수:**
    - **conninfo** (`str` or `Callable[[], str]` or `async Callable[[], str]`) – 연결 문자열. 비동기 함수일 수도 있습니다.
    - **connection_class** (`type`, default: [`AsyncConnection`](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")) – 제공할 연결의 클래스. `AsyncConnection`의 서브클래스여야 합니다.
    - **kwargs** (`dict[str, Any]` or `Callable[[], dict[str, Any]]`
      or `async !Callable[[], dict[str, Any]]`) – `connect()`에 전달할 추가 인수. 비동기 함수일 수도 있습니다.
    - **check** (`async Callable[[Connection], None]`) – 풀에서 얻은 연결이 올바르게 동작하는지 확인하는 콜백.
    - **configure** (`async Callable[[AsyncConnection], None]`) – 연결이 만들어진 뒤 설정하는 콜백.
    - **reset** (`async Callable[[AsyncConnection], None]`) – 연결이 풀에 반환된 뒤 초기화하는 콜백.
    - **reconnect_failed** (`Callable[[AsyncConnectionPool], None]` or
      `async Callable[[AsyncConnectionPool], None]`) – 새 연결을 만들려는 시도가 `reconnect_timeout`초를 넘게 실패하면 호출되는 콜백.

  버전 3.2에서 변경: 생성자에 `check` 매개변수를 추가했습니다.

  버전 3.2에서 변경: `reconnect_failed` 매개변수가 `async`일 수 있습니다.

  버전 3.3에서 변경: 생성자에 `close_returns` 매개변수를 추가했습니다.

  버전 3.3에서 변경: `conninfo`와 `kwargs`가 (동기 또는 비동기) 콜러블일 수 있습니다.

  경고

  생성자에서 비동기 풀을 여는 것(초기화할 때 `open=True` 사용)은 향후 풀 버전에서 오류가 될 예정입니다. 현재는 `open=True`가 기본값이지만, 향후 버전에서 이 매개변수의 기본값이 `False`로 바뀔 것이라는 점에 유의하세요.

  향후 버전에서도 코드가 예상대로 동작하게 하려면 생성자에 `open=False`를 지정하고 명시적으로 `await pool.open()`을 사용하거나:

  ```python
  pool = AsyncConnectionPool(..., open=False)
  await pool.open()
  ```

  풀 컨텍스트 관리자를 사용하세요:

  ```python
  async with AsyncConnectionPool(..., open=False) as pool:
      ...
  ```

  psycopg_pool 3.2부터 생성자에서 비동기 풀을 열면 경고가 발생합니다.

  **connection(*timeout: float | None = None*) → AsyncIterator[ACT]**
    풀에서 연결을 얻는 컨텍스트 관리자.

    사용할 수 있으면 연결을 즉시 반환하고, 그렇지 않으면 최대 *timeout* 또는 `self.timeout`초까지 기다린 뒤 제때 연결을 사용할 수 없으면 [`PoolTimeout`](#psycopg_pool.PoolTimeout "psycopg_pool.PoolTimeout")을 발생시킵니다.

    컨텍스트를 빠져나올 때 연결을 풀에 반환합니다. 일반적인 [연결 컨텍스트 동작](../basic/usage.md#with-connection)(성공/오류 시 트랜잭션 커밋/롤백)을 적용합니다. 연결이 더 이상 동작하는 상태가 아니면 새 연결로 교체합니다.

    ```python
    async with my_pool.connection() as conn:
        await conn.execute(...)

    # the connection is now back in the pool
    ```

  **async open(*wait: bool = False*, *timeout: float = 30.0*)**
    연결을 시작하고 클라이언트를 받아 풀을 엽니다.

    *wait*가 `False`이면 즉시 반환하고, `min_size` > 0이면 백그라운드 워커가 풀을 채우게 합니다. 그렇지 않으면 요청한 수의 연결이 준비될 때까지 최대 *timeout*초 동안 기다립니다(자세한 내용은 [`wait()`](#psycopg_pool.AsyncConnectionPool.wait "psycopg_pool.AsyncConnectionPool.wait") 참고).

    이미 열려 있는 풀에서(메서드가 이미 호출되었거나, 풀 컨텍스트에 진입했거나, 풀이 *open* = `True`로 초기화되었기 때문에) `open()`을 다시 호출해도 안전합니다. 하지만 현재 닫힌 풀은 다시 열 수 없습니다.

  **async close(*timeout: float = 5.0*)**
    풀을 닫고 새 클라이언트가 사용할 수 없게 합니다.

    기다리는 클라이언트와 이후의 클라이언트는 모두 [`PoolClosed`](#psycopg_pool.PoolClosed "psycopg_pool.PoolClosed") 예외와 함께 연결을 얻는 데 실패합니다. 현재 사용 중인 연결은 풀에 반환될 때까지 닫히지 않습니다.

    *timeout*이 양수이면 스레드가 작업을 끝낼 때까지 그만큼의 초 동안 기다립니다. 타임아웃이 지나도 풀은 닫히지만, 종료할 때 경고가 발생할 수 있습니다.

  참고

  풀을 비동기 컨텍스트 관리자로 사용할 수도 있습니다. 이 경우 블록에 진입할 때 (필요하면) 열리고 빠져나올 때 닫힙니다.

  ```python
  async with AsyncConnectionPool(...) as pool:
      # code using the pool
  ```

  그 밖의 모든 생성자 매개변수는 `ConnectionPool`에서와 같습니다.

  **async wait(*timeout: float = 30.0*)**
    생성된 뒤 풀이 (`min_size`개의 연결로) 가득 찰 때까지 기다립니다.

    *timeout*초 안에 준비되지 않으면 풀을 닫고 [`PoolTimeout`](#psycopg_pool.PoolTimeout "psycopg_pool.PoolTimeout")을 발생시킵니다.

    이 메서드를 반드시 호출해야 하는 것은 아닙니다. 풀을 만든 직후에 바로 사용해 볼 수 있습니다. 첫 번째 클라이언트는 연결이 준비되는 즉시 제공받습니다. 환경이 올바르게 설정되지 않았을 때 프로그램이 어떻게든 버티려고 하기보다 종료되는 편을 선호한다면 이 메서드를 사용할 수 있습니다.

  **async resize(*min_size: int*, *max_size: int | None = None*)**
    런타임에 풀의 크기를 변경합니다.

  **async check()**
    현재 풀에 있는 연결의 상태를 확인합니다.

    각 연결을 테스트합니다. 동작하면 풀에 반환하고, 그렇지 않으면 폐기하고 새 연결을 만듭니다.

  **async static check_connection(*conn: ACT*)**
    연결이 아직 동작하는지 확인하는 간단한 검사.

    연결이 아직 동작하면 조용히 반환하고, 그렇지 않으면 예외를 발생시킵니다.

    내부적으로 [`check()`](#psycopg_pool.AsyncConnectionPool.check "psycopg_pool.AsyncConnectionPool.check")가 사용하지만, 클라이언트도 사용할 수 있습니다. 예를 들어 풀을 만들 때 `check` 콜백으로 사용할 수 있습니다.

    버전 3.2에 추가.

  **async getconn(*timeout: float | None = None*) → ACT**
    풀에서 연결을 얻습니다.

    되도록 [`connection()`](#psycopg_pool.AsyncConnectionPool.connection "psycopg_pool.AsyncConnectionPool.connection")을 사용해야 합니다. 연결을 컨텍스트 관리자로 사용할 수 없는 경우에만 이 함수를 사용하세요.

    이 함수를 사용한 뒤에는 *반드시* 대응하는 [`putconn()`](#psycopg_pool.AsyncConnectionPool.putconn "psycopg_pool.AsyncConnectionPool.putconn")을 호출해야 합니다. 그러지 않으면 풀이 고갈됩니다. 고갈된 풀은 슬픈 풀입니다. 풀이 고갈되기를 바라지는 않을 것입니다.

  **async putconn(*conn: ACT*)**
    연결을 풀의 따뜻한 품으로 돌려보냅니다.

    이 함수는 [`getconn()`](#psycopg_pool.AsyncConnectionPool.getconn "psycopg_pool.AsyncConnectionPool.getconn")과 짝을 이루어서만 사용하세요. 훨씬 편한 [`connection()`](#psycopg_pool.AsyncConnectionPool.connection "psycopg_pool.AsyncConnectionPool.connection") 컨텍스트 관리자를 사용한다면 필요하지 않습니다.

## 널 커넥션 풀

버전 3.1에 추가.

[`NullConnectionPool`](#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool")은 연결을 미리 만들지 않고 사용하지 않는 연결을 보관하지 않는 [`ConnectionPool`](#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 서브클래스입니다. 자세한 내용은 [널 커넥션 풀](../advanced/pool.md#null-pool)을 참고하세요.

이 객체의 인터페이스는 부모 클래스와 완전히 호환됩니다. 동작은 비슷하지만 다음과 같은 차이가 있습니다.

**class psycopg_pool.NullConnectionPool**
  그 밖의 모든 생성자 매개변수는 [`ConnectionPool`](#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool")에서와 같습니다.

  **매개변수:**
    - **min_size** (`int`, default: 0) – 항상 0이며 변경할 수 없습니다.
    - **max_size** (`int`, default: None) – None이나 0이면 최대 개수 없이 요청마다 새 연결을 만듭니다. 0보다 크면 `max_size`개를 초과하는 연결을 만들지 않고 기다리는 클라이언트를 큐에 넣습니다.
    - **reset** (`Callable[[Connection], None]`) – 큐에 기다리는 클라이언트가 있을 때, 이미 열린 연결을 제공하기 전에만 호출됩니다. 기다리는 클라이언트가 없으면 연결은 그냥 닫히고 폐기됩니다.
    - **max_idle** – 널 풀은 유휴 연결을 남겨 두지 않으므로 무시됩니다.
    - **reconnect_failed** – 백그라운드에서 수행된 연결 시도에 대해서만 호출됩니다. 대신 연결 실패가 요청한 클라이언트에 발생하는 경우에는 호출되지 않으며, 그런 경우에는 `reconnect_timeout`도 적용되지 않습니다.

  **wait(*timeout: float = 30.0*)**
    테스트용 연결을 만듭니다.

    이 함수를 호출하면 데이터베이스에 대한 연결이 예상대로 동작하는지 확인합니다. 하지만 연결은 풀에 저장되지 않습니다.

    *timeout*초 안에 준비되지 않으면 풀을 닫고 [`PoolTimeout`](#psycopg_pool.PoolTimeout "psycopg_pool.PoolTimeout")을 발생시킵니다.

  **resize(*min_size: int*, *max_size: int | None = None*)**
    런타임에 풀의 크기를 변경합니다.

    *max_size*만 변경할 수 있습니다. *min_size*는 0으로 유지되어야 합니다.

  **check()**
    풀에 보관 중인 연결이 없으므로 아무 작업도 하지 않습니다.

마찬가지로 [`AsyncNullConnectionPool`](#psycopg_pool.AsyncNullConnectionPool "psycopg_pool.AsyncNullConnectionPool")은 [`NullConnectionPool`](#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool")과 동작이 같은 [`AsyncConnectionPool`](#psycopg_pool.AsyncConnectionPool "psycopg_pool.AsyncConnectionPool") 서브클래스입니다.

**class psycopg_pool.AsyncNullConnectionPool**
  인터페이스는 부모 클래스 [`AsyncConnectionPool`](#psycopg_pool.AsyncConnectionPool "psycopg_pool.AsyncConnectionPool")과 같습니다. 동작은 [`NullConnectionPool`](#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool")에서 설명한 것과 같은 방식으로 다릅니다.
