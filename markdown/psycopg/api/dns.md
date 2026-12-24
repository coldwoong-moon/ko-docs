<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/dns.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `_dns`: DNS 해석 유틸리티

이 모듈에는 연결을 수행하기 전에 DNS 서버와 상호 작용하는 몇 가지 실험적 유틸리티가 들어 있습니다.

경고

이 모듈은 실험적이며, 인터페이스가 앞으로 경고 없이, 또는 버전 체계를 지키지 않고 바뀔 수 있습니다. 더 안정적으로 만들기 전에 실험해 볼 수 있도록 여기에 제공합니다.

경고

이 모듈은 [dnspython](https://dnspython.readthedocs.io/) 패키지에 의존합니다. 현재 이 패키지는 Psycopg의 의존성으로 자동 설치되지 않으므로 직접 설치해야 합니다.

```sh
$ pip install "dnspython >= 2.1"
```

**psycopg._dns.resolve_srv(*params: dict[str, Any]*) → dict[str, Any]**
  [**RFC 2782**](https://datatracker.ietf.org/doc/html/rfc2782.html)에 정의된 SRV DNS 조회를 적용합니다.

  **매개변수:**
    **params** – 입력 매개변수. 예를 들어 [`conninfo_to_dict()`](conninfo.md#psycopg.conninfo.conninfo_to_dict "psycopg.conninfo.conninfo_to_dict")가 반환한 것입니다.

  **반환:**
    갱신된 연결 매개변수.

  `params["host"]` 목록(쉼표로 구분)에 정의된 모든 호스트에 대해, 호스트가 `_Service._Proto.Target` 형태이면 SRV 조회를 수행합니다. 조회에 성공하면 호스트와 포트를 조회한 항목으로 바꾼 params 딕셔너리를 반환합니다.

  성공한 조회가 없고 (조회했거나 바뀌지 않은) 호스트를 하나도 반환할 수 없으면 [`OperationalError`](errors.md#psycopg.OperationalError "psycopg.OperationalError")가 발생합니다.

  호스트 이름 패턴에 대해 RFC 2782가 정의한 규칙에 더해, 포트가 문자열 `SRV`(대소문자 구분 없음)인 경우에도 SRV 조회를 수행합니다.

  경고

  실험적인 기능입니다.

  참고

  이 함수를 자동으로 사용하는 한 가지 방법은 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection")을 서브클래싱하고 [`_get_connection_params()`](#psycopg.Connection._get_connection_params "psycopg.Connection._get_connection_params") 메서드를 확장하는 것입니다:

  ```python
  import psycopg._dns  # not imported automatically

  class SrvCognizantConnection(psycopg.Connection):
      @classmethod
      def _get_connection_params(cls, conninfo, **kwargs):
          params = super()._get_connection_params(conninfo, **kwargs)
          params = psycopg._dns.resolve_srv(params)
          return params

  # The name will be resolved to db1.example.com
  cnn = SrvCognizantConnection.connect("host=_postgres._tcp.db.psycopg.org")
  ```

**async psycopg._dns.resolve_srv_async(*params: dict[str, Any]*) → dict[str, Any]**
  [`resolve_srv()`](#psycopg._dns.resolve_srv "psycopg._dns.resolve_srv")의 비동기 버전.

**classmethod Connection._get_connection_params(**

  *conninfo: str*,

  ***kwargs: Any*,

) → dict[str, str | int | None]
  연결하기 전에 연결 매개변수를 조작합니다.

  경고

  실험적인 메서드입니다.

  이 메서드는 연결을 수행하기 전에 연결 매개변수를 조작할 수 있게 해 주는 서브클래스 훅입니다. 인수를 추가로 조작하기 전에 반드시 `super()` 구현을 호출하세요:

  ```python
  @classmethod
  def _get_connection_params(cls, conninfo, **kwargs):
      params = super()._get_connection_params(conninfo, **kwargs)
      # do something with the params
      return params
  ```

**async classmethod AsyncConnection._get_connection_params(**

  *conninfo: str*,

  ***kwargs: Any*,

) → dict[str, str | int | None]
  연결하기 전에 연결 매개변수를 조작합니다.

  경고

  실험적인 메서드입니다.

**async psycopg._dns.resolve_hostaddr_async(*params: dict[str, Any]*) → dict[str, Any]**
  호스트의 비동기 DNS 조회를 수행하고 새 params 딕셔너리를 반환합니다.

  버전 3.1부터 폐지됨: [`psycopg.AsyncConnection.connect()`](connections.md#psycopg.AsyncConnection.connect "psycopg.AsyncConnection.connect")가 논블로킹 이름 해석을 자동으로 수행하므로 이제 이 함수를 사용할 필요가 없습니다.

  **매개변수:**
    **params** – 입력 매개변수. 예를 들어 [`conninfo_to_dict()`](conninfo.md#psycopg.conninfo.conninfo_to_dict "psycopg.conninfo.conninfo_to_dict")가 반환한 것입니다.

  `host` 매개변수가 있지만 `hostname`이 없으면 호스트 주소를 동적으로 해석합니다.

  이 함수는 추가 DNS 조회 없이 연결할 수 있도록 입력된 `host`, `hostname`, `port`를 변경할 수 있습니다. 해석되지 않은 호스트를 제거할 수도 있으며, 호스트와 포트 목록의 일관성을 유지합니다.

  연결이 불가능하면(예: 해석된 호스트가 없거나 목록의 길이가 맞지 않는 경우) [`OperationalError`](errors.md#psycopg.OperationalError "psycopg.OperationalError")가 발생합니다.

  이 매개변수들이 어떻게 사용되고 여러 항목을 어떻게 지원하는지에 대한 설명은 [PostgreSQL 문서](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-PARAMKEYWORDS)를 참고하세요.

  경고

  Psycopg 3.1 이전에는 이 함수가 `/etc/hosts` 파일을 처리하지 않았습니다.

  참고

  Psycopg 3.1부터 `AsyncConnection._get_connection_params()`가 비슷한 작업을 자동으로 수행하므로 이 함수는 필요하지 않습니다.

  Psycopg 3.0에서 이 함수를 자동으로 사용하는 한 가지 방법은 [`AsyncConnection`](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")을 서브클래싱하고 [`_get_connection_params()`](#psycopg.AsyncConnection._get_connection_params "psycopg.AsyncConnection._get_connection_params") 메서드를 확장하는 것입니다:

  ```python
  import psycopg._dns  # not imported automatically

  class AsyncDnsConnection(psycopg.AsyncConnection):
      @classmethod
      async def _get_connection_params(cls, conninfo, **kwargs):
          params = await super()._get_connection_params(conninfo, **kwargs)
          params = await psycopg._dns.resolve_hostaddr_async(params)
          return params
  ```
