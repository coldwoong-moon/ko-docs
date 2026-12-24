<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/module.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `psycopg` 모듈

Psycopg는 [Python 데이터베이스 DB API 2.0 명세](https://www.python.org/dev/peps/pep-0249/)를 구현합니다. 따라서 명세에서 요구하는 [모듈 수준 객체](https://www.python.org/dev/peps/pep-0249/#module-interface)도 제공합니다.

**psycopg.connect(**

  *conninfo: str = ''*,

  ***,

  *autocommit: bool = False*,

  *prepare_threshold: int | None = 5*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

  *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

  *cursor_factory: type[[Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]] | None = None*,

  ***kwargs: str | int | None*,

) → Self
  데이터베이스 서버에 연결하고 새 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection") 인스턴스를 반환합니다.

  클래스 메서드 [`Connection.connect`](connections.md#psycopg.Connection.connect "psycopg.Connection.connect")의 별칭입니다. 자세한 내용은 해당 문서를 참고하세요.

  비동기 연결이 필요하다면 대신 [`AsyncConnection.connect`](connections.md#psycopg.AsyncConnection.connect "psycopg.AsyncConnection.connect")를 사용하세요.

**psycopg.capabilities: [Capabilities](objects.md#psycopg.Capabilities "psycopg.Capabilities")**
  Psycopg가 사용하는 클라이언트 라이브러리가 특정 기능을 구현하는지 확인하는 데 사용할 수 있는 객체. 예를 들면 다음과 같습니다:

  ```python
  # Fail at import time if encrypted passwords are not available
  import psycopg
  psycopg.capabilities.has_encrypt_password(check=True)

  # Verify at runtime if a feature can be used
  if psycopg.capabilities.has_hostaddr():
      print(conn.info.hostaddr)
  else:
      print("unknown connection hostaddr")
  ```

  버전 3.2에 추가.

예외

표준 [DBAPI 예외](https://www.python.org/dev/peps/pep-0249/#exceptions)는 `psycopg` 모듈과 [`psycopg.errors`](errors.md#module-psycopg.errors "psycopg.errors") 모듈 모두에서 제공됩니다. 후자는 데이터베이스 오류 상태에 매핑되는 더 구체적인 예외도 제공합니다([SQLSTATE 예외](errors.md#sqlstate-exceptions) 참고).

```
Exception
|__ Warning
|__ Error
    |__ InterfaceError
    |__ DatabaseError
        |__ DataError
        |__ OperationalError
        |__ IntegrityError
        |__ InternalError
        |__ ProgrammingError
        |__ NotSupportedError
```

**psycopg.adapters: [AdaptersMap](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")**
  Python 타입과 PostgreSQL 타입이 서로 어떻게 변환되는지 정하는 기본 어댑터 맵.

  이 맵은 [`psycopg.connect()`](#psycopg.connect "psycopg.connect")로 새 연결을 만들 때 템플릿으로 사용됩니다. 그 [`types`](adapt.md#psycopg.adapt.AdaptersMap.types "psycopg.adapt.AdaptersMap.types") 어트리뷰트는 모든 PostgreSQL 내장 타입에 대한 정보가 담긴 [`TypesRegistry`](types.md#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry")이며, 변환을 사용자 지정하는 데 유용합니다([데이터 변환 설정](../advanced/adapt.md#adaptation) 참고):

  ```python
  >>> psycopg.adapters.types["int4"]
  <TypeInfo: int4 (oid: 23, array oid: 1007)>
  ```
