<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/conninfo.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `conninfo`: 연결 문자열 조작

이 모듈에는 데이터베이스 연결 문자열을 조작하는 몇 가지 유틸리티 함수가 들어 있습니다.

**psycopg.conninfo.conninfo_to_dict(*conninfo: str = ''*, *kwargs: str | int | None*) → dict[str, str | int | None]**
  `conninfo` 문자열을 매개변수 딕셔너리로 변환합니다.

  **매개변수:**
    - **conninfo** – PostgreSQL이 받는 [연결 문자열](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING).
    - **kwargs** – `conninfo`에 지정된 것을 재정의하는 매개변수.

  **반환:**
    `conninfo`와 `kwargs`에서 파싱한 매개변수가 담긴 딕셔너리.

  `conninfo`가 유효한 연결 문자열이 아니면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다.

  ```python
  >>> conninfo_to_dict("postgres://jeff@example.com/db", user="piro")
  {'user': 'piro', 'dbname': 'db', 'host': 'example.com'}
  ```

**psycopg.conninfo.make_conninfo(*conninfo: str = ''*, *kwargs: str | int | None*) → str**
  문자열과 키워드 매개변수를 하나의 conninfo 문자열로 병합합니다.

  **매개변수:**
    - **conninfo** – PostgreSQL이 받는 [연결 문자열](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING).
    - **kwargs** – `conninfo`에 지정된 것을 재정의하는 매개변수.

  **반환:**
    `kwargs` 매개변수가 병합된, PostgreSQL에 유효한 연결 문자열.

  입력으로 유효한 conninfo 문자열을 만들 수 없으면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다.

  ```python
  >>> make_conninfo("dbname=db user=jeff", user="piro", port=5432)
  'dbname=db user=piro port=5432'
  ```
