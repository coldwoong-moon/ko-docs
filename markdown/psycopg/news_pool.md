<!-- 원문: https://www.psycopg.org/psycopg3/docs/news_pool.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `psycopg_pool` 릴리스 노트

## 향후 릴리스

### psycopg_pool 3.3.5 (미출시)

- 다른 스레드나 태스크가 동시에 풀을 닫을 때 [`getconn()`](api/pool.md#psycopg_pool.ConnectionPool.getconn "psycopg_pool.ConnectionPool.getconn")이 즉시 [`PoolClosed`](api/pool.md#psycopg_pool.PoolClosed "psycopg_pool.PoolClosed") 예외를 발생시키지 않고 타임아웃까지 기다리던 문제 수정(ticket [#1095](https://github.com/psycopg/psycopg/issues/1095)에서 비롯됨).

## 현재 릴리스

### psycopg_pool 3.3.4

- [`NullConnectionPool`](api/pool.md#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool")에서 `reconnect_failed` 콜백을 호출. 이전에는 콜백을 받기만 하고 호출하지는 않았습니다(ticket [#1424](https://github.com/psycopg/psycopg/issues/1424)).
- [`wait()`](api/pool.md#psycopg_pool.NullConnectionPool.wait "psycopg_pool.NullConnectionPool.wait")가 실패한 뒤 [`NullConnectionPool`](api/pool.md#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool")의 연결 수가 음수가 되던 문제 수정.
- [`check()`](api/pool.md#psycopg_pool.ConnectionPool.check "psycopg_pool.ConnectionPool.check")를 호출할 때 풀을 늘리지 않음(ticket [#1434](https://github.com/psycopg/psycopg/issues/1434)).
- 타임아웃되거나 취소된 클라이언트를 즉시 대기 큐에서 제거. 이러한 클라이언트는 잘못된 [`TooManyRequests`](api/pool.md#psycopg_pool.TooManyRequests "psycopg_pool.TooManyRequests") 오류를 일으킬 수 있었습니다(ticket [#1452](https://github.com/psycopg/psycopg/issues/1452)).
- [`check()`](api/pool.md#psycopg_pool.ConnectionPool.check "psycopg_pool.ConnectionPool.check")에서 취소를 삼키지 않고, 이 작업이 중단되더라도 연결을 잃지 않음(ticket [#1466](https://github.com/psycopg/psycopg/issues/1466)).
- 일반 풀과 null 풀 모두에서 취소나 중단 이후 [`wait()`](api/pool.md#psycopg_pool.ConnectionPool.wait "psycopg_pool.ConnectionPool.wait")를 다시 호출할 수 있도록 허용(ticket [#1475](https://github.com/psycopg/psycopg/issues/1475)).
- [`resize()`](api/pool.md#psycopg_pool.ConnectionPool.resize "psycopg_pool.ConnectionPool.resize")로 `min_size`를 늘릴 때 필요한 것보다 많은 연결을 만들지 않음(ticket [#1488](https://github.com/psycopg/psycopg/issues/1488)).
- 풀 작업자가 받은 취소를 삼키지 않음. 이전에는 `asyncio.run()`이 작업자를 영원히 기다리게 되었습니다(ticket [#1502](https://github.com/psycopg/psycopg/issues/1502)).
- 멀티스레드 프로그램, 특히 free-threaded Python에서 풀 통계의 갱신이 손실되던 문제 수정(ticket [#1512](https://github.com/psycopg/psycopg/issues/1512)).
- 트랜잭션 중인 연결을 풀에 반환하는 태스크의 취소를 삼키지 않음(ticket [#1533](https://github.com/psycopg/psycopg/issues/1533)).
- [`resize()`](api/pool.md#psycopg_pool.ConnectionPool.resize "psycopg_pool.ConnectionPool.resize")로 줄인 `max_size`를 초과하여 풀에 반환되는 연결을 닫음. 이전에는 풀이 바쁘면 `max_size`를 초과한 상태로 무기한 남아 있을 수 있었습니다(ticket [#1542](https://github.com/psycopg/psycopg/issues/1542)).

### psycopg_pool 3.3.3

- 실행할 태스크가 없는 상태로 24시간이 지나면 동기 풀 작업자가 종료되던 문제 수정(ticket [#1419](https://github.com/psycopg/psycopg/issues/1419)).

### psycopg_pool 3.3.2

- 연결 검사에서 발생한 취소와 기타 기본 예외를 전파(ticket [#1401](https://github.com/psycopg/psycopg/issues/1401)).

### psycopg_pool 3.3.1

- 연결 시 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")를 잡는 과정에 남아 있던 경쟁 조건 수정(ticket [#1275](https://github.com/psycopg/psycopg/issues/1275)).
- 동기 [`open()`](api/pool.md#psycopg_pool.ConnectionPool.open "psycopg_pool.ConnectionPool.open")을 스레드 안전하게 만드는 락을 생성할 때의 경쟁 조건 수정(ticket [#1300](https://github.com/psycopg/psycopg/issues/1300)).

## psycopg_pool 3.3.0

- [`drain()`](api/pool.md#psycopg_pool.ConnectionPool.drain "psycopg_pool.ConnectionPool.drain") 메서드 추가(ticket [#1215](https://github.com/psycopg/psycopg/issues/1215)).
- 연결 매개변수를 갱신할 수 있도록 [`ConnectionPool`](api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool")의 `conninfo`와 `kwargs` 매개변수에 콜러블을 허용(ticket [#851](https://github.com/psycopg/psycopg/issues/851)).
- [SQLAlchemy와의 통합](advanced/pool.md#pool-sqlalchemy)을 위한 `close_returns` [`ConnectionPool`](api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 매개변수 추가(ticket [#1046](https://github.com/psycopg/psycopg/issues/1046)).

### psycopg_pool 3.2.8

- 검사, 롤백 또는 기타 이벤트에서 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")가 발생해도 연결을 잃지 않음(tickets [#1123](https://github.com/psycopg/psycopg/issues/1123), [#1208](https://github.com/psycopg/psycopg/issues/1208)).

### psycopg_pool 3.2.7

- 닫을 때 반환되도록 수정된 연결에서 발생하던 무한 루프 수정(ticket [#1124](https://github.com/psycopg/psycopg/issues/1124)).
- 연결 닫기가 실패하여 재시도할 때 너무 많은 연결을 요청하던 문제 수정(ticket [#1176](https://github.com/psycopg/psycopg/issues/1176)).

### psycopg_pool 3.2.6

- 검사에 실패한 연결의 트랜잭션 상태를 재설정(ticket [#1014](https://github.com/psycopg/psycopg/issues/1014)).

### psycopg_pool 3.2.5

- 풀 축소 시 잘못된 경고가 로깅되던 문제 수정(ticket [#1001](https://github.com/psycopg/psycopg/issues/1001)).

### psycopg_pool 3.2.4

- `__del__` 중에 스레드가 멈추지 않으면 출력되는 경고에 힌트 추가. Python 3.13에서 인터프리터 종료 중에 이런 일이 발생한다고 보고되었습니다(ticket [#954](https://github.com/psycopg/psycopg/issues/954) 참조).

### psycopg_pool 3.2.3

- Python 3.13과의 호환성을 선언하는 메타데이터 추가.

### psycopg_pool 3.2.2

- 생성자에서 비동기 풀을 열면 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)") 대신 [`RuntimeWarning`](../python/builtins/exceptions.md#RuntimeWarning "(in Python v3.15)")을 발생시킴.
- 풀을 닫은 뒤 연결이 풀에 남아 있을 수 있던 문제 수정(ticket [#784](https://github.com/psycopg/psycopg/issues/784)).
- 연결을 검사할 때 `SELECT 1` 대신 빈 쿼리를 사용(ticket [#790](https://github.com/psycopg/psycopg/issues/790)).

### psycopg_pool 3.2.1

- `check`가 실패할 때 [`connection()`](api/pool.md#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection")의 `timeout` 매개변수를 준수. 또한 검사의 바쁜 루프를 피하고, 지수 백오프를 사용해 검사 시도 사이에 간격을 둠(ticket [#709](https://github.com/psycopg/psycopg/issues/709)).
- 컨텍스트 관리자와 자기 자신을 반환하는 다른 메서드의 반환 값 어노테이션으로 더 정확한 `typing.Self`를 사용(ticket [#708](https://github.com/psycopg/psycopg/issues/708) 참조).

## psycopg_pool 3.2.0

- [`AsyncConnectionPool`](api/pool.md#psycopg_pool.AsyncConnectionPool "psycopg_pool.AsyncConnectionPool")에서 비동기 `reconnect_failed` 콜백 지원 추가(ticket [#520](https://github.com/psycopg/psycopg/issues/520)).
- 풀 생성자에 `check` 매개변수를 추가하고 [`check_connection()`](api/pool.md#psycopg_pool.ConnectionPool.check_connection "psycopg_pool.ConnectionPool.check_connection") 메서드를 추가(ticket [#656](https://github.com/psycopg/psycopg/issues/656)).
- 연결 풀 클래스를 연결 타입에 대해 제네릭으로 만듦(ticket [#559](https://github.com/psycopg/psycopg/issues/559)).
- 동기 풀이 암시적인 `open=True`에 의존하고 풀 컨텍스트를 사용하지 않으면 경고를 발생시킴. 향후 기본값은 `False`가 됩니다(ticket [#659](https://github.com/psycopg/psycopg/issues/659)).
- 생성자에서 비동기 풀을 열면 경고를 발생시킴. 향후 오류가 됩니다(ticket [#659](https://github.com/psycopg/psycopg/issues/659)).

### psycopg_pool 3.1.9

- `NullConnectionPool.__enter__()`의 반환 타입 어노테이션 수정(ticket [#540](https://github.com/psycopg/psycopg/issues/540)).

### psycopg_pool 3.1.8

- [`check()`](api/pool.md#psycopg_pool.ConnectionPool.check "psycopg_pool.ConnectionPool.check")에서 연결의 `max_lifetime`을 강제 적용(ticket [#482](https://github.com/psycopg/psycopg/issues/482)).

### psycopg_pool 3.1.7

- 비동기 풀 큐에서 기다리는 동안 취소된 태스크의 처리 수정(ticket [#503](https://github.com/psycopg/psycopg/issues/503)).

### psycopg_pool 3.1.6

- `**kwargs`를 사용하는 대신 풀 생성자에 모든 매개변수를 선언(ticket [#493](https://github.com/psycopg/psycopg/issues/493)).

### psycopg_pool 3.1.5

- `ConnectionPool.check()`가 빈 풀을 다시 채우도록 보장(ticket [#438](https://github.com/psycopg/psycopg/issues/438)).
- `TypeAlias`에 별칭을 지정하여 Pyright에서 발생하던 오류를 방지(ticket [#439](https://github.com/psycopg/psycopg/issues/439)).

### psycopg_pool 3.1.4

- 이벤트 루프가 시작되기 전에 풀을 생성하면 비동기 풀의 연결이 고갈되던 문제 수정(ticket [#219](https://github.com/psycopg/psycopg/issues/219)).

### psycopg_pool 3.1.3

- Python 3.11 지원 추가(ticket [#305](https://github.com/psycopg/psycopg/issues/305)).

### psycopg_pool 3.1.2

- 서버와의 연결이 끊어진 뒤 재연결에 실패할 수 있던 문제 수정(ticket [#370](https://github.com/psycopg/psycopg/issues/370)).

### psycopg_pool 3.1.1

- 풀이 채워지지 않을 수 있던, 풀 생성 시의 경쟁 조건 수정(ticket [#230](https://github.com/psycopg/psycopg/issues/230)).

## psycopg_pool 3.1.0

- [널 커넥션 풀](advanced/pool.md#null-pool) 추가(ticket [#148](https://github.com/psycopg/psycopg/issues/148)).
- [`ConnectionPool.open()`](api/pool.md#psycopg_pool.ConnectionPool.open "psycopg_pool.ConnectionPool.open")과 풀 생성자의 `open` 매개변수 추가(ticket [#151](https://github.com/psycopg/psycopg/issues/151)).
- Python 3.6 지원 중단.

### psycopg_pool 3.0.3

- [`ConnectionPool`](api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool")의 `min_size`와 `max_size`가 모두 0으로 설정되면 (멈추는 대신) `ValueError` 예외를 발생시킴.
- 닫힌 풀에서 [`wait()`](api/pool.md#psycopg_pool.ConnectionPool.wait "psycopg_pool.ConnectionPool.wait")를 호출하면 [`PoolClosed`](api/pool.md#psycopg_pool.PoolClosed "psycopg_pool.PoolClosed") 예외를 발생시킴.

### psycopg_pool 3.0.2

- 내부 `psycopg._compat` 모듈에 대한 의존성 제거.

### psycopg_pool 3.0.1

- [`check()`](api/pool.md#psycopg_pool.ConnectionPool.check "psycopg_pool.ConnectionPool.check")를 호출한 뒤 연결을 트랜잭션 내 유휴 상태로 남겨 두지 않음(ticket [#144](https://github.com/psycopg/psycopg/issues/144)).

## psycopg_pool 3.0

- PyPI에 첫 릴리스.
