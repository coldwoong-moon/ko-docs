<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/pq.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `pq`: libpq 래퍼 모듈

Psycopg는 PostgreSQL 클라이언트 라이브러리인 [libpq](https://www.postgresql.org/docs/current/libpq.html)를 중심으로 만들어졌습니다. libpq는 네트워크 통신의 대부분을 수행하고 쿼리 결과를 C 구조체로 반환합니다.

라이브러리의 저수준 함수는 `psycopg.pq` 모듈의 객체로 노출됩니다.

## `pq` 모듈 구현

이 모듈에는 실제로 여러 구현이 있으며, 모두 같은 인터페이스를 제공합니다. 현재 구현은 다음과 같습니다.

- `python`: [`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)") 모듈을 사용해 구현한 순수 Python 구현입니다. 다른 구현보다 느리지만 설치하는 데 C 컴파일러가 필요하지 않습니다. 시스템에 libpq가 설치되어 있어야 합니다.
- `c`: libpq 래퍼의 C 구현입니다(더 정확히는 [Cython](https://cython.org/)으로 구현). `python` 구현보다 훨씬 빠르지만, 클라이언트 컴퓨터에 개발 패키지가 설치되어 있어야 합니다. `c` extra를 사용해, 즉 `pip install "psycopg[c]"`를 실행해 설치할 수 있습니다.
- `binary`: 필요한 라이브러리가 모두 포함된, 미리 컴파일된 C 구현입니다. 다루기 가장 쉽고 빠르게 설치되며 개발 도구나 클라이언트 라이브러리가 필요하지 않습니다. 하지만 모든 플랫폼에서 사용할 수 있는 것은 아닙니다. `binary` extra를 사용해, 즉 `pip install "psycopg[binary]"`를 실행해 설치할 수 있습니다.

현재 사용 중인 구현은 [`__impl__`](#psycopg.pq.__impl__ "psycopg.pq.__impl__") 모듈 상수에서 확인할 수 있습니다.

임포트 시점에 Psycopg 3은 사용할 수 있는 최선의 구현을 사용하려고 하며, 사용할 수 있는 것이 없으면 실패합니다. 환경 변수 [`PSYCOPG_IMPL`](#envvar-PSYCOPG_IMPL)을 내보내 특정 구현을 강제로 사용하게 할 수 있습니다. 요청한 구현을 사용할 수 없으면 라이브러리 임포트가 실패합니다:

```python
$ PSYCOPG_IMPL=c python -c "import psycopg"
Traceback (most recent call last):
   ...
ImportError: couldn't import requested psycopg 'c' implementation: No module named 'psycopg_c'
```

**PSYCOPG_IMPL**
  설정하면 libpq 래퍼의 특정 구현을 강제로 사용합니다: `python`, `c`, `binary`.

## 모듈 내용

**psycopg.pq.__impl__: str = 'python'**
  현재 로드된 `psycopg.pq` 패키지의 구현.

  가능한 값으로는 `python`, `c`, `binary`가 있습니다.

  구현은 자동으로 선택되지만 [`PSYCOPG_IMPL`](#envvar-PSYCOPG_IMPL) 환경 변수를 설정해 강제할 수 있습니다.

**psycopg.pq.version() → int**
  현재 로드된 libpq의 버전 번호를 반환합니다.

  이 숫자는 [`server_version`](objects.md#psycopg.ConnectionInfo.server_version "psycopg.ConnectionInfo.server_version")과 형식이 같습니다.

  사용하는 libpq 라이브러리가 너무 오래되었다면 일부 기능을 사용할 수 없을 수 있습니다.

  더 보기

  `PQlibVersion()` 함수

**psycopg.pq.__build_version__: int = 160016**
  C 패키지를 빌드할 때 사용한 libpq 버전.

  사용할 수 있는 경우, 속도 향상 모듈(`c`, `binary`)을 빌드하는 데 사용한 libpq를 나타내는, [`server_version`](objects.md#psycopg.ConnectionInfo.server_version "psycopg.ConnectionInfo.server_version")과 같은 형식의 숫자.

  빌드에 사용한 버전이 너무 오래되었다면 일부 기능을 사용할 수 없을 수 있습니다.

## libpq 구조체와 함수를 감싸는 객체

이 객체들은 최소한의 변경만으로 libpq 함수를 노출합니다. 이름은 `PQ` 접두사를 뺀 libpq 이름을 스네이크 케이스로 바꾼 것입니다. 예를 들어 [`PGconn.exec_params()`](#psycopg.pq.PGconn.exec_params "psycopg.pq.PGconn.exec_params")는 `PQexecParams()`를 감쌉니다. 문자열은 `bytes`로, 숫자와 enum 값은 `int`로 전달되고 반환됩니다.

libpq 함수와 달리 이 메서드들은 libpq가 오류 코드를 반환하거나 연결이 닫혀 있으면 예외를 발생시킵니다. 함수에 로드된 것보다 새로운 libpq 버전이 필요하면 [`NotSupportedError`](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError")도 발생시킵니다([`version()`](#psycopg.pq.version "psycopg.pq.version") 참고).

**class psycopg.pq.PGconn**
  libpq 연결의 Python 표현.

  **pgconn_ptr: int | None**
    바탕이 되는 `PGconn` 구조체에 대한 포인터(정수).

    연결이 닫혀 있으면 `None`.

    이 값을 사용해, Psycopg가 (현재) 감싸지 않은 libpq 함수에 구조체를 전달할 수 있습니다. C에서 전달할 수도 있고, Python에서 [`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)") 같은 FFI 라이브러리를 사용해 전달할 수도 있습니다.

  데이터베이스에 연결하기

  **classmethod connect(*conninfo: bytes*) → [PGconn](#psycopg.pq.PGconn "psycopg.pq.pq_ctypes.PGconn")**
    블로킹 방식으로 데이터베이스에 새 연결을 엽니다.

    **매개변수:**
      **conninfo** – 연결 문자열.

    **반환:**
      새 연결 객체. 연결에 실패해도 반환됩니다. 성공했는지 확인하려면 [`status`](#psycopg.pq.PGconn.status "psycopg.pq.PGconn.status")를 확인하세요.

    자세한 내용은 `PQconnectdb()` 문서를 참고하세요.

  **classmethod connect_start(*conninfo: bytes*) → [PGconn](#psycopg.pq.PGconn "psycopg.pq.pq_ctypes.PGconn")**
    데이터베이스에 논블로킹 연결을 시작합니다.

    **매개변수:**
      **conninfo** – 연결 문자열.

    **반환:**
      새 연결 객체. 연결이 맺어지거나 실패할 때까지, [`socket`](#psycopg.pq.PGconn.socket "psycopg.pq.PGconn.socket")에서 기다리면서 이 객체의 [`connect_poll()`](#psycopg.pq.PGconn.connect_poll "psycopg.pq.PGconn.connect_poll")을 호출하세요.

    자세한 내용은 `PQconnectStart()` 문서를 참고하세요.

  **connect_poll() → int**
    [`connect_start()`](#psycopg.pq.PGconn.connect_start "psycopg.pq.PGconn.connect_start")로 시작한 논블로킹 연결을 진행합니다.

    **반환:**
      [`socket`](#psycopg.pq.PGconn.socket "psycopg.pq.PGconn.socket")이 읽거나 쓸 준비가 될 때까지 기다려야 하는지, 또는 연결이 맺어졌거나 실패했는지를 알려 주는 [`PollingStatus`](#psycopg.pq.PollingStatus "psycopg.pq.PollingStatus") 값.

    자세한 내용은 `PQconnectPoll()` 문서를 참고하세요.

  **finish()**
    서버와의 연결을 닫고 libpq 객체를 해제합니다.

    이 메서드는 두 번 이상 호출할 수 있습니다. 객체가 삭제될 때 자동으로 호출됩니다.

    자세한 내용은 `PQfinish()` 문서를 참고하세요.

  **reset()**
    블로킹 방식으로 서버와의 통신 채널을 초기화합니다.

    같은 매개변수를 사용해 연결을 닫았다가 다시 엽니다.

    자세한 내용은 `PQreset()` 문서를 참고하세요.

  **reset_start()**
    서버와의 연결을 논블로킹 방식으로 초기화하기 시작합니다.

    [`connect_start()`](#psycopg.pq.PGconn.connect_start "psycopg.pq.PGconn.connect_start")와 [`connect_poll()`](#psycopg.pq.PGconn.connect_poll "psycopg.pq.PGconn.connect_poll")에서처럼, [`reset_poll()`](#psycopg.pq.PGconn.reset_poll "psycopg.pq.PGconn.reset_poll")을 호출해 작업을 완료하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 초기화를 시작할 수 없는 경우.

    자세한 내용은 `PQresetStart()` 문서를 참고하세요.

  **reset_poll() → int**
    [`reset_start()`](#psycopg.pq.PGconn.reset_start "psycopg.pq.PGconn.reset_start")로 시작한 논블로킹 초기화를 진행합니다.

    **반환:**
      [`PollingStatus`](#psycopg.pq.PollingStatus "psycopg.pq.PollingStatus") 값.

    자세한 내용은 `PQresetPoll()` 문서를 참고하세요.

  **classmethod ping(*conninfo: bytes*) → int**
    연결을 열지 않고 서버의 상태를 보고합니다.

    **매개변수:**
      **conninfo** – 연결 문자열.

    **반환:**
      [`Ping`](#psycopg.pq.Ping "psycopg.pq.Ping") 값.

    자세한 내용은 `PQping()` 문서를 참고하세요.

  **info: list[[ConninfoOption](#psycopg.pq.ConninfoOption "psycopg.pq.misc.ConninfoOption")]**
    연결이 사용하는 연결 옵션([`ConninfoOption`](#psycopg.pq.ConninfoOption "psycopg.pq.ConninfoOption") 객체).

    자세한 내용은 `PQconninfo()` 문서를 참고하세요.

  연결 상태

  **status: int**
    연결의 상태([`ConnStatus`](#psycopg.pq.ConnStatus "psycopg.pq.ConnStatus") 값).

    자세한 내용은 `PQstatus()` 문서를 참고하세요.

  **transaction_status: int**
    서버의 현재 트랜잭션 상태([`TransactionStatus`](#psycopg.pq.TransactionStatus "psycopg.pq.TransactionStatus") 값).

    자세한 내용은 `PQtransactionStatus()` 문서를 참고하세요.

  **parameter_status(*name: bytes*) → bytes | None**
    서버의 현재 매개변수 설정을 조회합니다.

    **매개변수:**
      **name** – 매개변수의 이름. 예를 들어 `b"server_version"`이나 `b"client_encoding"`.

    **반환:**
      매개변수의 값. 서버가 보고하지 않았다면 `None`.

    자세한 내용은 `PQparameterStatus()` 문서를 참고하세요.

  **db: bytes**
    연결의 데이터베이스 이름.

    자세한 내용은 `PQdb()` 문서를 참고하세요.

  **user: bytes**
    연결의 사용자 이름.

    자세한 내용은 `PQuser()` 문서를 참고하세요.

  **password: bytes**
    연결의 비밀번호.

    자세한 내용은 `PQpass()` 문서를 참고하세요.

  **host: bytes**
    활성 연결의 서버 호스트 이름.

    호스트 이름, IP 주소, 또는 Unix 소켓을 통해 연결한 경우 디렉터리 경로일 수 있습니다.

    자세한 내용은 `PQhost()` 문서를 참고하세요.

  **hostaddr: bytes**
    활성 연결의 서버 IP 주소.

    Unix 소켓을 통해 연결한 경우 비어 있습니다.

    **예외 발생:**
      [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 12보다 오래된 경우.

    자세한 내용은 `PQhostaddr()` 문서를 참고하세요.

  **port: bytes**
    활성 연결의 포트.

    자세한 내용은 `PQport()` 문서를 참고하세요.

  **tty: bytes**
    연결의 디버그 TTY.

    서버는 더 이상 이 설정을 사용하지 않으므로 값은 항상 비어 있습니다.

    자세한 내용은 `PQtty()` 문서를 참고하세요.

  **options: bytes**
    연결 요청에 전달된 명령줄 옵션.

    자세한 내용은 `PQoptions()` 문서를 참고하세요.

  **error_message: bytes**
    연결에서 수행한 작업이 가장 최근에 생성한 오류 메시지.

    오류가 없으면 메시지는 비어 있습니다. 여러 줄일 수 있으며, 보통 끝에 줄 바꿈 문자가 있습니다.

    자세한 내용은 `PQerrorMessage()` 문서를 참고하세요.

  **get_error_message(*encoding: str = ''*) → str**
    [`error_message`](#psycopg.pq.PGconn.error_message "psycopg.pq.PGconn.error_message")를 표시하기 좋게 정리한 문자열로 반환합니다.

    **매개변수:**
      **encoding** – 메시지를 디코딩할 인코딩. 기본값은 연결의 클라이언트 인코딩입니다.

  **protocol_version: int**
    프런트엔드/백엔드 프로토콜의 주 버전(정수).

    현재는 항상 3입니다.

    자세한 내용은 `PQprotocolVersion()` 문서를 참고하세요.

  **full_protocol_version: int**
    부 버전을 포함한 프런트엔드/백엔드 프로토콜 버전.

    이 숫자는 주 버전에 10000을 곱하고 부 버전을 더한 값입니다. 예를 들어 프로토콜 3.2는 30002로 반환됩니다.

    **예외 발생:**
      [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 18보다 오래된 경우.

    자세한 내용은 `PQfullProtocolVersion()` 문서를 참고하세요.

    버전 3.3에 추가.

  **server_version: int**
    서버의 버전(정수).

    이 숫자는 [`server_version`](objects.md#psycopg.ConnectionInfo.server_version "psycopg.ConnectionInfo.server_version")과 형식이 같습니다.

    자세한 내용은 `PQserverVersion()` 문서를 참고하세요.

  **socket: int**
    서버에 연결된 소켓의 파일 디스크립터 번호.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 연결이 끊어진 경우.

    자세한 내용은 `PQsocket()` 문서를 참고하세요.

  **backend_pid: int**
    연결을 처리하는 서버 프로세스의 프로세스 ID.

    자세한 내용은 `PQbackendPID()` 문서를 참고하세요.

  **needs_password: bool**
    연결 인증 방식이 비밀번호를 요구했지만 사용할 수 있는 비밀번호가 없었으면 True.

    자세한 내용은 `PQconnectionNeedsPassword` 문서를 참고하세요.

  **used_password: bool**
    연결 인증 방식이 비밀번호를 사용했으면 True.

    자세한 내용은 `PQconnectionUsedPassword` 문서를 참고하세요.

  **used_gssapi: bool**
    연결 인증 방식이 GSSAPI를 사용했으면 True.

    자세한 내용은 `PQconnectionUsedGSSAPI` 문서를 참고하세요.

    버전 3.3에 추가.

  **ssl_in_use: bool**
    연결이 SSL을 사용하면 True.

    자세한 내용은 `PQsslInUse()` 문서를 참고하세요.

  명령 실행하기

  **exec_(*command: bytes*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    서버에 명령을 제출하고 결과를 기다립니다.

    **매개변수:**
      **command** – 실행할 명령. 세미콜론으로 구분된 둘 이상의 문을 포함할 수 있습니다.

    **반환:**
      명령의 결과. 서버에서 실패한 명령도 결과를 반환하므로 그 [`status`](#psycopg.pq.PGresult.status "psycopg.pq.PGresult.status")를 확인하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 서버로 보낼 수 없는 경우.

    자세한 내용은 `PQexec()` 문서를 참고하세요.

  **exec_params(**

    *command: bytes*,

    *param_values: Sequence[[abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer") | None] | None*,

    *param_types: Sequence[int] | None = None*,

    *param_formats: Sequence[int] | None = None*,

    *result_format: int = Format.TEXT*,

  ) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.PGresult")
    매개변수를 분리해 서버에 명령을 제출하고 결과를 기다립니다.

    **매개변수:**
      - **command** – 실행할 명령. 매개변수에는 `$1`, `$2` 등의 플레이스홀더를 사용합니다. 문은 하나만 허용됩니다.
      - **param_values** – 매개변수의 값(`bytes`나 다른 버퍼 객체). `NULL` 값에는 `None`을 사용하세요.
      - **param_types** – 매개변수 타입의 OID. 생략하거나 OID가 0이면 서버가 타입을 추론합니다.
      - **param_formats** – 각 매개변수의 [`Format`](#psycopg.pq.Format "psycopg.pq.Format"). 생략하면 모든 매개변수가 텍스트 형식입니다.
      - **result_format** – 결과에 요청하는 [`Format`](#psycopg.pq.Format "psycopg.pq.Format").

    **반환:**
      명령의 결과. 서버에서 실패한 명령도 결과를 반환하므로 그 [`status`](#psycopg.pq.PGresult.status "psycopg.pq.PGresult.status")를 확인하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQexecParams()` 문서를 참고하세요.

  **prepare(*name: bytes*, *command: bytes*, *param_types: Sequence[int] | None = None*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    준비된 문을 만들고 완료될 때까지 기다립니다.

    **매개변수:**
      - **name** – 문의 이름. `b""`는 이름 없는 문입니다.
      - **command** – 준비할 명령. 매개변수에는 `$1`, `$2` 등의 플레이스홀더를 사용합니다.
      - **param_types** – 매개변수 타입의 OID. 생략하거나 OID가 0이면 서버가 타입을 추론합니다.

    **반환:**
      명령의 결과. 서버에서 실패한 명령도 결과를 반환하므로 그 [`status`](#psycopg.pq.PGresult.status "psycopg.pq.PGresult.status")를 확인하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQprepare()` 문서를 참고하세요.

  **exec_prepared(**

    *name: bytes*,

    *param_values: Sequence[[abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")] | None*,

    *param_formats: Sequence[int] | None = None*,

    *result_format: int = 0*,

  ) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.PGresult")
    준비된 문을 실행하고 결과를 기다립니다.

    **매개변수:**
      - **name** – 준비된 문의 이름.
      - **param_values** – 매개변수의 값(`bytes`나 다른 버퍼 객체). `NULL` 값에는 `None`을 사용하세요.
      - **param_formats** – 각 매개변수의 [`Format`](#psycopg.pq.Format "psycopg.pq.Format"). 생략하면 모든 매개변수가 텍스트 형식입니다.
      - **result_format** – 결과에 요청하는 [`Format`](#psycopg.pq.Format "psycopg.pq.Format").

    **반환:**
      명령의 결과. 서버에서 실패한 명령도 결과를 반환하므로 그 [`status`](#psycopg.pq.PGresult.status "psycopg.pq.PGresult.status")를 확인하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQexecPrepared()` 문서를 참고하세요.

  **describe_prepared(*name: bytes*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    준비된 문에 대한 정보를 얻고 결과를 기다립니다.

    **매개변수:**
      **name** – 문의 이름. `b""`는 이름 없는 문입니다.

    **반환:**
      문의 매개변수([`nparams`](#psycopg.pq.PGresult.nparams "psycopg.pq.PGresult.nparams") 참고)와 열을 설명하는, 행이 없는 결과.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQdescribePrepared()` 문서를 참고하세요.

  **describe_portal(*name: bytes*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    포털에 대한 정보를 얻고 결과를 기다립니다.

    **매개변수:**
      **name** – 포털의 이름. 예를 들어 `DECLARE`로 선언한 커서의 이름. `b""`는 이름 없는 포털입니다.

    **반환:**
      포털의 열을 설명하는, 행이 없는 결과.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQdescribePortal()` 문서를 참고하세요.

  **close_prepared(*name: bytes*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    준비된 문을 닫고 완료될 때까지 기다립니다.

    **매개변수:**
      **name** – 문의 이름. `b""`는 이름 없는 문입니다.

    **반환:**
      명령의 결과. 서버에서 실패한 명령도 결과를 반환하므로 그 [`status`](#psycopg.pq.PGresult.status "psycopg.pq.PGresult.status")를 확인하세요.

    **예외 발생:**
      - [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.
      - [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 17보다 오래된 경우.

    자세한 내용은 `PQclosePrepared()` 문서를 참고하세요.

  **close_portal(*name: bytes*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    포털을 닫고 완료될 때까지 기다립니다.

    **매개변수:**
      **name** – 포털의 이름. `b""`는 이름 없는 포털입니다.

    **반환:**
      명령의 결과. 서버에서 실패한 명령도 결과를 반환하므로 그 [`status`](#psycopg.pq.PGresult.status "psycopg.pq.PGresult.status")를 확인하세요.

    **예외 발생:**
      - [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.
      - [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 17보다 오래된 경우.

    자세한 내용은 `PQclosePortal()` 문서를 참고하세요.

  **make_empty_result(*exec_status: int*) → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult")**
    주어진 상태의 빈 결과를 만듭니다.

    **매개변수:**
      **exec_status** – 결과의 [`ExecStatus`](#psycopg.pq.ExecStatus "psycopg.pq.ExecStatus").

    자세한 내용은 `PQmakeEmptyPGresult()` 문서를 참고하세요.

  **encrypt_password(*passwd: bytes*, *user: bytes*, *algorithm: bytes | None = None*) → bytes**
    PostgreSQL 비밀번호의 암호화된 형태를 반환합니다.

    자세한 내용은 `PQencryptPasswordConn` 문서를 참고하세요.

    ```python
    >>> enc = conn.info.encoding
    >>> encrypted = conn.pgconn.encrypt_password(password.encode(enc), rolename.encode(enc))
    b'SCRAM-SHA-256$4096:...
    ```

  **change_password(*user: bytes*, *passwd: bytes*)**
    PostgreSQL 비밀번호를 변경합니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 비밀번호를 변경하는 명령이 실패한 경우.

    자세한 내용은 `PQchangePassword` 문서를 참고하세요.

  비동기 명령 처리

  **send_query(*command: bytes*)**
    결과를 기다리지 않고 서버에 명령을 제출합니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **매개변수:**
      **command** – 실행할 명령.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQsendQuery()` 문서를 참고하세요.

  **send_query_params(**

    *command: bytes*,

    *param_values: Sequence[[abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer") | None] | None*,

    *param_types: Sequence[int] | None = None*,

    *param_formats: Sequence[int] | None = None*,

    *result_format: int = Format.TEXT*,

  )
    결과를 기다리지 않고, 매개변수를 분리해 서버에 명령을 제출합니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **매개변수:**
      - **command** – 실행할 명령. 매개변수에는 `$1`, `$2` 등의 플레이스홀더를 사용합니다.
      - **param_values** – 매개변수의 값(`bytes`나 다른 버퍼 객체). `NULL` 값에는 `None`을 사용하세요.
      - **param_types** – 매개변수 타입의 OID. 생략하거나 OID가 0이면 서버가 타입을 추론합니다.
      - **param_formats** – 각 매개변수의 [`Format`](#psycopg.pq.Format "psycopg.pq.Format"). 생략하면 모든 매개변수가 텍스트 형식입니다.
      - **result_format** – 결과에 요청하는 [`Format`](#psycopg.pq.Format "psycopg.pq.Format").

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQsendQueryParams()` 문서를 참고하세요.

  **send_prepare(*name: bytes*, *command: bytes*, *param_types: Sequence[int] | None = None*)**
    완료를 기다리지 않고 준비된 문을 만듭니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요. 매개변수는 [`prepare()`](#psycopg.pq.PGconn.prepare "psycopg.pq.PGconn.prepare")와 같습니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQsendPrepare()` 문서를 참고하세요.

  **send_query_prepared(**

    *name: bytes*,

    *param_values: Sequence[[abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer") | None] | None*,

    *param_formats: Sequence[int] | None = None*,

    *result_format: int = Format.TEXT*,

  )
    결과를 기다리지 않고 준비된 문을 실행합니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **매개변수:**
      - **name** – 준비된 문의 이름.
      - **param_values** – 매개변수의 값(`bytes`나 다른 버퍼 객체). `NULL` 값에는 `None`을 사용하세요.
      - **param_formats** – 각 매개변수의 [`Format`](#psycopg.pq.Format "psycopg.pq.Format"). 생략하면 모든 매개변수가 텍스트 형식입니다.
      - **result_format** – 결과에 요청하는 [`Format`](#psycopg.pq.Format "psycopg.pq.Format").

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQsendQueryPrepared()` 문서를 참고하세요.

  **send_describe_prepared(*name: bytes*)**
    결과를 기다리지 않고 준비된 문에 대한 정보를 얻습니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQsendDescribePrepared()` 문서를 참고하세요.

  **send_describe_portal(*name: bytes*)**
    결과를 기다리지 않고 포털에 대한 정보를 얻습니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.

    자세한 내용은 `PQsendDescribePortal()` 문서를 참고하세요.

  **send_close_prepared(*name: bytes*)**
    완료를 기다리지 않고 준비된 문을 닫습니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **예외 발생:**
      - [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.
      - [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 17보다 오래된 경우.

    자세한 내용은 `PQsendClosePrepared()` 문서를 참고하세요.

  **send_close_portal(*name: bytes*)**
    완료를 기다리지 않고 포털을 닫습니다.

    결과를 가져오려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **예외 발생:**
      - [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 명령을 보낼 수 없는 경우.
      - [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 17보다 오래된 경우.

    자세한 내용은 `PQsendClosePortal()` 문서를 참고하세요.

  **get_result() → [PGresult](#psycopg.pq.PGresult "psycopg.pq.pq_ctypes.PGresult") | None**
    기다리지 않고 보낸 명령의 다음 결과를 반환합니다.

    결과를 아직 사용할 수 없으면 이 메서드는 블로킹됩니다. 블로킹을 피하려면 [`consume_input()`](#psycopg.pq.PGconn.consume_input "psycopg.pq.PGconn.consume_input")을 호출하고 [`is_busy()`](#psycopg.pq.PGconn.is_busy "psycopg.pq.PGconn.is_busy")를 확인하세요.

    **반환:**
      다음 결과. 명령이 완료되어 결과가 더 없으면 `None`.

    자세한 내용은 `PQgetResult()` 문서를 참고하세요.

  **consume_input()**
    서버에서 온 데이터가 있으면 읽습니다.

    [`socket`](#psycopg.pq.PGconn.socket "psycopg.pq.PGconn.socket")이 읽을 준비가 되었을 때 호출한 다음, [`is_busy()`](#psycopg.pq.PGconn.is_busy "psycopg.pq.PGconn.is_busy")와 [`notifies()`](#psycopg.pq.PGconn.notifies "psycopg.pq.PGconn.notifies")를 확인해 받은 것을 처리하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 읽기에 실패한 경우.

    자세한 내용은 `PQconsumeInput()` 문서를 참고하세요.

  **is_busy() → int**
    명령이 진행 중이면 1을 반환합니다. [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")가 블로킹된다는 뜻입니다.

    블로킹 없이 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출할 수 있으면 0을 반환합니다.

    자세한 내용은 `PQisBusy()` 문서를 참고하세요.

  **nonblocking: int**
    연결의 논블로킹 상태(정수).

    연결이 논블로킹 모드이면 1, 블로킹 모드이면 0입니다. 값을 설정하면 모드가 바뀝니다. 논블로킹 모드에서는 명령을 보낼 때 모든 데이터가 전송될 때까지 기다리지 않습니다. 전송을 완료하려면 [`flush()`](#psycopg.pq.PGconn.flush "psycopg.pq.PGconn.flush")를 호출하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 모드를 설정하지 못한 경우.

    자세한 내용은 `PQsetnonblocking()`과 `PQisnonblocking()`을 참고하세요.

  **flush() → int**
    서버로 보내기 위해 큐에 있는 데이터를 보내려고 시도합니다.

    **반환:**
      모든 데이터를 보냈거나 보낼 데이터가 없었으면 0. 아직 모든 데이터를 보내지 못했으면 1이며, 이 경우 [`socket`](#psycopg.pq.PGconn.socket "psycopg.pq.PGconn.socket")이 쓸 준비가 될 때까지 기다렸다가 `flush()`를 다시 호출하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 전송에 실패했거나 연결이 닫혀 있는 경우.

    자세한 내용은 `PQflush()` 문서를 참고하세요.

  **set_single_row_mode()**
    방금 보낸 명령의 결과를 한 번에 한 행씩 반환합니다.

    [`send_query()`](#psycopg.pq.PGconn.send_query "psycopg.pq.PGconn.send_query")나 비슷한 메서드를 호출한 직후, [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하기 전에 호출하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 모드를 설정할 수 없는 경우.

    자세한 내용은 `PQsetSingleRowMode()` 문서를 참고하세요.

  **set_chunked_rows_mode(*size: int*)**
    방금 보낸 명령의 결과를 행의 청크로 반환합니다.

    [`send_query()`](#psycopg.pq.PGconn.send_query "psycopg.pq.PGconn.send_query")나 비슷한 메서드를 호출한 직후, [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하기 전에 호출하세요.

    **매개변수:**
      **size** – 각 결과에 들어가는 최대 행 수.

    **예외 발생:**
      - [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 모드를 설정할 수 없는 경우.
      - [**NotSupportedError**](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError") – libpq 버전이 17보다 오래된 경우.

    자세한 내용은 `PQsetChunkedRowsMode()` 문서를 참고하세요.

  파이프라인 모드

  **pipeline_status: int**
    현재 파이프라인 모드 상태([`PipelineStatus`](#psycopg.pq.PipelineStatus "psycopg.pq.PipelineStatus") 값).

    libpq 버전이 14보다 오래되었다면 항상 [`OFF`](#psycopg.pq.PipelineStatus.OFF "psycopg.pq.PipelineStatus.OFF")입니다.

    자세한 내용은 `PQpipelineStatus()` 문서를 참고하세요.

  **enter_pipeline_mode()**
    파이프라인 모드에 진입합니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 파이프라인 모드에 진입하지 못한 경우.

  **exit_pipeline_mode()**
    파이프라인 모드를 종료합니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 파이프라인 모드를 종료하지 못한 경우.

  **pipeline_sync()**
    파이프라인에 동기화 지점을 표시합니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 연결이 파이프라인 모드가 아니거나 동기화에 실패한 경우.

  **send_flush_request()**
    서버에 출력 버퍼를 플러시해 달라는 요청을 보냅니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 플러시 요청이 실패한 경우.

  명령 취소하기

  **cancel_conn() → [PGcancelConn](#psycopg.pq.PGcancelConn "psycopg.pq.pq_ctypes.PGcancelConn")**
    취소 요청을 보낼 수 있는 연결을 만듭니다.

    자세한 내용은 `PQcancelCreate` 문서를 참고하세요.

  **get_cancel() → [PGcancel](#psycopg.pq.PGcancel "psycopg.pq.pq_ctypes.PGcancel")**
    명령을 취소하는 데 필요한 정보가 담긴 객체를 만듭니다.

    자세한 내용은 `PQgetCancel` 문서를 참고하세요.

  알림(notice)과 알림(notification)

  **notice_handler: Callable[[[PGresult](#psycopg.pq.PGresult "psycopg.pq.PGresult")], None] | None**
    서버가 알림(notice)이나 경고를 보낼 때 호출되는 함수.

    이 함수는 알림이 담긴 [`PGresult`](#psycopg.pq.PGresult "psycopg.pq.PGresult")를 받으며, 그 필드는 [`error_field()`](#psycopg.pq.PGresult.error_field "psycopg.pq.PGresult.error_field")로 읽을 수 있습니다.

    더 보기

    `PQsetNoticeReceiver()`

  **notify_handler: Callable[[[PGnotify](#psycopg.pq.PGnotify "psycopg.pq.PGnotify")], None] | None**
    알림(notification)을 받을 때 호출되는 함수.

    `PGconn`의 메서드는 이 함수를 호출하지 않습니다. Psycopg가 명령의 결과를 기다리는 동안 받은 알림마다 호출합니다. 그 밖의 경우에는 [`notifies()`](#psycopg.pq.PGconn.notifies "psycopg.pq.PGconn.notifies")를 사용해 알림을 가져오세요.

  **notifies() → [PGnotify](#psycopg.pq.PGnotify "psycopg.pq.misc.PGnotify") | None**
    서버에서 받은 다음 알림이 있으면 반환합니다.

    알림은 [`consume_input()`](#psycopg.pq.PGconn.consume_input "psycopg.pq.PGconn.consume_input")이나 결과를 기다리는 메서드가 읽습니다.

    **반환:**
      다음 알림. 더 없으면 `None`.

    자세한 내용은 `PQnotifies()` 문서를 참고하세요.

  COPY 작업

  **put_copy_data(*buffer: [abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → int**
    `COPY FROM STDIN` 중에 서버로 데이터를 보냅니다.

    **매개변수:**
      **buffer** – 보낼 데이터.

    **반환:**
      데이터를 큐에 넣었으면 1. 연결이 논블로킹이고 버퍼가 가득 차서 큐에 넣지 못했으면 0이며, 이 경우 [`socket`](#psycopg.pq.PGconn.socket "psycopg.pq.PGconn.socket")이 쓸 준비가 될 때까지 기다렸다가 다시 시도하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 전송에 실패한 경우.

    자세한 내용은 `PQputCopyData()` 문서를 참고하세요.

  **put_copy_end(*error: bytes | None = None*) → int**
    `COPY FROM STDIN`이 끝났음을 서버에 알립니다.

    **매개변수:**
      **error** – `None`이 아니면 `COPY`가 이 오류 메시지와 함께 실패합니다.

    **반환:**
      종료 메시지를 큐에 넣었으면 1. 연결이 논블로킹이고 버퍼가 가득 차서 큐에 넣지 못했으면 0이며, 이 경우 나중에 다시 시도하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 전송에 실패한 경우.

    자세한 내용은 `PQputCopyEnd()` 문서를 참고하세요.

  **get_copy_data(*async_: int*) → tuple[int, memoryview]**
    `COPY TO STDOUT` 중에 서버에서 데이터를 받습니다.

    **매개변수:**
      **async_** – 0이면 행을 사용할 수 있을 때까지 기다립니다. 1이면 사용할 수 있는 데이터가 없을 때 즉시 반환합니다.

    **반환:**
      받은 바이트 수와 데이터가 담긴 튜플. 아직 사용할 수 있는 데이터가 없으면(`async_`가 1일 때만) 숫자는 0이고, `COPY`가 끝났으면 -1입니다. 이 경우 결과를 받으려면 [`get_result()`](#psycopg.pq.PGconn.get_result "psycopg.pq.PGconn.get_result")를 호출하세요.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 수신에 실패한 경우.

    자세한 내용은 `PQgetCopyData()` 문서를 참고하세요.

  추적

  **trace(*fileno: int*)**
    클라이언트/서버 통신을 파일 스트림으로 추적하는 기능을 활성화합니다.

    자세한 내용은 `PQtrace` 문서를 참고하세요.

  **set_trace_flags(*flags: [Trace](#psycopg.pq.Trace "psycopg.pq.Trace")*)**
    클라이언트/서버 통신의 추적 동작을 설정합니다.

    **매개변수:**
      **flags** – 추적의 동작 모드.

    자세한 내용은 `PQsetTraceFlags` 문서를 참고하세요.

  **untrace()**
    이전에 [`trace()`](#psycopg.pq.PGconn.trace "psycopg.pq.PGconn.trace")로 활성화한 추적을 비활성화합니다.

    자세한 내용은 `PQuntrace` 문서를 참고하세요.

  ```python
  >>> conn.pgconn.trace(sys.stderr.fileno())
  >>> conn.pgconn.set_trace_flags(pq.Trace.SUPPRESS_TIMESTAMPS | pq.Trace.REGRESS_MODE)
  >>> conn.execute("select now()")
  F       13      Parse    "" "BEGIN" 0
  F       14      Bind     "" "" 0 0 1 0
  F       6       Describe         P ""
  F       9       Execute  "" 0
  F       4       Sync
  B       4       ParseComplete
  B       4       BindComplete
  B       4       NoData
  B       10      CommandComplete  "BEGIN"
  B       5       ReadyForQuery    T
  F       17      Query    "select now()"
  B       28      RowDescription   1 "now" NNNN 0 NNNN 8 -1 0
  B       39      DataRow  1 29 '2022-09-14 14:12:16.648035+02'
  B       13      CommandComplete  "SELECT 1"
  B       5       ReadyForQuery    T
  <psycopg.Cursor [TUPLES_OK] [INTRANS] (database=postgres) at 0x7f18a18ba040>
  >>> conn.pgconn.untrace()
  ```

**class psycopg.pq.PGresult**
  libpq 결과의 Python 표현.

  **pgresult_ptr: int | None**
    바탕이 되는 `PGresult` 구조체에 대한 포인터(정수).

    결과가 지워졌으면 `None`.

    이 값을 사용해, Psycopg가 (현재) 감싸지 않은 libpq 함수에 구조체를 전달할 수 있습니다. C에서 전달할 수도 있고, Python에서 [`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)") 같은 FFI 라이브러리를 사용해 전달할 수도 있습니다.

  **clear()**
    결과와 관련된 저장 공간을 해제합니다.

    이 메서드는 두 번 이상 호출할 수 있습니다. 객체가 삭제될 때 자동으로 호출됩니다.

    자세한 내용은 `PQclear()` 문서를 참고하세요.

  결과 상태

  **status: int**
    결과의 상태([`ExecStatus`](#psycopg.pq.ExecStatus "psycopg.pq.ExecStatus") 값).

    자세한 내용은 `PQresultStatus()` 문서를 참고하세요.

  **error_message: bytes**
    결과와 관련된 오류 메시지.

    오류가 없으면 메시지는 비어 있습니다.

    자세한 내용은 `PQresultErrorMessage()` 문서를 참고하세요.

  **get_error_message(*encoding: str = 'utf-8'*) → str**
    [`error_message`](#psycopg.pq.PGresult.error_message "psycopg.pq.PGresult.error_message")를 표시하기 좋게 정리한 문자열로 반환합니다.

    **매개변수:**
      **encoding** – 메시지를 디코딩할 인코딩.

  **error_field(*fieldcode: int*) → bytes | None**
    오류 보고의 필드를 반환합니다.

    **매개변수:**
      **fieldcode** – 반환할 필드([`DiagnosticField`](#psycopg.pq.DiagnosticField "psycopg.pq.DiagnosticField") 값).

    **반환:**
      필드의 값. 결과가 오류가 아니거나 그 필드를 포함하지 않으면 `None`.

    이 값들은 디코딩된 형태로 [`psycopg.errors.Diagnostic`](errors.md#psycopg.errors.Diagnostic "psycopg.errors.Diagnostic")의 어트리뷰트로도 사용할 수 있습니다.

    자세한 내용은 `PQresultErrorField()` 문서를 참고하세요.

  쿼리 결과 가져오기

  **ntuples: int**
    결과의 행 수.

    자세한 내용은 `PQntuples()` 문서를 참고하세요.

  **nfields: int**
    결과의 열 수.

    자세한 내용은 `PQnfields()` 문서를 참고하세요.

  **fname(*column_number: int*) → bytes | None**
    열의 이름을 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    **반환:**
      이름. 열 번호가 범위를 벗어나면 `None`.

    자세한 내용은 `PQfname()` 문서를 참고하세요.

  **ftable(*column_number: int*) → int**
    열을 가져온 테이블의 OID를 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    **반환:**
      OID. 열이 테이블 열에 대한 단순 참조가 아니면 0.

    자세한 내용은 `PQftable()` 문서를 참고하세요.

  **ftablecol(*column_number: int*) → int**
    열을 가져온 테이블 열의 번호를 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    **반환:**
      1부터 시작하는 테이블 열 번호. 열이 테이블 열에 대한 단순 참조가 아니면 0.

    자세한 내용은 `PQftablecol()` 문서를 참고하세요.

  **fformat(*column_number: int*) → int**
    열의 형식을 [`Format`](#psycopg.pq.Format "psycopg.pq.Format") 값으로 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    자세한 내용은 `PQfformat()` 문서를 참고하세요.

  **ftype(*column_number: int*) → int**
    열의 데이터 타입 OID를 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    자세한 내용은 `PQftype()` 문서를 참고하세요.

  **fmod(*column_number: int*) → int**
    열의 타입 수정자를 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    **반환:**
      수정자. 예를 들어 `varchar(n)` 열의 길이이며, 타입이 인코딩한 형태입니다. 수정자가 없으면 -1.

    자세한 내용은 `PQfmod()` 문서를 참고하세요.

  **fsize(*column_number: int*) → int**
    서버에서 열 타입의 내부 표현 크기를 반환합니다.

    **매개변수:**
      **column_number** – 0부터 시작하는 열 번호.

    **반환:**
      바이트 단위 크기. 음수 값은 타입의 길이가 가변적이라는 뜻입니다.

    자세한 내용은 `PQfsize()` 문서를 참고하세요.

  **binary_tuples: int**
    결과의 모든 열이 바이너리이면 1, 그렇지 않으면 0.

    각 열의 형식을 알려 주는 [`fformat()`](#psycopg.pq.PGresult.fformat "psycopg.pq.PGresult.fformat")을 사용하는 것이 좋습니다.

    자세한 내용은 `PQbinaryTuples()` 문서를 참고하세요.

  **get_value(*row_number: int*, *column_number: int*) → bytes | None**
    결과의 필드 값을 반환합니다.

    **매개변수:**
      - **row_number** – 0부터 시작하는 행 번호.
      - **column_number** – 0부터 시작하는 열 번호.

    **반환:**
      열의 형식으로 된 값([`fformat()`](#psycopg.pq.PGresult.fformat "psycopg.pq.PGresult.fformat") 참고). 값이 `NULL`이면 `None`.

    자세한 내용은 `PQgetvalue()` 문서를 참고하세요.

  **nparams: int**
    준비된 문의 매개변수 수.

    [`PGconn.describe_prepared()`](#psycopg.pq.PGconn.describe_prepared "psycopg.pq.PGconn.describe_prepared")가 반환한 결과에서만 의미가 있습니다.

    자세한 내용은 `PQnparams()` 문서를 참고하세요.

  **param_type(*param_number: int*) → int**
    문 매개변수의 데이터 타입 OID를 반환합니다.

    [`PGconn.describe_prepared()`](#psycopg.pq.PGconn.describe_prepared "psycopg.pq.PGconn.describe_prepared")가 반환한 결과에서만 의미가 있습니다.

    **매개변수:**
      **param_number** – 0부터 시작하는 매개변수 번호.

    자세한 내용은 `PQparamtype()` 문서를 참고하세요.

  그 밖의 명령 결과

  **command_status: bytes | None**
    결과를 생성한 명령의 명령 상태 태그.

    예를 들어 `b"SELECT 10"`이나 `b"INSERT 0 1"`.

    자세한 내용은 `PQcmdStatus()` 문서를 참고하세요.

  **command_tuples: int | None**
    명령의 영향을 받은 행 수. 명령이 이를 보고하지 않으면 `None`.

    자세한 내용은 `PQcmdTuples()` 문서를 참고하세요.

  **oid_value: int**
    명령이 OID가 있는 테이블에 정확히 한 행을 삽입하는 `INSERT`였다면 삽입된 행의 OID. 그렇지 않으면 0.

    자세한 내용은 `PQoidValue()` 문서를 참고하세요.

  결과 만들기

  **set_attributes(*descriptions: list[[PGresAttDesc](#psycopg.pq.PGresAttDesc "psycopg.pq.misc.PGresAttDesc")]*)**
    결과의 열에 대한 설명을 설정합니다.

    [`PGconn.make_empty_result()`](#psycopg.pq.PGconn.make_empty_result "psycopg.pq.PGconn.make_empty_result")로 만들어졌고 아직 열이 없는 결과에서만 허용됩니다.

    **매개변수:**
      **descriptions** – 각 열의 설명.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 설명을 설정하지 못한 경우.

    자세한 내용은 `PQsetResultAttrs()` 문서를 참고하세요.

**class psycopg.pq.Conninfo**
  연결 문자열을 조작하는 유틸리티 객체.

  **classmethod get_defaults() → list[[ConninfoOption](#psycopg.pq.ConninfoOption "psycopg.pq.misc.ConninfoOption")]**
    기본 연결 옵션을 반환합니다.

    기본값은 `PGHOST` 같은 환경 변수와 컴파일된 기본값을 고려합니다.

    자세한 내용은 `PQconndefaults()` 문서를 참고하세요.

  **classmethod parse(*conninfo: bytes*) → list[[ConninfoOption](#psycopg.pq.ConninfoOption "psycopg.pq.misc.ConninfoOption")]**
    연결 문자열을 옵션으로 파싱합니다.

    **매개변수:**
      **conninfo** – 키/값 쌍이나 URI로 된 연결 문자열.

    **반환:**
      모든 옵션. 연결 문자열에 없는 옵션은 [`val`](#psycopg.pq.ConninfoOption.val "psycopg.pq.ConninfoOption.val")이 `None`입니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 연결 문자열이 유효하지 않은 경우.

    자세한 내용은 `PQconninfoParse()` 문서를 참고하세요.

**class psycopg.pq.Escaping(*conn: [PGconn](#psycopg.pq.PGconn "psycopg.pq.pq_ctypes.PGconn") | None = None*)**
  SQL 삽입을 위해 문자열을 이스케이프하는 유틸리티 객체.

  **escape_literal(*data: [abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → bytes**
    SQL 명령에서 리터럴로 사용할 문자열을 이스케이프합니다.

    결과에는 양쪽을 감싸는 따옴표가 포함됩니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 객체에 연결이 없거나, 예를 들어 인코딩이 유효하지 않아 이스케이프에 실패한 경우.

    자세한 내용은 `PQescapeLiteral()` 문서를 참고하세요.

  **escape_identifier(*data: [abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → bytes**
    테이블 이름이나 열 이름처럼 SQL 명령에서 식별자로 사용할 문자열을 이스케이프합니다.

    결과에는 양쪽을 감싸는 큰따옴표가 포함됩니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 객체에 연결이 없거나, 예를 들어 인코딩이 유효하지 않아 이스케이프에 실패한 경우.

    자세한 내용은 `PQescapeIdentifier()` 문서를 참고하세요.

  **escape_string(*data: [abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → bytes**
    SQL 문자열 리터럴에 사용할 문자열을 이스케이프합니다.

    [`escape_literal()`](#psycopg.pq.Escaping.escape_literal "psycopg.pq.Escaping.escape_literal")과 달리 결과에 따옴표가 포함되지 않습니다. 연결이 없으면 이스케이프할 때 연결의 인코딩과 `standard_conforming_strings` 설정을 고려할 수 없습니다.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 예를 들어 인코딩이 유효하지 않아 이스케이프에 실패한 경우.

    자세한 내용은 `PQescapeStringConn()`과 `PQescapeString()`을 참고하세요.

  **escape_bytea(*data: [abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → bytes**
    SQL 명령에서 `bytea` 리터럴로 사용할 바이너리 데이터를 이스케이프합니다.

    [`escape_literal()`](#psycopg.pq.Escaping.escape_literal "psycopg.pq.Escaping.escape_literal")과 달리 결과에 따옴표가 포함되지 않습니다.

    자세한 내용은 `PQescapeByteaConn()`과 `PQescapeBytea()`를 참고하세요.

  **unescape_bytea(*data: [abc.Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → bytes**
    `bytea` 값의 텍스트 표현을 바이너리 데이터로 변환합니다.

    텍스트 형식으로 받은 `bytea` 값을 디코딩하는 데 사용하세요.

    자세한 내용은 `PQunescapeBytea()` 문서를 참고하세요.

**class psycopg.pq.PGcancelConn**
  논블로킹 취소 요청을 처리하는 토큰.

  [`PGconn.cancel_conn()`](#psycopg.pq.PGconn.cancel_conn "psycopg.pq.PGconn.cancel_conn")으로 만듭니다.

  **start()**
    논블로킹 방식으로 서버에 현재 명령의 처리를 중단하도록 요청합니다.

    자세한 내용은 `PQcancelStart` 문서를 참고하세요.

  **blocking()**
    블로킹 방식으로 서버에 현재 명령의 처리를 중단하도록 요청합니다.

    자세한 내용은 `PQcancelBlocking` 문서를 참고하세요.

  **poll() → int**
    [`start()`](#psycopg.pq.PGcancelConn.start "psycopg.pq.PGcancelConn.start")로 시작한 논블로킹 취소 요청을 진행합니다.

    **반환:**
      [`PollingStatus`](#psycopg.pq.PollingStatus "psycopg.pq.PollingStatus") 값.

    자세한 내용은 `PQcancelPoll()` 문서를 참고하세요.

  **status: int**
    취소 연결의 상태([`ConnStatus`](#psycopg.pq.ConnStatus "psycopg.pq.ConnStatus") 값).

    자세한 내용은 `PQcancelStatus()` 문서를 참고하세요.

  **socket: int**
    취소 연결 소켓의 파일 디스크립터 번호.

    **예외 발생:**
      [**OperationalError**](errors.md#psycopg.OperationalError "psycopg.OperationalError") – 취소 연결이 열려 있지 않은 경우.

    자세한 내용은 `PQcancelSocket()` 문서를 참고하세요.

  **error_message: bytes**
    취소 연결에서 수행한 작업이 가장 최근에 생성한 오류 메시지.

    자세한 내용은 `PQcancelErrorMessage()` 문서를 참고하세요.

  **get_error_message(*encoding: str = 'utf-8'*) → str**
    [`error_message`](#psycopg.pq.PGcancelConn.error_message "psycopg.pq.PGcancelConn.error_message")를 표시하기 좋게 정리한 문자열로 반환합니다.

    **매개변수:**
      **encoding** – 메시지를 디코딩할 인코딩.

  **reset()**
    새 취소 요청에 사용할 수 있도록 취소 연결을 초기화합니다.

    자세한 내용은 `PQcancelReset()` 문서를 참고하세요.

  **finish(*.not_supported>*)**
    `PQcancelCreate()`가 만든 데이터 구조를 해제합니다.

    `__del__()`이 자동으로 호출합니다.

    자세한 내용은 `PQcancelFinish()` 문서를 참고하세요.

**class psycopg.pq.PGcancel**
  연결에서 진행 중인 현재 작업을 취소하는 토큰.

  [`PGconn.get_cancel()`](#psycopg.pq.PGconn.get_cancel "psycopg.pq.PGconn.get_cancel")로 만듭니다.

  **free()**
    `PQgetCancel()`이 만든 데이터 구조를 해제합니다.

    `__del__()`이 자동으로 호출합니다.

    자세한 내용은 `PQfreeCancel()` 문서를 참고하세요.

  **cancel()**
    서버에 현재 명령의 처리를 중단하도록 요청합니다.

    자세한 내용은 `PQcancel()` 문서를 참고하세요.

## 데이터 구조

**class psycopg.pq.PGnotify**
  서버에서 받은 알림.

  [`PGconn.notifies()`](#psycopg.pq.PGconn.notifies "psycopg.pq.PGconn.notifies")가 반환합니다.

  **relname: bytes**
    알림 채널의 이름.

  **be_pid: int**
    알림을 보낸 서버 프로세스의 프로세스 ID.

  **extra: bytes**
    알림의 페이로드.

**class psycopg.pq.ConninfoOption**
  연결 옵션과 그 값.

  [`PGconn.info`](#psycopg.pq.PGconn.info "psycopg.pq.PGconn.info"), [`Conninfo.get_defaults()`](#psycopg.pq.Conninfo.get_defaults "psycopg.pq.Conninfo.get_defaults"), [`Conninfo.parse()`](#psycopg.pq.Conninfo.parse "psycopg.pq.Conninfo.parse")가 반환합니다.

  **keyword: bytes**
    옵션의 키워드. 예를 들어 `b"dbname"`.

  **envvar: bytes | None**
    기본값을 제공하는 환경 변수(있는 경우).

  **compiled: bytes | None**
    컴파일된 기본값(있는 경우).

  **val: bytes | None**
    옵션의 현재 값. 설정되지 않았으면 `None`.

  **label: bytes**
    연결 대화 상자에서 사용할 옵션의 레이블.

  **dispchar: bytes**
    연결 대화 상자에 옵션을 표시하는 방법. `b""`이면 값을 그대로 표시하고, `b"*"`이면 숨겨야 할 비밀번호이고, `b"D"`이면 기본적으로 표시하지 않을 디버그 옵션입니다.

  **dispsize: int**
    연결 대화 상자에서 필드의 크기(문자 수).

**class psycopg.pq.PGresAttDesc**
  결과 열에 대한 설명.

  [`PGresult.set_attributes()`](#psycopg.pq.PGresult.set_attributes "psycopg.pq.PGresult.set_attributes")가 사용합니다.

  **name: bytes**
    열의 이름. [`PGresult.fname()`](#psycopg.pq.PGresult.fname "psycopg.pq.PGresult.fname")을 참고하세요.

  **tableid: int**
    열이 온 테이블의 OID. [`PGresult.ftable()`](#psycopg.pq.PGresult.ftable "psycopg.pq.PGresult.ftable")을 참고하세요.

  **columnid: int**
    테이블에서 열의 번호. [`PGresult.ftablecol()`](#psycopg.pq.PGresult.ftablecol "psycopg.pq.PGresult.ftablecol")을 참고하세요.

  **format: int**
    열의 [`Format`](#psycopg.pq.Format "psycopg.pq.Format"). [`PGresult.fformat()`](#psycopg.pq.PGresult.fformat "psycopg.pq.PGresult.fformat")을 참고하세요.

  **typid: int**
    열의 데이터 타입 OID. [`PGresult.ftype()`](#psycopg.pq.PGresult.ftype "psycopg.pq.PGresult.ftype")을 참고하세요.

  **typlen: int**
    열의 데이터 타입 크기. [`PGresult.fsize()`](#psycopg.pq.PGresult.fsize "psycopg.pq.PGresult.fsize")를 참고하세요.

  **atttypmod: int**
    열의 타입 수정자. [`PGresult.fmod()`](#psycopg.pq.PGresult.fmod "psycopg.pq.PGresult.fmod")를 참고하세요.

## 열거형

**class psycopg.pq.ConnStatus(values*)**
  연결의 현재 상태.

  이 enum에는 다른 값도 있지만, 연결이 맺어진 뒤에는 [`OK`](#psycopg.pq.ConnStatus.OK "psycopg.pq.ConnStatus.OK")와 [`BAD`](#psycopg.pq.ConnStatus.BAD "psycopg.pq.ConnStatus.BAD")만 볼 수 있습니다. 다른 상태는 연결 단계에서만 볼 수 있으며 내부용으로 간주됩니다. `ALLOCATED`는 [`PGcancelConn.status`](#psycopg.pq.PGcancelConn.status "psycopg.pq.PGcancelConn.status")만 반환할 것으로 예상됩니다.

  더 보기

  `PQstatus()`와 `PQcancelStatus()`가 이 값을 반환합니다.

  **OK**
    연결이 동작하는 상태입니다.

  **BAD**
    연결이 닫혀 있습니다.

**class psycopg.pq.PollingStatus(values*)**
  연결 중인 소켓의 상태.

  `READING`이나 `WRITING`이면 다시 폴링하기 전에 select할 수 있습니다.

  더 보기

  이 상태들에 대한 설명은 `PQconnectPoll`을 참고하세요.

  **FAILED**
    연결 시도가 실패했습니다.

  **READING**
    새 데이터를 읽기 전에 기다려야 합니다.

  **WRITING**
    새 데이터를 쓰기 전에 기다려야 합니다.

  **OK**
    연결이 완료되었습니다.

**class psycopg.pq.TransactionStatus(values*)**
  연결의 트랜잭션 상태.

  더 보기

  이 상태들에 대한 설명은 `PQtransactionStatus`를 참고하세요.

  **IDLE**
    연결이 준비되었고 활성 트랜잭션이 없습니다.

  **ACTIVE**
    명령이 진행 중입니다.

  **INTRANS**
    열린 트랜잭션 안에서 연결이 유휴 상태입니다.

  **INERROR**
    현재 트랜잭션에서 오류가 일어났습니다.

  **UNKNOWN**
    연결 상태를 알 수 없습니다. 연결이 망가졌습니다.

**class psycopg.pq.ExecStatus(values*)**
  명령의 상태.

  더 보기

  이 상태들에 대한 설명은 `PQresultStatus`를 참고하세요.

  **EMPTY_QUERY**
    서버로 보낸 문자열이 비어 있었습니다.

  **COMMAND_OK**
    데이터를 반환하지 않는 명령이 성공적으로 완료되었습니다.

  **TUPLES_OK**
    데이터를 반환하는 명령(SELECT나 SHOW 등)이 성공적으로 완료되었습니다.

  **COPY_OUT**
    Copy Out(서버에서 나오는) 데이터 전송이 시작되었습니다.

  **COPY_IN**
    Copy In(서버로 들어가는) 데이터 전송이 시작되었습니다.

  **BAD_RESPONSE**
    서버의 응답을 이해할 수 없었습니다.

  **NONFATAL_ERROR**
    치명적이지 않은 오류(알림이나 경고)가 일어났습니다.

  **FATAL_ERROR**
    치명적인 오류가 일어났습니다.

  **COPY_BOTH**
    Copy In/Out(서버로 들어가고 서버에서 나오는) 데이터 전송이 시작되었습니다.

    이 기능은 현재 스트리밍 복제에만 사용되므로, 일반적인 애플리케이션에서는 이 상태가 일어나지 않을 것입니다.

  **SINGLE_TUPLE**
    PGresult에 현재 명령의 결과 튜플이 하나 들어 있습니다.

    이 상태는 쿼리에 단일 행 모드를 선택했을 때만 일어납니다.

  **PIPELINE_SYNC**
    PGresult가 PQpipelineSync가 요청한, 파이프라인 모드의 동기화 지점을 나타냅니다.

    이 상태는 파이프라인 모드를 선택했을 때만 일어납니다.

  **PIPELINE_ABORTED**
    PGresult가 서버에서 오류를 받은 파이프라인을 나타냅니다.

    PQgetResult를 반복해서 호출해야 합니다. 현재 파이프라인이 끝날 때까지 매번 이 상태 코드를 반환하고, 끝에 이르면 PGRES_PIPELINE_SYNC를 반환하며 정상적인 처리를 재개할 수 있습니다.

  **TUPLES_CHUNK**
    PGresult에 현재 명령의 결과 튜플이 여러 개 들어 있습니다.

    이 상태는 쿼리에 청크 모드를 선택했을 때만 일어납니다.

**class psycopg.pq.PipelineStatus(values*)**
  libpq 연결의 파이프라인 모드 상태.

  더 보기

  이 상태들에 대한 설명은 `PQpipelineStatus`를 참고하세요.

  **OFF**
    libpq 연결이 파이프라인 모드가 *아닙니다*.

  **ON**
    libpq 연결이 파이프라인 모드입니다.

  **ABORTED**
    libpq 연결이 파이프라인 모드이며 현재 파이프라인을 처리하는 동안 오류가 일어났습니다. PQgetResult가 PGRES_PIPELINE_SYNC 타입의 결과를 반환하면 중단 플래그가 지워집니다.

**class psycopg.pq.Format(values*)**
  쿼리 인수나 반환값의 형식을 나타내는 Enum.

  이 값들은 libpq가 관리하는 것뿐입니다. [`psycopg`](module.md#module-psycopg "psycopg")는 자동으로 선택되는 값도 지원할 수 있습니다. [`psycopg.adapt.PyFormat`](adapt.md#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat")을 참고하세요.

  **TEXT**
    텍스트 매개변수.

  **BINARY**
    바이너리 매개변수.

**class psycopg.pq.DiagnosticField(values*)**
  오류 보고의 필드.

  더 보기

  이 값들에 대한 설명은 `PQresultErrorField`나, 이들을 노출하는 [`Diagnostic`](errors.md#psycopg.errors.Diagnostic "psycopg.errors.Diagnostic")의 어트리뷰트를 참고하세요.

  **SEVERITY**
    알림이나 오류의 심각도.

  **SEVERITY_NONLOCALIZED**
    알림이나 오류의 심각도. 절대 현지화되지 않습니다.

  **SQLSTATE**
    오류의 SQLSTATE 코드.

  **MESSAGE_PRIMARY**
    사람이 읽을 수 있는 기본 오류 메시지(보통 한 줄).

  **MESSAGE_DETAIL**
    문제에 대한 더 자세한 내용을 담은 선택적인 보조 오류 메시지.

  **MESSAGE_HINT**
    문제에 대해 무엇을 할지에 대한 선택적인 제안.

  **STATEMENT_POSITION**
    원래 문 문자열에 대한 인덱스로 나타낸 오류 커서 위치.

  **INTERNAL_POSITION**
    내부적으로 생성된 명령에서의 오류 커서 위치.

  **INTERNAL_QUERY**
    실패한 내부 생성 명령의 텍스트.

  **CONTEXT**
    오류가 일어난 컨텍스트에 대한 표시.

  **SCHEMA_NAME**
    오류와 관련된 객체가 들어 있는 스키마의 이름.

  **TABLE_NAME**
    오류와 관련된 테이블의 이름.

  **COLUMN_NAME**
    오류와 관련된 테이블 열의 이름.

  **DATATYPE_NAME**
    오류와 관련된 데이터 타입의 이름.

  **CONSTRAINT_NAME**
    오류와 관련된 제약 조건의 이름.

  **SOURCE_FILE**
    오류가 보고된 소스 코드 위치의 파일 이름.

  **SOURCE_LINE**
    오류가 보고된 소스 코드 위치의 줄 번호.

  **SOURCE_FUNCTION**
    오류를 보고한 소스 코드 함수의 이름.

**class psycopg.pq.Ping(values*)**
  ping 시도에 대한 응답.

  더 보기

  이 값들에 대한 설명은 `PQpingParams`를 참고하세요.

  **OK**
    서버가 실행 중이며 연결을 받아들이는 것으로 보입니다.

  **REJECT**
    서버가 실행 중이지만 연결을 허용하지 않는 상태입니다.

  **NO_RESPONSE**
    서버에 접속할 수 없었습니다.

  **NO_ATTEMPT**
    서버에 접속하려는 시도를 하지 않았습니다.

**class psycopg.pq.Trace(values*)**
  클라이언트/서버 통신의 추적을 제어하는 Enum.

  더 보기

  이 값들에 대한 설명은 `PQsetTraceFlags`를 참고하세요.

  **SUPPRESS_TIMESTAMPS**
    메시지에 타임스탬프를 포함하지 않습니다.

  **REGRESS_MODE**
    메시지에서 OID 같은 일부 필드를 가립니다.
