<!-- 원문: https://www.psycopg.org/psycopg3/docs/news.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `psycopg` 릴리스 노트

## 현재 릴리스

### Psycopg 3.3.11

- [`UUID`](../python/library/uuid.md#uuid.UUID "(in Python v3.15)")용 dumper처럼 클래스 이름으로 등록된 dumper를 여러 스레드에서 처음 사용할 때 “cannot adapt type” 오류로 실패할 수 있던 문제 수정(ticket [#1095](https://github.com/psycopg/psycopg/issues/1095)에서 비롯됨).
- 커서를 닫을 때 쿼리 결과를 해제. 이전에는 커서 객체가 살아 있는 동안 결과가 메모리에 유지되었습니다(ticket [#1547](https://github.com/psycopg/psycopg/issues/1547)).
- [`ClientCursor.mogrify()`](api/cursors.md#psycopg.ClientCursor.mogrify "psycopg.ClientCursor.mogrify")가 이전 쿼리의 결과를 버리던 문제 수정(ticket [#1550](https://github.com/psycopg/psycopg/issues/1550)).
- [`IntNumeric`](api/types.md#psycopg.types.numeric.IntNumeric "psycopg.types.numeric.IntNumeric")을 바이너리 형식의 `numeric`으로 덤프하는 동작 수정(ticket [#1553](https://github.com/psycopg/psycopg/issues/1553)).
- 일수가 `timedelta`에 들어맞지 않는 `interval` 값을 로드할 때 `DataError` 예외를 발생시킴(ticket [#1552](https://github.com/psycopg/psycopg/issues/1552)).
- C 구현에서 `bytea_output`이 `escape`로 설정된 경우 텍스트 형식의 `bytea` 배열을 로드하는 동작 수정(ticket [#1555](https://github.com/psycopg/psycopg/issues/1555)).
- 파이프라인 모드에서 [`commit()`](api/connections.md#psycopg.Connection.commit "psycopg.Connection.commit")이 실패한 뒤 [`rollback()`](api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback")이 [`PipelineAborted`](api/errors.md#psycopg.errors.PipelineAborted "psycopg.errors.PipelineAborted") 예외를 발생시킬 수 있던 문제 수정(ticket [#1563](https://github.com/psycopg/psycopg/issues/1563)).
- 부호나 페이로드가 있는 NaN의 덤프 수정(ticket [#1564](https://github.com/psycopg/psycopg/issues/1564)).
- 텍스트 형식의 무한 `interval` 값을 로드할 때 0인 `timedelta`를 반환하는 대신 `DataError` 예외를 발생시킴. 또한 C 구현에서 형식이 잘못된 interval을 거부함(ticket [#1569](https://github.com/psycopg/psycopg/issues/1569)).
- 문이 파싱되기 전에 파이프라인이 중단되어 서버에서 준비되지 않은 문을 prepared statement 캐시가 유지하던 문제 수정(ticket [#1570](https://github.com/psycopg/psycopg/issues/1570)).
- C 구현에서 악의적인 서버가 보낸 형식이 잘못된 배열이나 예상치 못한 길이의 바이너리 값을 로드할 때 발생하던 범위를 벗어난 메모리 접근 수정: 대신 `DataError` 예외를 발생시킴(ticket [#1571](https://github.com/psycopg/psycopg/issues/1571)).
- Ctrl-C나 태스크 취소로 중단된 쿼리가 취소가 적용되기 전에 실패하면 연결을 닫지 않음(ticket [#1573](https://github.com/psycopg/psycopg/issues/1573)).
- [`flush()`](api/pq.md#psycopg.pq.PGconn.flush "psycopg.pq.PGconn.flush")가 libpq의 출력 버퍼에 전송되지 않은 바이트를 남길 때 [`Pipeline.sync()`](api/objects.md#psycopg.Pipeline.sync "psycopg.Pipeline.sync")가 멈추던 문제 수정(ticket [#1581](https://github.com/psycopg/psycopg/issues/1581)).
- 동일한 문이 해당 연결에서 이미 실행된 경우 `DISCARD ALL`, `DEALLOCATE ALL`, `ROLLBACK` 및 prepared statement를 무효화하는 다른 문에서 prepared statement가 폐기되지 않던 문제 수정(ticket [#1585](https://github.com/psycopg/psycopg/issues/1585)).
- 필드가 하나인 복합 타입에서 그 필드가 NULL일 때 텍스트 형식으로 로드하는 동작 수정(ticket [#1589](https://github.com/psycopg/psycopg/issues/1589)).

### Psycopg 3.3.10

- [`set_types()`](api/copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types") 이후의 바이너리 `COPY`에서, 또는 배열 타입이 알려진 모든 곳에서 중첩된 빈 리스트를 덤프하는 동작 수정(ticket [#1349](https://github.com/psycopg/psycopg/issues/1349)).
- 범위를 벗어난 숫자를 바이너리 int2, int4, int8, oid, float4로 덤프할 때 `DataError` 예외를 발생시킴. 이전에는 C 구현이 잘못된 값을 보낼 수 있었습니다(ticket [#1498](https://github.com/psycopg/psycopg/issues/1498)).
- 연결 인코딩이 UTF-8이 아닐 때 `json`과 `jsonb`를 로드하고 덤프하는 동작 수정(ticket [#1504](https://github.com/psycopg/psycopg/issues/1504)).
- PostgreSQL 19 `oid8` 데이터 타입용 loader 추가(ticket [#1510](https://github.com/psycopg/psycopg/issues/1510)).
- 결과를 생성한 연결이 닫힌 뒤 잘못된 인수로 [`pq.PGresult`](api/pq.md#psycopg.pq.PGresult "psycopg.pq.PGresult") 메서드를 호출할 때 발생할 수 있던 segfault 수정(ticket [#1511](https://github.com/psycopg/psycopg/issues/1511)).
- GIL 경합을 줄여 동시 연결 속도 향상(ticket [#1516](https://github.com/psycopg/psycopg/issues/1516)).
- Windows에서 거부된 연결이 `connect_timeout` 전체를 기다린 뒤 타임아웃으로 보고되던 문제 수정(ticket [#1519](https://github.com/psycopg/psycopg/issues/1519)).
- `@`로 시작하는 `host`를 호스트 이름으로 해석하려고 시도하지 않음: libpq는 이를 추상 네임스페이스의 Unix 도메인 소켓으로 보고 연결합니다(ticket [#1524](https://github.com/psycopg/psycopg/issues/1524)).
- 예를 들어 `prepare_threshold=0`을 사용할 때처럼, 쿼리가 비어 있거나 실행에 실패하면 prepared statement가 서버에 누수되던 문제 수정(ticket [#1530](https://github.com/psycopg/psycopg/issues/1530)).
- 동일한 리스트 객체를 두 번 이상 포함하는 리스트를 덤프할 때 `DataError` 예외를 발생시키지 않음(ticket [#1535](https://github.com/psycopg/psycopg/issues/1535)).
- 같은 클래스에 대해 dumper가 이미 등록되어 있거나 이미 사용된 경우 클래스 이름으로 dumper를 등록하는 동작 수정(ticket [#1540](https://github.com/psycopg/psycopg/issues/1540)).
- PyPy 3.12 지원 추가(ticket [#1541](https://github.com/psycopg/psycopg/issues/1541)).

### Psycopg 3.3.9

- Windows에서도 C 패키지의 대기 함수를 사용. 이 함수들은 과도한 CPU 사용 때문에 비활성화되어 있었으며, 그 문제는 Psycopg 3.2.11에서 수정되었습니다(ticket [#645](https://github.com/psycopg/psycopg/issues/645)).
- `Int4Range` 및 기타 타입이 지정된 범위와 다중 범위의 바이너리 덤프 수정(ticket [#1157](https://github.com/psycopg/psycopg/issues/1157)).
- 지수가 큰 Decimal 0의 덤프 수정(ticket [#1414](https://github.com/psycopg/psycopg/issues/1414)의 일부).
- Ctrl-C나 태스크 취소에 따른 쿼리 취소가 다시 중단되면 연결을 ACTIVE 상태로 멈춰 두는 대신 닫음(ticket [#1435](https://github.com/psycopg/psycopg/issues/1435)).
- 서버가 데이터를 생성 속도보다 느리게 소비할 때 `COPY FROM`이 사용하는 메모리를 제한. 이를 조정하기 위한 `flush_threshold` 매개변수를 [`LibpqWriter`](api/copy.md#psycopg.copy.LibpqWriter "psycopg.copy.LibpqWriter")에 추가(ticket [#1437](https://github.com/psycopg/psycopg/issues/1437)).
- 소켓이 이미 쓰기 가능할 때 이벤트 루프에서 대기하지 않음. 이 대기 때문에 비동기 연결의 파이프라인 모드, [`executemany()`](api/cursors.md#psycopg.AsyncCursor.executemany "psycopg.AsyncCursor.executemany"), [`write()`](api/copy.md#psycopg.AsyncCopy.write "psycopg.AsyncCopy.write")가 동기 연결보다 몇 배 느렸습니다(ticket [#1468](https://github.com/psycopg/psycopg/issues/1468)).
- 음수 0인 float과 decimal의 클라이언트 측 인용 처리 수정. 이전에는 `--` SQL 주석이 만들어질 수 있었습니다(ticket [#1480](https://github.com/psycopg/psycopg/issues/1480)).
- 이름이나 어트리뷰트가 유효한 namedtuple 이름이 아닌 복합 타입을 등록할 때(예: Python 키워드) `ValueError` 대신 [`DataError`](api/errors.md#psycopg.DataError "psycopg.DataError") 예외를 발생시킴(ticket [#1482](https://github.com/psycopg/psycopg/issues/1482)).
- C 패키지의 동기 대기 함수 속도 향상. 특히 [`write()`](api/copy.md#psycopg.Copy.write "psycopg.Copy.write")를 호출할 때마다처럼 연결이 기다릴 필요가 없는 경우에 해당합니다(ticket [#1484](https://github.com/psycopg/psycopg/issues/1484)).
- `COPY` 블록에서 발생한 예외(예: 인터럽트)를 작업을 종료하는 오류로 대체하지 않음(ticket [#1486](https://github.com/psycopg/psycopg/issues/1486)).
- 큐가 가득 찬 상태에서 서버로의 데이터 전송이 실패하면 `QueuedLibpqWriter`가 오류를 발생시키지 않고 영원히 멈추던 문제 수정(ticket [#1489](https://github.com/psycopg/psycopg/issues/1489)).
- 리스트 덤프 성능 개선(tickets [#1490](https://github.com/psycopg/psycopg/issues/1490), [#1491](https://github.com/psycopg/psycopg/issues/1491)).
- C 패키지에서 UUID 로드가 2.5배 빨라짐(ticket [#1494](https://github.com/psycopg/psycopg/issues/1494)).
- 플랫폼에 따라 바이너리 패키지의 크기를 약 15~40% 축소.

### Psycopg 3.3.8

- Linux 및 macOS용 바이너리 패키지에서 `/etc/ssl`을 SSL 디렉터리로 사용하던 변경을 되돌림: 이로 인해 시스템의 `openssl.cnf`가 로드되어, 예를 들어 FIPS가 활성화된 시스템에서 연결이 깨질 수 있었습니다(ticket [#1476](https://github.com/psycopg/psycopg/issues/1476)).
- 3.3.7에서 번들 라이브러리의 패딩 때문에 커진 Linux x86_64용 바이너리 패키지의 크기 수정(ticket [#1477](https://github.com/psycopg/psycopg/issues/1477)).

### Psycopg 3.3.7

- 연결을 닫은 뒤 문자열이나 타임스탬프 배열을 가져올 때 발생하던 segfault 수정(ticket [#1428](https://github.com/psycopg/psycopg/issues/1428)).
- 느린 네트워크 등에서 취소용 연결이 즉시 준비되지 않으면 [`cancel_safe()`](api/connections.md#psycopg.Connection.cancel_safe "psycopg.Connection.cancel_safe")가 실패하던 문제 수정(ticket [#1440](https://github.com/psycopg/psycopg/issues/1440)).
- 재귀 타입을 변환할 때 생성되어 다음 가비지 컬렉션까지 데이터를 메모리에 유지하던 순환 참조 수정(tickets [#1443](https://github.com/psycopg/psycopg/issues/1443), [#1462](https://github.com/psycopg/psycopg/issues/1462)).
- 시간 수가 매우 큰 interval을 텍스트 형식으로 로드할 때 마이크로초가 손실될 수 있던 문제 수정(ticket [#1446](https://github.com/psycopg/psycopg/issues/1446)).
- 사용자 정의 `make_object`나 `make_sequence` 함수 없이 [`register_composite()`](api/types.md#psycopg.types.composite.register_composite "psycopg.types.composite.register_composite")를 반복해서 호출할 때 발생하던 어댑터 누수 수정(ticket [#1449](https://github.com/psycopg/psycopg/issues/1449)).
- 태스크 취소 등으로 [`transaction()`](api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction") 블록 진입이 중단되면 트랜잭션을 롤백함(ticket [#1451](https://github.com/psycopg/psycopg/issues/1451)).
- 유니코드 공백이 있는 배열 요소를 따옴표로 묶음. 그러지 않으면 CockroachDB가 문자열에서 공백을 제거합니다([cockroach#176211](https://github.com/cockroachdb/cockroach/issues/176211), ticket [#1465](https://github.com/psycopg/psycopg/issues/1465)).
- Linux 및 macOS용 바이너리 패키지에서 시스템 SSL 루트 인증서 디렉터리를 `/etc/ssl`로 설정.

### Psycopg 3.3.6

- Python 3.15 지원 추가(ticket [#1245](https://github.com/psycopg/psycopg/issues/1245)).
- `wait_async()` 함수의 오버헤드를 줄여 비동기 쿼리 성능 개선(ticket [#1331](https://github.com/psycopg/psycopg/issues/1331)).
- 서버가 응답하지 않는 경우 등에서, 쿼리를 중단한 뒤 쿼리가 종료되기를 영원히 기다리지 않음. 이 수정에는 libpq 17 이상이 필요합니다(ticket [#1371](https://github.com/psycopg/psycopg/issues/1371)).
- `SystemExit`을 받으면 실행 중인 쿼리를 취소(ticket [#1384](https://github.com/psycopg/psycopg/issues/1384)).
- `interval day to second`처럼 필드 제한이 있고 명시적 정밀도 없이 선언된 `interval` 열의 [`Column.precision`](api/objects.md#psycopg.Column.precision "psycopg.Column.precision")으로 `65535` 대신 `None`을 보고(ticket [#1397](https://github.com/psycopg/psycopg/issues/1397)).
- 리스트의 중첩된 서브클래스를 배열로 덤프하는 동작 수정(ticket [#1398](https://github.com/psycopg/psycopg/issues/1398)).
- `DEALLOCATE ALL` 실행 시 prepared statement를 폐기(ticket [#1408](https://github.com/psycopg/psycopg/issues/1408)).
- 큰 Python `int`를 바이너리 numeric으로 덤프할 때의 보호 장치 개선(ticket [#1414](https://github.com/psycopg/psycopg/issues/1414)).

### Psycopg 3.3.5

- `ALTER *` 또는 `DISCARD *` 실행 시 prepared statement를 폐기(ticket [#1307](https://github.com/psycopg/psycopg/issues/1307)).
- Python 패키지에 `NoneType` dumper가 등록되지 않은 상태에서 `None`이 아닌 값을 덤프할 때 발생하던 `ProgrammingError` 수정(ticket [#1325](https://github.com/psycopg/psycopg/issues/1325)).
- `wait_selector` 대기 함수가 `KeyError` 예외를 발생시키지 않도록 수정(ticket [#1327](https://github.com/psycopg/psycopg/issues/1327)).
- 1년 이전의 `timestamp`나 형식이 잘못된 바이너리 `jsonb` 값을 로드할 때 `DataError` 메시지에 문제의 값 대신 `{...}` 자리 표시자가 그대로 노출되던 문제 수정(ticket [#1372](https://github.com/psycopg/psycopg/issues/1372)).
- [`namedtuple_row`](api/rows.md#psycopg.rows.namedtuple_row "psycopg.rows.namedtuple_row")가 중복된 열 이름을 받으면 `ValueError` 대신 `DataError` 예외를 발생시킴(ticket [#1348](https://github.com/psycopg/psycopg/issues/1348)).
- 일관되지 않은 copy 데이터에 대해 `DataError` 예외를 발생시킴(tickets [#1359](https://github.com/psycopg/psycopg/issues/1359), [#1360](https://github.com/psycopg/psycopg/issues/1360)).
- 클라이언트 인코딩 별칭 처리(ticket [#1363](https://github.com/psycopg/psycopg/issues/1363)).
- Cython 3.3으로 C 패키지를 빌드하는 동작 수정.

### Psycopg 3.3.4

- C 패키지에서 가동 시간이 매우 긴 시스템의 연결이 잘못 타임아웃될 수 있던 문제 수정(ticket [#1280](https://github.com/psycopg/psycopg/issues/1280)).
- 이름에 따옴표가 필요한 enum의 클라이언트 측 변환 수정(ticket [#1298](https://github.com/psycopg/psycopg/issues/1298)).
- [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany") 이후 [`statusmessage`](api/cursors.md#psycopg.Cursor.statusmessage "psycopg.Cursor.statusmessage")를 일관되게 채움(ticket [#1302](https://github.com/psycopg/psycopg/issues/1302)).

### Psycopg 3.3.3

- 여러 연결 시도의 오류에 대해 단일 예외를 발생시킬 때 [`Error.pgconn`](api/errors.md#psycopg.Error.pgconn "psycopg.Error.pgconn")을 유지(ticket [#1246](https://github.com/psycopg/psycopg/issues/1246)).
- `Parse` 다음의 `Sync`에 대해 서버가 `ErrorResponse`를 보낼 때 올바른 오류를 반환(ticket [#1260](https://github.com/psycopg/psycopg/issues/1260)).

### Psycopg 3.3.2

시작 시 어댑터에서 발생하던 경쟁 조건 수정(ticket [#1230](https://github.com/psycopg/psycopg/issues/1230)).

### Psycopg 3.3.1

서버 측 커서의 순회 수정(ticket [#1226](https://github.com/psycopg/psycopg/issues/1226)).

## Psycopg 3.3.0

새로운 최상위 기능

- [템플릿 문자열 쿼리](basic/tstrings.md#template-strings) 추가(ticket [#1054](https://github.com/psycopg/psycopg/issues/1054)).
- 더 유연한 [복합 타입 변환](basic/pgtypes.md#adapt-composite): 이제 시퀀스가 아니거나 키워드 인수를 받는 Python 객체도 PostgreSQL 복합 타입으로, 또 그 반대로 변환할 수 있습니다(ticket [#932](https://github.com/psycopg/psycopg/issues/932), ticket [#1202](https://github.com/psycopg/psycopg/issues/1202)).
- 커서는 이제 [iterables](https://docs.python.org/3/glossary.html#term-iterable)일 뿐만 아니라 [iterators](https://docs.python.org/3/glossary.html#term-iterator)입니다. 즉, [`next`](../python/builtins/functions.md#next "(in Python v3.15)")`(cur)` 또는 [`anext`](../python/builtins/functions.md#anext "(in Python v3.15)")`(cur)`를 호출할 수 있으며, 이는 [타입 안전 표현식](advanced/typing.md#typing-fetchone)으로 유용합니다(ticket [#1064](https://github.com/psycopg/psycopg/issues/1064)).
- [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")로, 또는 여러 문을 담은 [`execute()`](api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")로 실행한 쿼리의 결과 집합 사이를 이동하기 위한 [`Cursor.set_result()`](api/cursors.md#psycopg.Cursor.set_result "psycopg.Cursor.set_result")와 [`Cursor.results()`](api/cursors.md#psycopg.Cursor.results "psycopg.Cursor.results") 추가(tickets [#1080](https://github.com/psycopg/psycopg/issues/1080), [#1170](https://github.com/psycopg/psycopg/issues/1170)).
- [`transaction()`](api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction") 블록 도중과 이후의 상태를 보고하는 [트랜잭션 상태](basic/transactions.md#transaction-status) 추가(ticket [#969](https://github.com/psycopg/psycopg/issues/969)).
- 쿼리 결과가 이미 반환된 뒤에도 [`Cursor.adapters`](api/cursors.md#psycopg.Cursor.adapters "psycopg.Cursor.adapters")에서 [`register_loader()`](api/adapt.md#psycopg.adapt.AdaptersMap.register_loader "psycopg.adapt.AdaptersMap.register_loader")를 사용해 loader를 변경할 수 있도록 허용(ticket [#884](https://github.com/psycopg/psycopg/issues/884)).

새로운 libpq 래퍼 기능

- [`pq.PGconn.used_gssapi`](api/pq.md#psycopg.pq.PGconn.used_gssapi "psycopg.pq.PGconn.used_gssapi") 어트리뷰트와 [`Capabilities.has_used_gssapi()`](api/objects.md#psycopg.Capabilities.has_used_gssapi "psycopg.Capabilities.has_used_gssapi") 함수 추가(ticket [#1138](https://github.com/psycopg/psycopg/issues/1138)).
- [`ConnectionInfo.full_protocol_version`](api/objects.md#psycopg.ConnectionInfo.full_protocol_version "psycopg.ConnectionInfo.full_protocol_version") 어트리뷰트, [`Capabilities.has_full_protocol_version()`](api/objects.md#psycopg.Capabilities.has_full_protocol_version "psycopg.Capabilities.has_full_protocol_version") 함수 추가(ticket [#1079](https://github.com/psycopg/psycopg/issues/1079)).

기타 변경 사항

- 바이너리 패키지에서 [gssencmode](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNECT-GSSENCMODE)의 기본값을 `disable`로 변경(ticket [#1136](https://github.com/psycopg/psycopg/issues/1136)).

  경고

  GSSAPI와 안정적으로 상호 작용하려면 [gssencmode](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNECT-GSSENCMODE) 연결 매개변수나 `PGGSSENCMODE` 환경 변수를 명시적으로 설정하십시오.
- Python 3.8(ticket [#976](https://github.com/psycopg/psycopg/issues/976))과 3.9(ticket [#1056](https://github.com/psycopg/psycopg/issues/1056)) 지원 중단.

### Psycopg 3.2.13

- 이름 해석이 실패하면 오류 메시지에 호스트 이름을 표시(ticket [#1205](https://github.com/psycopg/psycopg/issues/1205)).
- [`Cursor.copy()`](api/cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")와 [`AsyncCursor.copy()`](api/cursors.md#psycopg.AsyncCursor.copy "psycopg.AsyncCursor.copy")가 전체 작업 동안 연결 락을 유지하도록 수정하여 동시 접근 문제를 방지(ticket [#1210](https://github.com/psycopg/psycopg/issues/1210)).
- v16 미만의 libpq로 빌드된 C 패키지의 GSSAPI 검사 수정(ticket [#1216](https://github.com/psycopg/psycopg/issues/1216)).

### Psycopg 3.2.12

- 데이터베이스가 변환할 수 있는 한 copy에서 같은 열에 서로 다른 타입을 전달할 수 있도록 허용. 3.2.11에서 도입된 회귀입니다(ticket [#1192](https://github.com/psycopg/psycopg/issues/1192)).

### Psycopg 3.2.11

- 일부 대기 함수의 잘못된 준비 상태 플래그 수정(ticket [#1141](https://github.com/psycopg/psycopg/issues/1141)).
- Windows에서 `wait_c` 함수를 사용할 때 CPU 사용량이 높던 문제 수정(ticket [#645](https://github.com/psycopg/psycopg/issues/645)).
- 바이너리 copy에서 오류 발생 시 데이터가 잘못되던 문제 수정(ticket [#1147](https://github.com/psycopg/psycopg/issues/1147)).
- C 패키지의 TEXT copy에서 Python 패키지와 일관되게 [`Copy.set_types()`](api/copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types")를 준수(ticket [#1153](https://github.com/psycopg/psycopg/issues/1153)).
- 내장 함수를 JSON dumper/loader 함수로 사용할 때 경고를 발생시키지 않고 리소스를 누수하지 않음(ticket [#1165](https://github.com/psycopg/psycopg/issues/1165)).
- 결과를 로드할 때의 Python 변환 성능 개선(ticket [#1155](https://github.com/psycopg/psycopg/issues/1155)).

### Psycopg 3.2.10

- 파이프라인 실행 중 태스크가 취소되면 `TypeError`가 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")를 가리던 문제 수정(ticket [#1005](https://github.com/psycopg/psycopg/issues/1005)).
- lambda/로컬 함수를 [`set_json_dumps()`](api/types.md#psycopg.types.json.set_json_dumps "psycopg.types.json.set_json_dumps"), [`set_json_loads()`](api/types.md#psycopg.types.json.set_json_loads "psycopg.types.json.set_json_loads")의 인수로 사용할 때 발생하던 메모리 누수 수정(ticket [#1108](https://github.com/psycopg/psycopg/issues/1108)).
- [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")와 다른 커서에서 동시에 수행되는 작업 간의 조정 수정(ticket [#1130](https://github.com/psycopg/psycopg/issues/1130)).
- [`notifies()`](api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies") 제너레이터가 호출되지 않을 때 알림 수신 시 발생하던 누수 수정(ticket [#1091](https://github.com/psycopg/psycopg/issues/1091)).

  경고

  이 버그 수정으로 [알림 수신](advanced/async.md#async-notify) 동작의 변경을 도입해야 했습니다.

  [`add_notify_handler()`](api/connections.md#psycopg.Connection.add_notify_handler "psycopg.Connection.add_notify_handler")로 핸들러가 등록되어 있고 [`notifies()`](api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies") 제너레이터가 실행 중이 아닐 때 알림을 받으면, 제너레이터는 그 알림을 내보내지 않습니다. 이는 [Psycopg 3.2.4](#id3) 이전과 비슷한 동작이지만, *등록된 핸들러가 없으면 알림이 손실되지 않습니다*.

  따라서 동일한 연결에서 알림을 받기 위해 제너레이터와 핸들러를 모두 사용하는 것은 사용 중단되었으며 이제 런타임 경고가 발생합니다.
- Python 3.14 지원 추가(ticket [#1053](https://github.com/psycopg/psycopg/issues/1053)).
- `psycopg_binary.__version__` 수정.
- libpq 기본값인 `gssencmode=prefer`를 사용해 GSSAPI 연결을 얻으면 경고를 발생시킴(ticket [#1136](https://github.com/psycopg/psycopg/issues/1136) 참조).

  경고

  향후 Psycopg 버전에서는 바이너리 패키지의 기본값이 `disable`로 변경될 예정입니다. GSSAPI와 안정적으로 상호 작용해야 한다면 연결 문자열의 [gssencmode](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNECT-GSSENCMODE) 매개변수나 `PGGSSENCMODE` 환경 변수를 `prefer` 또는 `require`로 명시적으로 설정해야 합니다.

### Psycopg 3.2.9

- GSS 연결 크래시 때문에 바이너리 패키지에 포함된 libpq를 conda forge에서 vcpkg로 되돌림(ticket [#1088](https://github.com/psycopg/psycopg/issues/1088)).

### Psycopg 3.2.8

- `DateFromTicks`와 `TimeFromTicks`가 로컬 시간대가 아닌 UTC 시간대의 날짜와 시간을 반환하도록 반환 값 수정. 일관성을 위해 `TimestampFromTicks`도 로컬 시간대가 아닌 UTC의 datetime을 반환하도록 수정(ticket [#1058](https://github.com/psycopg/psycopg/issues/1058)).
- [`AsyncServerCursor`](api/cursors.md#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor")에서 [`scroll()`](api/cursors.md#psycopg.AsyncServerCursor.scroll "psycopg.AsyncServerCursor.scroll")을 사용한 뒤의 [`rownumber`](api/cursors.md#psycopg.Cursor.rownumber "psycopg.Cursor.rownumber") 수정(ticket [#1066](https://github.com/psycopg/psycopg/issues/1066)).
- C 모듈에서 일수나 다른 부분과 음수 시간이 함께 있는 interval의 파싱 수정(ticket [#1071](https://github.com/psycopg/psycopg/issues/1071)).
- Ctrl-C 이후에는 추가 연결 시도를 처리하지 않음(ticket [#1077](https://github.com/psycopg/psycopg/issues/1077)).
- 행 팩토리가 `None`을 반환하더라도 커서가 행을 올바르게 순회하도록 수정(ticket [#1073](https://github.com/psycopg/psycopg/issues/1073)).
- 포트가 빈 문자열로 지정된 경우의 [`ConnectionInfo.port`](api/objects.md#psycopg.ConnectionInfo.port "psycopg.ConnectionInfo.port") 수정(ticket [#1078](https://github.com/psycopg/psycopg/issues/1078)).
- 연결 실패로 발생한 예외에서 모든 시도의 오류 메시지를 보고(ticket [#1069](https://github.com/psycopg/psycopg/issues/1069)).
- 연결 시 로깅 개선(ticket [#1085](https://github.com/psycopg/psycopg/issues/1085)).
- PostgreSQL 18 libpq 지원 추가(ticket [#1082](https://github.com/psycopg/psycopg/issues/1082)).

### Psycopg 3.2.7

- shapely dumper/loader에 SRID 지원 추가(ticket [#1028](https://github.com/psycopg/psycopg/issues/1028)).
- 바이너리 hstore 지원 추가(ticket [#1030](https://github.com/psycopg/psycopg/issues/1030)).

### Psycopg 3.2.6

- `target_session_attrs=prefer-standby`를 사용할 때의 연결 의미론 수정(ticket [#1021](https://github.com/psycopg/psycopg/issues/1021)).

### Psycopg 3.2.5

- C 패키지에서 UUID 로드가 3배 빨라짐(tickets [#447](https://github.com/psycopg/psycopg/issues/447), [#998](https://github.com/psycopg/psycopg/issues/998)).

### Psycopg 3.2.4

- [`notifies()`](api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies") 이터레이터가 실행 중이 아닌 동안 받은 알림을 잃지 않음(ticket [#962](https://github.com/psycopg/psycopg/issues/962)).

  경고

  채널에 LISTEN을 실행한 시점과 이터레이터를 시작한 시점 사이의 간극을 메우기 위해 알림을 사용하고 있었다면 중복 알림을 받을 수 있습니다.
- [`notifies()`](api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies") 제너레이터를 사용하는 동안 알림 콜백이 호출되도록 보장(ticket [#972](https://github.com/psycopg/psycopg/issues/972)).
- 서버 오류로 클라이언트 연결이 끊어지면 일반적인 [`OperationalError`](api/errors.md#psycopg.OperationalError "psycopg.OperationalError") 대신 데이터베이스가 반환한 올바른 오류(`AdminShutdown`이나 `IdleInTransactionSessionTimeout` 등)를 발생시킴(ticket [#988](https://github.com/psycopg/psycopg/issues/988)).
- `MACOSX_DEPLOYMENT_TARGET` 관련 문제를 피하기 위해 Homebrew 버전을 사용하는 대신 소스에서 macOS 의존성을 빌드(ticket [#858](https://github.com/psycopg/psycopg/issues/858)).
- Linux 및 macOS용 바이너리 패키지의 libpq를 17.2로 올림.
- [vcpkg 라이브러리](https://vcpkg.io/en/package/libpq)를 사용하여 Windows용 바이너리 패키지의 libpq를 16.4로 올림(ticket [#966](https://github.com/psycopg/psycopg/issues/966)).

### Psycopg 3.2.3

- PostgreSQL 17 libpq를 포함하는 바이너리 패키지 릴리스(ticket [#852](https://github.com/psycopg/psycopg/issues/852)).

### Psycopg 3.2.2

- 공개 모듈에서 문자열로 된 `TypeDef` 명세를 제거. 이전의 `typing` 객체와 달리 사용자가 이를 조합할 수 없기 때문입니다(ticket [#860](https://github.com/psycopg/psycopg/issues/860)).
- Python 3.13 바이너리 패키지 릴리스.

### Psycopg 3.2.1

- `[c]`, `[binary]` 의존성을 깨뜨리던 패키징 메타데이터 수정(ticket [#853](https://github.com/psycopg/psycopg/issues/853)).

## Psycopg 3.2

새로운 최상위 기능

- 정수, 부동 소수점, 불리언 [NumPy 스칼라 타입](https://numpy.org/doc/stable/reference/arrays.scalars.html#built-in-scalar-types) 지원 추가(ticket [#332](https://github.com/psycopg/psycopg/issues/332)).
- [`Connection.notifies()`](api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies")에 `timeout`과 `stop_after` 매개변수 추가(ticket [340](https://github.com/psycopg/psycopg/issues/340)).
- dumper가 NULL로 변환될 `None`을 반환할 수 있도록 허용(ticket [#377](https://github.com/psycopg/psycopg/issues/377)).
- PostgreSQL 형식(`$1`, `$2`…)의 자리 표시자를 사용해 쿼리를 실행하는 [원시 쿼리 커서](advanced/cursors.md#raw-query-cursors) 추가(tickets [#560](https://github.com/psycopg/psycopg/issues/560), [#839](https://github.com/psycopg/psycopg/issues/839)).
- [libpq 기능을 검사](api/objects.md#capabilities)하기 위한 [`capabilities`](api/module.md#psycopg.capabilities "psycopg.capabilities") 객체 추가(ticket [#772](https://github.com/psycopg/psycopg/issues/772)).
- 쿼리에서 스칼라 값을 반환하는 [`scalar_row`](api/rows.md#psycopg.rows.scalar_row "psycopg.rows.scalar_row") 추가(ticket [#723](https://github.com/psycopg/psycopg/issues/723)).
- libpq v17을 사용할 때 암호화된 비차단 취소를 위한 [`cancel_safe()`](api/connections.md#psycopg.Connection.cancel_safe "psycopg.Connection.cancel_safe") 추가. `KeyboardInterrupt`와 `copy` 종료를 구현하는 데 내부적으로 이 메서드를 사용(ticket [#754](https://github.com/psycopg/psycopg/issues/754)).
- [`sql`](api/sql.md#module-psycopg.sql "psycopg.sql") 객체의 [`as_string()`](api/sql.md#psycopg.sql.Composable.as_string "psycopg.sql.Composable.as_string")과 [`as_bytes()`](api/sql.md#psycopg.sql.Composable.as_bytes "psycopg.sql.Composable.as_bytes") 메서드의 `context` 매개변수는 이제 선택 사항입니다(ticket [#716](https://github.com/psycopg/psycopg/issues/716)).
- 동기 연결에 [`set_autocommit()`](api/connections.md#psycopg.Connection.set_autocommit "psycopg.Connection.set_autocommit")을, 그리고 비동기 연결에서 사용할 수 있는 유사한 트랜잭션 제어 메서드를 추가.
- 결과를 행 단위가 아닌 청크 단위로 가져올 수 있도록 [`stream()`](api/cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")에 `size` 매개변수 추가(ticket [#794](https://github.com/psycopg/psycopg/issues/794)).

새로운 libpq 래퍼 기능

- libpq v17에서 도입된, prepared statement와 포털을 닫는 libpq 함수 지원 추가(ticket [#603](https://github.com/psycopg/psycopg/issues/603)).
- libpq v17에서 도입된 libpq의 암호화된 비차단 쿼리 취소 함수 지원 추가(ticket [#754](https://github.com/psycopg/psycopg/issues/754)).
- libpq v17에서 도입된, 결과를 청크 단위로 가져오는 libpq 함수 지원 추가(ticket [#793](https://github.com/psycopg/psycopg/issues/793)).
- libpq v17에서 도입된, 역할의 비밀번호를 변경하는 libpq 함수 지원 추가(ticket [#818](https://github.com/psycopg/psycopg/issues/818)).

기타 변경 사항

- Python 3.7 지원 중단.
- prepared statement가 이제 [PgBouncer와 호환](advanced/prepare.md#pgbouncer)됩니다(ticket [#589](https://github.com/psycopg/psycopg/issues/589)).
- 파이프라인 모드에서 같은 커서로 둘 이상의 결과를 받아 [`nextset()`](api/cursors.md#psycopg.Cursor.nextset "psycopg.Cursor.nextset")으로 순회하는 기능을 비활성화. 이 동작은 비파이프라인 모드와 달랐고 완전히 신뢰할 수도 없었습니다(ticket [#604](https://github.com/psycopg/psycopg/issues/604)). 이제 [`Cursor`](api/cursors.md#psycopg.Cursor "psycopg.Cursor")는 비파이프라인 모드와 일관되게 마지막 [`execute()`](api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")의 결과 집합만 보존합니다.

### Psycopg 3.1.20

- 가능한 경우 COMMIT/ROLLBACK을 실행할 때 단순 쿼리 프로토콜을 사용. 이로써 PgBouncer 관리 데이터베이스에 쿼리하기가 더 쉬워집니다(ticket [#820](https://github.com/psycopg/psycopg/issues/820)).
- 텍스트 copy에서 불필요한 이스케이프 검사와 메모리 초과 할당을 방지(ticket [#829](https://github.com/psycopg/psycopg/issues/829)).
- 바이너리 패키지에 OpenSSL 3.3.x를 번들로 포함(ticket [#847](https://github.com/psycopg/psycopg/issues/847)).
- 14.0 이전 macOS 버전과 3.10 이전 Python용 macOS ARM64 바이너리 패키지 제공 중단(우리의 선택이 아니라 사용 가능한 CI 러너가 없기 때문임; ticket [#858](https://github.com/psycopg/psycopg/issues/858))

### Psycopg 3.1.19

- C 패키지에서 정렬되지 않은 접근으로 인한 정의되지 않은 동작 수정(ticket [#734](https://github.com/psycopg/psycopg/issues/734)).
- 오류 메시지 접두사를 과도하게 제거하던 문제 수정(ticket [#752](https://github.com/psycopg/psycopg/issues/752)).
- `connect_timeout` 연결 매개변수를 float으로 지정할 수 있도록 허용(ticket [#796](https://github.com/psycopg/psycopg/issues/796)).
- macOS에서 COPY 성능 개선(ticket [#745](https://github.com/psycopg/psycopg/issues/745)).

### Psycopg 3.1.18

- 파이프라인 종료 시 발생할 수 있던 교착 상태 수정(ticket [#685](https://github.com/psycopg/psycopg/issues/685)).
- C 패키지에서 큰 interval을 로드할 때의 오버플로 수정(ticket [#719](https://github.com/psycopg/psycopg/issues/719)).
- [CPython 이슈 #65821](https://github.com/python/cpython/issues/65821)의 영향을 받는 musl libc 배포판과의 호환성 수정(ticket [#725](https://github.com/psycopg/psycopg/issues/725)).

### Psycopg 3.1.17

- 호스트 이름이 여러 IP 주소로 해석될 때의 다중 연결 시도 수정(ticket [#699](https://github.com/psycopg/psycopg/issues/699)).
- 컨텍스트 관리자와 자기 자신을 반환하는 다른 메서드의 반환 값 어노테이션으로 더 정확한 `typing.Self`를 사용(ticket [#708](https://github.com/psycopg/psycopg/issues/708) 참조).

### Psycopg 3.1.16

- 비동기 다중 연결 시도에서 빈 포트 처리 수정(ticket [#703](https://github.com/psycopg/psycopg/issues/703)).

### Psycopg 3.1.15

- 연결 문자열에서 `service`를 사용하는 동작 수정(3.1.13의 회귀, ticket [#694](https://github.com/psycopg/psycopg/issues/694)).
- 여러 IP 주소로 해석되는 호스트에 대한 비동기 연결 수정(3.1.13의 회귀, ticket [#695](https://github.com/psycopg/psycopg/issues/695)).
- 연결 타임아웃을 결정할 때 `PGCONNECT_TIMEOUT` 환경 변수를 준수.

### Psycopg 3.1.14

- [gevent와의 상호 작용](advanced/async.md#gevent) 수정(ticket [#527](https://github.com/psycopg/psycopg/issues/527)).
- PyPy 지원 추가(ticket [#686](https://github.com/psycopg/psycopg/issues/686)).

### Psycopg 3.1.13

- `tzinfo`가 [`ZoneInfo`](../python/library/zoneinfo.md#zoneinfo.ZoneInfo "(in Python v3.15)")로 지정된 [`time`](../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체를 덤프하려고 할 때 임의의 내부 오류 대신 [`DataError`](api/errors.md#psycopg.DataError "psycopg.DataError") 예외를 발생시킴(모호한 오프셋, ticket [#652](https://github.com/psycopg/psycopg/issues/652) 참조).
- [**PEP 475**](https://peps.python.org/pep-0475/) 지침에 맞춰 시그널 발생 시 [`InterruptedError`](../python/builtins/exceptions.md#InterruptedError "(in Python v3.15)") 예외를 발생시키는 대신 EINTR을 매끄럽게 처리(ticket [#667](https://github.com/psycopg/psycopg/issues/667)).
- 여러 호스트/포트가 있는 연결 문자열과 `load_balance_hosts` 연결 매개변수 지원 수정(ticket [#674](https://github.com/psycopg/psycopg/issues/674)).
- Python 패키지에서 알림을 받을 때 발생하던 메모리 누수 수정(ticket [#679](https://github.com/psycopg/psycopg/issues/679)).

### Psycopg 3.1.12

- 쿼리 중에 연결이 닫히면 멈출 수 있던 문제 수정(ticket [#608](https://github.com/psycopg/psycopg/issues/608)).
- `register_*()` 함수를 반복해서 호출할 때 발생하던 메모리 누수 수정(ticket [#647](https://github.com/psycopg/psycopg/issues/647)).
- Python 3.12 바이너리 패키지 릴리스.

### Psycopg 3.1.11

- 과도한 메모리 사용을 피하기 위해 큰 쿼리의 파싱 결과를 캐시하지 않음(ticket [#628](https://github.com/psycopg/psycopg/issues/628)).
- OID가 2^31보다 클 때 C/바이너리 패키지에서 발생하던 정수 오버플로 수정(ticket [#630](https://github.com/psycopg/psycopg/issues/630)).
- 일수와 함께 월 또는 연도가 있는 interval의 로드 수정(ticket [#643](https://github.com/psycopg/psycopg/issues/643)).
- Windows에서의 과도한 CPU 사용을 우회(ticket [#645](https://github.com/psycopg/psycopg/issues/645)에서 보고됨).
- Solaris 및 파생 시스템에서의 빌드 수정(ticket [#632](https://github.com/psycopg/psycopg/issues/632)).
- 비동기 [`executemany()`](api/cursors.md#psycopg.AsyncCursor.executemany "psycopg.AsyncCursor.executemany")에서 임계 구역 보호가 누락될 수 있던 문제 수정.
- 비동기 [`scroll()`](api/cursors.md#psycopg.AsyncCursor.scroll "psycopg.AsyncCursor.scroll")에서 누락된 파이프라인 fetch 수정.
- libpq 15.4로 바이너리 패키지를 빌드. 이 버전은 클라이언트의 SSL 인증서에 그룹 읽기 권한을 허용합니다(ticket [#528](https://github.com/psycopg/psycopg/issues/528)).

### Psycopg 3.1.10

- orjson, msgspec 같은 라이브러리와의 호환성을 높이기 위해 JSON dumper가 `str` 대신 `bytes`를 직접 덤프할 수 있도록 허용(ticket [#569](https://github.com/psycopg/psycopg/issues/569))
- 파이프라인 안에서 오류가 발생한 경우 파이프라인 모드(또는 [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany"))를 종료할 때의 prepared statement 캐시 유효성 검사 수정(ticket [#585](https://github.com/psycopg/psycopg/issues/585)).
- 연결이 실패할 때 [`OperationalError`](api/errors.md#psycopg.OperationalError "psycopg.OperationalError")에 첨부된 열린 [`PGconn`](api/pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn")이 “누수”되지 않도록 [`connect()`](api/module.md#psycopg.connect "psycopg.connect") 수정. [`Error.pgconn`](api/errors.md#psycopg.Error.pgconn "psycopg.Error.pgconn")은 이제 실제 libpq 연결의 얕은 복사본이며, 실제 연결은 예외가 전파되기 전에 닫힙니다(ticket [#565](https://github.com/psycopg/psycopg/issues/565)).
- 객체 삭제 시 발생할 수 있던 (무시되는) 예외 수정(ticket [#591](https://github.com/psycopg/psycopg/issues/591)).
- COPY FROM 중에 발생한 Python 예외를 그 결과로 발생하는 `QueryCanceled`로 덮어쓰지 않음(ticket [#593](https://github.com/psycopg/psycopg/issues/593)).
- `None`을 사용해 [`Connection.read_only`](api/connections.md#psycopg.Connection.read_only "psycopg.Connection.read_only")와 [`deferrable`](api/connections.md#psycopg.Connection.deferrable "psycopg.Connection.deferrable")을 기본값으로 재설정하는 동작 수정(ticket [#612](https://github.com/psycopg/psycopg/issues/612)).
- Python 3.12 지원 추가.

### Psycopg 3.1.9

- `sql_ascii` 인코딩의 연결을 사용하는 [`fetch()`](api/types.md#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 수정(ticket [#503](https://github.com/psycopg/psycopg/issues/503)).
- Python 패키지에서 열린 파일이 많을 때 발생하던 “filedescriptor out of range” 수정(ticket [#532](https://github.com/psycopg/psycopg/issues/532)).
- psycopg2에서 가능했던 것처럼 JSON dumper를 `dict`나 다른 임의의 객체에 등록할 수 있도록 허용(ticket [#541](https://github.com/psycopg/psycopg/issues/541)).
- 비동기 연결에서 프로세스 인터럽트 시 실행 중인 쿼리를 취소하는 동작 수정(ticket [#543](https://github.com/psycopg/psycopg/issues/543)).
- 바이너리 프로토콜을 사용하는 동일한 쿼리에서 타입이 서로 다른 ROW 값을 로드하는 동작 수정(ticket [#545](https://github.com/psycopg/psycopg/issues/545)).
- 재귀 복합 타입의 덤프 수정(ticket [#547](https://github.com/psycopg/psycopg/issues/547)).

### Psycopg 3.1.8

- [`fetch()`](api/types.md#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch")가 찾는 타입이 없을 때 서버 로그를 어지럽히지 않음(ticket [#473](https://github.com/psycopg/psycopg/issues/473)).
- [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")를 `returning=True`로 호출하면 [`Cursor.rowcount`](api/cursors.md#psycopg.Cursor.rowcount "psycopg.Cursor.rowcount")를 각 결과 집합의 행 수로 설정(ticket [#479](https://github.com/psycopg/psycopg/issues/479)).
- [`ClientCursor`](api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor")와 함께 사용할 때의 [`fetch()`](api/types.md#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 수정(ticket [#484](https://github.com/psycopg/psycopg/issues/484)).

### Psycopg 3.1.7

- 행 팩토리를 사용하는 서버 측 커서 수정(ticket [#464](https://github.com/psycopg/psycopg/issues/464)).

### Psycopg 3.1.6

- 행 팩토리를 사용하는 커서의 `cursor.copy()` 수정(ticket [#460](https://github.com/psycopg/psycopg/issues/460)).

### Psycopg 3.1.5

- psycopg2에 비해 배열 로드가 느리던 문제 수정(ticket [#359](https://github.com/psycopg/psycopg/issues/359)).
- 네트워크 통신 관련 성능 개선(ticket [#414](https://github.com/psycopg/psycopg/issues/414)).
- `pq.Encoding` 메서드가 `memoryview` 대신 `bytes`를 반환(ticket [#422](https://github.com/psycopg/psycopg/issues/422)).
- 결과에 가져올 행이 없을 때 [`Cursor.rownumber`](api/cursors.md#psycopg.Cursor.rownumber "psycopg.Cursor.rownumber")가 `None`을 반환하도록 수정(ticket [#437](https://github.com/psycopg/psycopg/issues/437)).
- `TypeAlias`에 별칭을 지정하여 Pyright에서 발생하던 오류를 방지(ticket [#439](https://github.com/psycopg/psycopg/issues/439)).
- `varchar`와 `name` 타입에 사용하는 [`Copy.set_types()`](api/copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types") 수정(ticket [#452](https://github.com/psycopg/psycopg/issues/452)).
- [행 팩토리](advanced/rows.md#row-factories) 사용 시 성능 개선(ticket [#457](https://github.com/psycopg/psycopg/issues/457)).

### Psycopg 3.1.4

- PostgreSQL 15에 정의된 [오류 클래스](api/errors.md#sqlstate-exceptions) 포함.
- Python 3.11 지원 추가(ticket [#305](https://github.com/psycopg/psycopg/issues/305)).
- PostgreSQL 15.0의 libpq로 바이너리 패키지 빌드.

### Psycopg 3.1.3

- [`Cursor.stream()`](api/cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")이 중간에 종료되면 연결 상태를 복원(ticket [#382](https://github.com/psycopg/psycopg/issues/382)).
- 3.1에서 도입된, ASCII가 아닌 어트리뷰트 이름에 대한 named tuple 이름 변환 규칙이 달라진 회귀 수정(ticket [#386](https://github.com/psycopg/psycopg/issues/386)).
- [`ClientCursor`](api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor")에서 이스케이프된 퍼센트 기호(`%%`)가 있는 쿼리의 처리 수정(ticket [#399](https://github.com/psycopg/psycopg/issues/399)).
- 파이프라인 모드에서 BEGIN 문이 중복으로 실행될 수 있던 문제 수정(ticket [#401](https://github.com/psycopg/psycopg/issues/401)).

### Psycopg 3.1.2

- Windows에서 문제를 일으키는 특정 유효하지 않은 시간대의 처리 수정(ticket [#371](https://github.com/psycopg/psycopg/issues/371)).
- loader 초기화가 실패할 때 발생하던 segfault 수정(ticket [#372](https://github.com/psycopg/psycopg/issues/372)).
- 암시적 트랜잭션을 사용하는 파이프라인 안에서 [`Connection.transaction()`](api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction")에 진입할 때 유효하지 않은 SAVEPOINT가 실행되던 문제 수정(ticket [#374](https://github.com/psycopg/psycopg/issues/374)).
- [`ClientCursor`](api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor")에서 이름 있는 매개변수가 반복되는 쿼리 수정(ticket [#378](https://github.com/psycopg/psycopg/issues/378)).
- macOS arm64(Apple M1) 바이너리 패키지 배포(ticket [#344](https://github.com/psycopg/psycopg/issues/344)).

### Psycopg 3.1.1

- 비표준 경로에 libpq를 설치하는 Homebrew의 손상된 설치를 우회(ticket [#364](https://github.com/psycopg/psycopg/issues/364))
- 포트를 지정하지 않은 비동기 연결에서 발생할 수 있던 “unrecognized service” 오류 수정(ticket [#366](https://github.com/psycopg/psycopg/issues/366)).

## Psycopg 3.1

- [파이프라인 모드](advanced/pipeline.md#pipeline-mode) 추가(ticket [#74](https://github.com/psycopg/psycopg/issues/74)).
- [클라이언트 측 바인딩 커서](advanced/cursors.md#client-side-binding-cursors) 추가(ticket [#101](https://github.com/psycopg/psycopg/issues/101)).
- [`psycopg.crdb`](api/crdb.md#module-psycopg.crdb "psycopg.crdb")에 [CockroachDB](https://www.cockroachlabs.com/) 지원 추가(ticket [#313](https://github.com/psycopg/psycopg/issues/313)).
- [2단계 커밋](basic/transactions.md#two-phase-commit) 지원 추가(ticket [#72](https://github.com/psycopg/psycopg/issues/72)).
- [Enum 변환](basic/adapt.md#adapt-enum) 추가(ticket [#274](https://github.com/psycopg/psycopg/issues/274)).
- 쿼리 결과를 가져오기 위한 `returning` 매개변수를 [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")에 추가(ticket [#164](https://github.com/psycopg/psycopg/issues/164)).
- 내부적으로 배치 모드를 사용하여 [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany") 성능 개선(ticket [#145](https://github.com/psycopg/psycopg/issues/145)).
- [`copy()`](api/cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")에 매개변수 추가.
- [COPY Writer 객체](api/copy.md#copy-writers) 추가.
- [`AsyncConnection.connect()`](api/connections.md#psycopg.AsyncConnection.connect "psycopg.AsyncConnection.connect")에서 도메인 이름을 비동기적으로 해석(ticket [#259](https://github.com/psycopg/psycopg/issues/259)).
- [`pq.PGconn.trace()`](api/pq.md#psycopg.pq.PGconn.trace "psycopg.pq.PGconn.trace") 및 관련 추적 함수 추가(ticket [#167](https://github.com/psycopg/psycopg/issues/167)).
- [`Connection`](api/connections.md#psycopg.Connection "psycopg.Connection") 초기화에 `prepare_threshold` 매개변수 추가(ticket [#200](https://github.com/psycopg/psycopg/issues/200)).
- [`Connection`](api/connections.md#psycopg.Connection "psycopg.Connection") 초기화에 `cursor_factory` 매개변수 추가.
- [`Error.pgconn`](api/errors.md#psycopg.Error.pgconn "psycopg.Error.pgconn")과 [`Error.pgresult`](api/errors.md#psycopg.Error.pgresult "psycopg.Error.pgresult") 어트리뷰트 추가(ticket [#242](https://github.com/psycopg/psycopg/issues/242)).
- [**PEP 675**](https://peps.python.org/pep-0675/)에 따라 쿼리를 [`LiteralString`](../python/library/typing.md#typing.LiteralString "(in Python v3.15)")으로 제한(ticket [#323](https://github.com/psycopg/psycopg/issues/323)).
- [`sql.Literal`](api/sql.md#psycopg.sql.Literal "psycopg.sql.Literal")로 변환된 값에 명시적 타입 캐스트 추가(ticket [#205](https://github.com/psycopg/psycopg/issues/205)).
- Python 3.6 지원 중단.

### Psycopg 3.0.17

- Python 패키지를 사용하는 일부 Linux 시스템에서 fork 시 발생하던 segfault 수정(ticket [#300](https://github.com/psycopg/psycopg/issues/300)).
- Python 패키지를 사용할 때 bytea를 memoryview가 아닌 bytes로 로드.

### Psycopg 3.0.16

- SHOW 이후 [`rowcount`](api/cursors.md#psycopg.Cursor.rowcount "psycopg.Cursor.rowcount")가 누락되던 문제 수정(ticket [#343](https://github.com/psycopg/psycopg/issues/343)).
- macOS arm64 패키지를 빌드하는 스크립트 추가(ticket [#162](https://github.com/psycopg/psycopg/issues/162)).

### Psycopg 3.0.15

- COPY에서 출력할 수 없는 문자의 잘못된 이스케이프 수정(그럼에도 PostgreSQL은 올바르게 해석했음).
- [`stream()`](api/cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")에서 오류가 발생한 뒤 연결을 사용 가능한 상태로 복원.
- 범위를 벗어난 바이너리 interval을 로드할 때 [`OverflowError`](../python/builtins/exceptions.md#OverflowError "(in Python v3.15)") 대신 [`DataError`](api/errors.md#psycopg.DataError "psycopg.DataError") 예외를 발생시킴.
- `manylinux2014` 휠 패키지 배포(ticket [#124](https://github.com/psycopg/psycopg/issues/124)).

### Psycopg 3.0.14

- 타입이 섞인 배열을 덤프할 때 [`DataError`](api/errors.md#psycopg.DataError "psycopg.DataError") 예외를 발생시킴(ticket [#301](https://github.com/psycopg/psycopg/issues/301)).
- sqlstate가 비어 있는 잘못된 서버 결과의 처리 수정(ticket [#303](https://github.com/psycopg/psycopg/issues/303)).
- ppc64le/musllinux에서 잘못된 Float4 변환 수정(ticket [#304](https://github.com/psycopg/psycopg/issues/304)).

### Psycopg 3.0.13

- [`Cursor.stream()`](api/cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")이 느리던 문제 수정(ticket [#286](https://github.com/psycopg/psycopg/issues/286)).
- 서버가 나쁜 실행 계획을 선택하게 할 수 있던, 정수 리스트의 oid 수정(ticket [#293](https://github.com/psycopg/psycopg/issues/293)).
- 닫힌 연결에서 [`Connection.cancel()`](api/connections.md#psycopg.Connection.cancel "psycopg.Connection.cancel")을 호출하면 오류 대신 아무 동작도 하지 않도록 변경.

### Psycopg 3.0.12

- [`Copy.write()`](api/copy.md#psycopg.Copy.write "psycopg.Copy.write") 입력으로 `bytearray`/`memoryview` 데이터도 허용(ticket [#254](https://github.com/psycopg/psycopg/issues/254)).
- Python 패키지에서 텍스트 모드로 [`IntEnum`](../python/library/enum.md#enum.IntEnum "(in Python v3.15)")을 덤프하는 동작 수정.

### Psycopg 3.0.11

- 차원 정보가 있는 배열을 로드할 때 발생하던 [`DataError`](api/errors.md#psycopg.DataError "psycopg.DataError") 수정(ticket [#253](https://github.com/psycopg/psycopg/issues/253)).
- 메모리 오류가 발생한 경우 COPY 도중 멈추던 문제 수정(ticket [#255](https://github.com/psycopg/psycopg/issues/255)).
- COPY 작업자 스레드의 오류 전파 수정(ticket [#255](https://github.com/psycopg/psycopg/issues/255)에서 언급됨).

### Psycopg 3.0.10

- Ctrl-C로 쿼리를 중단한 뒤 연결을 작동하는 상태로 유지(ticket [#231](https://github.com/psycopg/psycopg/issues/231)).
- COPY … TO STDOUT 작업 이후의 [`Cursor.description`](api/cursors.md#psycopg.Cursor.description "psycopg.Cursor.description") 수정(ticket [#235](https://github.com/psycopg/psycopg/issues/235)).
- FreeBSD 및 아마도 다른 BSD 계열에서의 빌드 수정(ticket [#241](https://github.com/psycopg/psycopg/issues/241)).

### Psycopg 3.0.9

- 알 수 없는 코드를 받았을 때 [`Error.sqlstate`](api/errors.md#psycopg.Error.sqlstate "psycopg.Error.sqlstate")를 설정(ticket [#225](https://github.com/psycopg/psycopg/issues/225)).
- 시간대를 처리하기 위해 Windows에서 `tzdata` 패키지를 의존성으로 추가(ticket [#223](https://github.com/psycopg/psycopg/issues/223)).

### Psycopg 3.0.8

- 가능한 경우 연결 문자열에 지정된 `client_encoding`으로 연결 오류를 디코딩(ticket [#194](https://github.com/psycopg/psycopg/issues/194)).
- 인터프리터 종료 중 객체 삭제 시 발생할 수 있던 경고 수정(ticket [#198](https://github.com/psycopg/psycopg/issues/198)).
- COPY … TO STDOUT 중 오류가 발생한 뒤 연결을 ACTIVE 상태로 남겨 두지 않음(ticket [#203](https://github.com/psycopg/psycopg/issues/203)).

### Psycopg 3.0.7

- 입력 시퀀스가 없는 [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")에서 발생하던 크래시 수정(ticket [#179](https://github.com/psycopg/psycopg/issues/179)).
- 행을 반환하지 않는 [`executemany()`](api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany") 이후의 잘못된 [`rowcount`](api/cursors.md#psycopg.Cursor.rowcount "psycopg.Cursor.rowcount") 수정(ticket [#178](https://github.com/psycopg/psycopg/issues/178)).

### Psycopg 3.0.6

- 연결이 닫힌 경우에도 [`Cursor.description`](api/cursors.md#psycopg.Cursor.description "psycopg.Cursor.description")을 사용할 수 있도록 허용(ticket [#172](https://github.com/psycopg/psycopg/issues/172)).
- 연결이 닫힌 경우 [`ServerCursor.close()`](api/cursors.md#psycopg.ServerCursor.close "psycopg.ServerCursor.close")에서 예외를 발생시키지 않음(ticket [#173](https://github.com/psycopg/psycopg/issues/173)).
- 연결이 닫힌 경우 [`Connection.cursor()`](api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")에서 실패(ticket [#174](https://github.com/psycopg/psycopg/issues/174)).
- 트랜잭션 컨텍스트에서 순서에 맞지 않게 빠져나가는 것이 감지되면 [`ProgrammingError`](api/errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError") 예외를 발생시킴(tickets [#176](https://github.com/psycopg/psycopg/issues/176), [#177](https://github.com/psycopg/psycopg/issues/177)).
- [`ConnStatus`](api/pq.md#psycopg.pq.ConnStatus "psycopg.pq.ConnStatus") enum에 `CHECK_STANDBY` 값 추가.

### Psycopg 3.0.5

- macOS에서 보고되었지만 다른 플랫폼에서도 발생할 수 있는 “Too many open files” OS 오류 수정(ticket [#158](https://github.com/psycopg/psycopg/issues/158)).
- 트랜잭션 블록이 오류로 종료되고 롤백이 실패할 때 예외를 덮어쓰지 않음(ticket [#165](https://github.com/psycopg/psycopg/issues/165)).

### Psycopg 3.0.4

- 엄격한 문자열 비교를 켠 상태에서도 모듈을 사용할 수 있도록 허용(ticket [#147](https://github.com/psycopg/psycopg/issues/147)).
- `-W error` 모드로 실행되는 Python 3.6에서 발생하던, `backport.zoneinfo` [티켓 #109](https://github.com/pganssle/zoneinfo/issues/109) 관련 segfault 수정.
- [CVE-2021-23222](https://www.postgresql.org/support/security/CVE-2021-23222/)의 영향을 받지 않는 libpq 버전으로 바이너리 패키지 빌드(ticket [#149](https://github.com/psycopg/psycopg/issues/149)).

### Psycopg 3.0.3

- Alpine Linux와 호환되는 musllinux 바이너리 패키지 릴리스(ticket [#141](https://github.com/psycopg/psycopg/issues/141)).
- 디버그 심벌을 제거하여 바이너리 패키지 크기 축소(ticket [#142](https://github.com/psycopg/psycopg/issues/142)).
- `psycopg_binary` 패키지에 타이핑 정보 포함.

### Psycopg 3.0.2

- [`sql.SQL.join()`](api/sql.md#psycopg.sql.SQL.join "psycopg.sql.SQL.join")의 타입 힌트 수정(ticket [#127](https://github.com/psycopg/psycopg/issues/127)).
- [`Connection.notifies()`](api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies")의 타입 힌트 수정(ticket [#128](https://github.com/psycopg/psycopg/issues/128)).
- 이터러블이 아닌 값과 슬라이스로 `MultiRange.__setitem__()`을 호출하는 동작을 수정하여, 이제 [`TypeError`](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") 예외를 발생시킴(ticket [#129](https://github.com/psycopg/psycopg/issues/129)).
- close() 이후 서버 측 커서 메서드가 비활성화되지 않던 문제 수정(ticket [#125](https://github.com/psycopg/psycopg/issues/125)).

### Psycopg 3.0.1

- 쿼리는 같지만 매개변수 타입이 다른 상태로 커서를 재사용할 때 잘못된 dumper를 사용하던 문제 수정(ticket [#112](https://github.com/psycopg/psycopg/issues/112)).

## Psycopg 3.0

첫 번째 안정 릴리스. 3.0b1에서 변경된 사항:

- [Shapely를 사용한 geometry 변환](basic/pgtypes.md#adapt-shapely) 추가(ticket [#80](https://github.com/psycopg/psycopg/issues/80)).
- [다중 범위 변환](basic/pgtypes.md#adapt-multirange) 추가(ticket [#75](https://github.com/psycopg/psycopg/issues/75)).
- [`pq.__build_version__`](api/pq.md#psycopg.pq.__build_version__ "psycopg.pq.__build_version__") 상수 추가.
- COPY에 확장 프로토콜을 사용하지 않음(tickets [#78](https://github.com/psycopg/psycopg/issues/78), [#82](https://github.com/psycopg/psycopg/issues/82)).
- [`connect()`](api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect")에 `context` 매개변수 추가(ticket [#83](https://github.com/psycopg/psycopg/issues/83)).
- [`set_types()`](api/copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types") 이후 oid로 dumper를 선택하는 동작 수정.
- `Connection.client_encoding` 제거. 읽으려면 [`ConnectionInfo.encoding`](api/objects.md#psycopg.ConnectionInfo.encoding "psycopg.ConnectionInfo.encoding")을, 변경하려면 `SET` 문을 사용하십시오.
- Python 3.10용 바이너리 패키지 추가(ticket [#103](https://github.com/psycopg/psycopg/issues/103)).

### Psycopg 3.0b1

- PyPI에 첫 공개 릴리스.
