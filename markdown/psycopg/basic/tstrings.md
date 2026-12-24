<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/tstrings.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 템플릿 문자열 쿼리

버전 3.3에 추가.

Psycopg는 [**PEP 750**](https://peps.python.org/pep-0750/)에 정의되고 Python 3.14에서 처음 구현된 [템플릿 문자열](https://docs.python.org/3.14/whatsnew/3.14.html#pep-750-template-string-literals)로 표현된 쿼리를 처리할 수 있습니다.

템플릿 문자열은 [f-문자열](https://docs.python.org/3/tutorial/inputoutput.html#tut-f-strings)과 비슷합니다. 문자열 리터럴 사이사이에 `{}`로 표시한 변수나 표현식이 들어 있습니다. `f` 대신 `t` 접두사를 사용하며, 쿼리를 표현하는 데 사용할 수 있습니다.

```python
cursor.execute(t"SELECT * FROM mytable WHERE id = {id}")
```

둘의 차이는 이렇습니다. f-문자열은 Python이 즉시 평가해 이미 포매팅된 일반 문자열로 프로그램의 나머지 부분에 전달합니다. 반면 t-문자열은 Psycopg가 평가하므로, 쿼리 매개변수를 안전한 방식으로 처리할 기회가 있습니다.

예를 들어 `'` 같은 안전하지 않은 문자가 들어 있거나 웹 양식처럼 신뢰할 수 없는 출처에서 온 문자열 매개변수를 쿼리에 전달하고, 올바른 처리는 Psycopg에 맡길 수 있습니다.

```python
cursor.execute(
    t"INSERT INTO mytable (first_name, last_name) VALUES ({first_name}, {last_name})"
)
```

이 문은 다음의 고전적인 방식과 효과가 같습니다.

```python
cursor.execute(
    "INSERT INTO mytable (first_name, last_name) VALUES (%s, %s)",
    (first_name, last_name),
)
```

하지만 Python 변수 이름이나 표현식이 쿼리에서 사용될 자리에 직접 나타나므로 가독성이 확실히 좋습니다(INSERT에 필드를 추가하면서 플레이스홀더를 빠뜨리는 일이 더는 없습니다).

템플릿 문자열을 직접 실행하는 대신 일반 문자열로 변환하려면 [`sql.as_string()`](../api/sql.md#psycopg.sql.as_string "psycopg.sql.as_string")이나 [`as_bytes()`](../api/sql.md#psycopg.sql.as_bytes "psycopg.sql.as_bytes") 함수를 사용할 수 있습니다.

```python
>>> name = "O'Reilly"
>>> dob = datetime.date(1970, 1, 1)
>>> print(sql.as_string(t"INSERT INTO tbl VALUES ({name}, {dob})"))
INSERT INTO tbl VALUES ('O''Reilly', '1970-01-01'::date)
```

템플릿 문자열을 사용하면 매개변수 값이 아닌 쿼리의 다른 부분, 예를 들어 테이블 이름이나 필드 이름도 쉽게 매개변수화할 수 있습니다.

```python
cursor.execute(
    t"INSERT INTO {table_name:i} (first_name, last_name) VALUES ({first_name}, {last_name})"
)
```

`:i`는 일반적인 처리(쿼리를 준비하고 매개변수를 따로 보내는 일 등이 포함될 수 있습니다)를 계속하기 전에 클라이언트에서 [식별자 구문](https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS)을 사용해 `table_name`을 쿼리에 병합하라고 Psycopg에 지시합니다.

## 형식 지정자

형식 지정자는 플레이스홀더 안에서 `:`을 사용해 템플릿 문자열 보간에 연결할 수 있습니다. 예를 들면 `{id:b}`입니다. Psycopg는 [매개변수를 서버에 전달하는 방법](params.md#binary-data)을 지정하는 형식 지정자 몇 가지와, [`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 객체로 할 수 있는 것과 비슷하게 클라이언트에서 쿼리의 일부를 조립하는 방법을 지정하는 형식 지정자 몇 가지를 지원합니다.

매개변수 형식에 지원되는 지정자는 다음과 같습니다.

- `s`: 자동 매개변수 형식. 고전적인 쿼리에서 `%s`를 사용하는 것과 비슷합니다. 형식 지정자를 사용하지 않는 것과 효과가 같습니다.
- `b`: 바이너리 형식으로 매개변수를 전달합니다. 고전적인 쿼리에서 `%b`를 사용하는 것과 비슷합니다.
- `t`: 텍스트 형식으로 매개변수를 전달합니다. 고전적인 쿼리에서 `%t`를 사용하는 것과 비슷합니다.

쿼리 조립에 지원되는 지정자는 다음과 같습니다.

- `i`: 매개변수가 테이블 이름이나 열 이름 같은 [식별자](https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS)입니다. 매개변수는 문자열이나 [`sql.Identifier`](../api/sql.md#psycopg.sql.Identifier "psycopg.sql.Identifier") 인스턴스여야 합니다.
- `l`: 매개변수가 리터럴 값이며, 클라이언트에서 쿼리에 병합됩니다. 이를 사용하면 [PostgreSQL에서 매개변수화를 지원하지 않는](from_pg2.md#server-side-binding) 문을 매개변수화할 수 있습니다.
- `q`: 매개변수가 쿼리에 그대로 포함할 문의 일부입니다. 매개변수는 다른 템플릿 문자열이거나 [`sql.SQL`](../api/sql.md#psycopg.sql.SQL "psycopg.sql.SQL")/[`Composed`](../api/sql.md#psycopg.sql.Composed "psycopg.sql.Composed") 인스턴스여야 합니다.

## 예제: NOTIFY

[NOTIFY](https://www.postgresql.org/docs/current/sql-notify.html) 명령은 *channel* 매개변수(식별자이므로 영숫자가 아닌 문자가 들어 있으면 큰따옴표로 감싸야 합니다)와 문자열인 *payload* 매개변수(문자열 구문, 즉 작은따옴표로 이스케이프해야 합니다)를 받습니다.

`NOTIFY` 명령은 PostgreSQL에서 매개변수화할 수 없으므로 전부 클라이언트 측에서 조립해야 합니다. 템플릿 문자열을 사용하면 다음처럼 간단해집니다.

```python
def send_notify(conn: Connection, channel: str, payload: str) -> None:
    conn.execute(t"NOTIFY {channel:i}, {payload:l}")
```

channel `foo.bar`와 payload `O'Reilly`로 이 함수를 호출하면 `NOTIFY "foo.bar", 'O''Reilly'` 문이 실행됩니다.

## 예제: 중첩된 템플릿

문자열 템플릿은 쿼리의 리터럴 부분과 매개변수를 병합합니다. 템플릿에 템플릿을 전달해 점점 더 복잡하고 동적인 SQL 문을 조립할 수도 있습니다.

예를 들어 `users` 데이터베이스 테이블에 매핑되는 `User` Python 객체가 있다고 해 보겠습니다. id 목록, 이름 패턴, 그룹으로 사용자를 반환하는 `search()` 함수를 구현하고 싶을 수 있습니다. 이 함수는 다음과 같이 작성할 수 있습니다.

```python
def search_users(
    conn: Connection,
    ids: Sequence[int] | None = None,
    name_pattern: str | None = None,
    group_id: int | None = None,
) -> list[User]:
    filters = []
    if ids is not None:
        ids = list(ids)
        filters.append(t"u.id = ANY({ids})")
    if name_pattern is not None:
        filters.append(t"u.name ~* {name_pattern}")
    if group_id is not None:
        filters.append(t"u.group_id = {group_id}")
    if not filters:
        raise TypeError("please specify at least one search parameter")

    joined = sql.SQL(" AND ").join(filters)
    cur = conn.cursor(row_factory=class_row(User))
    cur.execute(t"SELECT * FROM users AS u WHERE {joined:q}")
    return cur.fetchall()
```

이 예제에서는 AND로 연결된 조건 시퀀스를 만들기 위해, 템플릿 리스트를 받아 결합된 템플릿을 반환하는 [`sql.SQL.join()`](../api/sql.md#psycopg.sql.SQL.join "psycopg.sql.SQL.join") 메서드 오버로드를 사용했습니다.
