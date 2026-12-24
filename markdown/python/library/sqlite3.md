<!-- 원문: https://docs.python.org/3.15/library/sqlite3.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `sqlite3` — SQLite 데이터베이스를 위한 DB-API 2.0 인터페이스

**소스 코드:** [Lib/sqlite3/](https://github.com/python/cpython/tree/3.15/Lib/sqlite3/)

SQLite는 별도의 서버 프로세스가 필요 없고 SQL 질의 언어의 비표준 변형을 사용하여 데이터베이스에 액세스할 수 있는 경량 디스크 기반 데이터베이스를 제공하는 C 라이브러리입니다. 일부 응용 프로그램은 내부 데이터 저장을 위해 SQLite를 사용할 수 있습니다. SQLite를 사용하여 응용 프로그램을 프로토타입 한 다음 PostgreSQL 이나 Oracle과 같은 더 큰 데이터베이스로 코드를 이식할 수도 있습니다.

`sqlite3` 모듈은 Gerhard Häring이 작성했습니다. [**PEP 249**](https://peps.python.org/pep-0249/)에 기술된 DB-API 2.0 명세를 준수하는 SQL 인터페이스를 제공하며, 제삼자 [SQLite](https://sqlite.org/) 라이브러리가 필요합니다.

이것은 [선택적 모듈](../glossary.md#term-optional-module)입니다. CPython 사본에 이 모듈이 없으면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)의 설명서를 찾아보세요. 여러분이 배포자라면, [선택적 모듈의 요구 사항](../using/configure.md#optional-module-requirements)를 참조하세요.

이 문서는 네 개의 주요 절로 구성됩니다:

- [자습서](#sqlite3-tutorial)은 `sqlite3` 모듈을 사용하는 방법을 가르칩니다.
- [레퍼런스](#sqlite3-reference)는 이 모듈이 정의하는 클래스와 함수를 설명합니다.
- [방법 안내서](#sqlite3-howtos)는 특정 작업을 처리하는 방법을 자세히 설명합니다.
- [설명](#sqlite3-explanation)은 트랜잭션 제어에 관한 심층적인 배경을 제공합니다.

더 보기

**<https://www.sqlite.org>**
  SQLite 웹 페이지; 설명서는 지원되는 SQL 언어에 대한 문법과 사용 가능한 데이터형을 설명합니다.

**<https://www.w3schools.com/sql/>**
  SQL 문법 학습을 위한 자습서, 레퍼런스 및 예제

**[PEP 249](https://peps.python.org/pep-0249/) - 데이터베이스 API 명세 2.0**
  Marc-André Lemburg가 작성한 PEP.

## 자습서

이 자습서에서는 기본적인 `sqlite3` 기능을 사용하여 몬티 파이썬 영화 데이터베이스를 만듭니다. [커서](https://en.wikipedia.org/wiki/Cursor_(databases))와 [트랜잭션](https://en.wikipedia.org/wiki/Database_transaction)을 비롯한 데이터베이스 개념을 기본적으로 이해하고 있다고 가정합니다.

먼저, `sqlite3`가 작업할 수 있도록 새 데이터베이스를 만들고 데이터베이스 연결을 열어야 합니다. [`sqlite3.connect()`](#sqlite3.connect "sqlite3.connect")를 호출하여 현재 작업 디렉터리에 있는 데이터베이스 `tutorial.db`에 대한 연결을 만듭니다. 데이터베이스가 존재하지 않으면 묵시적으로 만들어집니다:

```python
import sqlite3
con = sqlite3.connect("tutorial.db")
```

반환된 [`Connection`](#sqlite3.Connection "sqlite3.Connection") 객체 `con`은 디스크에 있는 데이터베이스에 대한 연결을 나타냅니다.

SQL 문을 실행하고 SQL 쿼리에서 결과를 가져오려면 데이터베이스 커서를 사용해야 합니다. [`con.cursor()`](#sqlite3.Connection.cursor "sqlite3.Connection.cursor")를 호출하여 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor")를 만듭니다:

```python
cur = con.cursor()
```

이제 데이터베이스 연결과 커서가 있으므로, 제목, 개봉 연도, 평점 열이 있는 데이터베이스 테이블 `movie`를 만들 수 있습니다. 단순하게, 테이블 선언에 열 이름만 사용할 수 있습니다. SQLite의 [유연한 형 지정](https://www.sqlite.org/flextypegood.html) 기능 덕분에 데이터형 지정은 선택 사항입니다. [`cur.execute(...)`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")를 호출하여 `CREATE TABLE` 문을 실행합니다:

```python
cur.execute("CREATE TABLE movie(title, year, score)")
```

SQLite에 내장된 `sqlite_master` 테이블을 쿼리하여 새 테이블이 만들어졌는지 확인할 수 있습니다. 이제 이 테이블에는 `movie` 테이블 정의에 대한 항목이 들어 있어야 합니다 (자세한 내용은 [스키마 테이블](https://www.sqlite.org/schematab.html)을 참조하세요). [`cur.execute(...)`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")를 호출하여 해당 쿼리를 실행하고, 결과를 `res`에 대입한 다음, [`res.fetchone()`](#sqlite3.Cursor.fetchone "sqlite3.Cursor.fetchone")을 호출하여 결과 행을 가져옵니다:

```pycon
>>> res = cur.execute("SELECT name FROM sqlite_master")
>>> res.fetchone()
('movie',)
```

쿼리가 테이블의 이름을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple")을 반환하므로 테이블이 만들어졌음을 알 수 있습니다. 존재하지 않는 테이블 `spam`에 대해 `sqlite_master`를 쿼리하면, `res.fetchone()`은 `None`을 반환합니다:

```pycon
>>> res = cur.execute("SELECT name FROM sqlite_master WHERE name='spam'")
>>> res.fetchone() is None
True
```

이제 다시 한번 [`cur.execute(...)`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")를 호출하여 `INSERT` 문을 실행함으로써, SQL 리터럴로 제공된 데이터 행 두 개를 추가합니다:

```python
cur.execute("""
    INSERT INTO movie VALUES
        ('Monty Python and the Holy Grail', 1975, 8.2),
        ('And Now for Something Completely Different', 1971, 7.5)
""")
```

`INSERT` 문은 묵시적으로 트랜잭션을 여는데, 변경 사항이 데이터베이스에 저장되기 전에 이 트랜잭션을 커밋해야 합니다 (자세한 내용은 [트랜잭션 제어](#sqlite3-controlling-transactions)를 참조하세요). 연결 객체에서 [`con.commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit")을 호출하여 트랜잭션을 커밋합니다:

```python
con.commit()
```

`SELECT` 쿼리를 실행하여 데이터가 올바르게 삽입되었는지 확인할 수 있습니다. 이제는 익숙한 [`cur.execute(...)`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")를 사용하여 결과를 `res`에 대입하고, [`res.fetchall()`](#sqlite3.Cursor.fetchall "sqlite3.Cursor.fetchall")을 호출하여 모든 결과 행을 반환합니다:

```pycon
>>> res = cur.execute("SELECT score FROM movie")
>>> res.fetchall()
[(8.2,), (7.5,)]
```

결과는 행마다 하나씩, 두 개의 `tuple`로 이루어진 [`list`](../builtins/stdtypes.md#list "list")이며, 각각 해당 행의 `score` 값을 담고 있습니다.

이제 [`cur.executemany(...)`](#sqlite3.Cursor.executemany "sqlite3.Cursor.executemany")를 호출하여 행 세 개를 더 삽입합니다:

```python
data = [
    ("Monty Python Live at the Hollywood Bowl", 1982, 7.9),
    ("Monty Python's The Meaning of Life", 1983, 7.5),
    ("Monty Python's Life of Brian", 1979, 8.0),
]
cur.executemany("INSERT INTO movie VALUES(?, ?, ?)", data)
con.commit()  # Remember to commit the transaction after executing INSERT.
```

`data`를 쿼리에 바인딩하기 위해 `?` 자리 표시자가 사용된 점에 유의하세요. [SQL 주입 공격](https://en.wikipedia.org/wiki/SQL_injection)을 피하려면, 파이썬 값을 SQL 문에 바인딩할 때 [문자열 포매팅](../tutorial/inputoutput.md#tut-formatting) 대신 항상 자리 표시자를 사용하세요 (자세한 내용은 [SQL 쿼리에서 자리 표시자를 사용하여 값을 바인딩하는 방법](#sqlite3-placeholders)를 참조하세요).

`SELECT` 쿼리를 실행하여 새 행이 삽입되었는지 확인할 수 있습니다. 이번에는 쿼리 결과를 이터레이트합니다:

```pycon
>>> for row in cur.execute("SELECT year, title FROM movie ORDER BY year"):
...     print(row)
(1971, 'And Now for Something Completely Different')
(1975, 'Monty Python and the Holy Grail')
(1979, "Monty Python's Life of Brian")
(1982, 'Monty Python Live at the Hollywood Bowl')
(1983, "Monty Python's The Meaning of Life")
```

각 행은 쿼리에서 선택한 열과 일치하는, `(year, title)`로 이루어진 두 항목짜리 [`tuple`](../builtins/stdtypes.md#tuple "tuple")입니다.

마지막으로, [`con.close()`](#sqlite3.Connection.close "sqlite3.Connection.close")를 호출하여 기존 연결을 닫고, 새 연결을 열고, 새 커서를 만든 다음, 데이터베이스를 쿼리하여 데이터베이스가 디스크에 기록되었는지 확인합니다:

```pycon
>>> con.close()
>>> new_con = sqlite3.connect("tutorial.db")
>>> new_cur = new_con.cursor()
>>> res = new_cur.execute("SELECT title, year FROM movie ORDER BY score DESC")
>>> title, year = res.fetchone()
>>> print(f'The highest scoring Monty Python movie is {title!r}, released in {year}')
The highest scoring Monty Python movie is 'Monty Python and the Holy Grail', released in 1975
>>> new_con.close()
```

이제 `sqlite3` 모듈을 사용하여 SQLite 데이터베이스를 만들고, 데이터를 삽입하고, 여러 가지 방법으로 값을 가져와 보았습니다.

더 보기

- 더 읽을거리로 [방법 안내서](#sqlite3-howtos):

  - [SQL 쿼리에서 자리 표시자를 사용하여 값을 바인딩하는 방법](#sqlite3-placeholders)
  - [사용자 정의 파이썬 형을 SQLite 값으로 어댑트하는 방법](#sqlite3-adapters)
  - [SQLite 값을 사용자 정의 파이썬 형으로 변환하는 방법](#sqlite3-converters)
  - [연결 컨텍스트 관리자를 사용하는 방법](#sqlite3-connection-context-manager)
  - [행 팩토리를 만들고 사용하는 방법](#sqlite3-howto-row-factory)
- 트랜잭션 제어에 관한 심층적인 배경은 [설명](#sqlite3-explanation).

## 레퍼런스

### 모듈 함수

**sqlite3.connect(*database*, *, *timeout=5.0*, *detect_types=0*, *isolation_level='DEFERRED'*, *check_same_thread=True*, *factory=sqlite3.Connection*, *cached_statements=128*, *uri=False*, *autocommit=sqlite3.LEGACY_TRANSACTION_CONTROL*)**
  SQLite 데이터베이스에 대한 연결을 엽니다.

  **매개변수:**
    - **database** ([path-like object](../glossary.md#term-path-like-object)) – 열 데이터베이스 파일의 경로. `":memory:"`를 전달하면 [메모리에만 존재하는 SQLite 데이터베이스](https://sqlite.org/inmemorydb.html)를 만들고 그에 대한 연결을 열 수 있습니다.
    - **timeout** ([*float*](../builtins/functions.md#float "float")) – 테이블이 잠겨 있을 때 [`OperationalError`](#sqlite3.OperationalError "sqlite3.OperationalError")를 발생시키기 전에 연결이 기다려야 하는 시간(초). 다른 연결이 테이블을 수정하기 위해 트랜잭션을 열면, 그 트랜잭션이 커밋될 때까지 해당 테이블이 잠깁니다. 기본값은 5초입니다.
    - **detect_types** ([*int*](../builtins/functions.md#int "int")) – [SQLite가 기본적으로 지원](#sqlite3-types)하지 않는 데이터형을 [`register_converter()`](#sqlite3.register_converter "sqlite3.register_converter")로 등록된 변환기를 사용하여 파이썬 형으로 변환하도록 조회할지, 그리고 어떻게 조회할지를 제어합니다. 이 기능을 활성화하려면 [`PARSE_DECLTYPES`](#sqlite3.PARSE_DECLTYPES "sqlite3.PARSE_DECLTYPES")와 [`PARSE_COLNAMES`](#sqlite3.PARSE_COLNAMES "sqlite3.PARSE_COLNAMES")의 임의의 조합(비트별 or인 `|`를 사용)으로 설정하세요. 두 플래그가 모두 설정되면 열 이름이 선언된 형보다 우선합니다. 기본적으로(`0`) 형 감지는 비활성화됩니다.
    - **isolation_level** ([*str*](../builtins/stdtypes.md#str "str") *|* [*None*](../builtins/constants.md#None "None")) – 레거시 트랜잭션 처리 동작을 제어합니다. 자세한 정보는 [`Connection.isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level")과 [isolation_level 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-isolation-level)을 참조하세요. `"DEFERRED"`(기본값), `"EXCLUSIVE"` 또는 `"IMMEDIATE"`이거나, 묵시적으로 트랜잭션을 여는 것을 비활성화하려면 `None`일 수 있습니다. [`Connection.autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")(기본값)로 설정되지 않으면 효과가 없습니다.
    - **check_same_thread** ([*bool*](../builtins/functions.md#bool "bool")) – `True`(기본값)이면, 데이터베이스 연결을 만든 스레드가 아닌 다른 스레드가 그 연결을 사용할 때 [`ProgrammingError`](#sqlite3.ProgrammingError "sqlite3.ProgrammingError")가 발생합니다. `False`이면, 여러 스레드에서 연결에 액세스할 수 있습니다. 데이터 손상을 피하려면 사용자가 쓰기 연산을 직렬화해야 할 수 있습니다. 자세한 정보는 [`threadsafety`](#sqlite3.threadsafety "sqlite3.threadsafety")를 참조하세요.
    - **factory** ([*Connection*](#sqlite3.Connection "sqlite3.Connection")) – 기본 [`Connection`](#sqlite3.Connection "sqlite3.Connection") 클래스가 아닌 경우, 연결을 만들 때 사용할 `Connection`의 사용자 정의 서브 클래스.
    - **cached_statements** ([*int*](../builtins/functions.md#int "int")) – 구문 분석 오버헤드를 피하기 위해 `sqlite3`가 이 연결에 대해 내부적으로 캐시해야 하는 문장의 수. 기본적으로 128개입니다.
    - **uri** ([*bool*](../builtins/functions.md#bool "bool")) – `True`로 설정하면, *database*는 파일 경로와 선택적 쿼리 문자열을 가진 URI로 해석됩니다. 스킴 부분은 *반드시* `"file:"`이어야 하며, 경로는 상대 경로나 절대 경로일 수 있습니다. 쿼리 문자열을 사용하면 SQLite에 매개변수를 전달하여 여러 가지 [SQLite URI로 작업하는 방법](#sqlite3-uri-tricks)를 활용할 수 있습니다.
    - **autocommit** ([*bool*](../builtins/functions.md#bool "bool")) – [**PEP 249**](https://peps.python.org/pep-0249/) 트랜잭션 처리 동작을 제어합니다. 자세한 정보는 [`Connection.autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")과 [autocommit 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-autocommit)을 참조하세요. *autocommit*의 기본값은 현재 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")입니다. 향후 파이썬 릴리스에서 기본값이 `False`로 변경될 것입니다.

  **반환 형식:**
    [*Connection*](#sqlite3.Connection "sqlite3.Connection")

  인자 `database`로 [감사 이벤트(auditing event)](sys.md#auditing) `sqlite3.connect`를 발생시킵니다.

  `connection_handle`을 인자로 [감사 이벤트](sys.md#auditing) `sqlite3.connect/handle`을 발생시킵니다.

  버전 3.4에서 변경: *uri* 매개 변수가 추가되었습니다.

  버전 3.7에서 변경: *database*는 이제 문자열뿐만 아니라 [경로류 객체](../glossary.md#term-path-like-object) 일 수도 있습니다.

  버전 3.10에서 변경: `sqlite3.connect/handle` 감사 이벤트가 추가되었습니다.

  버전 3.12에서 변경: *autocommit* 매개변수가 추가되었습니다.

  버전 3.15에서 변경: 이제 *database*를 제외한 모든 매개변수는 키워드 전용입니다.

**sqlite3.complete_statement(*statement*)**
  문자열 *statement*가 하나 이상의 완전한 SQL 문을 포함하는 것으로 보이면 `True`를 반환합니다. 닫히지 않은 문자열 리터럴이 없는지와 문장이 세미콜론으로 끝나는지를 확인하는 것 외에는, 어떤 종류의 문법 검증이나 구문 분석도 수행하지 않습니다.

  예를 들면:

  ```pycon
  >>> sqlite3.complete_statement("SELECT foo FROM bar;")
  True
  >>> sqlite3.complete_statement("SELECT foo")
  False
  ```

  이 함수는 명령 줄 입력 중에, 입력된 텍스트가 완전한 SQL 문을 이루는 것으로 보이는지, 아니면 [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")를 호출하기 전에 추가 입력이 필요한지를 판단하는 데 유용할 수 있습니다.

  실제 사용 예는 [Lib/sqlite3/__main__.py](https://github.com/python/cpython/tree/3.15/Lib/sqlite3/__main__.py)의 `runsource()`를 참조하세요.

**sqlite3.enable_callback_tracebacks(*flag*, */*)**
  콜백 트레이스백을 활성화하거나 비활성화합니다. 기본적으로 사용자 정의 함수, 집계, 변환기, 인가자(authorizer) 콜백 등에서는 트레이스백을 얻을 수 없습니다. 이들을 디버깅하려면, *flag*를 `True`로 설정하여 이 함수를 호출할 수 있습니다. 그러면 콜백의 트레이스백이 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 출력됩니다. 이 기능을 다시 비활성화하려면 `False`를 사용하세요.

  참고

  사용자 정의 함수 콜백의 에러는 발생시킬 수 없는 예외로 기록됩니다. 실패한 콜백을 조사하려면 [`발생시킬 수 없는 예외의 훅 처리기`](sys.md#sys.unraisablehook "sys.unraisablehook")를 사용하세요.

**sqlite3.register_adapter(*type*, *adapter*, */*)**
  파이썬 형 *type*을 SQLite 형으로 어댑트하는 *adapter* [콜러블](../glossary.md#term-callable)을 등록합니다. 어댑터는 *type* 형의 파이썬 객체를 유일한 인자로 하여 호출되며, [SQLite가 기본적으로 이해하는 형](#sqlite3-types)의 값을 반환해야 합니다.

**sqlite3.register_converter(*typename*, *converter*, */*)**
  *typename* 형의 SQLite 객체를 특정 형의 파이썬 객체로 변환하는 *converter* [콜러블](../glossary.md#term-callable)을 등록합니다. 변환기는 *typename* 형의 모든 SQLite 값에 대해 호출됩니다. [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 전달받으며 원하는 파이썬 형의 객체를 반환해야 합니다. 형 감지가 작동하는 방식에 대한 정보는 [`connect()`](#sqlite3.connect "sqlite3.connect")의 매개변수 *detect_types*를 참고하세요.

  참고: *typename*과 쿼리에 있는 형의 이름은 대소문자를 구분하지 않고 일치시킵니다.

### 모듈 상수

**sqlite3.LEGACY_TRANSACTION_CONTROL**
  이전 스타일(파이썬 3.12 이전)의 트랜잭션 제어 동작을 선택하려면 [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")을 이 상수로 설정합니다. 자세한 정보는 [isolation_level 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-isolation-level)을 참조하세요.

**sqlite3.PARSE_DECLTYPES**
  이 플래그 값을 [`connect()`](#sqlite3.connect "sqlite3.connect")의 *detect_types* 매개변수에 전달하면 각 열에 선언된 형을 사용하여 변환기 함수를 조회합니다. 형은 데이터베이스 테이블이 만들어질 때 선언됩니다. `sqlite3`는 선언된 형의 첫 번째 단어를 변환기 딕셔너리 키로 사용하여 변환기 함수를 조회합니다. 예를 들면:

  ```sql
  CREATE TABLE test(
     i integer primary key,  -- will look up a converter named "integer"
     p point,                -- will look up a converter named "point"
     n number(10)            -- will look up a converter named "number"
   )
  ```

  이 플래그는 `|`(비트별 or) 연산자를 사용하여 [`PARSE_COLNAMES`](#sqlite3.PARSE_COLNAMES "sqlite3.PARSE_COLNAMES")와 결합할 수 있습니다.

  참고

  `MAX(p)`와 같은 표현식에는 선언된 형이 없으므로, 그 결과에는 [기본 형 변환](#sqlite3-types)이 사용됩니다. 이러한 표현식에 변환기를 지정하려면 `PARSE_COLNAMES`를 사용하세요.

**sqlite3.PARSE_COLNAMES**
  이 플래그 값을 [`connect()`](#sqlite3.connect "sqlite3.connect")의 *detect_types* 매개변수에 전달하면, 쿼리 열 이름에서 구문 분석한 형 이름을 변환기 딕셔너리 키로 사용하여 변환기 함수를 조회합니다. 쿼리 열 이름은 큰따옴표(`"`)로 감싸고 형 이름은 대괄호(`[]`)로 감싸야 합니다.

  ```sql
  SELECT MAX(p) as "p [point]" FROM test;  -- 변환기 "point"를 조회합니다
  ```

  이 플래그는 `|`(비트별 or) 연산자를 사용하여 [`PARSE_DECLTYPES`](#sqlite3.PARSE_DECLTYPES "sqlite3.PARSE_DECLTYPES")와 결합할 수 있습니다.

**sqlite3.SQLITE_OK**

**sqlite3.SQLITE_DENY**

**sqlite3.SQLITE_IGNORE**
  [`Connection.set_authorizer()`](#sqlite3.Connection.set_authorizer "sqlite3.Connection.set_authorizer")에 전달된 *authorizer_callback* [콜러블](../glossary.md#term-callable)이 반환해야 하는 플래그로, 다음 중 어느 것인지를 나타냅니다:

  - 액세스가 허용됩니다 (`SQLITE_OK`),
  - SQL 문을 에러와 함께 중단해야 합니다 (`SQLITE_DENY`)
  - 열을 `NULL` 값으로 취급해야 합니다 (`SQLITE_IGNORE`)

**sqlite3.apilevel**
  지원되는 DB-API 수준을 나타내는 문자열 상수. DB-API에서 요구합니다. `"2.0"`으로 하드 코딩되어 있습니다.

**sqlite3.paramstyle**
  `sqlite3` 모듈이 기대하는 매개변수 표시자 포매팅의 유형을 나타내는 문자열 상수. DB-API에서 요구합니다. `"qmark"`로 하드 코딩되어 있습니다.

  참고

  `named` DB-API 매개변수 스타일도 지원됩니다.

**sqlite3.sqlite_version**
  런타임 SQLite 라이브러리의 버전 번호를 나타내는 [`문자열`](../builtins/stdtypes.md#str "str").

**sqlite3.sqlite_version_info**
  런타임 SQLite 라이브러리의 버전 번호를 나타내는 [`정수`](../builtins/functions.md#int "int")의 [`tuple`](../builtins/stdtypes.md#tuple "tuple").

**sqlite3.SQLITE_KEYWORDS**
  모든 SQLite 키워드를 담고 있는 [`tuple`](../builtins/stdtypes.md#tuple "tuple").

  이 상수는 파이썬이 SQLite 3.24.0 이상으로 컴파일된 경우에만 사용할 수 있습니다.

  버전 3.15에 추가.

**sqlite3.threadsafety**
  DB-API 2.0에서 요구하는 정수 상수로, `sqlite3` 모듈이 지원하는 스레드 안전 수준을 나타냅니다. 이 어트리뷰트는 하부 SQLite 라이브러리가 컴파일될 때의 기본 [스레딩 모드](https://sqlite.org/threadsafe.html)에 따라 설정됩니다. SQLite 스레딩 모드는 다음과 같습니다:

  1. **단일 스레드(Single-thread)**: 이 모드에서는 모든 뮤텍스가 비활성화되며 SQLite를 한 번에 둘 이상의 스레드에서 사용하는 것은 안전하지 않습니다.
  2. **다중 스레드(Multi-thread)**: 이 모드에서는 하나의 데이터베이스 연결이 둘 이상의 스레드에서 동시에 사용되지 않는 한, 여러 스레드가 SQLite를 안전하게 사용할 수 있습니다.
  3. **직렬화(Serialized)**: 직렬화 모드에서는 여러 스레드가 아무런 제한 없이 SQLite를 안전하게 사용할 수 있습니다.

  SQLite 스레딩 모드에서 DB-API 2.0 스레드 안전 수준으로의 매핑은 다음과 같습니다:

  | SQLite 스레딩 모드 | [**threadsafety**](https://peps.python.org/pep-0249/#threadsafety) | [SQLITE_THREADSAFE](https://sqlite.org/compile.html#threadsafe) | DB-API 2.0에서의 의미 |
  | --- | --- | --- | --- |
  | 단일 스레드 | 0 | 0 | 스레드들이 모듈을 공유할 수 없습니다 |
  | 다중 스레드 | 1 | 2 | 스레드들이 모듈을 공유할 수 있지만, 연결은 공유할 수 없습니다 |
  | 직렬화 | 3 | 1 | 스레드들이 모듈, 연결 및 커서를 공유할 수 있습니다 |

  버전 3.11에서 변경: *threadsafety*를 `1`로 하드 코딩하는 대신 동적으로 설정합니다.

**sqlite3.SQLITE_DBCONFIG_DEFENSIVE**

**sqlite3.SQLITE_DBCONFIG_DQS_DDL**

**sqlite3.SQLITE_DBCONFIG_DQS_DML**

**sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY**

**sqlite3.SQLITE_DBCONFIG_ENABLE_FTS3_TOKENIZER**

**sqlite3.SQLITE_DBCONFIG_ENABLE_LOAD_EXTENSION**

**sqlite3.SQLITE_DBCONFIG_ENABLE_QPSG**

**sqlite3.SQLITE_DBCONFIG_ENABLE_TRIGGER**

**sqlite3.SQLITE_DBCONFIG_ENABLE_VIEW**

**sqlite3.SQLITE_DBCONFIG_LEGACY_ALTER_TABLE**

**sqlite3.SQLITE_DBCONFIG_LEGACY_FILE_FORMAT**

**sqlite3.SQLITE_DBCONFIG_NO_CKPT_ON_CLOSE**

**sqlite3.SQLITE_DBCONFIG_RESET_DATABASE**

**sqlite3.SQLITE_DBCONFIG_TRIGGER_EQP**

**sqlite3.SQLITE_DBCONFIG_TRUSTED_SCHEMA**

**sqlite3.SQLITE_DBCONFIG_WRITABLE_SCHEMA**
  이 상수들은 [`Connection.setconfig()`](#sqlite3.Connection.setconfig "sqlite3.Connection.setconfig")와 [`getconfig()`](#sqlite3.Connection.getconfig "sqlite3.Connection.getconfig") 메서드에 사용됩니다.

  이 상수들의 사용 가능 여부는 파이썬이 컴파일될 때 사용된 SQLite의 버전에 따라 다릅니다.

  버전 3.12에 추가.

  더 보기

  **<https://www.sqlite.org/c3ref/c_dbconfig_defensive.html>**
    SQLite 문서: 데이터베이스 연결 구성 옵션

Deprecated since version 3.12, removed in version 3.14: `version`과 `version_info` 상수.

### Connection 객체

**class sqlite3.Connection**
  열려 있는 각 SQLite 데이터베이스는 `Connection` 객체로 표현되며, 이 객체는 [`sqlite3.connect()`](#sqlite3.connect "sqlite3.connect")를 사용하여 만들어집니다. 주된 목적은 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체를 만드는 것과 [트랜잭션 제어](#sqlite3-controlling-transactions)입니다.

  더 보기

  - [연결 지름길 메서드를 사용하는 방법](#sqlite3-connection-shortcuts)
  - [연결 컨텍스트 관리자를 사용하는 방법](#sqlite3-connection-context-manager)

  버전 3.13에서 변경: `Connection` 객체가 삭제되기 전에 [`close()`](#sqlite3.Connection.close "sqlite3.Connection.close")가 호출되지 않으면 [`ResourceWarning`](../builtins/exceptions.md#ResourceWarning "ResourceWarning")이 발생합니다.

  SQLite 데이터베이스 연결에는 다음과 같은 어트리뷰트와 메서드가 있습니다:

  **cursor(*factory=Cursor*)**
    [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체를 만들고 반환합니다. cursor 메서드는 하나의 선택적 매개변수 *factory*를 받아들입니다. 제공되면, 이것은 `Cursor`나 그 서브 클래스의 인스턴스를 반환하는 [콜러블](../glossary.md#term-callable)이어야 합니다.

  **blobopen(*table*, *column*, *rowid*, */*, *, *readonly=False*, *name='main'*)**
    기존 BLOB에 대한 [`Blob`](#sqlite3.Blob "sqlite3.Blob") 핸들을 엽니다.

    **매개변수:**
      - **table** ([*str*](../builtins/stdtypes.md#str "str")) – 블롭이 있는 테이블의 이름.
      - **column** ([*str*](../builtins/stdtypes.md#str "str")) – 블롭이 있는 열의 이름.
      - **rowid** ([*int*](../builtins/functions.md#int "int")) – 블롭이 있는 행 id.
      - **readonly** ([*bool*](../builtins/functions.md#bool "bool")) – 쓰기 권한 없이 블롭을 열어야 하면 `True`로 설정합니다. 기본값은 `False`입니다.
      - **name** ([*str*](../builtins/stdtypes.md#str "str")) – 블롭이 있는 데이터베이스의 이름. 기본값은 `"main"`입니다.

    **예외 발생:**
      [**OperationalError**](#sqlite3.OperationalError "sqlite3.OperationalError") – `WITHOUT ROWID` 테이블에서 블롭을 열려고 할 때.

    **반환 형식:**
      [Blob](#sqlite3.Blob "sqlite3.Blob")

    참고

    [`Blob`](#sqlite3.Blob "sqlite3.Blob") 클래스를 사용하여 블롭 크기를 변경할 수는 없습니다. 고정된 크기의 블롭을 만들려면 SQL 함수 `zeroblob`을 사용하세요.

    버전 3.11에 추가.

  **commit()**
    계류 중인 트랜잭션을 데이터베이스에 커밋합니다. [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 `True`이거나 열린 트랜잭션이 없으면, 이 메서드는 아무 일도 하지 않습니다. `autocommit`이 `False`이면, 이 메서드가 계류 중인 트랜잭션을 커밋한 경우 새 트랜잭션이 묵시적으로 열립니다.

  **rollback()**
    계류 중인 트랜잭션의 시작 지점으로 롤백합니다. [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 `True`이거나 열린 트랜잭션이 없으면, 이 메서드는 아무 일도 하지 않습니다. `autocommit`이 `False`이면, 이 메서드가 계류 중인 트랜잭션을 롤백한 경우 새 트랜잭션이 묵시적으로 열립니다.

  **close()**
    데이터베이스 연결을 닫습니다. [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 `False`이면, 계류 중인 트랜잭션이 묵시적으로 롤백됩니다. `autocommit`이 `True`이거나 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")이면, 묵시적 트랜잭션 제어가 실행되지 않습니다. 계류 중인 변경 사항을 잃지 않으려면 닫기 전에 반드시 [`commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit")을 호출하세요.

  **execute(*sql*, *parameters=()*, */*)**
    새 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체를 만들고 주어진 *sql*과 *parameters*로 [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")를 호출합니다. 새 커서 객체를 반환합니다.

  **executemany(*sql*, *parameters*, */*)**
    새 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체를 만들고 주어진 *sql*과 *parameters*로 [`executemany()`](#sqlite3.Cursor.executemany "sqlite3.Cursor.executemany")를 호출합니다. 새 커서 객체를 반환합니다.

  **executescript(*sql_script*, */*)**
    새 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체를 만들고 주어진 *sql_script*로 [`executescript()`](#sqlite3.Cursor.executescript "sqlite3.Cursor.executescript")를 호출합니다. 새 커서 객체를 반환합니다.

  **create_function(*name*, *narg*, *func*, */*, *, *deterministic=False*)**
    사용자 정의 SQL 함수를 만들거나 제거합니다.

    **매개변수:**
      - **name** ([*str*](../builtins/stdtypes.md#str "str")) – SQL 함수의 이름.
      - **narg** ([*int*](../builtins/functions.md#int "int")) – SQL 함수가 받아들일 수 있는 인자의 수. `-1`이면, 임의의 수의 인자를 받을 수 있습니다.
      - **func** ([callback](../glossary.md#term-callback) | None) – SQL 함수가 호출될 때 호출되는 [콜러블](../glossary.md#term-callable). 콜러블은 [SQLite가 기본적으로 지원하는 형](#sqlite3-types)을 반환해야 합니다. 기존 SQL 함수를 제거하려면 `None`으로 설정하세요.
      - **deterministic** ([*bool*](../builtins/functions.md#bool "bool")) – `True`이면, 만들어진 SQL 함수는 [결정론적](https://sqlite.org/deterministic.html)인 것으로 표시되며, 이를 통해 SQLite가 추가 최적화를 수행할 수 있습니다.

    버전 3.8에서 변경: *deterministic* 매개변수가 추가되었습니다.

    버전 3.15에서 변경: 이제 처음 세 매개변수는 위치 전용입니다.

    예:

    ```pycon
    >>> import hashlib
    >>> def md5sum(t):
    ...     return hashlib.md5(t).hexdigest()
    >>> con = sqlite3.connect(":memory:")
    >>> con.create_function("md5", 1, md5sum)
    >>> for row in con.execute("SELECT md5(?)", (b"foo",)):
    ...     print(row)
    ('acbd18db4cc2f85cedef654fccc4a4d8',)
    >>> con.close()
    ```

  **create_aggregate(*name*, *n_arg*, *aggregate_class*, */*)**
    사용자 정의 SQL 집계 함수를 만들거나 제거합니다.

    **매개변수:**
      - **name** ([*str*](../builtins/stdtypes.md#str "str")) – SQL 집계 함수의 이름.
      - **n_arg** ([*int*](../builtins/functions.md#int "int")) – SQL 집계 함수가 받아들일 수 있는 인자의 수. `-1`이면, 임의의 수의 인자를 받을 수 있습니다.
      - **aggregate_class** ([class](../glossary.md#term-class) | None) – 클래스는 다음 메서드를 구현해야 합니다: * `step()`: 집계에 행을 추가합니다. * `finalize()`: 집계의 최종 결과를 [SQLite가 기본적으로 지원하는 형](#sqlite3-types)으로 반환합니다. `step()` 메서드가 받아들여야 하는 인자의 수는 *n_arg*로 제어됩니다. 기존 SQL 집계 함수를 제거하려면 `None`으로 설정하세요.

    버전 3.15에서 변경: 이제 세 매개변수는 모두 위치 전용입니다.

    예:

    ```python
    class MySum:
        def __init__(self):
            self.count = 0

        def step(self, value):
            self.count += value

        def finalize(self):
            return self.count

    con = sqlite3.connect(":memory:")
    con.create_aggregate("mysum", 1, MySum)
    cur = con.execute("CREATE TABLE test(i)")
    cur.execute("INSERT INTO test(i) VALUES(1)")
    cur.execute("INSERT INTO test(i) VALUES(2)")
    cur.execute("SELECT mysum(i) FROM test")
    print(cur.fetchone()[0])

    con.close()
    ```

  **create_window_function(*name*, *num_params*, *aggregate_class*, */*)**
    사용자 정의 집계 윈도우 함수를 만들거나 제거합니다.

    **매개변수:**
      - **name** ([*str*](../builtins/stdtypes.md#str "str")) – 만들거나 제거할 SQL 집계 윈도우 함수의 이름.
      - **num_params** ([*int*](../builtins/functions.md#int "int")) – SQL 집계 윈도우 함수가 받아들일 수 있는 인자의 수. `-1`이면, 임의의 수의 인자를 받을 수 있습니다.
      - **aggregate_class** ([class](../glossary.md#term-class) | None) – 다음 메서드를 구현해야 하는 클래스: * `step()`: 현재 윈도우에 행을 추가합니다. * `value()`: 집계의 현재 값을 반환합니다. * `inverse()`: 현재 윈도우에서 행을 제거합니다. * `finalize()`: 집계의 최종 결과를 [SQLite가 기본적으로 지원하는 형](#sqlite3-types)으로 반환합니다. `step()`과 `inverse()` 메서드가 받아들여야 하는 인자의 수는 *num_params*로 제어됩니다. 기존 SQL 집계 윈도우 함수를 제거하려면 `None`으로 설정하세요.

    **예외 발생:**
      [**NotSupportedError**](#sqlite3.NotSupportedError "sqlite3.NotSupportedError") – 집계 윈도우 함수를 지원하지 않는 3.25.0 이전 버전의 SQLite와 함께 사용되는 경우.

    버전 3.11에 추가.

    예:

    ```python
    # Example taken from https://www.sqlite.org/windowfunctions.html#udfwinfunc
    class WindowSumInt:
        def __init__(self):
            self.count = 0

        def step(self, value):
            """Add a row to the current window."""
            self.count += value

        def value(self):
            """Return the current value of the aggregate."""
            return self.count

        def inverse(self, value):
            """Remove a row from the current window."""
            self.count -= value

        def finalize(self):
            """Return the final value of the aggregate.

            Any clean-up actions should be placed here.
            """
            return self.count

    con = sqlite3.connect(":memory:")
    cur = con.execute("CREATE TABLE test(x, y)")
    values = [
        ("a", 4),
        ("b", 5),
        ("c", 3),
        ("d", 8),
        ("e", 1),
    ]
    cur.executemany("INSERT INTO test VALUES(?, ?)", values)
    con.create_window_function("sumint", 1, WindowSumInt)
    cur.execute("""
        SELECT x, sumint(y) OVER (
            ORDER BY x ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
        ) AS sum_y
        FROM test ORDER BY x
    """)
    print(cur.fetchall())
    con.close()
    ```

  **create_collation(*name*, *callable*, */*)**
    콜레이팅 함수 *callable*을 사용하여 *name*이라는 이름의 콜레이션을 만듭니다. *callable*은 두 개의 [`문자열`](../builtins/stdtypes.md#str "str") 인자를 전달받으며, 다음과 같은 [`정수`](../builtins/functions.md#int "int")를 반환해야 합니다:

    - 첫 번째가 두 번째보다 높은 순서이면 `1`
    - 첫 번째가 두 번째보다 낮은 순서이면 `-1`
    - 순서가 같으면 `0`

    다음 예는 역순 정렬 콜레이션을 보여줍니다:

    ```python
    def collate_reverse(string1, string2):
        if string1 == string2:
            return 0
        elif string1 < string2:
            return 1
        else:
            return -1

    con = sqlite3.connect(":memory:")
    con.create_collation("reverse", collate_reverse)

    cur = con.execute("CREATE TABLE test(x)")
    cur.executemany("INSERT INTO test(x) VALUES(?)", [("a",), ("b",)])
    cur.execute("SELECT x FROM test ORDER BY x COLLATE reverse")
    for row in cur:
        print(row)
    con.close()
    ```

    *callable*을 `None`으로 설정하면 콜레이션 함수를 제거합니다.

    버전 3.11에서 변경: 콜레이션 이름은 모든 유니코드 문자를 포함할 수 있습니다. 이전에는 ASCII 문자만 허용되었습니다.

  **interrupt()**
    연결에서 실행 중일 수 있는 쿼리를 중단하려면 다른 스레드에서 이 메서드를 호출하세요. 중단된 쿼리는 [`OperationalError`](#sqlite3.OperationalError "sqlite3.OperationalError")를 발생시킵니다.

  **set_authorizer(*authorizer_callback*, */*)**
    데이터베이스에 있는 테이블의 열에 액세스하려고 시도할 때마다 호출될 [콜러블](../glossary.md#term-callable) *authorizer_callback*을 등록합니다. 콜백은 하부 SQLite 라이브러리가 열에 대한 액세스를 어떻게 처리해야 하는지를 알리기 위해 [`SQLITE_OK`](#sqlite3.SQLITE_OK "sqlite3.SQLITE_OK"), [`SQLITE_DENY`](#sqlite3.SQLITE_DENY "sqlite3.SQLITE_DENY") 또는 [`SQLITE_IGNORE`](#sqlite3.SQLITE_IGNORE "sqlite3.SQLITE_IGNORE") 중 하나를 반환해야 합니다.

    콜백의 첫 번째 인자는 어떤 종류의 연산을 인가할지를 나타냅니다. 두 번째와 세 번째 인자는 첫 번째 인자에 따라 인자이거나 `None`입니다. 네 번째 인자는 해당하는 경우 데이터베이스의 이름(“main”, “temp” 등)입니다. 다섯 번째 인자는 액세스 시도의 원인이 되는 가장 안쪽 트리거나 뷰의 이름이거나, 이 액세스 시도가 입력 SQL 코드에서 직접 온 것이면 `None`입니다.

    첫 번째 인자에 사용할 수 있는 값과, 첫 번째 인자에 따른 두 번째와 세 번째 인자의 의미에 대해서는 SQLite 설명서를 참고하세요. 필요한 모든 상수는 `sqlite3` 모듈에 있습니다.

    *authorizer_callback*으로 `None`을 전달하면 인가자가 비활성화됩니다.

    버전 3.11에서 변경: `None`을 사용하여 인가자를 비활성화하는 지원이 추가되었습니다.

    버전 3.15에서 변경: 이제 유일한 매개변수는 위치 전용입니다.

  **set_progress_handler(*progress_handler*, */*, *n*)**
    SQLite 가상 기계의 명령어 *n*개마다 호출될 [콜러블](../glossary.md#term-callable) *progress_handler*를 등록합니다. 오래 실행되는 연산 중에 SQLite로부터 호출을 받고 싶을 때, 예를 들어 GUI를 갱신하려고 할 때 유용합니다.

    이전에 설치한 진행 처리기를 지우려면, *progress_handler*에 `None`을 전달하여 이 메서드를 호출하세요.

    처리기 함수에서 0이 아닌 값을 반환하면 현재 실행 중인 쿼리가 종료되고 [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError") 예외가 발생합니다.

    버전 3.15에서 변경: 이제 첫 번째 매개변수는 위치 전용입니다.

  **set_trace_callback(*trace_callback*, */*)**
    SQLite 백엔드에서 실제로 실행되는 각 SQL 문에 대해 호출될 [콜러블](../glossary.md#term-callable) *trace_callback*을 등록합니다.

    콜백에 전달되는 유일한 인자는 실행 중인 문장([`str`](../builtins/stdtypes.md#str "str")로)입니다. 콜백의 반환 값은 무시됩니다. 백엔드가 [`Cursor.execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute") 메서드에 전달된 문장만 실행하는 것은 아님에 유의하세요. 다른 출처로는 `sqlite3` 모듈의 [트랜잭션 관리](#sqlite3-controlling-transactions)와 현재 데이터베이스에 정의된 트리거의 실행이 있습니다.

    *trace_callback*으로 `None`을 전달하면 추적 콜백이 비활성화됩니다.

    참고

    추적 콜백에서 발생한 예외는 전파되지 않습니다. 개발과 디버깅을 돕기 위해, [`enable_callback_tracebacks()`](#sqlite3.enable_callback_tracebacks "sqlite3.enable_callback_tracebacks")를 사용하여 추적 콜백에서 발생한 예외의 트레이스백 출력을 활성화하세요.

    버전 3.3에 추가.

    버전 3.15에서 변경: 이제 첫 번째 매개변수는 위치 전용입니다.

  **enable_load_extension(*enabled*, */*)**
    *enabled*가 `True`이면 SQLite 엔진이 공유 라이브러리에서 SQLite 확장을 로드할 수 있게 합니다. 그렇지 않으면 SQLite 확장 로드를 허용하지 않습니다. SQLite 확장은 새 함수, 집계 또는 완전히 새로운 가상 테이블 구현을 정의할 수 있습니다. 잘 알려진 확장 중 하나는 SQLite와 함께 배포되는 전문 검색(fulltext-search) 확장입니다.

    참고

    일부 플랫폼(특히 macOS)에는 이 기능 없이 컴파일된 SQLite 라이브러리가 있기 때문에, `sqlite3` 모듈은 기본적으로 로드 가능한 확장 지원 없이 빌드됩니다. 로드 가능한 확장 지원을 얻으려면, [`--enable-loadable-sqlite-extensions`](../using/configure.md#cmdoption-enable-loadable-sqlite-extensions) 옵션을 **configure**에 전달해야 합니다.

    `connection`, `enabled`를 인자로 [감사 이벤트](sys.md#auditing) `sqlite3.enable_load_extension`을 발생시킵니다.

    버전 3.2에 추가.

    버전 3.10에서 변경: `sqlite3.enable_load_extension` 감사 이벤트가 추가되었습니다.

    ```python
    con.enable_load_extension(True)

    # Load the fulltext search extension
    con.execute("select load_extension('./fts3.so')")

    # alternatively you can load the extension using an API call:
    # con.load_extension("./fts3.so")

    # disable extension loading again
    con.enable_load_extension(False)

    # example from SQLite wiki
    con.execute("CREATE VIRTUAL TABLE recipe USING fts3(name, ingredients)")
    con.executescript("""
        INSERT INTO recipe (name, ingredients) VALUES('broccoli stew', 'broccoli peppers cheese tomatoes');
        INSERT INTO recipe (name, ingredients) VALUES('pumpkin stew', 'pumpkin onions garlic celery');
        INSERT INTO recipe (name, ingredients) VALUES('broccoli pie', 'broccoli cheese onions flour');
        INSERT INTO recipe (name, ingredients) VALUES('pumpkin pie', 'pumpkin sugar flour butter');
        """)
    for row in con.execute("SELECT rowid, name, ingredients FROM recipe WHERE name MATCH 'pie'"):
        print(row)
    ```

  **load_extension(*path*, */*, *, *entrypoint=None*)**
    공유 라이브러리에서 SQLite 확장을 로드합니다. 이 메서드를 호출하기 전에 [`enable_load_extension()`](#sqlite3.Connection.enable_load_extension "sqlite3.Connection.enable_load_extension")으로 확장 로드를 활성화하세요.

    **매개변수:**
      - **path** ([*str*](../builtins/stdtypes.md#str "str")) – SQLite 확장의 경로.
      - **entrypoint** ([*str*](../builtins/stdtypes.md#str "str") *|* [*None*](../builtins/constants.md#None "None")) – 진입점 이름. `None`(기본값)이면, SQLite가 자체적으로 진입점 이름을 정합니다. 자세한 내용은 SQLite 문서 [확장 로드하기](https://www.sqlite.org/loadext.html#loading_an_extension)를 참조하세요.

    `connection`, `path`를 인자로 [감사 이벤트](sys.md#auditing) `sqlite3.load_extension`을 발생시킵니다.

    버전 3.2에 추가.

    버전 3.10에서 변경: `sqlite3.load_extension` 감사 이벤트가 추가되었습니다.

    버전 3.12에서 변경: *entrypoint* 매개변수가 추가되었습니다.

  **iterdump(*, *filter=None*)**
    데이터베이스를 SQL 소스 코드로 덤프하는 [이터레이터](../glossary.md#term-iterator)를 반환합니다. 나중에 복원하기 위해 메모리에 있는 데이터베이스를 저장할 때 유용합니다. **sqlite3** 셸의 `.dump` 명령과 비슷합니다.

    **매개변수:**
      **filter** ([*str*](../builtins/stdtypes.md#str "str") *|* [*None*](../builtins/constants.md#None "None")) – 덤프할 데이터베이스 객체에 대한 선택적 `LIKE` 패턴, 예를 들어 `prefix_%`. `None`(기본값)이면, 모든 데이터베이스 객체가 포함됩니다.

    예:

    ```python
    # Convert file example.db to SQL dump file dump.sql
    con = sqlite3.connect('example.db')
    with open('dump.sql', 'w') as f:
        for line in con.iterdump():
            f.write('%s\n' % line)
    con.close()
    ```

    더 보기

    [UTF-8이 아닌 텍스트 인코딩을 처리하는 방법](#sqlite3-howto-encoding)

    버전 3.13에서 변경: *filter* 매개 변수를 추가했습니다.

  **backup(*target*, *, *pages=-1*, *progress=None*, *name='main'*, *sleep=0.250*)**
    SQLite 데이터베이스의 백업을 만듭니다.

    다른 클라이언트가 데이터베이스에 액세스하고 있거나 같은 연결이 동시에 액세스하고 있더라도 작동합니다.

    **매개변수:**
      - **target** ([*Connection*](#sqlite3.Connection "sqlite3.Connection")) – 백업을 저장할 데이터베이스 연결.
      - **pages** ([*int*](../builtins/functions.md#int "int")) – 한 번에 복사할 페이지의 수. `0` 이하이면, 전체 데이터베이스를 한 단계로 복사합니다. 기본값은 `-1`입니다.
      - **progress** ([callback](../glossary.md#term-callback) | None) – [콜러블](../glossary.md#term-callable)로 설정하면, 백업을 이터레이션할 때마다 세 개의 정수 인자로 호출됩니다: 마지막 이터레이션의 *status*, 아직 복사할 페이지의 *remaining* 수, 그리고 페이지의 *total* 수. 기본값은 `None`입니다.
      - **name** ([*str*](../builtins/stdtypes.md#str "str")) – 백업할 데이터베이스의 이름. 주 데이터베이스의 경우 `"main"`(기본값), 임시 데이터베이스의 경우 `"temp"`, 또는 `ATTACH DATABASE` SQL 문을 사용하여 연결한 사용자 정의 데이터베이스의 이름입니다.
      - **sleep** ([*float*](../builtins/functions.md#float "float")) – 데이터베이스가 사용 중이거나 잠겨 있을 때 백업 단계를 다시 시도하기 전에 기다릴 시간(초).

    예 1, 기존 데이터베이스를 다른 데이터베이스로 복사하기:

    ```python
    def progress(status, remaining, total):
        print(f'Copied {total-remaining} of {total} pages...')

    src = sqlite3.connect('example.db')
    dst = sqlite3.connect('backup.db')
    with dst:
        src.backup(dst, pages=1, progress=progress)
    dst.close()
    src.close()
    ```

    예 2, 기존 데이터베이스를 일시적인 사본으로 복사하기:

    ```python
    src = sqlite3.connect('example.db')
    dst = sqlite3.connect(':memory:')
    src.backup(dst)
    dst.close()
    src.close()
    ```

    버전 3.7에 추가.

    더 보기

    [UTF-8이 아닌 텍스트 인코딩을 처리하는 방법](#sqlite3-howto-encoding)

  **getlimit(*category*, */*)**
    연결 런타임 제한을 가져옵니다.

    **매개변수:**
      **category** ([*int*](../builtins/functions.md#int "int")) – 쿼리할 [SQLite 제한 범주](https://www.sqlite.org/c3ref/c_limit_attached.html).

    **반환 형식:**
      [int](../builtins/functions.md#int "int")

    **예외 발생:**
      [**ProgrammingError**](#sqlite3.ProgrammingError "sqlite3.ProgrammingError") – *category*를 하부 SQLite 라이브러리가 인식하지 못하는 경우.

    예, [`Connection`](#sqlite3.Connection "sqlite3.Connection") `con`에 대한 SQL 문의 최대 길이를 쿼리합니다 (기본값은 1000000000입니다):

    ```pycon
    >>> con.getlimit(sqlite3.SQLITE_LIMIT_SQL_LENGTH)
    1000000000
    ```

    버전 3.11에 추가.

  **setlimit(*category*, *limit*, */*)**
    연결 런타임 제한을 설정합니다. 하드 상한보다 높게 제한을 늘리려고 하면 조용히 하드 상한으로 잘립니다. 제한이 변경되었는지와 관계없이, 제한의 이전 값이 반환됩니다.

    **매개변수:**
      - **category** ([*int*](../builtins/functions.md#int "int")) – 설정할 [SQLite 제한 범주](https://www.sqlite.org/c3ref/c_limit_attached.html).
      - **limit** ([*int*](../builtins/functions.md#int "int")) – 새 제한의 값. 음수이면, 현재 제한이 변경되지 않습니다.

    **반환 형식:**
      [int](../builtins/functions.md#int "int")

    **예외 발생:**
      [**ProgrammingError**](#sqlite3.ProgrammingError "sqlite3.ProgrammingError") – *category*를 하부 SQLite 라이브러리가 인식하지 못하는 경우.

    예, [`Connection`](#sqlite3.Connection "sqlite3.Connection") `con`에 대해 연결된(attached) 데이터베이스의 수를 1로 제한합니다 (기본 제한은 10입니다):

    ```pycon
    >>> con.setlimit(sqlite3.SQLITE_LIMIT_ATTACHED, 1)
    10
    >>> con.getlimit(sqlite3.SQLITE_LIMIT_ATTACHED)
    1
    ```

    버전 3.11에 추가.

  **getconfig(*op*, */*)**
    불리언 연결 구성 옵션을 쿼리합니다.

    **매개변수:**
      **op** ([*int*](../builtins/functions.md#int "int")) – [SQLITE_DBCONFIG 코드](#sqlite3-dbconfig-constants).

    **반환 형식:**
      [bool](../builtins/functions.md#bool "bool")

    버전 3.12에 추가.

  **setconfig(*op*, *enable=True*, */*)**
    불리언 연결 구성 옵션을 설정합니다.

    **매개변수:**
      - **op** ([*int*](../builtins/functions.md#int "int")) – [SQLITE_DBCONFIG 코드](#sqlite3-dbconfig-constants).
      - **enable** ([*bool*](../builtins/functions.md#bool "bool")) – 구성 옵션을 활성화해야 하면 `True`(기본값). 비활성화해야 하면 `False`.

    버전 3.12에 추가.

  **serialize(*, *name='main'*)**
    데이터베이스를 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 직렬화합니다. 디스크에 있는 일반적인 데이터베이스 파일의 경우, 직렬화는 단지 디스크 파일의 사본입니다. 메모리에 있는 데이터베이스나 “temp” 데이터베이스의 경우, 직렬화는 그 데이터베이스를 디스크에 백업했을 때 디스크에 기록될 바이트 시퀀스와 같습니다.

    **매개변수:**
      **name** ([*str*](../builtins/stdtypes.md#str "str")) – 직렬화할 데이터베이스 이름. 기본값은 `"main"`입니다.

    **반환 형식:**
      [bytes](../builtins/stdtypes.md#bytes "bytes")

    참고

    이 메서드는 하부 SQLite 라이브러리에 직렬화 API가 있는 경우에만 사용할 수 있습니다.

    버전 3.11에 추가.

  **deserialize(*data*, */*, *, *name='main'*)**
    [`직렬화된`](#sqlite3.Connection.serialize "sqlite3.Connection.serialize") 데이터베이스를 [`Connection`](#sqlite3.Connection "sqlite3.Connection")으로 역직렬화합니다. 이 메서드는 데이터베이스 연결을 데이터베이스 *name*에서 끊고, *data*에 담긴 직렬화를 기반으로 *name*을 메모리에 있는 데이터베이스로 다시 엽니다.

    **매개변수:**
      - **data** ([*bytes*](../builtins/stdtypes.md#bytes "bytes")) – 직렬화된 데이터베이스.
      - **name** ([*str*](../builtins/stdtypes.md#str "str")) – 역직렬화할 대상 데이터베이스 이름. 기본값은 `"main"`입니다.

    **예외 발생:**
      - [**OperationalError**](#sqlite3.OperationalError "sqlite3.OperationalError") – 데이터베이스 연결이 현재 읽기 트랜잭션이나 백업 연산에 관여하고 있는 경우.
      - [**DatabaseError**](#sqlite3.DatabaseError "sqlite3.DatabaseError") – *data*에 유효한 SQLite 데이터베이스가 들어 있지 않은 경우.
      - [**OverflowError**](../builtins/exceptions.md#OverflowError "OverflowError") – [`len(data)`](../builtins/functions.md#len "len")이 `2**63 - 1`보다 큰 경우.

    참고

    이 메서드는 하부 SQLite 라이브러리에 역직렬화 API가 있는 경우에만 사용할 수 있습니다.

    버전 3.11에 추가.

  **autocommit**
    이 어트리뷰트는 [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 트랜잭션 동작을 제어합니다. `autocommit`에는 세 가지 허용된 값이 있습니다:

    - `False`: [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 트랜잭션 동작을 선택합니다. 이는 `sqlite3`가 트랜잭션이 항상 열려 있도록 보장함을 의미합니다. 트랜잭션을 닫으려면 [`commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit")과 [`rollback()`](#sqlite3.Connection.rollback "sqlite3.Connection.rollback")을 사용하세요.

      이것이 `autocommit`의 권장 값입니다.
    - `True`: SQLite의 [자동 커밋 모드](https://www.sqlite.org/lang_transaction.html#implicit_versus_explicit_transactions)를 사용합니다. 이 모드에서는 [`commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit")과 [`rollback()`](#sqlite3.Connection.rollback "sqlite3.Connection.rollback")이 효과가 없습니다.
    - [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL"): 파이썬 3.12 이전의 ([**PEP 249**](https://peps.python.org/pep-0249/)를 준수하지 않는) 트랜잭션 제어. 자세한 내용은 [`isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level")을 참조하세요.

      이것이 현재 `autocommit`의 기본값입니다.

    `autocommit`을 `False`로 변경하면 새 트랜잭션이 열리고, `True`로 변경하면 계류 중인 트랜잭션이 커밋됩니다.

    자세한 내용은 [autocommit 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-autocommit)을 참조하세요.

    참고

    [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")이 아니면 [`isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level") 어트리뷰트는 효과가 없습니다.

    버전 3.12에 추가.

  **in_transaction**
    이 읽기 전용 어트리뷰트는 저수준 SQLite [자동 커밋 모드](https://www.sqlite.org/lang_transaction.html#implicit_versus_explicit_transactions)에 해당합니다.

    트랜잭션이 활성 상태이면 `True`, 그렇지 않으면 `False`.

    버전 3.2에 추가.

  **isolation_level**
    `sqlite3`의 [레거시 트랜잭션 처리 모드](#sqlite3-transaction-control-isolation-level)를 제어합니다. `None`으로 설정하면, 트랜잭션이 결코 묵시적으로 열리지 않습니다. 하부 [SQLite 트랜잭션 동작](https://www.sqlite.org/lang_transaction.html#deferred_immediate_and_exclusive_transactions)에 해당하는 `"DEFERRED"`, `"IMMEDIATE"` 또는 `"EXCLUSIVE"` 중 하나로 설정하면, [묵시적 트랜잭션 관리](#sqlite3-transaction-control-isolation-level)가 수행됩니다.

    [`connect()`](#sqlite3.connect "sqlite3.connect")의 *isolation_level* 매개변수로 재정의하지 않으면, 기본값은 `"DEFERRED"`의 별칭인 `""`입니다.

    참고

    트랜잭션 처리를 제어하는 데는 `isolation_level`보다 [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")을 사용할 것을 권장합니다. `autocommit`이 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")(기본값)로 설정되지 않으면 `isolation_level`은 효과가 없습니다.

  **row_factory**
    이 연결에서 만들어진 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체의 초기 [`row_factory`](#sqlite3.Cursor.row_factory "sqlite3.Cursor.row_factory"). 이 어트리뷰트에 대입하더라도 이 연결에 속한 기존 커서의 `row_factory`에는 영향을 주지 않으며, 새 커서에만 영향을 줍니다. 기본값은 `None`이며, 이는 각 행이 [`tuple`](../builtins/stdtypes.md#tuple "tuple")로 반환됨을 의미합니다.

    자세한 내용은 [행 팩토리를 만들고 사용하는 방법](#sqlite3-howto-row-factory)를 참조하세요.

    버전 3.15에서 변경: `row_factory` 어트리뷰트를 삭제하는 것은 더는 허용되지 않습니다.

  **text_factory**
    [`bytes`](../builtins/stdtypes.md#bytes "bytes") 매개변수를 받아들이고 그것의 텍스트 표현을 반환하는 [콜러블](../glossary.md#term-callable). 콜러블은 `TEXT` 데이터형을 가진 SQLite 값에 대해 호출됩니다. 기본적으로 이 어트리뷰트는 [`str`](../builtins/stdtypes.md#str "str")로 설정됩니다.

    자세한 내용은 [UTF-8이 아닌 텍스트 인코딩을 처리하는 방법](#sqlite3-howto-encoding)을 참조하세요.

    버전 3.15에서 변경: `text_factory` 어트리뷰트를 삭제하는 것은 더는 허용되지 않습니다.

  **total_changes**
    데이터베이스 연결이 열린 이후 수정, 삽입 또는 삭제된 데이터베이스 행의 총수를 반환합니다.

### Cursor 객체

> `Cursor` 객체는 SQL 문을 실행하고 가져오기 연산의 컨텍스트를 관리하는 데 사용되는 [데이터베이스 커서](https://en.wikipedia.org/wiki/Cursor_(databases))를 나타냅니다. 커서는 [`Connection.cursor()`](#sqlite3.Connection.cursor "sqlite3.Connection.cursor")를 사용하거나 [연결 지름길 메서드](#sqlite3-connection-shortcuts)를 사용하여 만들어집니다.
>
> Cursor 객체는 [이터레이터](../glossary.md#term-iterator)입니다. 즉, `SELECT` 쿼리를 [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")하면, 단순히 커서를 이터레이트하여 결과 행을 가져올 수 있습니다:
>
> ```python
> for row in cur.execute("SELECT t FROM data"):
>     print(row)
> ```

**class sqlite3.Cursor**
  [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 인스턴스에는 다음과 같은 어트리뷰트와 메서드가 있습니다.

  **execute(*sql*, *parameters=()*, */*)**
    하나의 SQL 문을 실행합니다. 선택적으로 [자리 표시자](#sqlite3-placeholders)를 사용하여 파이썬 값을 바인딩합니다.

    **매개변수:**
      - **sql** ([*str*](../builtins/stdtypes.md#str "str")) – 하나의 SQL 문.
      - **parameters** ([`dict`](../builtins/stdtypes.md#dict "dict") | [sequence](../glossary.md#term-sequence)) – *sql*의 자리 표시자에 바인딩할 파이썬 값. 이름 있는 자리 표시자가 사용되면 `dict`. 이름 없는 자리 표시자가 사용되면 시퀀스. [SQL 쿼리에서 자리 표시자를 사용하여 값을 바인딩하는 방법](#sqlite3-placeholders)를 참조하세요.

    **예외 발생:**
      [**ProgrammingError**](#sqlite3.ProgrammingError "sqlite3.ProgrammingError") – *sql*에 둘 이상의 SQL 문이 포함된 경우. [이름 있는 자리 표시자](#sqlite3-placeholders)가 사용되었는데 *parameters*가 [`dict`](../builtins/stdtypes.md#dict "dict")가 아니라 시퀀스인 경우.

    [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")이고, [`isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level")이 `None`이 아니고, *sql*이 `INSERT`, `UPDATE`, `DELETE` 또는 `REPLACE` 문이고, 열린 트랜잭션이 없으면, *sql*을 실행하기 전에 트랜잭션이 묵시적으로 열립니다.

    버전 3.14에서 변경: [이름 있는 자리 표시자](#sqlite3-placeholders)가 사용되었는데 *parameters*가 [`dict`](../builtins/stdtypes.md#dict "dict")가 아니라 시퀀스이면 [`ProgrammingError`](#sqlite3.ProgrammingError "sqlite3.ProgrammingError")가 발생합니다.

    여러 SQL 문을 실행하려면 [`executescript()`](#sqlite3.Cursor.executescript "sqlite3.Cursor.executescript")를 사용하세요.

  **executemany(*sql*, *parameters*, */*)**
    *parameters*의 모든 항목에 대해, [매개변수화된](#sqlite3-placeholders) DML SQL 문 *sql*을 반복적으로 실행합니다.

    [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")와 같은 묵시적 트랜잭션 처리를 사용합니다.

    **매개변수:**
      - **sql** ([*str*](../builtins/stdtypes.md#str "str")) – 하나의 SQL DML 문.
      - **parameters** ([iterable](../glossary.md#term-iterable)) – *sql*의 자리 표시자에 바인딩할 매개변수의 이터러블. [SQL 쿼리에서 자리 표시자를 사용하여 값을 바인딩하는 방법](#sqlite3-placeholders)를 참조하세요.

    **예외 발생:**
      [**ProgrammingError**](#sqlite3.ProgrammingError "sqlite3.ProgrammingError") – *sql*에 둘 이상의 SQL 문이 포함되어 있거나 DML 문이 아닌 경우. [이름 있는 자리 표시자](#sqlite3-placeholders)가 사용되었는데 *parameters*의 항목이 [`dict`](../builtins/stdtypes.md#dict "dict")가 아니라 시퀀스인 경우.

    예:

    ```python
    rows = [
        ("row1",),
        ("row2",),
    ]
    # cur is an sqlite3.Cursor object
    cur.executemany("INSERT INTO data VALUES(?)", rows)
    ```

    참고

    [RETURNING 절](https://www.sqlite.org/lang_returning.html)이 있는 DML 문을 포함하여, 모든 결과 행은 버려집니다.

    버전 3.14에서 변경: [이름 있는 자리 표시자](#sqlite3-placeholders)가 사용되었는데 *parameters*의 항목이 [`dict`](../builtins/stdtypes.md#dict "dict")가 아니라 시퀀스이면 [`ProgrammingError`](#sqlite3.ProgrammingError "sqlite3.ProgrammingError")가 발생합니다.

  **executescript(*sql_script*, */*)**
    *sql_script*에 있는 SQL 문들을 실행합니다. [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")이고 계류 중인 트랜잭션이 있으면, 묵시적인 `COMMIT` 문이 먼저 실행됩니다. 다른 묵시적 트랜잭션 제어는 수행되지 않습니다. 모든 트랜잭션 제어는 *sql_script*에 추가해야 합니다.

    *sql_script*는 [`문자열`](../builtins/stdtypes.md#str "str")이어야 합니다.

    예:

    ```python
    # cur is an sqlite3.Cursor object
    cur.executescript("""
        BEGIN;
        CREATE TABLE person(firstname, lastname, age);
        CREATE TABLE book(title, author, published);
        CREATE TABLE publisher(name, address);
        COMMIT;
    """)
    ```

  **fetchone()**
    [`row_factory`](#sqlite3.Cursor.row_factory "sqlite3.Cursor.row_factory")가 `None`이면, 쿼리 결과 집합의 다음 행을 [`tuple`](../builtins/stdtypes.md#tuple "tuple")로 반환합니다. 그렇지 않으면, 행 팩토리에 전달하고 그 결과를 반환합니다. 더는 데이터가 없으면 `None`을 반환합니다.

  **fetchmany(*size=cursor.arraysize*)**
    쿼리 결과의 다음 행 집합을 [`list`](../builtins/stdtypes.md#list "list")로 반환합니다. 더는 행이 없으면 빈 리스트를 반환합니다.

    호출마다 가져올 행의 수는 *size* 매개변수로 지정합니다. *size*가 주어지지 않으면, [`arraysize`](#sqlite3.Cursor.arraysize "sqlite3.Cursor.arraysize")가 가져올 행의 수를 결정합니다. *size*보다 적은 수의 행만 남아 있으면, 남아 있는 만큼의 행이 반환됩니다.

    *size* 매개 변수와 관련된 성능 고려 사항이 있습니다. 최적의 성능을 위해서, 일반적으로 arraysize 어트리뷰트를 사용하는 것이 가장 좋습니다. *size* 매개 변수가 사용되면, [`fetchmany()`](#sqlite3.Cursor.fetchmany "sqlite3.Cursor.fetchmany") 호출마다 같은 값을 유지하는 것이 가장 좋습니다.

    버전 3.15에서 변경: 음수 *size* 값은 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시켜 거부합니다.

  **fetchall()**
    쿼리 결과의 모든 (남아 있는) 행을 [`list`](../builtins/stdtypes.md#list "list")로 반환합니다. 행이 없으면 빈 리스트를 반환합니다. [`arraysize`](#sqlite3.Cursor.arraysize "sqlite3.Cursor.arraysize") 어트리뷰트가 이 연산의 성능에 영향을 줄 수 있음에 유의하세요.

  **close()**
    (`__del__`이 호출 될 때가 아니라) 지금 커서를 닫습니다.

    이 시점부터는 커서를 사용할 수 없습니다; 커서로 어떤 연산이건 시도하면 [`ProgrammingError`](#sqlite3.ProgrammingError "sqlite3.ProgrammingError") 예외가 발생합니다.

  **setinputsizes(*sizes*, */*)**
    DB-API에서 요구합니다. `sqlite3`에서는 아무 일도 하지 않습니다.

  **setoutputsize(*size*, *column=None*, */*)**
    DB-API에서 요구합니다. `sqlite3`에서는 아무 일도 하지 않습니다.

  **arraysize**
    [`fetchmany()`](#sqlite3.Cursor.fetchmany "sqlite3.Cursor.fetchmany")에 의해 반환되는 행의 수를 제어하는 읽기/쓰기 어트리뷰트. 기본값은 1입니다. 이는 호출 당 하나의 행을 가져오는 것을 뜻합니다.

    버전 3.15에서 변경: 음수 값은 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시켜 거부합니다.

  **connection**
    커서가 속한 SQLite 데이터베이스 [`Connection`](#sqlite3.Connection "sqlite3.Connection")을 제공하는 읽기 전용 어트리뷰트. [`con.cursor()`](#sqlite3.Connection.cursor "sqlite3.Connection.cursor")를 호출하여 만들어진 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체는 *con*을 가리키는 [`connection`](#sqlite3.Cursor.connection "sqlite3.Cursor.connection") 어트리뷰트를 갖습니다:

    ```pycon
    >>> con = sqlite3.connect(":memory:")
    >>> cur = con.cursor()
    >>> cur.connection == con
    True
    >>> con.close()
    ```

  **description**
    마지막 쿼리의 열 이름을 제공하는 읽기 전용 어트리뷰트. 파이썬 DB API와의 호환성을 유지하기 위해, 각 열에 대해 7-튜플을 반환하며 각 튜플의 마지막 여섯 항목은 `None`입니다.

    일치하는 행이 없는 `SELECT` 문에도 설정됩니다.

  **lastrowid**
    마지막으로 삽입된 행의 행 id를 제공하는 읽기 전용 어트리뷰트. [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute") 메서드를 사용하여 `INSERT`나 `REPLACE` 문이 성공한 후에만 갱신됩니다. 다른 문장의 경우, [`executemany()`](#sqlite3.Cursor.executemany "sqlite3.Cursor.executemany")나 [`executescript()`](#sqlite3.Cursor.executescript "sqlite3.Cursor.executescript") 이후의 경우, 또는 삽입에 실패한 경우에는 `lastrowid`의 값이 변경되지 않은 채로 남습니다. `lastrowid`의 초깃값은 `None`입니다.

    참고

    `WITHOUT ROWID` 테이블에 대한 삽입은 기록되지 않습니다.

    버전 3.6에서 변경: `REPLACE` 문에 대한 지원이 추가되었습니다.

  **rowcount**
    `INSERT`, `UPDATE`, `DELETE` 및 `REPLACE` 문에 대해 수정된 행의 수를 제공하는 읽기 전용 어트리뷰트. CTE 쿼리를 포함한 다른 문장의 경우에는 `-1`입니다. 문장이 끝까지 실행된 후에, [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")와 [`executemany()`](#sqlite3.Cursor.executemany "sqlite3.Cursor.executemany") 메서드에 의해서만 갱신됩니다. 이는 `rowcount`가 갱신되려면 모든 결과 행을 가져와야 함을 의미합니다.

  **row_factory**
    이 `Cursor`에서 가져온 행이 어떻게 표현되는지를 제어합니다. `None`이면, 행은 [`tuple`](../builtins/stdtypes.md#tuple "tuple")로 표현됩니다. 포함된 [`sqlite3.Row`](#sqlite3.Row "sqlite3.Row")로 설정하거나, [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체와 행 값들의 `tuple`인 두 인자를 받아들이고 SQLite 행을 나타내는 사용자 정의 객체를 반환하는 [콜러블](../glossary.md#term-callable)로 설정할 수 있습니다.

    기본값은 `Cursor`가 만들어질 때 [`Connection.row_factory`](#sqlite3.Connection.row_factory "sqlite3.Connection.row_factory")에 설정되어 있던 값입니다. 이 어트리뷰트에 대입하더라도 부모 연결의 `Connection.row_factory`에는 영향을 주지 않습니다.

    자세한 내용은 [행 팩토리를 만들고 사용하는 방법](#sqlite3-howto-row-factory)를 참조하세요.

    버전 3.15에서 변경: `row_factory` 어트리뷰트를 삭제하는 것은 더는 허용되지 않습니다.

### Row 객체

**class sqlite3.Row**
  `Row` 인스턴스는 [`Connection`](#sqlite3.Connection "sqlite3.Connection") 객체를 위한 고도로 최적화된 [`row_factory`](#sqlite3.Connection.row_factory "sqlite3.Connection.row_factory") 역할을 합니다. 이터레이션, 동등성 검사, [`len()`](../builtins/functions.md#len "len"), 그리고 열 이름과 인덱스에 의한 [매핑](../glossary.md#term-mapping) 액세스를 지원합니다.

  두 `Row` 객체는 열 이름과 값이 동일하면 같다고 비교됩니다.

  자세한 내용은 [행 팩토리를 만들고 사용하는 방법](#sqlite3-howto-row-factory)를 참조하세요.

  **keys()**
    열 이름을 [`문자열`](../builtins/stdtypes.md#str "str")로 담은 [`list`](../builtins/stdtypes.md#list "list")를 반환합니다. 쿼리 직후에, 이것은 [`Cursor.description`](#sqlite3.Cursor.description "sqlite3.Cursor.description")에 있는 각 튜플의 첫 번째 멤버입니다.

  버전 3.5에서 변경: 슬라이싱 지원이 추가되었습니다.

### Blob 객체

**class sqlite3.Blob**
  버전 3.11에 추가.

  [`Blob`](#sqlite3.Blob "sqlite3.Blob") 인스턴스는 SQLite BLOB의 데이터를 읽고 쓸 수 있는 [파일류 객체](../glossary.md#term-file-like-object)입니다. 블롭의 크기(바이트 수)를 얻으려면 [`len(blob)`](../builtins/functions.md#len "len")을 호출하세요. 블롭 데이터에 직접 액세스하려면 인덱스와 [슬라이스](../glossary.md#term-slice)를 사용하세요.

  사용 후 블롭 핸들이 닫히도록 보장하려면 [`Blob`](#sqlite3.Blob "sqlite3.Blob")을 [컨텍스트 관리자](../glossary.md#term-context-manager)로 사용하세요.

  ```python
  con = sqlite3.connect(":memory:")
  con.execute("CREATE TABLE test(blob_col blob)")
  con.execute("INSERT INTO test(blob_col) VALUES(zeroblob(13))")

  # Write to our blob, using two write operations:
  with con.blobopen("test", "blob_col", 1) as blob:
      blob.write(b"hello, ")
      blob.write(b"world.")
      # Modify the first and last bytes of our blob
      blob[0] = ord("H")
      blob[-1] = ord("!")

  # Read the contents of our blob
  with con.blobopen("test", "blob_col", 1) as blob:
      greeting = blob.read()

  print(greeting)  # outputs "b'Hello, world!'"
  con.close()
  ```

  **close()**
    블롭을 닫습니다.

    이 시점부터 블롭은 사용할 수 없게 됩니다. 블롭으로 추가 연산을 시도하면 [`Error`](#sqlite3.Error "sqlite3.Error")(또는 서브 클래스) 예외가 발생합니다.

  **read(*length=-1*, */*)**
    블롭의 현재 오프셋 위치에서 *length* 바이트의 데이터를 읽습니다. 블롭의 끝에 도달하면, EOF까지의 데이터가 반환됩니다. *length*가 지정되지 않거나 음수이면, [`read()`](#sqlite3.Blob.read "sqlite3.Blob.read")는 블롭의 끝까지 읽습니다.

  **write(*data*, */*)**
    블롭의 현재 오프셋에 *data*를 씁니다. 이 함수는 블롭의 길이를 변경할 수 없습니다. 블롭의 끝을 넘어서 쓰면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  **tell()**
    블롭의 현재 액세스 위치를 반환합니다.

  **seek(*offset*, *origin=os.SEEK_SET*, */*)**
    블롭의 현재 액세스 위치를 *offset*으로 설정합니다. *origin* 인자의 기본값은 [`os.SEEK_SET`](os.md#os.SEEK_SET "os.SEEK_SET")(절대 블롭 위치 지정)입니다. *origin*의 다른 값은 [`os.SEEK_CUR`](os.md#os.SEEK_CUR "os.SEEK_CUR")(현재 위치에 상대적으로 이동)와 [`os.SEEK_END`](os.md#os.SEEK_END "os.SEEK_END")(블롭의 끝에 상대적으로 이동)입니다.

### PrepareProtocol 객체

**class sqlite3.PrepareProtocol**
  PrepareProtocol 형의 유일한 목적은 [스스로를](#sqlite3-conform) [네이티브 SQLite 형](#sqlite3-types)으로 어댑트할 수 있는 객체를 위한 [**PEP 246**](https://peps.python.org/pep-0246/) 스타일의 어댑테이션 프로토콜 역할을 하는 것입니다.

### 예외

예외 계층 구조는 DB-API 2.0([**PEP 249**](https://peps.python.org/pep-0249/))에 의해 정의됩니다.

**exception sqlite3.Warning**
  이 예외는 현재 `sqlite3` 모듈에서 발생시키지 않지만, `sqlite3`를 사용하는 응용 프로그램에서 발생시킬 수 있습니다. 예를 들어 사용자 정의 함수가 삽입하는 동안 데이터를 자르는 경우입니다. `Warning`은 [`Exception`](../builtins/exceptions.md#Exception "Exception")의 서브 클래스입니다.

**exception sqlite3.Error**
  이 모듈에 있는 다른 예외들의 베이스 클래스. 하나의 [`except`](../reference/compound_stmts.md#except) 문으로 모든 에러를 잡으려면 이것을 사용하세요. `Error`는 [`Exception`](../builtins/exceptions.md#Exception "Exception")의 서브 클래스입니다.

  예외가 SQLite 라이브러리 내부에서 비롯된 경우, 다음 두 어트리뷰트가 예외에 추가됩니다:

  **sqlite_errorcode**
    [SQLite API](https://sqlite.org/rescode.html)의 숫자 에러 코드

    버전 3.11에 추가.

  **sqlite_errorname**
    [SQLite API](https://sqlite.org/rescode.html)의 숫자 에러 코드의 기호 이름

    버전 3.11에 추가.

**exception sqlite3.InterfaceError**
  저수준 SQLite C API를 잘못 사용할 때 발생하는 예외. 다시 말해, 이 예외가 발생하면 아마도 `sqlite3` 모듈의 버그를 나타내는 것입니다. `InterfaceError`는 [`Error`](#sqlite3.Error "sqlite3.Error")의 서브 클래스입니다.

**exception sqlite3.DatabaseError**
  데이터베이스와 관련된 에러에 대해 발생하는 예외. 이것은 여러 유형의 데이터베이스 에러의 베이스 예외 역할을 합니다. 특수화된 서브 클래스를 통해 묵시적으로만 발생합니다. `DatabaseError`는 [`Error`](#sqlite3.Error "sqlite3.Error")의 서브 클래스입니다.

**exception sqlite3.DataError**
  범위를 벗어난 숫자 값이나 너무 긴 문자열처럼, 처리된 데이터의 문제로 인한 에러에 대해 발생하는 예외. `DataError`는 [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError")의 서브 클래스입니다.

**exception sqlite3.OperationalError**
  데이터베이스의 작동과 관련되어 있으며 반드시 프로그래머가 제어할 수 있는 것은 아닌 에러에 대해 발생하는 예외. 예를 들어, 데이터베이스 경로를 찾을 수 없거나 트랜잭션을 처리할 수 없는 경우입니다. `OperationalError`는 [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError")의 서브 클래스입니다.

**exception sqlite3.IntegrityError**
  데이터베이스의 관계형 무결성이 영향을 받을 때 발생하는 예외. 예를 들어, 외부 키(foreign key) 검사가 실패할 때. [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError")의 서브 클래스입니다.

**exception sqlite3.InternalError**
  SQLite가 내부 에러를 만날 때 발생하는 예외. 이 예외가 발생하면, 런타임 SQLite 라이브러리에 문제가 있음을 나타낼 수 있습니다. `InternalError`는 [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError")의 서브 클래스입니다.

**exception sqlite3.ProgrammingError**
  `sqlite3` API 프로그래밍 에러에 대해 발생하는 예외. 예를 들어 쿼리에 잘못된 수의 바인딩을 제공하거나, 닫힌 [`Connection`](#sqlite3.Connection "sqlite3.Connection")에 연산을 시도하는 경우입니다. `ProgrammingError`는 [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError")의 서브 클래스입니다.

**exception sqlite3.NotSupportedError**
  메서드나 데이터베이스 API가 하부 SQLite 라이브러리에서 지원되지 않는 경우에 발생하는 예외. 예를 들어, 하부 SQLite 라이브러리가 결정론적 함수를 지원하지 않는데 [`create_function()`](#sqlite3.Connection.create_function "sqlite3.Connection.create_function")에서 *deterministic*을 `True`로 설정하는 경우입니다. `NotSupportedError`는 [`DatabaseError`](#sqlite3.DatabaseError "sqlite3.DatabaseError")의 서브 클래스입니다.

### SQLite 와 파이썬 형

SQLite는 기본적으로 다음 형을 지원합니다: `NULL`, `INTEGER`, `REAL`, `TEXT`, `BLOB`.

따라서 다음과 같은 파이썬 형을 아무 문제 없이 SQLite로 보낼 수 있습니다:

| 파이썬 형 | SQLite 형 |
| --- | --- |
| `None` | `NULL` |
| [`int`](../builtins/functions.md#int "int") | `INTEGER` |
| [`float`](../builtins/functions.md#float "float") | `REAL` |
| [`str`](../builtins/stdtypes.md#str "str") | `TEXT` |
| [`bytes`](../builtins/stdtypes.md#bytes "bytes") | `BLOB` |

이것은 SQLite 형이 기본적으로 파이썬 형으로 변환되는 방법입니다:

| SQLite 형 | 파이썬 형 |
| --- | --- |
| `NULL` | `None` |
| `INTEGER` | [`int`](../builtins/functions.md#int "int") |
| `REAL` | [`float`](../builtins/functions.md#float "float") |
| `TEXT` | [`text_factory`](#sqlite3.Connection.text_factory "sqlite3.Connection.text_factory")에 따라 다릅니다, 기본적으로 [`str`](../builtins/stdtypes.md#str "str"). |
| `BLOB` | [`bytes`](../builtins/stdtypes.md#bytes "bytes") |

`sqlite3` 모듈의 형 시스템은 두 가지 방법으로 확장할 수 있습니다: [객체 어댑터](#sqlite3-adapters)를 통해 추가적인 파이썬 형을 SQLite 데이터베이스에 저장할 수 있고, [변환기](#sqlite3-converters)를 통해 `sqlite3` 모듈이 SQLite 형을 파이썬 형으로 변환하도록 할 수 있습니다.

### 기본 어댑터와 변환기 (폐지됨)

참고

기본 어댑터와 변환기는 파이썬 3.12부터 폐지되었습니다. 대신 [어댑터와 변환기 조리법](#sqlite3-adapter-converter-recipes)를 사용하고 필요에 맞게 조정하세요.

폐지된 기본 어댑터와 변환기는 다음과 같습니다:

- [`datetime.date`](datetime.md#datetime.date "datetime.date") 객체를 [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) 형식의 [`문자열`](../builtins/stdtypes.md#str "str")로 바꾸는 어댑터.
- [`datetime.datetime`](datetime.md#datetime.datetime "datetime.datetime") 객체를 ISO 8601 형식의 문자열로 바꾸는 어댑터.
- [선언된](#sqlite3-converters) “date” 형을 [`datetime.date`](datetime.md#datetime.date "datetime.date") 객체로 바꾸는 변환기.
- 선언된 “timestamp” 형을 [`datetime.datetime`](datetime.md#datetime.datetime "datetime.datetime") 객체로 바꾸는 변환기. 소수 부분은 6자리(마이크로초 정밀도)로 잘립니다.

참고

기본 “timestamp” 변환기는 데이터베이스의 UTC 오프셋을 무시하고 항상 나이브 [`datetime.datetime`](datetime.md#datetime.datetime "datetime.datetime") 객체를 반환합니다. 타임스탬프의 UTC 오프셋을 보존하려면, 변환기를 비활성화된 상태로 두거나 [`register_converter()`](#sqlite3.register_converter "sqlite3.register_converter")로 오프셋을 인식하는 변환기를 등록하세요.

버전 3.12부터 폐지됨.

### 명령 줄 인터페이스

`sqlite3` 모듈은 간단한 SQLite 셸을 제공하기 위해 인터프리터의 [`-m`](../using/cmdline.md#cmdoption-m) 스위치를 사용하여 스크립트로 호출할 수 있습니다. 인자 서명은 다음과 같습니다:

```python
python -m sqlite3 [-h] [-v] [filename] [sql]
```

셸을 종료하려면 `.quit`을 입력하거나 CTRL-D를 누르세요.

**-h, --help**
  CLI 도움말을 출력합니다.

**-v, --version**
  하부 SQLite 라이브러리의 버전을 출력합니다.

버전 3.12에 추가.

## 방법 안내서

### SQL 쿼리에서 자리 표시자를 사용하여 값을 바인딩하는 방법

SQL 연산에서는 보통 파이썬 변수의 값을 사용해야 합니다. 그러나 파이썬의 문자열 연산을 사용하여 쿼리를 조립하는 것은 [SQL 주입 공격](https://en.wikipedia.org/wiki/SQL_injection)에 취약하므로 주의하세요. 예를 들어, 공격자는 단순히 작은따옴표를 닫고 `OR TRUE`를 주입하여 모든 행을 선택할 수 있습니다:

```python
>>> # Never do this -- insecure!
>>> symbol = input()
' OR TRUE; --
>>> sql = "SELECT * FROM stocks WHERE symbol = '%s'" % symbol
>>> print(sql)
SELECT * FROM stocks WHERE symbol = '' OR TRUE; --'
>>> cur.execute(sql)
```

대신 DB-API의 매개변수 치환을 사용하세요. 쿼리 문자열에 변수를 삽입하려면, 문자열에 자리 표시자를 사용하고, 커서의 [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute") 메서드의 두 번째 인자로 값들의 [`tuple`](../builtins/stdtypes.md#tuple "tuple")을 제공하여 실제 값을 쿼리에 치환하세요.

SQL 문은 두 종류의 자리 표시자 중 하나를 사용할 수 있습니다: 물음표(qmark 스타일) 또는 이름 있는 자리 표시자(named 스타일). qmark 스타일의 경우, *parameters*는 길이가 자리 표시자의 수와 일치하는 [시퀀스](../glossary.md#term-sequence)여야 하며, 그렇지 않으면 [`ProgrammingError`](#sqlite3.ProgrammingError "sqlite3.ProgrammingError")가 발생합니다. named 스타일의 경우, *parameters*는 [`dict`](../builtins/stdtypes.md#dict "dict")(또는 서브 클래스)의 인스턴스여야 하며, 모든 이름 있는 매개변수에 대한 키를 포함해야 합니다. 추가 항목은 무시됩니다. 다음은 두 스타일의 예입니다:

```python
con = sqlite3.connect(":memory:")
cur = con.execute("CREATE TABLE lang(name, first_appeared)")

# This is the named style used with executemany():
data = (
    {"name": "C", "year": 1972},
    {"name": "Fortran", "year": 1957},
    {"name": "Python", "year": 1991},
    {"name": "Go", "year": 2009},
)
cur.executemany("INSERT INTO lang VALUES(:name, :year)", data)

# This is the qmark style used in a SELECT query:
params = (1972,)
cur.execute("SELECT * FROM lang WHERE first_appeared = ?", params)
print(cur.fetchall())
con.close()
```

참고

[**PEP 249**](https://peps.python.org/pep-0249/) 숫자 자리 표시자는 지원되지 *않습니다*. 사용하면, 이름 있는 자리 표시자로 해석됩니다.

### 사용자 정의 파이썬 형을 SQLite 값으로 어댑트하는 방법

SQLite는 기본적으로 제한된 데이터형 집합만 지원합니다. 사용자 정의 파이썬 형을 SQLite 데이터베이스에 저장하려면, [SQLite가 기본적으로 이해하는 파이썬 형](#sqlite3-types) 중 하나로 *어댑트*하세요.

파이썬 객체를 SQLite 형으로 어댑트하는 방법은 두 가지입니다: 객체가 스스로 어댑트하도록 하거나, *어댑터 콜러블*을 사용하는 것입니다. 후자가 전자보다 우선합니다. 사용자 정의 형을 내보내는 라이브러리의 경우, 그 형이 스스로 어댑트할 수 있도록 하는 것이 합리적일 수 있습니다. 응용 프로그램 개발자라면, 사용자 정의 어댑터 함수를 등록하여 직접 제어하는 것이 더 합리적일 수 있습니다.

#### 어댑트할 수 있는 객체를 작성하는 방법

데카르트 좌표계에서 좌표 쌍 `x`와 `y`를 나타내는 `Point` 클래스가 있다고 가정해 봅시다. 좌표 쌍은 세미콜론으로 좌표를 구분하여 텍스트 문자열로 데이터베이스에 저장됩니다. 이것은 어댑트된 값을 반환하는 `__conform__(self, protocol)` 메서드를 추가하여 구현할 수 있습니다. 매개변수 *protocol*은 [`PrepareProtocol`](#sqlite3.PrepareProtocol "sqlite3.PrepareProtocol")이 됩니다.

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __conform__(self, protocol):
        if protocol is sqlite3.PrepareProtocol:
            return f"{self.x};{self.y}"

con = sqlite3.connect(":memory:")
cur = con.cursor()

cur.execute("SELECT ?", (Point(4.0, -3.2),))
print(cur.fetchone()[0])
con.close()
```

#### 어댑터 콜러블을 등록하는 방법

다른 가능성은 파이썬 객체를 SQLite와 호환되는 형으로 변환하는 함수를 만드는 것입니다. 그런 다음 [`register_adapter()`](#sqlite3.register_adapter "sqlite3.register_adapter")를 사용하여 이 함수를 등록할 수 있습니다.

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

def adapt_point(point):
    return f"{point.x};{point.y}"

sqlite3.register_adapter(Point, adapt_point)

con = sqlite3.connect(":memory:")
cur = con.cursor()

cur.execute("SELECT ?", (Point(1.0, 2.5),))
print(cur.fetchone()[0])
con.close()
```

### SQLite 값을 사용자 정의 파이썬 형으로 변환하는 방법

어댑터를 작성하면 사용자 정의 파이썬 형*에서* SQLite 값*으로* 변환할 수 있습니다. SQLite 값*에서* 사용자 정의 파이썬 형*으로* 변환할 수 있으려면, *변환기*를 사용합니다.

`Point` 클래스로 돌아가 봅시다. 우리는 x와 y 좌표를 세미콜론으로 구분하여 SQLite에 문자열로 저장했습니다.

먼저, 문자열을 매개변수로 받아들이고 그것으로부터 `Point` 객체를 구성하는 변환기 함수를 정의합니다.

참고

변환기 함수는 하부 SQLite 데이터형에 관계없이 **항상** [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 전달받습니다.

```python
def convert_point(s):
    x, y = map(float, s.split(b";"))
    return Point(x, y)
```

이제 `sqlite3`에 주어진 SQLite 값을 언제 변환해야 하는지 알려야 합니다. 이는 데이터베이스에 연결할 때 [`connect()`](#sqlite3.connect "sqlite3.connect")의 *detect_types* 매개변수를 사용하여 수행됩니다. 세 가지 옵션이 있습니다:

- 묵시적: *detect_types*를 [`PARSE_DECLTYPES`](#sqlite3.PARSE_DECLTYPES "sqlite3.PARSE_DECLTYPES")로 설정합니다
- 명시적: *detect_types*를 [`PARSE_COLNAMES`](#sqlite3.PARSE_COLNAMES "sqlite3.PARSE_COLNAMES")로 설정합니다
- 둘 다: *detect_types*를 `sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES`로 설정합니다. 열 이름이 선언된 형보다 우선합니다.

다음 예는 묵시적 접근 방식과 명시적 접근 방식을 보여줍니다:

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

def adapt_point(point):
    return f"{point.x};{point.y}"

def convert_point(s):
    x, y = list(map(float, s.split(b";")))
    return Point(x, y)

# Register the adapter and converter
sqlite3.register_adapter(Point, adapt_point)
sqlite3.register_converter("point", convert_point)

# 1) Parse using declared types
p = Point(4.0, -3.2)
con = sqlite3.connect(":memory:", detect_types=sqlite3.PARSE_DECLTYPES)
cur = con.execute("CREATE TABLE test(p point)")

cur.execute("INSERT INTO test(p) VALUES(?)", (p,))
cur.execute("SELECT p FROM test")
print("with declared types:", cur.fetchone()[0])
cur.close()
con.close()

# 2) Parse using column names
con = sqlite3.connect(":memory:", detect_types=sqlite3.PARSE_COLNAMES)
cur = con.execute("CREATE TABLE test(p)")

cur.execute("INSERT INTO test(p) VALUES(?)", (p,))
cur.execute('SELECT p AS "p [point]" FROM test')
print("with column names:", cur.fetchone()[0])
cur.close()
con.close()
```

### 어댑터와 변환기 조리법

이 절에서는 일반적인 어댑터와 변환기의 조리법을 보여줍니다.

```python
import datetime as dt
import sqlite3

def adapt_date_iso(val):
    """Adapt datetime.date to ISO 8601 date."""
    return val.isoformat()

def adapt_datetime_iso(val):
    """Adapt datetime.datetime to timezone-naive ISO 8601 date."""
    return val.replace(tzinfo=None).isoformat()

def adapt_datetime_epoch(val):
    """Adapt datetime.datetime to Unix timestamp."""
    return int(val.timestamp())

sqlite3.register_adapter(dt.date, adapt_date_iso)
sqlite3.register_adapter(dt.datetime, adapt_datetime_iso)
sqlite3.register_adapter(dt.datetime, adapt_datetime_epoch)

def convert_date(val):
    """Convert ISO 8601 date to datetime.date object."""
    return dt.date.fromisoformat(val.decode())

def convert_datetime(val):
    """Convert ISO 8601 datetime to datetime.datetime object."""
    return dt.datetime.fromisoformat(val.decode())

def convert_timestamp(val):
    """Convert Unix epoch timestamp to datetime.datetime object."""
    return dt.datetime.fromtimestamp(int(val))

sqlite3.register_converter("date", convert_date)
sqlite3.register_converter("datetime", convert_datetime)
sqlite3.register_converter("timestamp", convert_timestamp)
```

### 연결 지름길 메서드를 사용하는 방법

[`Connection`](#sqlite3.Connection "sqlite3.Connection") 클래스의 [`execute()`](#sqlite3.Connection.execute "sqlite3.Connection.execute"), [`executemany()`](#sqlite3.Connection.executemany "sqlite3.Connection.executemany") 및 [`executescript()`](#sqlite3.Connection.executescript "sqlite3.Connection.executescript") 메서드를 사용하면, (종종 불필요한) [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor") 객체를 명시적으로 만들 필요가 없으므로 코드를 더 간결하게 작성할 수 있습니다. 대신, `Cursor` 객체가 묵시적으로 만들어지고 이 지름길 메서드들이 커서 객체를 반환합니다. 이렇게 하면, `Connection` 객체에 대한 단 한 번의 호출로 `SELECT` 문을 실행하고 그것을 직접 이터레이트할 수 있습니다.

```python
# Create and fill the table.
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE lang(name, first_appeared)")
data = [
    ("C++", 1985),
    ("Objective-C", 1984),
]
con.executemany("INSERT INTO lang(name, first_appeared) VALUES(?, ?)", data)

# Print the table contents
for row in con.execute("SELECT name, first_appeared FROM lang"):
    print(row)

print("I just deleted", con.execute("DELETE FROM lang").rowcount, "rows")

# close() is not a shortcut method and it's not called automatically;
# the connection object should be closed manually
con.close()
```

### 연결 컨텍스트 관리자를 사용하는 방법

[`Connection`](#sqlite3.Connection "sqlite3.Connection") 객체는 컨텍스트 관리자의 본문을 벗어날 때 열린 트랜잭션을 자동으로 커밋하거나 롤백하는 컨텍스트 관리자로 사용할 수 있습니다. [`with`](../reference/compound_stmts.md#with) 문의 본문이 예외 없이 끝나면, 트랜잭션이 커밋됩니다. 이 커밋이 실패하거나, `with` 문의 본문에서 잡히지 않은 예외가 발생하면, 트랜잭션이 롤백됩니다. [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 `False`이면, 커밋이나 롤백 후에 새 트랜잭션이 묵시적으로 열립니다.

`with` 문의 본문을 벗어날 때 열린 트랜잭션이 없거나, [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 `True`이면, 컨텍스트 관리자는 아무 일도 하지 않습니다.

참고

컨텍스트 관리자는 진입할 때 묵시적으로 새 트랜잭션을 열지도 않고 연결을 닫지도 않습니다. 닫아 주는 컨텍스트 관리자가 필요하면, [`contextlib.closing()`](contextlib.md#contextlib.closing "contextlib.closing")을 사용하는 것을 고려하세요.

```python
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE lang(id INTEGER PRIMARY KEY, name VARCHAR UNIQUE)")

# Successful, con.commit() is called automatically afterwards
with con:
    con.execute("INSERT INTO lang(name) VALUES(?)", ("Python",))

# con.rollback() is called after the with block finishes with an exception,
# the exception is still raised and must be caught
try:
    with con:
        con.execute("INSERT INTO lang(name) VALUES(?)", ("Python",))
except sqlite3.IntegrityError:
    print("couldn't add Python twice")

# Connection object used as context manager only commits or rollbacks transactions,
# so the connection object should be closed manually
con.close()
```

### SQLite URI로 작업하는 방법

몇 가지 유용한 URI 비법은 다음과 같습니다:

- 데이터베이스를 읽기 전용 모드로 열기:

```pycon
>>> con = sqlite3.connect("file:tutorial.db?mode=ro", uri=True)
>>> con.execute("CREATE TABLE readonly(data)")
Traceback (most recent call last):
OperationalError: attempt to write a readonly database
>>> con.close()
```

- 기존 데이터베이스를 읽기/쓰기 모드로 열기. 파일이 존재하지 않으면, [`connect()`](#sqlite3.connect "sqlite3.connect")는 [`OperationalError`](#sqlite3.OperationalError "sqlite3.OperationalError")를 발생시킵니다:

```pycon
>>> con = sqlite3.connect("file:nosuchdb.db?mode=rw", uri=True)
Traceback (most recent call last):
OperationalError: unable to open database file
```

- 이름이 있는 공유 메모리 데이터베이스 만들기:

```python
db = "file:mem1?mode=memory&cache=shared"
con1 = sqlite3.connect(db, uri=True)
con2 = sqlite3.connect(db, uri=True)
with con1:
    con1.execute("CREATE TABLE shared(data)")
    con1.execute("INSERT INTO shared VALUES(28)")
res = con2.execute("SELECT data FROM shared")
assert res.fetchone() == (28,)

con1.close()
con2.close()
```

매개변수 목록을 포함하여 이 기능에 대한 더 많은 정보는 [SQLite URI 설명서](https://www.sqlite.org/uri.html)에서 찾을 수 있습니다.

### 행 팩토리를 만들고 사용하는 방법

기본적으로, `sqlite3`는 각 행을 [`tuple`](../builtins/stdtypes.md#tuple "tuple")로 표현합니다. `tuple`이 필요에 맞지 않으면, [`sqlite3.Row`](#sqlite3.Row "sqlite3.Row") 클래스나 사용자 정의 [`row_factory`](#sqlite3.Cursor.row_factory "sqlite3.Cursor.row_factory")를 사용할 수 있습니다.

`row_factory`는 [`Cursor`](#sqlite3.Cursor "sqlite3.Cursor")와 [`Connection`](#sqlite3.Connection "sqlite3.Connection") 모두에 어트리뷰트로 존재하지만, 연결에서 만들어진 모든 커서가 같은 행 팩토리를 사용하도록 [`Connection.row_factory`](#sqlite3.Connection.row_factory "sqlite3.Connection.row_factory")를 설정하는 것이 좋습니다.

`Row`는 열에 대해 인덱스로 액세스하는 방법과 대소문자를 구분하지 않고 이름으로 액세스하는 방법을 제공하며, `tuple`에 비해 메모리 오버헤드와 성능 영향이 최소화됩니다. `Row`를 행 팩토리로 사용하려면, `row_factory` 어트리뷰트에 대입하세요:

```pycon
>>> con = sqlite3.connect(":memory:")
>>> con.row_factory = sqlite3.Row
```

이제 쿼리는 `Row` 객체를 반환합니다:

```pycon
>>> res = con.execute("SELECT 'Earth' AS name, 6378 AS radius")
>>> row = res.fetchone()
>>> row.keys()
['name', 'radius']
>>> row[0]         # Access by index.
'Earth'
>>> row["name"]    # Access by name.
'Earth'
>>> row["RADIUS"]  # Column names are case-insensitive.
6378
>>> con.close()
```

참고

위의 예에서처럼 `SELECT` 문에서 `FROM` 절을 생략할 수 있습니다. 이런 경우, SQLite는 표현식(예를 들어 리터럴)으로 정의된 열이 있는 단일 행을, 주어진 별칭 `expr AS alias`를 사용하여 반환합니다.

열 이름이 값에 매핑된 [`dict`](../builtins/stdtypes.md#dict "dict")로 각 행을 반환하는 사용자 정의 [`row_factory`](#sqlite3.Cursor.row_factory "sqlite3.Cursor.row_factory")를 만들 수 있습니다:

```python
def dict_factory(cursor, row):
    fields = [column[0] for column in cursor.description]
    return {key: value for key, value in zip(fields, row)}
```

이것을 사용하면, 이제 쿼리는 `tuple` 대신 `dict`를 반환합니다:

```pycon
>>> con = sqlite3.connect(":memory:")
>>> con.row_factory = dict_factory
>>> for row in con.execute("SELECT 1 AS a, 2 AS b"):
...     print(row)
{'a': 1, 'b': 2}
>>> con.close()
```

다음 행 팩토리는 [네임드 튜플](../glossary.md#term-named-tuple)을 반환합니다:

```python
from collections import namedtuple

def namedtuple_factory(cursor, row):
    fields = [column[0] for column in cursor.description]
    cls = namedtuple("Row", fields)
    return cls._make(row)
```

`namedtuple_factory()`는 다음과 같이 사용할 수 있습니다:

```pycon
>>> con = sqlite3.connect(":memory:")
>>> con.row_factory = namedtuple_factory
>>> cur = con.execute("SELECT 1 AS a, 2 AS b")
>>> row = cur.fetchone()
>>> row
Row(a=1, b=2)
>>> row[0]  # Indexed access.
1
>>> row.b   # Attribute access.
2
>>> con.close()
```

약간 조정하면, 위의 조리법을 [`namedtuple`](collections.md#collections.namedtuple "collections.namedtuple") 대신 [`dataclass`](dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")나 다른 사용자 정의 클래스를 사용하도록 고칠 수 있습니다.

### UTF-8이 아닌 텍스트 인코딩을 처리하는 방법

기본적으로, `sqlite3`는 `TEXT` 데이터형의 SQLite 값을 어댑트하는 데 [`str`](../builtins/stdtypes.md#str "str")을 사용합니다. 이는 UTF-8로 인코딩된 텍스트에는 잘 작동하지만, 다른 인코딩과 유효하지 않은 UTF-8에서는 실패할 수 있습니다. 이런 경우를 처리하기 위해 사용자 정의 [`text_factory`](#sqlite3.Connection.text_factory "sqlite3.Connection.text_factory")를 사용할 수 있습니다.

SQLite의 [유연한 형 지정](https://www.sqlite.org/flextypegood.html) 때문에, UTF-8이 아닌 인코딩이나 심지어 임의의 데이터를 담고 있는 `TEXT` 데이터형의 테이블 열을 만나는 것은 드문 일이 아닙니다. 시연을 위해, ISO-8859-2(Latin-2)로 인코딩된 텍스트가 있는 데이터베이스, 예를 들어 체코어-영어 사전 항목의 테이블이 있다고 가정해 봅시다. 이제 이 데이터베이스에 연결된 [`Connection`](#sqlite3.Connection "sqlite3.Connection") 인스턴스 `con`이 있다고 가정하면, 다음 [`text_factory`](#sqlite3.Connection.text_factory "sqlite3.Connection.text_factory")를 사용하여 Latin-2로 인코딩된 텍스트를 디코딩할 수 있습니다:

```python
con.text_factory = lambda data: str(data, encoding="latin2")
```

`TEXT` 테이블 열에 저장된 유효하지 않은 UTF-8이나 임의의 데이터의 경우, [유니코드 HOWTO](../howto/unicode.md#unicode-howto)에서 빌려온 다음 기법을 사용할 수 있습니다:

```python
con.text_factory = lambda data: str(data, errors="surrogateescape")
```

참고

`sqlite3` 모듈 API는 서로게이트를 포함하는 문자열을 지원하지 않습니다.

더 보기

[유니코드 HOWTO](../howto/unicode.md#unicode-howto)

## 설명

### 트랜잭션 제어

`sqlite3`는 데이터베이스 트랜잭션을 열고 닫을지, 언제, 그리고 어떻게 열고 닫을지를 제어하는 여러 방법을 제공합니다. [autocommit 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-autocommit)을 권장하며, [isolation_level 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-isolation-level)은 파이썬 3.12 이전의 동작을 유지합니다.

#### `autocommit` 어트리뷰트를 통한 트랜잭션 제어

트랜잭션 동작을 제어하는 권장 방법은 [`Connection.autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit") 어트리뷰트를 통하는 것이며, 이 어트리뷰트는 가급적 [`connect()`](#sqlite3.connect "sqlite3.connect")의 *autocommit* 매개변수를 사용하여 설정해야 합니다.

*autocommit*을 `False`로 설정하는 것이 좋으며, 이는 [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 트랜잭션 제어를 의미합니다. 이는 다음을 뜻합니다:

- `sqlite3`는 트랜잭션이 항상 열려 있도록 보장하므로, [`connect()`](#sqlite3.connect "sqlite3.connect"), [`Connection.commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit") 및 [`Connection.rollback()`](#sqlite3.Connection.rollback "sqlite3.Connection.rollback")은 묵시적으로 새 트랜잭션을 엽니다 (뒤의 두 개는 계류 중인 트랜잭션을 닫은 직후에 엽니다). `sqlite3`는 트랜잭션을 열 때 `BEGIN DEFERRED` 문을 사용합니다.
- 트랜잭션은 `commit()`을 사용하여 명시적으로 커밋해야 합니다.
- 트랜잭션은 `rollback()`을 사용하여 명시적으로 롤백해야 합니다.
- 계류 중인 변경 사항이 있는 상태로 데이터베이스를 [`close()`](#sqlite3.Connection.close "sqlite3.Connection.close")하면 묵시적 롤백이 수행됩니다.

SQLite의 [자동 커밋 모드](https://www.sqlite.org/lang_transaction.html#implicit_versus_explicit_transactions)를 활성화하려면 *autocommit*을 `True`로 설정하세요. 이 모드에서는 [`Connection.commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit")과 [`Connection.rollback()`](#sqlite3.Connection.rollback "sqlite3.Connection.rollback")이 효과가 없습니다. SQLite의 자동 커밋 모드는 [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 [`Connection.autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit") 어트리뷰트와 별개임에 유의하세요. 저수준 SQLite 자동 커밋 모드를 쿼리하려면 [`Connection.in_transaction`](#sqlite3.Connection.in_transaction "sqlite3.Connection.in_transaction")을 사용하세요.

트랜잭션 제어 동작을 [`Connection.isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level") 어트리뷰트에 맡기려면 *autocommit*을 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")로 설정하세요. 자세한 정보는 [isolation_level 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-isolation-level)을 참조하세요.

#### `isolation_level` 어트리뷰트를 통한 트랜잭션 제어

참고

트랜잭션을 제어하는 권장 방법은 [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit") 어트리뷰트를 통하는 것입니다. [autocommit 어트리뷰트를 통한 트랜잭션 제어](#sqlite3-transaction-control-autocommit)을 참조하세요.

[`Connection.autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit")이 [`LEGACY_TRANSACTION_CONTROL`](#sqlite3.LEGACY_TRANSACTION_CONTROL "sqlite3.LEGACY_TRANSACTION_CONTROL")(기본값)로 설정되면, 트랜잭션 동작은 [`Connection.isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level") 어트리뷰트를 사용하여 제어됩니다. 그렇지 않으면, `isolation_level`은 효과가 없습니다.

연결 어트리뷰트 [`isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level")이 `None`이 아니면, [`execute()`](#sqlite3.Cursor.execute "sqlite3.Cursor.execute")와 [`executemany()`](#sqlite3.Cursor.executemany "sqlite3.Cursor.executemany")가 `INSERT`, `UPDATE`, `DELETE` 또는 `REPLACE` 문을 실행하기 전에 새 트랜잭션이 묵시적으로 열립니다. 다른 문장의 경우, 묵시적 트랜잭션 처리가 수행되지 않습니다. 계류 중인 트랜잭션을 커밋하고 롤백하려면 각각 [`commit()`](#sqlite3.Connection.commit "sqlite3.Connection.commit")과 [`rollback()`](#sqlite3.Connection.rollback "sqlite3.Connection.rollback") 메서드를 사용하세요. `isolation_level` 어트리뷰트를 통해 하부 [SQLite 트랜잭션 동작](https://www.sqlite.org/lang_transaction.html#deferred_immediate_and_exclusive_transactions)을, 즉 `sqlite3`가 묵시적으로 `BEGIN` 문을 실행할지와 어떤 유형으로 실행할지를 선택할 수 있습니다.

[`isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level")이 `None`으로 설정되면, 트랜잭션이 전혀 묵시적으로 열리지 않습니다. 이렇게 하면 하부 SQLite 라이브러리가 [자동 커밋 모드](https://www.sqlite.org/lang_transaction.html#implicit_versus_explicit_transactions)에 놓이지만, 사용자가 명시적 SQL 문을 사용하여 자체 트랜잭션 처리를 수행할 수도 있습니다. 하부 SQLite 라이브러리의 자동 커밋 모드는 [`in_transaction`](#sqlite3.Connection.in_transaction "sqlite3.Connection.in_transaction") 어트리뷰트를 사용하여 쿼리할 수 있습니다.

[`executescript()`](#sqlite3.Cursor.executescript "sqlite3.Cursor.executescript") 메서드는 [`isolation_level`](#sqlite3.Connection.isolation_level "sqlite3.Connection.isolation_level")의 값과 관계없이, 주어진 SQL 스크립트를 실행하기 전에 계류 중인 트랜잭션을 묵시적으로 커밋합니다.

버전 3.6에서 변경: `sqlite3`는 DDL 문 이전에 열린 트랜잭션을 묵시적으로 커밋했습니다. 더는 그렇지 않습니다.

버전 3.12에서 변경: 이제 트랜잭션을 제어하는 권장 방법은 [`autocommit`](#sqlite3.Connection.autocommit "sqlite3.Connection.autocommit") 어트리뷰트를 통하는 것입니다.
