<!-- 원문: https://docs.sqlalchemy.org/en/21/core/selectable.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SELECT 및 관련 구성 요소

“선택 가능 객체”라는 용어는 데이터베이스 행을 나타내는 모든 객체를 가리킵니다. SQLAlchemy에서 이러한 객체는 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")에서 파생되며, 가장 대표적인 것은 SQL SELECT 문을 나타내는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")입니다. [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 집합은 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문의 FROM 절 안에 있을 수 있는 객체를 나타내는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다. [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 구별하는 특징은 FROM 절 안에 포함된 모든 열의 네임스페이스인 [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 어트리뷰트입니다(이러한 요소는 그 자체로 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 서브클래스입니다).

## 선택 가능 객체 기본 생성자

최상위 “FROM 절” 및 “SELECT” 생성자입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [except_](#sqlalchemy.sql.expression.except_)(*selects) | 여러 선택 가능 객체의 `EXCEPT`를 반환합니다. |
| [except_all](#sqlalchemy.sql.expression.except_all)(*selects) | 여러 선택 가능 객체의 `EXCEPT ALL`을 반환합니다. |
| [exists](#sqlalchemy.sql.expression.exists)([__argument]) | 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 생성합니다. |
| [intersect](#sqlalchemy.sql.expression.intersect)(*selects) | 여러 선택 가능 객체의 `INTERSECT`를 반환합니다. |
| [intersect_all](#sqlalchemy.sql.expression.intersect_all)(*selects) | 여러 선택 가능 객체의 `INTERSECT ALL`을 반환합니다. |
| [select](#sqlalchemy.sql.expression.select)(*entities, **__kw) | 새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 생성합니다. |
| [table](#sqlalchemy.sql.expression.table)(name, *columns, **kw) | 새 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")를 생성합니다. |
| [union](#sqlalchemy.sql.expression.union)(*selects) | 여러 선택 가능 객체의 `UNION`을 반환합니다. |
| [union_all](#sqlalchemy.sql.expression.union_all)(*selects) | 여러 선택 가능 객체의 `UNION ALL`을 반환합니다. |
| [values](#sqlalchemy.sql.expression.values)(*columns, [name, literal_binds]) | SQL `VALUES` 절을 나타내는 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소를 생성합니다. |

***function* sqlalchemy.sql.expression.except_(selects: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
  여러 선택 가능 객체의 `EXCEPT`를 반환합니다.

  반환되는 객체는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 인스턴스입니다.

  **매개변수:**
    ***selects** – [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 인스턴스의 리스트입니다.

***function* sqlalchemy.sql.expression.except_all(selects: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
  여러 선택 가능 객체의 `EXCEPT ALL`을 반환합니다.

  반환되는 객체는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 인스턴스입니다.

  **매개변수:**
    ***selects** – [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 인스턴스의 리스트입니다.

***function* sqlalchemy.sql.expression.exists(*__argument: _ColumnsClauseArgument[Any] | [SelectBase](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") | [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")[Any] | None = None*, */*) → [Exists](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")**
  새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 생성합니다.

  [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")는 단독으로 호출하여 단순한 WHERE 기준을 받는 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 생성할 수 있습니다:

  ```python
  exists_criteria = exists().where(table1.c.col1 == table2.c.col2)
  ```

  그러나 SELECT를 더 유연하게 구성하려면 기존 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")로 변환할 수 있으며, [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드를 활용하는 것이 가장 편리합니다:

  ```python
  exists_criteria = (
      select(table2.c.col2).where(table1.c.col1 == table2.c.col2).exists()
  )
  ```

  그런 다음 EXISTS 기준은 이를 둘러싸는 SELECT 안에서 사용됩니다:

  ```python
  stmt = select(table1.c.col1).where(exists_criteria)
  ```

  그러면 위 문은 다음과 같은 형식이 됩니다.

  ```sql
  SELECT col1 FROM table1 WHERE EXISTS
  (SELECT table2.col2 FROM table2 WHERE table2.col2 = table1.col1)
  ```

  더 보기

  [EXISTS 서브쿼리](../tutorial/data_select.md#tutorial-exists) - [2.0 스타일](../glossary.md#term-2.0-style) 튜토리얼.

  [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") - `SELECT`를 `EXISTS` 절로 변환하는 메서드.

***function* sqlalchemy.sql.expression.intersect(selects: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
  여러 선택 가능 객체의 `INTERSECT`를 반환합니다.

  반환되는 객체는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 인스턴스입니다.

  **매개변수:**
    ***selects** – [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 인스턴스의 리스트입니다.

***function* sqlalchemy.sql.expression.intersect_all(selects: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
  여러 선택 가능 객체의 `INTERSECT ALL`을 반환합니다.

  반환되는 객체는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 인스턴스입니다.

  **매개변수:**
    ***selects** – [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 인스턴스의 리스트입니다.

***function* sqlalchemy.sql.expression.select(entities: _ColumnsClauseArgument[Any]*, *__kw: Any*) → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]]**
  새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 생성합니다.

  버전 1.4에 추가: - The [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") function now accepts
  column arguments positionally. The top-level [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")
  function will automatically use the 1.x or 2.x style API based on
  the incoming arguments; using [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") from the
  `sqlalchemy.future` module will enforce that only the 2.x style
  constructor is used.

  비슷한 기능을 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.select()`](#sqlalchemy.sql.expression.FromClause.select "sqlalchemy.sql.expression.FromClause.select") 메서드를 통해서도 사용할 수 있습니다.

  더 보기

  [SELECT 문 사용하기](../tutorial/data_select.md#tutorial-selecting-data) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  **매개변수:**
    ***entities** –

    SELECT할 엔티티입니다. Core 사용의 경우 이는 일반적으로 결과 문의 열 절을 형성할 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 및/또는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체입니다. [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 인스턴스인 객체(일반적으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체)의 경우, [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션을 추출하여 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 컬렉션을 형성합니다.

    이 매개변수는 주어진 그대로의 [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소와 ORM 매핑된 클래스도 받습니다.

***function* sqlalchemy.sql.expression.table(*name: str*, columns: [ColumnClause](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.elements.ColumnClause")[Any]*, *kw: Any*) → [TableClause](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.selectable.TableClause")**
  새 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")를 생성합니다.

  반환되는 객체는 스키마 수준 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 “구문적” 부분을 나타내는 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 인스턴스입니다. 경량 테이블 구성 요소를 생성하는 데 사용할 수 있습니다.

  **매개변수:**
    - **name** – 테이블의 이름입니다.
    - **columns** – [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 구성 요소의 컬렉션입니다.
    - **schema** – 이 테이블의 스키마 이름입니다.

***function* sqlalchemy.sql.expression.union(selects: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
  여러 선택 가능 객체의 `UNION`을 반환합니다.

  반환되는 객체는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 인스턴스입니다.

  비슷한 [`union()`](#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") 메서드를 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스에서 사용할 수 있습니다.

  **매개변수:**
    - ***selects** – [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 인스턴스의 리스트입니다.
    - ****kwargs** – 사용할 수 있는 키워드 인수는 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 것과 같습니다.

***function* sqlalchemy.sql.expression.union_all(selects: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
  여러 선택 가능 객체의 `UNION ALL`을 반환합니다.

  반환되는 객체는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 인스턴스입니다.

  비슷한 [`union_all()`](#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all") 메서드를 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스에서 사용할 수 있습니다.

  **매개변수:**
    ***selects** – [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 인스턴스의 리스트입니다.

***function* sqlalchemy.sql.expression.values(columns: _OnlyColumnArgument[Any]*, *name: str | None = None*, *literal_binds: bool = False*) → [Values](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")**
  SQL `VALUES` 절을 나타내는 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소를 생성합니다.

  [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")의 열 표현식과 실제 데이터는 두 개의 별도 단계로 지정합니다. 생성자는 일반적으로 [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 구성 요소로 된 열 표현식을 받고, 그다음 데이터는 [`Values.data()`](#sqlalchemy.sql.expression.Values.data "sqlalchemy.sql.expression.Values.data") 메서드를 통해 리스트로 전달합니다. 이 메서드를 여러 번 호출하여 더 많은 데이터를 추가할 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import column
  from sqlalchemy import values
  from sqlalchemy import Integer
  from sqlalchemy import String

  value_expr = (
      values(
          column("id", Integer),
          column("name", String),
      )
      .data([(1, "name1"), (2, "name2")])
      .data([(3, "name3")])
  )
  ```

  이는 다음과 같은 SQL 조각을 나타냅니다:

  ```python
  VALUES(1, "name1"), (2, "name2"), (3, "name3")
  ```

  [`values`](#sqlalchemy.sql.expression.values "sqlalchemy.sql.expression.values") 구성 요소에는 선택적 [`values.name`](#sqlalchemy.sql.expression.values.params.name "sqlalchemy.sql.expression.values") 필드가 있습니다. 이 필드를 사용하면 PostgreSQL 전용 “이름이 있는 VALUES” 절을 생성할 수 있습니다:

  ```python
  value_expr = values(
      column("id", Integer), column("name", String), name="somename"
  ).data([(1, "name1"), (2, "name2"), (3, "name3")])
  ```

  위 구성 요소에서 선택하면 PostgreSQL 전용 구문을 사용하여 이름과 열 이름이 나열됩니다:

  ```python
  >>> print(value_expr.select())
  SELECT somename.id, somename.name
  FROM (VALUES (:param_1, :param_2), (:param_3, :param_4),
  (:param_5, :param_6)) AS somename (id, name)
  ```

  VALUES 표현식에서 이름이 있는 열을 SELECT하는, 데이터베이스에 덜 구애받는 방법으로 [`Values.cte()`](#sqlalchemy.sql.expression.Values.cte "sqlalchemy.sql.expression.Values.cte") 메서드를 사용할 수 있습니다. 이 메서드는 내부의 VALUES 구성 요소에 대해 명시적인 열 이름이 있는, 이름이 지정된 CTE를 생성합니다. 이 구문은 PostgreSQL, SQLite, MariaDB에서 동작합니다:

  ```python
  value_expr = (
      values(
          column("id", Integer),
          column("name", String),
      )
      .data([(1, "name1"), (2, "name2"), (3, "name3")])
      .cte()
  )
  ```

  다음과 같이 렌더링됩니다:

  ```python
  >>> print(value_expr.select())
  WITH anon_1(id, name) AS
  (VALUES (:param_1, :param_2), (:param_3, :param_4), (:param_5, :param_6))
  SELECT anon_1.id, anon_1.name
  FROM anon_1
  ```

  버전 2.0.42에 추가: [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")에 [`Values.cte()`](#sqlalchemy.sql.expression.Values.cte "sqlalchemy.sql.expression.Values.cte") 메서드를 추가했습니다

  **매개변수:**
    - ***columns** – 일반적으로 [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 객체를 사용하여 구성되는 열 표현식입니다.
    - **name** – 이 VALUES 구성 요소의 이름입니다. 생략하면 VALUES 구성 요소는 SQL 표현식에서 이름이 지정되지 않습니다. 백엔드마다 요구 사항이 다를 수 있습니다.
    - **literal_binds** – 기본값은 False입니다. 바인딩된 매개변수를 사용하는 대신 SQL 출력에 데이터 값을 인라인으로 렌더링할지 여부입니다.

## 선택 가능 객체 수정자 생성자

여기에 나열된 함수는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 및 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable") 요소의 메서드로 더 흔히 사용됩니다. 예를 들어 [`alias()`](#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias") 함수는 보통 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 통해 호출됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [alias](#sqlalchemy.sql.expression.alias)(selectable[, name, flat]) | 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 이름이 있는 별칭을 반환합니다. |
| [cte](#sqlalchemy.sql.expression.cte)(selectable[, name, recursive]) | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
| [join](#sqlalchemy.sql.expression.join)(left, right[, onclause, isouter, ...]) | 두 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 표현식이 주어지면 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 생성합니다. |
| [lateral](#sqlalchemy.sql.expression.lateral)(selectable[, name]) | [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 객체를 반환합니다. |
| [outerjoin](#sqlalchemy.sql.expression.outerjoin)(left, right[, onclause, full]) | `OUTER JOIN` 절 요소를 반환합니다. |
| [tablesample](#sqlalchemy.sql.expression.tablesample)(selectable, sampling[, name, seed]) | [`TableSample`](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample") 객체를 반환합니다. |

***function* sqlalchemy.sql.expression.alias(*selectable: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")[_KeyColCC_co]*, *name: str | None = None*, *flat: bool = False*) → NamedFromClause[_KeyColCC_co]**
  주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 이름이 있는 별칭을 반환합니다.

  [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체의 경우 반환 타입은 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체입니다. 다른 종류의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체에는 다른 종류의 `NamedFromClause` 객체가 반환될 수 있습니다.

  이름이 있는 별칭은 SQL 안에서 대체 이름이 할당된 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 나타내며, 생성될 때 일반적으로 `AS` 절을 사용합니다. 예를 들면 `SELECT * FROM table AS aliasname`입니다.

  동등한 기능을 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체에서 사용할 수 있는 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 통해 사용할 수 있습니다.

  **매개변수:**
    - **selectable** – 테이블, select 문 등 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스입니다.
    - **name** – 별칭으로 할당할 문자열 이름입니다. `None`이면 컴파일 시점에 이름이 결정적으로 생성됩니다. 결정적이라는 것은 이름이 같은 문에서 사용되는 다른 구성 요소에 대해 고유함이 보장되며, 같은 문 객체의 연속적인 각 컴파일에서도 같은 이름이 된다는 의미입니다.
    - **flat** – 주어진 선택 가능 객체가 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")의 인스턴스이면 그대로 전달됩니다. 자세한 내용은 `Join.alias()`를 참고하세요.

***function* sqlalchemy.sql.expression.cte(*selectable: [HasCTE](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")*, *name: str | None = None*, *recursive: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")**
  새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

  CTE 사용에 관한 자세한 내용은 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")를 참고하세요.

***function* sqlalchemy.sql.expression.join(*left: _FromClauseArgument*, *right: _FromClauseArgument*, *onclause: _OnClauseArgument | None = None*, *isouter: bool = False*, *full: bool = False*) → [Join](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
  두 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 표현식이 주어지면 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  j = join(
      user_table, address_table, user_table.c.id == address_table.c.user_id
  )
  stmt = select(user_table).select_from(j)
  ```

  다음과 같은 SQL을 내보냅니다.

  ```sql
  SELECT user.id, user.name FROM user
  JOIN address ON user.id = address.user_id
  ```

  모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체(예: [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"))가 주어지면 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") 메서드를 사용하여 비슷한 기능을 이용할 수 있습니다.

  **매개변수:**
    - **left** – 조인의 왼쪽입니다.
    - **right** – 조인의 오른쪽입니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
    - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
    - **isouter** – True이면 JOIN 대신 LEFT OUTER JOIN을 렌더링합니다.
    - **full** – True이면 JOIN 대신 FULL OUTER JOIN을 렌더링합니다.

  더 보기

  [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") - 주어진 왼쪽을 기반으로 하는 메서드 형식.

  [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") - 생성되는 객체의 타입.

***function* sqlalchemy.sql.expression.lateral(*selectable: [SelectBase](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") | _FromClauseArgument*, *name: str | None = None*) → LateralFromClause**
  [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 객체를 반환합니다.

  [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral")은 LATERAL 키워드가 적용된 서브쿼리를 나타내는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 서브클래스입니다.

  LATERAL 서브쿼리의 특별한 동작은 이를 둘러싸는 SELECT의 FROM 절에 나타나지만 해당 SELECT의 다른 FROM 절에 상관될 수 있다는 것입니다. 이는 소수의 백엔드(현재는 비교적 최신 PostgreSQL 버전)에서만 지원되는 서브쿼리의 특별한 경우입니다.

  더 보기

  [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

***function* sqlalchemy.sql.expression.outerjoin(*left: _FromClauseArgument*, *right: _FromClauseArgument*, *onclause: _OnClauseArgument | None = None*, *full: bool = False*) → [Join](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
  `OUTER JOIN` 절 요소를 반환합니다.

  반환되는 객체는 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")의 인스턴스입니다.

  비슷한 기능을 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.outerjoin()`](#sqlalchemy.sql.expression.FromClause.outerjoin "sqlalchemy.sql.expression.FromClause.outerjoin") 메서드를 통해서도 사용할 수 있습니다.

  **매개변수:**
    - **left** – 조인의 왼쪽입니다.
    - **right** – 조인의 오른쪽입니다.
    - **onclause** – `ON` 절의 선택적 기준입니다. 지정하지 않으면 왼쪽과 오른쪽 사이에 설정된 외래 키 관계에서 파생됩니다.

  조인을 연결하려면 결과 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체에서 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") 또는 [`FromClause.outerjoin()`](#sqlalchemy.sql.expression.FromClause.outerjoin "sqlalchemy.sql.expression.FromClause.outerjoin") 메서드를 사용하세요.

***function* sqlalchemy.sql.expression.tablesample(*selectable: _FromClauseArgument*, *sampling: float | [Function](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")[Any]*, *name: str | None = None*, *seed: roles.ExpressionElementRole[Any] | None = None*) → [TableSample](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample")**
  [`TableSample`](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample") 객체를 반환합니다.

  [`TableSample`](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample")은 TABLESAMPLE 절이 적용된 테이블을 나타내는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 서브클래스입니다. [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample")은 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 클래스에서 [`FromClause.tablesample()`](#sqlalchemy.sql.expression.FromClause.tablesample "sqlalchemy.sql.expression.FromClause.tablesample") 메서드를 통해서도 사용할 수 있습니다.

  TABLESAMPLE 절을 사용하면 테이블에서 무작위로 선택된 대략적인 비율의 행을 선택할 수 있습니다. 여러 샘플링 방법을 지원하며, 가장 흔한 것은 BERNOULLI와 SYSTEM입니다.

  e.g.:

  ```python
  from sqlalchemy import func

  selectable = people.tablesample(
      func.bernoulli(1), name="alias", seed=func.random()
  )
  stmt = select(selectable.c.people_id)
  ```

  `people`에 `people_id` 열이 있다고 가정하면 위 문은 다음과 같이 렌더링됩니다.

  ```sql
  SELECT alias.people_id FROM
  people AS alias TABLESAMPLE bernoulli(:bernoulli_1)
  REPEATABLE (random())
  ```

  **매개변수:**
    - **sampling** – 0과 100 사이의 `float` 백분율 또는 [`Function`](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")입니다.
    - **name** – 선택적 별칭 이름입니다
    - **seed** – 실수 값을 갖는 모든 SQL 표현식입니다. 지정하면 REPEATABLE 하위 절도 렌더링됩니다.

## 선택 가능 객체 클래스 문서

여기의 클래스는 [선택 가능 객체 기본 생성자](#selectable-foundational-constructors) 및 [선택 가능 객체 수정자 생성자](#fromclause-modifier-constructors)에 나열된 생성자를 사용하여 생성됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [Alias](#sqlalchemy.sql.expression.Alias) | 테이블 또는 선택 가능 객체의 별칭(AS)을 나타냅니다. |
| [AliasedReturnsRows](#sqlalchemy.sql.expression.AliasedReturnsRows) | 테이블, 서브쿼리 및 기타 선택 가능 객체에 대한 별칭의 기본 클래스입니다. |
| [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect) | `UNION`, `UNION ALL` 및 기타 SELECT 기반 집합 연산의 기반을 이룹니다. |
| [CTE](#sqlalchemy.sql.expression.CTE) | 공통 테이블 표현식을 나타냅니다. |
| [Executable](#sqlalchemy.sql.expression.Executable) | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 실행을 지원하는 것으로 표시합니다. |
| [ExecutableStatement](#sqlalchemy.sql.expression.ExecutableStatement) | 전체를 복제하는 순회를 피하는 경량 버전의 `params`를 구현하는 Executable 서브클래스입니다. |
| [Exists](#sqlalchemy.sql.expression.Exists) | `EXISTS` 절을 나타냅니다. |
| [FromClause](#sqlalchemy.sql.expression.FromClause) | `SELECT` 문의 `FROM` 절 안에서 사용할 수 있는 요소를 나타냅니다. |
| [GenerativeSelect](#sqlalchemy.sql.expression.GenerativeSelect) | 추가 요소를 더할 수 있는 SELECT 문의 기본 클래스입니다. |
| [HasCTE](#sqlalchemy.sql.expression.HasCTE) | CTE 지원을 포함하도록 클래스를 선언하는 믹스인입니다. |
| [HasPrefixes](#sqlalchemy.sql.expression.HasPrefixes) |  |
| [HasSuffixes](#sqlalchemy.sql.expression.HasSuffixes) |  |
| [Join](#sqlalchemy.sql.expression.Join) | 두 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소 사이의 `JOIN` 구성 요소를 나타냅니다. |
| [Lateral](#sqlalchemy.sql.expression.Lateral) | LATERAL 서브쿼리를 나타냅니다. |
| [ReturnsRows](#sqlalchemy.sql.expression.ReturnsRows) | 행을 나타낼 수 있는 열의 개념을 어느 정도 갖는 Core 구성 요소의 가장 기본이 되는 클래스입니다. |
| [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect) | 스칼라 서브쿼리를 나타냅니다. |
| [ScalarValues](#sqlalchemy.sql.expression.ScalarValues) | 문에서 COLUMN 요소로 사용할 수 있는 스칼라 `VALUES` 구성 요소를 나타냅니다. |
| [Select](#sqlalchemy.sql.expression.Select) | `SELECT` 문을 나타냅니다. |
| [Selectable](#sqlalchemy.sql.expression.Selectable) | 클래스를 선택 가능한 것으로 표시합니다. |
| [SelectBase](#sqlalchemy.sql.expression.SelectBase) | SELECT 문의 기본 클래스입니다. |
| [Subquery](#sqlalchemy.sql.expression.Subquery) | SELECT의 서브쿼리를 나타냅니다. |
| [TableClause](#sqlalchemy.sql.expression.TableClause) | 최소한의 “테이블” 구성 요소를 나타냅니다. |
| [TableSample](#sqlalchemy.sql.expression.TableSample) | TABLESAMPLE 절을 나타냅니다. |
| [TableValuedAlias](#sqlalchemy.sql.expression.TableValuedAlias) | “테이블 값” SQL 함수에 대한 별칭입니다. |
| [TextualSelect](#sqlalchemy.sql.expression.TextualSelect) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 인터페이스 안에 래핑합니다. |
| [Values](#sqlalchemy.sql.expression.Values) | 문에서 FROM 요소로 사용할 수 있는 `VALUES` 구성 요소를 나타냅니다. |

***class* sqlalchemy.sql.expression.Alias**
  *상속 원본*: `sqlalchemy.sql.roles.DMLTableRole`, `sqlalchemy.sql.expression.FromClauseAlias`

  테이블 또는 선택 가능 객체의 별칭(AS)을 나타냅니다.

  일반적으로 `AS` 키워드를 사용하여(또는 Oracle Database와 같은 특정 데이터베이스에서는 키워드 없이) SQL 문 안의 모든 테이블이나 하위 select에 적용되는 별칭을 나타냅니다.

  이 객체는 [`alias()`](#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias") 모듈 수준 함수와 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스에서 사용할 수 있는 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드로 생성합니다.

  더 보기

  [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.sql.expression.Alias.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |

  ***attribute* [`sqlalchemy.sql.expression.Alias.`](#sqlalchemy.sql.expression.Alias)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

***class* sqlalchemy.sql.expression.AliasedReturnsRows**
  *상속 원본*: `sqlalchemy.sql.expression.NoInit`, `sqlalchemy.sql.expression.NamedFromClause`

  테이블, 서브쿼리 및 기타 선택 가능 객체에 대한 별칭의 기본 클래스입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [description](#sqlalchemy.sql.expression.AliasedReturnsRows.description) |  |
  | [is_derived_from](#sqlalchemy.sql.expression.AliasedReturnsRows.is_derived_from)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다. |
  | [original](#sqlalchemy.sql.expression.AliasedReturnsRows.original) | Alias.original을 참조하는 방언을 위한 레거시입니다. |

  ***attribute* [`sqlalchemy.sql.expression.AliasedReturnsRows.`](#sqlalchemy.sql.expression.AliasedReturnsRows)description**

  ***method* [`sqlalchemy.sql.expression.AliasedReturnsRows.`](#sqlalchemy.sql.expression.AliasedReturnsRows)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***attribute* [`sqlalchemy.sql.expression.AliasedReturnsRows.`](#sqlalchemy.sql.expression.AliasedReturnsRows)original**
    Alias.original을 참조하는 방언을 위한 레거시입니다.

***class* sqlalchemy.sql.expression.CompoundSelect**
  *상속 원본*: `sqlalchemy.sql.expression.HasCompileState`, [`sqlalchemy.sql.expression.GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect"), `sqlalchemy.sql.expression.TypedReturnsRows`

  `UNION`, `UNION ALL` 및 기타 SELECT 기반 집합 연산의 기반을 이룹니다.

  더 보기

  [`union()`](#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union")

  [`union_all()`](#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all")

  [`intersect()`](#sqlalchemy.sql.expression.intersect "sqlalchemy.sql.expression.intersect")

  [`intersect_all()`](#sqlalchemy.sql.expression.intersect_all "sqlalchemy.sql.expression.intersect_all")

  `except()`

  [`except_all()`](#sqlalchemy.sql.expression.except_all "sqlalchemy.sql.expression.except_all")

  | Member Name | 설명 |
  | --- | --- |
  | [add_cte](#sqlalchemy.sql.expression.CompoundSelect.add_cte)() | 이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다. |
  | [alias](#sqlalchemy.sql.expression.CompoundSelect.alias)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다. |
  | [argument_for](#sqlalchemy.sql.expression.CompoundSelect.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [as_scalar](#sqlalchemy.sql.expression.CompoundSelect.as_scalar)() |  |
  | [compile](#sqlalchemy.sql.expression.CompoundSelect.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [corresponding_column](#sqlalchemy.sql.expression.CompoundSelect.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [cte](#sqlalchemy.sql.expression.CompoundSelect.cte)() | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
  | [dialect_kwargs](#sqlalchemy.sql.expression.CompoundSelect.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.sql.expression.CompoundSelect.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [execution_options](#sqlalchemy.sql.expression.CompoundSelect.execution_options)() | 실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다. |
  | [exists](#sqlalchemy.sql.expression.CompoundSelect.exists)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.CompoundSelect.exported_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [fetch](#sqlalchemy.sql.expression.CompoundSelect.fetch)() | 주어진 FETCH FIRST 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [get_children](#sqlalchemy.sql.expression.CompoundSelect.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_dialect_option](#sqlalchemy.sql.expression.CompoundSelect.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [get_execution_options](#sqlalchemy.sql.expression.CompoundSelect.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [get_label_style](#sqlalchemy.sql.expression.CompoundSelect.get_label_style)() | 현재 레이블 스타일을 조회합니다. |
  | [group_by](#sqlalchemy.sql.expression.CompoundSelect.group_by)() | 주어진 GROUP BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.CompoundSelect.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [into](#sqlalchemy.sql.expression.CompoundSelect.into)() | 이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.CompoundSelect.is_derived_from)() | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |
  | [kwargs](#sqlalchemy.sql.expression.CompoundSelect.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [label](#sqlalchemy.sql.expression.CompoundSelect.label)() | 레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.CompoundSelect.lateral)() | 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [limit](#sqlalchemy.sql.expression.CompoundSelect.limit)() | 주어진 LIMIT 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [name_cte_columns](#sqlalchemy.sql.expression.CompoundSelect.name_cte_columns) | CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다. |
  | [offset](#sqlalchemy.sql.expression.CompoundSelect.offset)() | 주어진 OFFSET 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [options](#sqlalchemy.sql.expression.CompoundSelect.options)() | 이 문에 옵션을 적용합니다. |
  | [order_by](#sqlalchemy.sql.expression.CompoundSelect.order_by)() | 주어진 ORDER BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다. |
  | [params](#sqlalchemy.sql.expression.CompoundSelect.params)() | 제공된 bindparam 값을 가진 복사본을 반환합니다. |
  | [reflect_only_elements](#sqlalchemy.sql.expression.CompoundSelect.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |
  | [replace_selectable](#sqlalchemy.sql.expression.CompoundSelect.replace_selectable)() | [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |
  | [scalar_subquery](#sqlalchemy.sql.expression.CompoundSelect.scalar_subquery)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [selected_columns](#sqlalchemy.sql.expression.CompoundSelect.selected_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [self_group](#sqlalchemy.sql.expression.CompoundSelect.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [set_label_style](#sqlalchemy.sql.expression.CompoundSelect.set_label_style)() | 지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다. |
  | [slice](#sqlalchemy.sql.expression.CompoundSelect.slice)() | 슬라이스를 기반으로 이 문에 LIMIT / OFFSET을 적용합니다. |
  | [subquery](#sqlalchemy.sql.expression.CompoundSelect.subquery)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다. |
  | [with_for_update](#sqlalchemy.sql.expression.CompoundSelect.with_for_update)() | 이 [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")에 `FOR UPDATE` 절을 지정합니다. |

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)add_cte(ctes: [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")*, *nest_here: bool = False*) → Self**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드

    이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다.

    이 메서드는 주어진 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 부모 문과 연관시켜, 문이나 하위 select의 다른 곳에서 참조되지 않더라도 각각이 최종 문의 WITH 절에 무조건 렌더링되게 합니다.

    선택적 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 True로 설정하면, 이 문이 더 큰 문 안의 서브쿼리로 렌더링되더라도 주어진 각 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 최종 렌더링된 문의 맨 위로 이동하지 않고 이 문과 함께 직접 렌더링되는 WITH 절에 렌더링되는 효과가 있습니다.

    이 메서드에는 두 가지 일반적인 용도가 있습니다. 하나는 명시적으로 참조되지 않으면서 어떤 목적을 수행하는 CTE 문을 포함하는 것입니다. 예를 들어 INSERT 또는 UPDATE와 같은 DML 문을, 그 결과를 간접적으로 활용할 수 있는 주 문에 인라인 CTE로 포함하는 사용 사례가 있습니다. 다른 하나는 더 큰 문에 중첩될 수 있는 특정 문을 기준으로 직접 렌더링된 상태로 남아야 하는 특정 CTE 구성 요소의 정확한 배치를 제어하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import table, column, select

    t = table("t", column("c1"), column("c2"))

    ins = t.insert().values({"c1": "x", "c2": "y"}).cte()

    stmt = select(t).add_cte(ins)
    ```

    다음을 렌더링합니다.

    ```sql
    WITH anon_1 AS (
        INSERT INTO t (c1, c2) VALUES (:param_1, :param_2)
    )
    SELECT t.c1, t.c2
    FROM t
    ```

    위에서 “anon_1” CTE는 SELECT 문에서 참조되지 않지만 여전히 INSERT 문을 실행하는 작업을 수행합니다.

    비슷하게 DML 관련 컨텍스트에서 PostgreSQL [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 구성 요소를 사용하여 “upsert”를 생성합니다:

    ```python
    from sqlalchemy import table, column
    from sqlalchemy.dialects.postgresql import insert

    t = table("t", column("c1"), column("c2"))

    delete_statement_cte = t.delete().where(t.c.c1 < 1).cte("deletions")

    insert_stmt = insert(t).values({"c1": 1, "c2": 2})
    update_statement = insert_stmt.on_conflict_do_update(
        index_elements=[t.c.c1],
        set_={
            "c1": insert_stmt.excluded.c1,
            "c2": insert_stmt.excluded.c2,
        },
    ).add_cte(delete_statement_cte)

    print(update_statement)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    WITH deletions AS (
        DELETE FROM t WHERE t.c1 < %(c1_1)s
    )
    INSERT INTO t (c1, c2) VALUES (%(c1)s, %(c2)s)
    ON CONFLICT (c1) DO UPDATE SET c1 = excluded.c1, c2 = excluded.c2
    ```

    버전 1.4.21에 추가.

    **매개변수:**
      - ***ctes** –

        0개 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소입니다.

        버전 2.0에서 변경: 여러 CTE 인스턴스가 허용됩니다
      - **nest_here** –

        True이면 주어진 CTE는 이 [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")에 추가될 때 [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 플래그를 `True`로 지정한 것처럼 렌더링됩니다. 주어진 CTE가 외부를 둘러싸는 문에서도 참조되지 않는다고 가정하면, 이 플래그가 주어졌을 때 해당 CTE는 이 문의 수준에서 렌더링되어야 합니다.

        버전 2.0에 추가.

        더 보기

        [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)alias(*name: str | None = None*, *flat: bool = False*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드

    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다.

    ([`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 달리) [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 경우, 이는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 함께 사용되는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 대체로 똑같이 동작하는 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 반환합니다.

    버전 1.4에서 변경: 이제 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드의 동의어입니다.

  ***classmethod* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.argument_for()` 메서드

    이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다.

    예를 들면 다음과 같습니다:

    ```python
    Index.argument_for("mydialect", "length", None)

    some_index = Index("a", "b", mydialect_length=5)
    ```

    [`DialectKWArgs.argument_for()`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드는 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 딕셔너리에 추가 인수를 인수별로 추가하는 방법입니다. 이 딕셔너리는 방언을 대신하여 다양한 스키마 수준 구성 요소가 받는 인수 이름의 목록을 제공합니다.

    새 방언은 보통 이 딕셔너리를 방언 클래스의 데이터 멤버로 한꺼번에 지정해야 합니다. 인수 이름을 임시로 추가하는 사용 사례는 보통, 추가 인수를 소비하는 사용자 정의 컴파일 체계도 함께 사용하는 최종 사용자 코드를 위한 것입니다.

    **매개변수:**
      - **dialect_name** – 방언의 이름입니다. 방언을 찾을 수 있어야 하며, 그렇지 않으면 [`NoSuchModuleError`](exceptions.md#sqlalchemy.exc.NoSuchModuleError "sqlalchemy.exc.NoSuchModuleError")가 발생합니다. 방언에는 키워드 인수 유효성 검사와 기본값 시스템에 참여함을 나타내는 기존 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 컬렉션도 있어야 하며, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 방언에 이 컬렉션이 없으면 이미 이 방언을 대신하여 어떤 키워드 인수든 지정할 수 있습니다. SQLAlchemy에 포함된 모든 방언에는 이 컬렉션이 있지만, 서드파티 방언의 지원은 다를 수 있습니다.
      - **argument_name** – 매개변수의 이름입니다.
      - **default** – 매개변수의 기본값입니다.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)as_scalar() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드

    버전 1.4부터 폐지됨: [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.corresponding_column()`](#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") 메서드

    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드

    새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

    공통 테이블 표현식은 SELECT 문이 “WITH”라는 절을 사용하여 주 문과 함께 지정된 보조 문을 활용할 수 있게 하는 SQL 표준입니다. UNION에 관한 특별한 의미 체계를 사용하여, SELECT 문이 이전에 선택된 행 집합을 활용할 수 있는 “재귀” 쿼리를 허용할 수도 있습니다.

    일부 데이터베이스에서는 CTE를 DML 구성 요소인 UPDATE, INSERT, DELETE에도 적용할 수 있으며, RETURNING과 결합될 때 CTE 행의 원본으로도, CTE 행의 소비자로도 사용할 수 있습니다.

    SQLAlchemy는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 비슷하게 취급되는 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체를 감지하여, 문의 FROM 절과 문의 맨 위에 있는 WITH 절에 전달될 특별한 요소로 다룹니다.

    PostgreSQL “MATERIALIZED” 및 “NOT MATERIALIZED”와 같은 특별한 접두사는 `CTE.prefix_with()` 메서드를 사용하여 설정할 수 있습니다.

    **매개변수:**
      - **name** – 공통 테이블 표현식에 지정할 이름입니다. [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")와 마찬가지로 이름을 `None`으로 둘 수 있으며, 이 경우 쿼리 컴파일 시점에 익명 심볼이 사용됩니다.
      - **recursive** – `True`이면 `WITH RECURSIVE`를 렌더링합니다. 재귀 공통 테이블 표현식은 이미 선택된 행에서 행을 파생하기 위해 UNION ALL과 함께 사용하도록 만들어졌습니다.
      - **nesting** –

        `True`이면 CTE가 참조되는 문에 로컬로 CTE를 렌더링합니다. 더 복잡한 시나리오에서는 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 사용하는 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 특정 CTE의 정확한 배치를 더 세심하게 제어할 수도 있습니다.

        버전 1.4.24에 추가.

        더 보기

        [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")

    다음 예제에는 <https://www.postgresql.org/docs/current/static/queries-with.html>에 있는 PostgreSQL 문서의 예제 두 개와 추가 예제가 포함되어 있습니다.

    예제 1, 비재귀:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    orders = Table(
        "orders",
        metadata,
        Column("region", String),
        Column("amount", Integer),
        Column("product", String),
        Column("quantity", Integer),
    )

    regional_sales = (
        select(orders.c.region, func.sum(orders.c.amount).label("total_sales"))
        .group_by(orders.c.region)
        .cte("regional_sales")
    )

    top_regions = (
        select(regional_sales.c.region)
        .where(
            regional_sales.c.total_sales
            > select(func.sum(regional_sales.c.total_sales) / 10)
        )
        .cte("top_regions")
    )

    statement = (
        select(
            orders.c.region,
            orders.c.product,
            func.sum(orders.c.quantity).label("product_units"),
            func.sum(orders.c.amount).label("product_sales"),
        )
        .where(orders.c.region.in_(select(top_regions.c.region)))
        .group_by(orders.c.region, orders.c.product)
    )

    result = conn.execute(statement).fetchall()
    ```

    예제 2, WITH RECURSIVE:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    parts = Table(
        "parts",
        metadata,
        Column("part", String),
        Column("sub_part", String),
        Column("quantity", Integer),
    )

    included_parts = (
        select(parts.c.sub_part, parts.c.part, parts.c.quantity)
        .where(parts.c.part == "our part")
        .cte(recursive=True)
    )

    incl_alias = included_parts.alias()
    parts_alias = parts.alias()
    included_parts = included_parts.union_all(
        select(
            parts_alias.c.sub_part, parts_alias.c.part, parts_alias.c.quantity
        ).where(parts_alias.c.part == incl_alias.c.sub_part)
    )

    statement = select(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)

    result = conn.execute(statement).fetchall()
    ```

    예제 3, CTE와 함께 UPDATE 및 INSERT를 사용하는 upsert:

    ```python
    from datetime import date
    from sqlalchemy import (
        MetaData,
        Table,
        Column,
        Integer,
        Date,
        select,
        literal,
        and_,
        exists,
    )

    metadata = MetaData()

    visitors = Table(
        "visitors",
        metadata,
        Column("product_id", Integer, primary_key=True),
        Column("date", Date, primary_key=True),
        Column("count", Integer),
    )

    # add 5 visitors for the product_id == 1
    product_id = 1
    day = date.today()
    count = 5

    update_cte = (
        visitors.update()
        .where(
            and_(visitors.c.product_id == product_id, visitors.c.date == day)
        )
        .values(count=visitors.c.count + count)
        .returning(literal(1))
        .cte("update_cte")
    )

    upsert = visitors.insert().from_select(
        [visitors.c.product_id, visitors.c.date, visitors.c.count],
        select(literal(product_id), literal(day), literal(count)).where(
            ~exists(update_cte.select())
        ),
    )

    connection.execute(upsert)
    ```

    예제 4, 중첩 CTE(SQLAlchemy 1.4.24 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte(
        "value_a", nesting=True
    )

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = select(value_a_nested.c.n).cte("value_b")

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    위 쿼리는 두 번째 CTE를 첫 번째 CTE 안에 중첩하여 렌더링하며, 아래에 인라인 매개변수와 함께 표시했습니다.

    ```sql
    WITH
        value_a AS
            (SELECT 'root' AS n),
        value_b AS
            (WITH value_a AS
                (SELECT 'nesting' AS n)
            SELECT value_a.n AS n FROM value_a)
    SELECT value_a.n AS a, value_b.n AS b
    FROM value_a, value_b
    ```

    같은 CTE를 다음과 같이 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 설정할 수 있습니다(SQLAlchemy 2.0 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte("value_a")

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = (
        select(value_a_nested.c.n)
        .add_cte(value_a_nested, nest_here=True)
        .cte("value_b")
    )

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    예제 5, 비선형 CTE(SQLAlchemy 1.4.28 이상):

    ```python
    edge = Table(
        "edge",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("left", Integer),
        Column("right", Integer),
    )

    root_node = select(literal(1).label("node")).cte("nodes", recursive=True)

    left_edge = select(edge.c.left).join(
        root_node, edge.c.right == root_node.c.node
    )
    right_edge = select(edge.c.right).join(
        root_node, edge.c.left == root_node.c.node
    )

    subgraph_cte = root_node.union(left_edge, right_edge)

    subgraph = select(subgraph_cte)
    ```

    위 쿼리는 재귀 CTE 안에 2개의 UNION을 렌더링합니다.

    ```sql
    WITH RECURSIVE nodes(node) AS (
            SELECT 1 AS node
        UNION
            SELECT edge."left" AS "left"
            FROM edge JOIN nodes ON edge."right" = nodes.node
        UNION
            SELECT edge."right" AS "right"
            FROM edge JOIN nodes ON edge."left" = nodes.node
    )
    SELECT nodes.node FROM nodes
    ```

    더 보기

    [`Query.cte()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.cte "sqlalchemy.orm.Query.cte") - [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")의 ORM 버전.

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)dialect_options**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_options` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    이는 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 레지스트리입니다. 예를 들어 `postgresql_where` 인수는 다음과 같이 찾을 수 있습니다:

    ```python
    arg = my_object.dialect_options["postgresql"]["where"]
    ```

    버전 0.9.2에 추가.

    방언이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")로 선언한 인수는 이 컬렉션에 포함되지 않으며, [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")에서 사용할 수 있습니다.

    더 보기

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs") - 평면 딕셔너리 형식

    [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements") - 리플렉션이 보고한 데이터베이스 상태

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)execution_options(*kw: Any*) → Self**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드

    실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다.

    실행 옵션은 [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 같은 메서드, 그리고 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 및 [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")와 같이 옵션 딕셔너리를 받는 매개변수를 사용하여 문별, 연결별 또는 실행별을 포함한 여러 범위에서 설정할 수 있습니다.

    ORM 로더 옵션과 같은 다른 종류의 옵션과 대비되는 실행 옵션의 주된 특징은 **실행 옵션이 쿼리의 컴파일된 SQL에 절대 영향을 주지 않으며, SQL 문 자체가 호출되는 방식이나 결과를 가져오는 방식에만 영향을 준다**는 것입니다. 즉 실행 옵션은 SQL 컴파일이 수용하는 것의 일부가 아니며, 문의 캐시된 상태의 일부로 간주되지도 않습니다.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용되는 메서드와 마찬가지로 [생성적](../glossary.md#term-generative)입니다. 즉 메서드가 호출되면 객체의 복사본이 반환되며, 주어진 매개변수는 그 새 복사본에 적용되고 원본은 변경되지 않은 상태로 남습니다:

    ```python
    statement = select(table.c.x, table.c.y)
    new_statement = statement.execution_options(my_option=True)
    ```

    이 동작의 예외는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체이며, [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 명시적으로 생성적이지 **않습니다**.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 및 기타 관련 메서드와 매개변수 딕셔너리에 전달할 수 있는 옵션의 종류에는 SQLAlchemy Core 또는 ORM이 명시적으로 사용하는 매개변수뿐만 아니라 SQLAlchemy가 정의하지 않은 임의의 키워드 인수도 포함됩니다. 이는 메서드 및/또는 매개변수 딕셔너리를 사용자 정의 코드와 상호작용하는 사용자 정의 매개변수에 사용할 수 있다는 의미입니다. 사용자 정의 코드는 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 및 [`Connection.get_execution_options()`](connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")와 같은 메서드를 사용하거나, 선택된 이벤트 훅 안에서 [`ConnectionEvents.before_execute.execution_options`](events.md#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute") 또는 [`ORMExecuteState.execution_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")와 같은 전용 `execution_options` 이벤트 매개변수를 사용하여 매개변수에 접근할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import event

    @event.listens_for(some_engine, "before_execute")
    def _process_opt(conn, statement, multiparams, params, execution_options):
        "run a SQL function before invoking a statement"

        if execution_options.get("do_special_thing", False):
            conn.exec_driver_sql("run_special_function()")
    ```

    SQLAlchemy가 명시적으로 인식하는 옵션의 범위에서, 대부분은 특정 클래스의 객체에만 적용되고 다른 객체에는 적용되지 않습니다. 가장 흔한 실행 옵션은 다음과 같습니다.

    - [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - 연결 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 통한 연결의 클래스에 대한 격리 수준을 설정합니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")만 받습니다.
    - [`Connection.execution_options.stream_results`](connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") - 서버 측 커서를 사용하여 결과를 가져와야 함을 나타냅니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 매개변수, 추가로 SQL 문 객체의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.
    - [`Connection.execution_options.compiled_cache`](connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드의 [SQL 컴파일 캐시](connections.md#sql-caching) 역할을 할 딕셔너리를 나타냅니다. 문의 캐싱을 비활성화하려면 `None`으로 전달할 수 있습니다. 문 객체 안에 컴파일 캐시를 함께 전달하는 것은 바람직하지 않으므로 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")는 이 옵션을 받지 않습니다.
    - [`Connection.execution_options.schema_translate_map`](connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") - [스키마 변환 맵](connections.md#schema-translating) 기능이 사용하는 스키마 이름의 매핑입니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.

    더 보기

    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute")

    [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)exists() → [Exists](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.selectable.Exists")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드

    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다.

    반환되는 객체는 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")의 인스턴스입니다.

    더 보기

    [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")

    [EXISTS 서브쿼리](../tutorial/data_select.md#tutorial-exists) - [2.0 스타일](../glossary.md#term-2.0-style) 튜토리얼.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)exported_columns**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns") 어트리뷰트

    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체의 “내보낸” 열은 [`SelectBase.selected_columns`](#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 컬렉션과 같은 의미입니다.

    버전 1.4에 추가.

    더 보기

    [`Select.exported_columns`](#sqlalchemy.sql.expression.Select.exported_columns "sqlalchemy.sql.expression.Select.exported_columns")

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)fetch(*count: _LimitOffsetType*, *with_ties: bool = False*, *percent: bool = False*, *dialect_kw: Any*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch") 메서드

    주어진 FETCH FIRST 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `FETCH {FIRST | NEXT} [ count ] {ROW | ROWS} {ONLY | WITH TIES}` 표현식으로 렌더링되는 숫자 값입니다. 이 기능은 현재 Oracle Database, PostgreSQL, MSSQL에 구현되어 있습니다.

    오프셋을 지정하려면 [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")을 사용하세요.

    참고

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch") 메서드는 [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")로 적용된 모든 절을 교체합니다.

    버전 1.4에 추가.

    **매개변수:**
      - **count** – 정수 COUNT 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. `percent=True`이면 절댓값이 아니라 반환할 행의 백분율을 나타냅니다. 재설정하려면 `None`을 전달하세요.
      - **with_ties** – `True`이면 WITH TIES 옵션을 사용하여 `ORDER BY` 절에 따라 결과 집합의 마지막 자리에서 동률인 추가 행을 모두 반환합니다. 이 경우 `ORDER BY`가 필수일 수 있습니다. 기본값은 `False`입니다
      - **percent** – `True`이면 `count`는 반환할 선택된 전체 행 수의 백분율을 나타냅니다. 기본값은 `False`입니다
      - ****dialect_kw** –

        방언이 추가 방언별 키워드 인수를 받을 수 있습니다.

        버전 2.0.41에 추가.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)get_execution_options() → _ExecuteOptions**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 메서드

    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)get_label_style() → [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.get_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.get_label_style "sqlalchemy.sql.expression.GenerativeSelect.get_label_style") 메서드

    현재 레이블 스타일을 조회합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)group_by(*_GenerativeSelect__first: Literal[None, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any]*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.group_by()`](#sqlalchemy.sql.expression.GenerativeSelect.group_by "sqlalchemy.sql.expression.GenerativeSelect.group_by") 메서드

    주어진 GROUP BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다.

    `None`을 전달하여 기존의 모든 GROUP BY 설정을 억제할 수 있습니다.

    e.g.:

    ```python
    stmt = select(table.c.name, func.max(table.c.stat)).group_by(table.c.name)
    ```

    **매개변수:**
      ***clauses** –

      GROUP BY 절을 생성하는 데 사용될 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소입니다.

      또는 개별 항목이 문의 열 절 다른 곳에 있는 레이블의 문자열 이름일 수도 있으며, 이는 컨텍스트에 따라 백엔드별 방식으로 일치시켜 렌더링됩니다. ORDER BY 및 GROUP BY 표현식의 문자열 레이블 일치에 관한 배경 설명은 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)을 참고하세요.

    더 보기

    [GROUP BY / HAVING을 사용하는 집계 함수](../tutorial/data_select.md#tutorial-group-by-w-aggregates) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)into(*target: str*, *, *metadata: 'MetaData' | None = None*, *schema: str | None = None*, *temporary: bool = False*, *if_not_exists: bool = False*) → [CreateTableAs](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.into()`](#sqlalchemy.sql.expression.SelectBase.into "sqlalchemy.sql.expression.SelectBase.into") 메서드

    이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다.

    이 메서드는 SELECT 및 UNION과 같은 복합 SELECT에서 `CREATE TABLE ... AS` 문을 생성하는 편리한 방법을 제공합니다. 새 테이블은 SELECT 목록과 일치하는 열로 생성됩니다.

    포함된 모든 백엔드에서 지원되며, 이 구성 요소는 SQL Server를 제외한 모든 백엔드에서 `CREATE TABLE...AS`를 내보내고, SQL Server에서는 대신 `SELECT..INTO` 문을 내보냅니다.

    e.g.:

    ```python
    from sqlalchemy import select

    # Create a new table from a SELECT
    stmt = (
        select(users.c.id, users.c.name)
        .where(users.c.status == "active")
        .into("active_users")
    )

    with engine.begin() as conn:
        conn.execute(stmt)

    # With optional flags
    stmt = (
        select(users.c.id)
        .where(users.c.status == "inactive")
        .into("inactive_users", schema="analytics", if_not_exists=True)
    )
    ```

    버전 2.1에 추가.

    **매개변수:**
      - **target** – 생성할 테이블의 이름을 나타내는 문자열입니다. 한정되지 않은 이름이어야 합니다. 한정하려면 `schema` 매개변수를 사용하세요.
      - **metadata** – 선택적 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")입니다. 제공하면 [`CreateTableAs.table`](metadata.md#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트를 통해 사용할 수 있는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관됩니다. 그렇지 않으면 비어 있는 새 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 생성됩니다.
      - **schema** – 새 테이블의 선택적 스키마 이름입니다.
      - **temporary** – True이면 지원되는 경우 임시 테이블을 생성합니다
      - **if_not_exists** – True이면 지원되는 경우 IF NOT EXISTS 절을 추가합니다

    **반환:**
      [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소입니다.

    더 보기

    [CreateTableAs나 Select.into() 사용하기](metadata.md#metadata-create-table-as) - [MetaData로 데이터베이스 기술하기](metadata.md#metadata-toplevel)에 있음

    [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)label(*name: str | None*) → [Label](sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.label()`](#sqlalchemy.sql.expression.SelectBase.label "sqlalchemy.sql.expression.SelectBase.label") 메서드

    레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    더 보기

    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)lateral(*name: str | None = None*) → LateralFromClause**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.lateral()`](#sqlalchemy.sql.expression.SelectBase.lateral "sqlalchemy.sql.expression.SelectBase.lateral") 메서드

    이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)limit(*limit: _LimitOffsetType*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit") 메서드

    주어진 LIMIT 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `LIMIT` 표현식으로 렌더링되는 숫자 값입니다. `LIMIT`를 지원하지 않는 백엔드는 비슷한 기능을 제공하려고 합니다.

    참고

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit") 메서드는 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")로 적용된 모든 절을 교체합니다.

    **매개변수:**
      **limit** – 정수 LIMIT 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. 재설정하려면 `None`을 전달하세요.

    더 보기

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)name_cte_columns*: bool* *= False***
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.name_cte_columns`](#sqlalchemy.sql.expression.HasCTE.name_cte_columns "sqlalchemy.sql.expression.HasCTE.name_cte_columns") 어트리뷰트

    CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다.

    버전 2.0.42에 추가.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)offset(*offset: _LimitOffsetType*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset") 메서드

    주어진 OFFSET 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `OFFSET` 표현식으로 렌더링되는 숫자 값입니다. `OFFSET`을 지원하지 않는 백엔드는 비슷한 기능을 제공하려고 합니다.

    **매개변수:**
      **offset** – 정수 OFFSET 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. 재설정하려면 `None`을 전달하세요.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)options(options: ExecutableOption*) → Self**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드

    이 문에 옵션을 적용합니다.

    일반적인 의미에서 옵션은 일반 SQL 컴파일러 체인 밖에서 문을 사용하는 시스템이 해석할 수 있는 모든 종류의 Python 객체입니다. 구체적으로 이러한 옵션은 ORM 쿼리에 “즉시 로드” 및 기타 로딩 동작을 적용하는 ORM 수준 옵션입니다.

    특정 종류의 문에 대한 특정 종류의 옵션에 관한 배경 설명은 해당 옵션 객체의 문서를 참고하세요.

    버전 1.4에서 변경: - added [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") to
    Core statement objects towards the goal of allowing unified
    Core / ORM querying capabilities.

    더 보기

    [열 로딩 옵션](../orm/queryguide/columns.md#loading-columns) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

    [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)order_by(*_GenerativeSelect__first: Literal[None, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] | roles.OrderByRole = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any] | roles.OrderByRole*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.order_by()`](#sqlalchemy.sql.expression.GenerativeSelect.order_by "sqlalchemy.sql.expression.GenerativeSelect.order_by") 메서드

    주어진 ORDER BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다.

    e.g.:

    ```python
    stmt = select(table).order_by(table.c.id, table.c.name)
    ```

    이 메서드를 여러 번 호출하는 것은 모든 절을 이어 붙여 한 번 호출하는 것과 동등합니다. `None`만 단독으로 전달하면 기존의 모든 ORDER BY 기준을 취소할 수 있습니다. 그런 다음 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")를 다시 호출하여 새 ORDER BY 기준을 추가할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    # will erase all ORDER BY and ORDER BY new_col alone
    stmt = stmt.order_by(None).order_by(new_col)
    ```

    **매개변수:**
      ***clauses** –

      ORDER BY 절을 생성하는 데 사용될 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소입니다.

      또는 개별 항목이 문의 열 절 다른 곳에 있는 레이블의 문자열 이름일 수도 있으며, 이는 컨텍스트에 따라 백엔드별 방식으로 일치시켜 렌더링됩니다. ORDER BY 및 GROUP BY 표현식의 문자열 레이블 일치에 관한 배경 설명은 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)을 참고하세요.

    더 보기

    [ORDER BY](../tutorial/data_select.md#tutorial-order-by) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)params(*_ExecutableStatement__optionaldict: _CoreSingleExecuteParams | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ExecutableStatement`](#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement")의 [`ExecutableStatement.params()`](#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드

    제공된 bindparam 값을 가진 복사본을 반환합니다.

    bindparam 값이 주어진 딕셔너리로 설정된 이 Executable의 복사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo': None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo': 7}
    ```

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)replace_selectable(*old: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)scalar_subquery() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery") 메서드

    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    반환되는 객체는 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")의 인스턴스입니다.

    일반적으로 열 절에 열이 하나만 있는 select 문은 스칼라 표현식으로 사용할 수 있습니다. 그러면 스칼라 서브쿼리를 이를 둘러싸는 SELECT의 WHERE 절이나 열 절에서 사용할 수 있습니다.

    스칼라 서브쿼리는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드를 사용하여 생성할 수 있는 FROM 수준 서브쿼리와 구별된다는 점에 유의하세요.

    버전 1.4에서 변경: - the `.as_scalar()` method was renamed to
    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

    더 보기

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  ***attribute* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)selected_columns**
    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 경우 [`CompoundSelect.selected_columns`](#sqlalchemy.sql.expression.CompoundSelect.selected_columns "sqlalchemy.sql.expression.CompoundSelect.selected_columns") 어트리뷰트는 집합 연산 안의 일련의 문에 포함된 첫 번째 SELECT 문의 선택된 열을 반환합니다.

    더 보기

    [`Select.selected_columns`](#sqlalchemy.sql.expression.Select.selected_columns "sqlalchemy.sql.expression.Select.selected_columns")

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)self_group(*against: OperatorType | None = None*) → GroupedElement**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.CompoundSelect.self_group "sqlalchemy.sql.expression.CompoundSelect.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.CompoundSelect.self_group "sqlalchemy.sql.expression.CompoundSelect.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)set_label_style(*style: [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")*) → Self**
    지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다.

    사용할 수 있는 “레이블 스타일”은 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY"), [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL"), [`SelectLabelStyle.LABEL_STYLE_NONE`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")의 세 가지입니다. 기본 스타일은 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")입니다.

    최신 SQLAlchemy에서는 [`ColumnElement.label()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드를 활용하여 표현식별 레이블을 더 효과적으로 사용할 수 있으므로 일반적으로 레이블 지정 스타일을 변경할 필요가 없습니다. 이전 버전에서는 `LABEL_STYLE_TABLENAME_PLUS_COL`을 사용하여 서로 다른 테이블, 별칭 또는 서브쿼리의 같은 이름을 가진 열을 구별했습니다. 더 새로운 `LABEL_STYLE_DISAMBIGUATE_ONLY`는 이제 기존 이름과 충돌하는 이름에만 레이블을 적용하므로 이 레이블 지정의 영향이 최소화됩니다.

    이렇게 구별하는 근거는 주로 서브쿼리가 생성될 때 주어진 [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션에서 모든 열 표현식을 사용할 수 있게 하기 위한 것입니다.

    버전 1.4에 추가: - the
    [`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") method replaces the
    previous combination of `.apply_labels()`, `.with_labels()` and
    `use_labels=True` methods and/or parameters.

    더 보기

    [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")

    [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL")

    [`SelectLabelStyle.LABEL_STYLE_NONE`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")

    [`SelectLabelStyle.LABEL_STYLE_DEFAULT`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)slice(*start: int*, *stop: int*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드

    슬라이스를 기반으로 이 문에 LIMIT / OFFSET을 적용합니다.

    시작 및 중지 인덱스는 Python 내장 `range()` 함수의 인수처럼 동작합니다. 이 메서드는 쿼리의 슬라이스를 얻기 위해 `LIMIT`/`OFFSET`을 사용하는 방법의 대안을 제공합니다.

    예를 들어,

    ```python
    stmt = select(User).order_by(User.id).slice(1, 3)
    ```

    다음과 같이 렌더링됩니다

    ```sql
    SELECT users.id AS users_id,
           users.name AS users_name
    FROM users ORDER BY users.id
    LIMIT ? OFFSET ?
    (2, 1)
    ```

    참고

    [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드는 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")로 적용된 모든 절을 교체합니다.

    버전 1.4에 추가: ORM에서 일반화한 [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드를 추가했습니다.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)subquery(*name: str | None = None*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드

    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다.

    SQL 관점에서 서브쿼리는 다른 SELECT 문의 FROM 절에 놓을 수 있는, 괄호로 묶이고 이름이 지정된 구성 요소입니다.

    다음과 같은 SELECT 문이 주어지면:

    ```python
    stmt = select(table.c.id, table.c.name)
    ```

    위 문은 다음과 같은 모습일 수 있습니다.

    ```sql
    SELECT table.id, table.name FROM table
    ```

    서브쿼리 형식 자체는 똑같이 렌더링되지만, 다른 SELECT 문의 FROM 절에 포함되면 이름이 있는 하위 요소가 됩니다:

    ```python
    subq = stmt.subquery()
    new_stmt = select(subq)
    ```

    위 코드는 다음과 같이 렌더링됩니다.

    ```sql
    SELECT anon_1.id, anon_1.name
    FROM (SELECT table.id, table.name FROM table) AS anon_1
    ```

    역사적으로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")는 FROM 객체에서 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 호출하는 것과 동등합니다. 그러나 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체는 직접적인 FROM 객체가 아니므로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드가 더 명확한 의미 체계를 제공합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.CompoundSelect.`](#sqlalchemy.sql.expression.CompoundSelect)with_for_update(*, *nowait: bool = False*, *read: bool = False*, *of: _ForUpdateOfArgument | None = None*, *skip_locked: bool = False*, *key_share: bool = False*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.with_for_update()`](#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update") 메서드

    이 [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")에 `FOR UPDATE` 절을 지정합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table).with_for_update(nowait=True)
    ```

    PostgreSQL이나 Oracle Database와 같은 데이터베이스에서 위 코드는 다음과 같은 문을 렌더링합니다.

    ```sql
    SELECT table.a, table.b FROM table FOR UPDATE NOWAIT
    ```

    다른 백엔드에서는 `nowait` 옵션이 무시되고 대신 다음을 생성합니다.

    ```sql
    SELECT table.a, table.b FROM table FOR UPDATE
    ```

    인수 없이 호출하면 문은 접미사 `FOR UPDATE`와 함께 렌더링됩니다. 그런 다음 일반적인 데이터베이스별 변형을 허용하는 추가 인수를 제공할 수 있습니다.

    **매개변수:**
      - **nowait** – 불리언입니다. Oracle Database 및 PostgreSQL 방언에서 `FOR UPDATE NOWAIT`를 렌더링합니다.
      - **read** – 불리언입니다. MySQL에서는 `LOCK IN SHARE MODE`를, PostgreSQL에서는 `FOR SHARE`를 렌더링합니다. PostgreSQL에서 `nowait`와 결합하면 `FOR SHARE NOWAIT`를 렌더링합니다.
      - **of** – `FOR UPDATE OF` 절로 렌더링될 SQL 표현식 또는 SQL 표현식 요소의 리스트입니다(일반적으로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 또는 호환되는 표현식이며, 일부 백엔드에서는 테이블 표현식일 수도 있습니다). PostgreSQL, Oracle Database, 일부 MySQL 버전 및 기타 백엔드에서 지원될 수 있습니다. 백엔드에 따라 테이블 또는 열로 렌더링될 수 있습니다.
      - **skip_locked** – 불리언입니다. Oracle Database 및 PostgreSQL 방언에서 `FOR UPDATE SKIP LOCKED`를 렌더링하거나, `read=True`도 지정된 경우 `FOR SHARE SKIP LOCKED`를 렌더링합니다.
      - **key_share** – 불리언입니다. PostgreSQL 방언에서 `FOR NO KEY UPDATE`를 렌더링하거나, `read=True`와 결합하면 `FOR KEY SHARE`를 렌더링합니다.

***class* sqlalchemy.sql.expression.CTE**
  *상속 원본*: `sqlalchemy.sql.roles.DMLTableRole`, `sqlalchemy.sql.roles.IsCTERole`, `sqlalchemy.sql.expression.Generative`, [`sqlalchemy.sql.expression.HasPrefixes`](#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes"), [`sqlalchemy.sql.expression.HasSuffixes`](#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes"), [`sqlalchemy.sql.expression.AliasedReturnsRows`](#sqlalchemy.sql.expression.AliasedReturnsRows "sqlalchemy.sql.expression.AliasedReturnsRows")

  공통 테이블 표현식을 나타냅니다.

  [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체는 모든 SELECT 문에서 [`SelectBase.cte()`](#sqlalchemy.sql.expression.SelectBase.cte "sqlalchemy.sql.expression.SelectBase.cte") 메서드를 사용하여 얻습니다. 덜 흔하게 사용되는 구문으로 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")와 같은 [DML](../glossary.md#term-DML) 구성 요소에 있는 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드를 사용할 수도 있습니다. CTE 사용에 관한 자세한 내용은 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드를 참고하세요.

  더 보기

  [서브쿼리와 CTE](../tutorial/data_select.md#tutorial-subqueries-ctes) - 2.0 튜토리얼

  [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") - 호출 스타일의 예제

  | Member Name | 설명 |
  | --- | --- |
  | [alias](#sqlalchemy.sql.expression.CTE.alias)() | 이 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")의 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 반환합니다. |
  | [union](#sqlalchemy.sql.expression.CTE.union)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 원래 CTE의 SQL `UNION`으로 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 반환합니다. |
  | [union_all](#sqlalchemy.sql.expression.CTE.union_all)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 원래 CTE의 SQL `UNION ALL`로 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.CTE.`](#sqlalchemy.sql.expression.CTE)alias(*name: str | None = None*, *flat: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")[_KeyColCC_co]**
    이 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")의 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 반환합니다.

    이 메서드는 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 CTE 전용으로 특수화한 것입니다.

    더 보기

    [별칭 사용하기](../tutorial/data_select.md#tutorial-using-aliases)

    [`alias()`](#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias")

  ***method* [`sqlalchemy.sql.expression.CTE.`](#sqlalchemy.sql.expression.CTE)union(other: _SelectStatementForCompoundArgument[Any]*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")[_KeyColCC_co]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 원래 CTE의 SQL `UNION`으로 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 반환합니다.

    **매개변수:**
      ***other** –

      UNION을 생성할 하나 이상의 요소입니다.

      버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.

    더 보기

    [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") - 호출 스타일의 예제

  ***method* [`sqlalchemy.sql.expression.CTE.`](#sqlalchemy.sql.expression.CTE)union_all(other: _SelectStatementForCompoundArgument[Any]*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")[_KeyColCC_co]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 원래 CTE의 SQL `UNION ALL`로 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 반환합니다.

    **매개변수:**
      ***other** –

      UNION을 생성할 하나 이상의 요소입니다.

      버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.

    더 보기

    [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") - 호출 스타일의 예제

***class* sqlalchemy.sql.expression.Executable**
  *상속 원본*: `sqlalchemy.sql.roles.StatementRole`

  [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 실행을 지원하는 것으로 표시합니다.

  [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")은 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete"), [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 포함한 모든 “문” 타입 객체의 상위 클래스입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [execution_options](#sqlalchemy.sql.expression.Executable.execution_options)() | 실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다. |
  | [get_execution_options](#sqlalchemy.sql.expression.Executable.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [options](#sqlalchemy.sql.expression.Executable.options)() | 이 문에 옵션을 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.Executable.`](#sqlalchemy.sql.expression.Executable)execution_options(*kw: Any*) → Self**
    실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다.

    실행 옵션은 [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 같은 메서드, 그리고 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 및 [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")와 같이 옵션 딕셔너리를 받는 매개변수를 사용하여 문별, 연결별 또는 실행별을 포함한 여러 범위에서 설정할 수 있습니다.

    ORM 로더 옵션과 같은 다른 종류의 옵션과 대비되는 실행 옵션의 주된 특징은 **실행 옵션이 쿼리의 컴파일된 SQL에 절대 영향을 주지 않으며, SQL 문 자체가 호출되는 방식이나 결과를 가져오는 방식에만 영향을 준다**는 것입니다. 즉 실행 옵션은 SQL 컴파일이 수용하는 것의 일부가 아니며, 문의 캐시된 상태의 일부로 간주되지도 않습니다.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용되는 메서드와 마찬가지로 [생성적](../glossary.md#term-generative)입니다. 즉 메서드가 호출되면 객체의 복사본이 반환되며, 주어진 매개변수는 그 새 복사본에 적용되고 원본은 변경되지 않은 상태로 남습니다:

    ```python
    statement = select(table.c.x, table.c.y)
    new_statement = statement.execution_options(my_option=True)
    ```

    이 동작의 예외는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체이며, [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 명시적으로 생성적이지 **않습니다**.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 및 기타 관련 메서드와 매개변수 딕셔너리에 전달할 수 있는 옵션의 종류에는 SQLAlchemy Core 또는 ORM이 명시적으로 사용하는 매개변수뿐만 아니라 SQLAlchemy가 정의하지 않은 임의의 키워드 인수도 포함됩니다. 이는 메서드 및/또는 매개변수 딕셔너리를 사용자 정의 코드와 상호작용하는 사용자 정의 매개변수에 사용할 수 있다는 의미입니다. 사용자 정의 코드는 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 및 [`Connection.get_execution_options()`](connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")와 같은 메서드를 사용하거나, 선택된 이벤트 훅 안에서 [`ConnectionEvents.before_execute.execution_options`](events.md#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute") 또는 [`ORMExecuteState.execution_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")와 같은 전용 `execution_options` 이벤트 매개변수를 사용하여 매개변수에 접근할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import event

    @event.listens_for(some_engine, "before_execute")
    def _process_opt(conn, statement, multiparams, params, execution_options):
        "run a SQL function before invoking a statement"

        if execution_options.get("do_special_thing", False):
            conn.exec_driver_sql("run_special_function()")
    ```

    SQLAlchemy가 명시적으로 인식하는 옵션의 범위에서, 대부분은 특정 클래스의 객체에만 적용되고 다른 객체에는 적용되지 않습니다. 가장 흔한 실행 옵션은 다음과 같습니다.

    - [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - 연결 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 통한 연결의 클래스에 대한 격리 수준을 설정합니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")만 받습니다.
    - [`Connection.execution_options.stream_results`](connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") - 서버 측 커서를 사용하여 결과를 가져와야 함을 나타냅니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 매개변수, 추가로 SQL 문 객체의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.
    - [`Connection.execution_options.compiled_cache`](connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드의 [SQL 컴파일 캐시](connections.md#sql-caching) 역할을 할 딕셔너리를 나타냅니다. 문의 캐싱을 비활성화하려면 `None`으로 전달할 수 있습니다. 문 객체 안에 컴파일 캐시를 함께 전달하는 것은 바람직하지 않으므로 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")는 이 옵션을 받지 않습니다.
    - [`Connection.execution_options.schema_translate_map`](connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") - [스키마 변환 맵](connections.md#schema-translating) 기능이 사용하는 스키마 이름의 매핑입니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.

    더 보기

    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute")

    [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

  ***method* [`sqlalchemy.sql.expression.Executable.`](#sqlalchemy.sql.expression.Executable)get_execution_options() → _ExecuteOptions**
    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

  ***method* [`sqlalchemy.sql.expression.Executable.`](#sqlalchemy.sql.expression.Executable)options(options: ExecutableOption*) → Self**
    이 문에 옵션을 적용합니다.

    일반적인 의미에서 옵션은 일반 SQL 컴파일러 체인 밖에서 문을 사용하는 시스템이 해석할 수 있는 모든 종류의 Python 객체입니다. 구체적으로 이러한 옵션은 ORM 쿼리에 “즉시 로드” 및 기타 로딩 동작을 적용하는 ORM 수준 옵션입니다.

    특정 종류의 문에 대한 특정 종류의 옵션에 관한 배경 설명은 해당 옵션 객체의 문서를 참고하세요.

    버전 1.4에서 변경: - added [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") to
    Core statement objects towards the goal of allowing unified
    Core / ORM querying capabilities.

    더 보기

    [열 로딩 옵션](../orm/queryguide/columns.md#loading-columns) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

    [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

***class* sqlalchemy.sql.expression.ExecutableStatement**
  *상속 원본*: [`sqlalchemy.sql.expression.Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")

  전체를 복제하는 순회를 피하는 경량 버전의 `params`를 구현하는 Executable 서브클래스입니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [params](#sqlalchemy.sql.expression.ExecutableStatement.params)() | 제공된 bindparam 값을 가진 복사본을 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.ExecutableStatement.`](#sqlalchemy.sql.expression.ExecutableStatement)params(*_ExecutableStatement__optionaldict: _CoreSingleExecuteParams | None = None*, */*, *kwargs: Any*) → Self**
    제공된 bindparam 값을 가진 복사본을 반환합니다.

    bindparam 값이 주어진 딕셔너리로 설정된 이 Executable의 복사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo': None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo': 7}
    ```

***class* sqlalchemy.sql.expression.Exists**
  *상속 원본*: [`sqlalchemy.sql.expression.UnaryExpression`](sqlelement.md#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")

  `EXISTS` 절을 나타냅니다.

  사용법에 관한 설명은 [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")를 참고하세요.

  `EXISTS` 절은 [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists")를 호출하여 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 인스턴스에서 생성할 수도 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [correlate](#sqlalchemy.sql.expression.Exists.correlate)() | 이 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")가 나타내는 서브쿼리에 상관을 적용합니다. |
  | [correlate_except](#sqlalchemy.sql.expression.Exists.correlate_except)() | 이 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")가 나타내는 서브쿼리에 상관을 적용합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.Exists.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [select](#sqlalchemy.sql.expression.Exists.select)() | 이 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")의 SELECT를 반환합니다. |
  | [select_from](#sqlalchemy.sql.expression.Exists.select_from)() | 포함된 select 문의 [`Select.select_from()`](#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드에 주어진 표현식을 적용한 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 반환합니다. |
  | [where](#sqlalchemy.sql.expression.Exists.where)() | 주어진 표현식이 WHERE 절에 추가된 새 [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists") 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다. |
  | [with_hint](#sqlalchemy.sql.expression.Exists.with_hint)() | 포함된 select 문의 [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 메서드에 주어진 인수를 적용한 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 반환합니다. |
  | [with_statement_hint](#sqlalchemy.sql.expression.Exists.with_statement_hint)() | 포함된 select 문의 [`Select.with_statement_hint()`](#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint") 메서드에 주어진 인수를 적용한 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)correlate(fromclauses: Literal[None, False] | _FromClauseArgument*) → Self**
    이 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")가 나타내는 서브쿼리에 상관을 적용합니다.

    더 보기

    [`ScalarSelect.correlate()`](#sqlalchemy.sql.expression.ScalarSelect.correlate "sqlalchemy.sql.expression.ScalarSelect.correlate")

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)correlate_except(fromclauses: Literal[None, False] | _FromClauseArgument*) → Self**
    이 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")가 나타내는 서브쿼리에 상관을 적용합니다.

    더 보기

    [`ScalarSelect.correlate_except()`](#sqlalchemy.sql.expression.ScalarSelect.correlate_except "sqlalchemy.sql.expression.ScalarSelect.correlate_except")

  ***attribute* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)select() → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    이 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")의 SELECT를 반환합니다.

    e.g.:

    ```python
    stmt = exists(some_table.c.id).where(some_table.c.id == 5).select()
    ```

    이는 다음과 비슷한 문을 생성합니다.

    ```sql
    SELECT EXISTS (SELECT id FROM some_table WHERE some_table = :param) AS anon_1
    ```

    더 보기

    [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") - 임의의 열 목록을 허용하는 범용 메서드.

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)select_from(froms: _FromClauseArgument*) → Self**
    포함된 select 문의 [`Select.select_from()`](#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드에 주어진 표현식을 적용한 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 반환합니다.

    참고

    일반적으로 원하는 WHERE 절을 포함하여 먼저 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문을 만든 다음, [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드를 사용하여 한 번에 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 객체를 생성하는 것이 좋습니다.

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)where(clause: _ColumnExpressionArgument[bool]*) → Self**
    주어진 표현식이 WHERE 절에 추가된 새 [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists") 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다.

    참고

    일반적으로 원하는 WHERE 절을 포함하여 먼저 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문을 만든 다음, [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드를 사용하여 한 번에 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 객체를 생성하는 것이 좋습니다.

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)with_hint(*selectable: _FromClauseArgument*, *text: str*, *dialect_name: str = '*'*) → Self**
    포함된 select 문의 [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 메서드에 주어진 인수를 적용한 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 반환합니다.

    따라서 힌트는 EXISTS 표현식이 둘러싼 SELECT에 대해 렌더링됩니다. 여기에는 [`PropComparator.any()`](../orm/internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any") 및 [`PropComparator.has()`](../orm/internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has")와 같은 ORM 구성 요소가 생성한 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 객체도 포함됩니다:

    ```python
    stmt = select(User).where(
        User.addresses.any().with_hint(
            Address.__table__, "WITH (NOLOCK)", "mssql"
        )
    )
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    SELECT users.id, users.name
    FROM users
    WHERE EXISTS (SELECT 1
    FROM addresses WITH (NOLOCK)
    WHERE users.id = addresses.user_id)
    ```

    버전 2.1에 추가.

    더 보기

    [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")

    [`Exists.with_statement_hint()`](#sqlalchemy.sql.expression.Exists.with_statement_hint "sqlalchemy.sql.expression.Exists.with_statement_hint")

  ***method* [`sqlalchemy.sql.expression.Exists.`](#sqlalchemy.sql.expression.Exists)with_statement_hint(*text: str*, *dialect_name: str = '*'*) → Self**
    포함된 select 문의 [`Select.with_statement_hint()`](#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint") 메서드에 주어진 인수를 적용한 새 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소를 반환합니다.

    따라서 힌트는 이를 둘러싸는 문의 끝이 아니라 EXISTS 표현식이 둘러싼 SELECT의 끝부분에 렌더링됩니다. [`Exists.with_hint()`](#sqlalchemy.sql.expression.Exists.with_hint "sqlalchemy.sql.expression.Exists.with_hint")와 마찬가지로, 여기에는 [`PropComparator.any()`](../orm/internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any") 및 [`PropComparator.has()`](../orm/internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has")와 같은 ORM 구성 요소가 생성한 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 객체도 포함됩니다:

    ```python
    has_address = User.addresses.any().with_statement_hint(
        "WITH (NOLOCK)", "mssql"
    )
    stmt = select(User).where(has_address)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    SELECT users.id, users.name
    FROM users
    WHERE EXISTS (SELECT 1
    FROM addresses
    WHERE users.id = addresses.user_id WITH (NOLOCK))
    ```

    버전 2.1에 추가.

    더 보기

    [`Select.with_statement_hint()`](#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")

    [`Exists.with_hint()`](#sqlalchemy.sql.expression.Exists.with_hint "sqlalchemy.sql.expression.Exists.with_hint")

***class* sqlalchemy.sql.expression.FromClause**
  *상속 원본*: `sqlalchemy.sql.roles.AnonymizedFromClauseRole`, `typing.Generic`, [`sqlalchemy.sql.expression.Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")

  `SELECT` 문의 `FROM` 절 안에서 사용할 수 있는 요소를 나타냅니다.

  [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 가장 흔한 형태는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소입니다. 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체에 공통된 주요 기능은 다음과 같습니다.

  - [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 컬렉션에 대한 이름별 접근을 제공하는 [`c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션.
  - `primary_key` 플래그를 나타내는 모든 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 컬렉션인 [`primary_key`](#sqlalchemy.sql.expression.FromClause.primary_key "sqlalchemy.sql.expression.FromClause.primary_key") 어트리뷰트.
  - [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias"), [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join"), [`FromClause.select()`](#sqlalchemy.sql.expression.FromClause.select "sqlalchemy.sql.expression.FromClause.select")를 포함하여 “from” 절의 다양한 파생을 생성하는 메서드.

  | Member Name | 설명 |
  | --- | --- |
  | [alias](#sqlalchemy.sql.expression.FromClause.alias)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 별칭을 반환합니다. |
  | [c](#sqlalchemy.sql.expression.FromClause.c) | [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns")의 동의어입니다 |
  | [columns](#sqlalchemy.sql.expression.FromClause.columns) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 유지하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 이름 기반 컬렉션입니다. |
  | [description](#sqlalchemy.sql.expression.FromClause.description) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 간단한 설명입니다. |
  | [entity_namespace](#sqlalchemy.sql.expression.FromClause.entity_namespace) | SQL 표현식에서 이름 기반 접근에 사용하는 네임스페이스를 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.FromClause.exported_columns) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [foreign_keys](#sqlalchemy.sql.expression.FromClause.foreign_keys) | 이 FromClause가 참조하는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션을 반환합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.FromClause.is_derived_from)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다. |
  | [join](#sqlalchemy.sql.expression.FromClause.join)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다. |
  | [outerjoin](#sqlalchemy.sql.expression.FromClause.outerjoin)() | “isouter” 플래그를 True로 설정하여 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다. |
  | [primary_key](#sqlalchemy.sql.expression.FromClause.primary_key) | 이 `_selectable.FromClause`의 기본 키를 구성하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션을 반환합니다. |
  | [schema](#sqlalchemy.sql.expression.FromClause.schema) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 ‘schema’ 어트리뷰트를 정의합니다. |
  | [select](#sqlalchemy.sql.expression.FromClause.select)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 SELECT를 반환합니다. |
  | [tablesample](#sqlalchemy.sql.expression.FromClause.tablesample)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 TABLESAMPLE 별칭을 반환합니다. |
  | [with_cols](#sqlalchemy.sql.expression.FromClause.with_cols)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 특정 [`TypedColumns`](metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대한 제네릭으로 캐스팅합니다. |

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)alias(*name: str | None = None*, *flat: bool = False*) → NamedFromClause[_KeyColCC_co]**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 별칭을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    a2 = some_table.alias("a2")
    ```

    위 코드는 모든 SELECT 문에서 FROM 절로 사용할 수 있는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체를 만듭니다.

    더 보기

    [별칭 사용하기](../tutorial/data_select.md#tutorial-using-aliases)

    [`alias()`](#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias")

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)c**
    [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns")의 동의어입니다

    **반환:**
      a [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)columns**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 유지하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 이름 기반 컬렉션입니다.

    [`columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns"), 즉 [`c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션은 테이블에 바인딩된 열이나 다른 선택 가능 객체에 바인딩된 열을 사용하여 SQL 표현식을 생성하는 관문입니다:

    ```python
    select(mytable).where(mytable.c.somecolumn == 5)
    ```

    **반환:**
      [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 객체입니다.

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)description**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 간단한 설명입니다.

    주로 오류 메시지 형식 지정에 사용됩니다.

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)entity_namespace**
    SQL 표현식에서 이름 기반 접근에 사용하는 네임스페이스를 반환합니다.

    이는 다음과 같은 “filter_by()” 형태의 표현식을 해석하는 데 사용하는 네임스페이스입니다:

    ```python
    stmt.filter_by(address="some address")
    ```

    기본값은 `.c` 컬렉션이지만, 내부적으로 “entity_namespace” 어노테이션을 사용하여 재정의함으로써 다른 결과를 제공할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)exported_columns**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 “내보낸” 열은 [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 같은 뜻입니다.

    버전 1.4에 추가.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns")

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)foreign_keys**
    이 FromClause가 참조하는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션을 반환합니다.

    각 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 전체 범위의 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 구성원입니다.

    더 보기

    [`Table.foreign_key_constraints`](metadata.md#sqlalchemy.schema.Table.foreign_key_constraints "sqlalchemy.schema.Table.foreign_key_constraints")

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)join(*right: _FromClauseArgument*, *onclause: _ColumnExpressionArgument[bool] | None = None*, *isouter: bool = False*, *full: bool = False*) → [Join](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import join

    j = user_table.join(
        address_table, user_table.c.id == address_table.c.user_id
    )
    stmt = select(user_table).select_from(j)
    ```

    다음과 같은 SQL을 내보냅니다.

    ```sql
    SELECT user.id, user.name FROM user
    JOIN address ON user.id = address.user_id
    ```

    **매개변수:**
      - **right** – 조인의 오른쪽입니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
      - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
      - **isouter** – True이면 JOIN 대신 LEFT OUTER JOIN을 렌더링합니다.
      - **full** – True이면 LEFT OUTER JOIN 대신 FULL OUTER JOIN을 렌더링합니다. [`FromClause.join.isouter`](#sqlalchemy.sql.expression.FromClause.join.params.isouter "sqlalchemy.sql.expression.FromClause.join")를 내포합니다.

    더 보기

    [`join()`](#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") - 독립 함수

    [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") - 만들어지는 객체의 타입

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)outerjoin(*right: _FromClauseArgument*, *onclause: _ColumnExpressionArgument[bool] | None = None*, *full: bool = False*) → [Join](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
    “isouter” 플래그를 True로 설정하여 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import outerjoin

    j = user_table.outerjoin(
        address_table, user_table.c.id == address_table.c.user_id
    )
    ```

    위의 내용은 다음과 동등합니다:

    ```python
    j = user_table.join(
        address_table, user_table.c.id == address_table.c.user_id, isouter=True
    )
    ```

    **매개변수:**
      - **right** – 조인의 오른쪽입니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
      - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
      - **full** – True이면 LEFT OUTER JOIN 대신 FULL OUTER JOIN을 렌더링합니다.

    더 보기

    [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")

    [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)primary_key**
    이 `_selectable.FromClause`의 기본 키를 구성하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션을 반환합니다.

    [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 경우 이 컬렉션은 [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")로 표현되며, 이 제약 조건 자체가 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션입니다.

  ***attribute* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)schema*: str | None* *= None***
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 ‘schema’ 어트리뷰트를 정의합니다.

    이는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 제외한 대부분의 객체에서 보통 `None`이며, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서는 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수의 값을 사용합니다.

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)select() → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 SELECT를 반환합니다.

    e.g.:

    ```python
    stmt = some_table.select().where(some_table.c.id == 5)
    ```

    더 보기

    [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") - 임의의 열 목록을 허용하는 범용 메서드.

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)tablesample(*sampling: float | [Function](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")[Any]*, *name: str | None = None*, *seed: roles.ExpressionElementRole[Any] | None = None*) → [TableSample](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample")**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 TABLESAMPLE 별칭을 반환합니다.

    반환 값은 최상위 [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") 함수도 제공하는 [`TableSample`](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample") 구성 요소입니다.

    더 보기

    [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") - 사용 지침과 매개변수

  ***method* [`sqlalchemy.sql.expression.FromClause.`](#sqlalchemy.sql.expression.FromClause)with_cols(*type_: Type[_TC_co]*) → [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")[_TC_co]**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 특정 [`TypedColumns`](metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대한 제네릭으로 캐스팅합니다.

    런타임에는 아무런 유효성 검사도 수행하지 않고 self를 그대로 반환합니다.

***class* sqlalchemy.sql.expression.GenerativeSelect**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, [`sqlalchemy.sql.expression.SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase"), `sqlalchemy.sql.expression.Generative`

  추가 요소를 더할 수 있는 SELECT 문의 기본 클래스입니다.

  이는 ORDER BY, GROUP BY와 같은 요소를 추가하고 열 렌더링을 제어할 수 있는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 및 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")의 기반 역할을 합니다. [`TextualSelect`](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")와 비교해 보세요. 이 역시 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브클래스이고 SELECT 구성 요소이지만, 이 수준에서 변경할 수 없고 서브쿼리로 래핑할 수만 있는 고정된 텍스트 문자열을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [fetch](#sqlalchemy.sql.expression.GenerativeSelect.fetch)() | 주어진 FETCH FIRST 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [get_label_style](#sqlalchemy.sql.expression.GenerativeSelect.get_label_style)() | 현재 레이블 스타일을 조회합니다. |
  | [group_by](#sqlalchemy.sql.expression.GenerativeSelect.group_by)() | 주어진 GROUP BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다. |
  | [limit](#sqlalchemy.sql.expression.GenerativeSelect.limit)() | 주어진 LIMIT 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [offset](#sqlalchemy.sql.expression.GenerativeSelect.offset)() | 주어진 OFFSET 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [order_by](#sqlalchemy.sql.expression.GenerativeSelect.order_by)() | 주어진 ORDER BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다. |
  | [set_label_style](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style)() | 지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다. |
  | [slice](#sqlalchemy.sql.expression.GenerativeSelect.slice)() | 슬라이스를 기반으로 이 문에 LIMIT / OFFSET을 적용합니다. |
  | [with_for_update](#sqlalchemy.sql.expression.GenerativeSelect.with_for_update)() | 이 [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")에 `FOR UPDATE` 절을 지정합니다. |

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)fetch(*count: _LimitOffsetType*, *with_ties: bool = False*, *percent: bool = False*, *dialect_kw: Any*) → Self**
    주어진 FETCH FIRST 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `FETCH {FIRST | NEXT} [ count ] {ROW | ROWS} {ONLY | WITH TIES}` 표현식으로 렌더링되는 숫자 값입니다. 이 기능은 현재 Oracle Database, PostgreSQL, MSSQL에 구현되어 있습니다.

    오프셋을 지정하려면 [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")을 사용하세요.

    참고

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch") 메서드는 [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")로 적용된 모든 절을 교체합니다.

    버전 1.4에 추가.

    **매개변수:**
      - **count** – 정수 COUNT 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. `percent=True`이면 절댓값이 아니라 반환할 행의 백분율을 나타냅니다. 재설정하려면 `None`을 전달하세요.
      - **with_ties** – `True`이면 WITH TIES 옵션을 사용하여 `ORDER BY` 절에 따라 결과 집합의 마지막 자리에서 동률인 추가 행을 모두 반환합니다. 이 경우 `ORDER BY`가 필수일 수 있습니다. 기본값은 `False`입니다
      - **percent** – `True`이면 `count`는 반환할 선택된 전체 행 수의 백분율을 나타냅니다. 기본값은 `False`입니다
      - ****dialect_kw** –

        방언이 추가 방언별 키워드 인수를 받을 수 있습니다.

        버전 2.0.41에 추가.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)get_label_style() → [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")**
    현재 레이블 스타일을 조회합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)group_by(*_GenerativeSelect__first: Literal[None, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any]*) → Self**
    주어진 GROUP BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다.

    `None`을 전달하여 기존의 모든 GROUP BY 설정을 억제할 수 있습니다.

    e.g.:

    ```python
    stmt = select(table.c.name, func.max(table.c.stat)).group_by(table.c.name)
    ```

    **매개변수:**
      ***clauses** –

      GROUP BY 절을 생성하는 데 사용될 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소입니다.

      또는 개별 항목이 문의 열 절 다른 곳에 있는 레이블의 문자열 이름일 수도 있으며, 이는 컨텍스트에 따라 백엔드별 방식으로 일치시켜 렌더링됩니다. ORDER BY 및 GROUP BY 표현식의 문자열 레이블 일치에 관한 배경 설명은 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)을 참고하세요.

    더 보기

    [GROUP BY / HAVING을 사용하는 집계 함수](../tutorial/data_select.md#tutorial-group-by-w-aggregates) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)limit(*limit: _LimitOffsetType*) → Self**
    주어진 LIMIT 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `LIMIT` 표현식으로 렌더링되는 숫자 값입니다. `LIMIT`를 지원하지 않는 백엔드는 비슷한 기능을 제공하려고 합니다.

    참고

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit") 메서드는 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")로 적용된 모든 절을 교체합니다.

    **매개변수:**
      **limit** – 정수 LIMIT 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. 재설정하려면 `None`을 전달하세요.

    더 보기

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)offset(*offset: _LimitOffsetType*) → Self**
    주어진 OFFSET 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `OFFSET` 표현식으로 렌더링되는 숫자 값입니다. `OFFSET`을 지원하지 않는 백엔드는 비슷한 기능을 제공하려고 합니다.

    **매개변수:**
      **offset** – 정수 OFFSET 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. 재설정하려면 `None`을 전달하세요.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)order_by(*_GenerativeSelect__first: Literal[None, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] | roles.OrderByRole = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any] | roles.OrderByRole*) → Self**
    주어진 ORDER BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다.

    e.g.:

    ```python
    stmt = select(table).order_by(table.c.id, table.c.name)
    ```

    이 메서드를 여러 번 호출하는 것은 모든 절을 이어 붙여 한 번 호출하는 것과 동등합니다. `None`만 단독으로 전달하면 기존의 모든 ORDER BY 기준을 취소할 수 있습니다. 그런 다음 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")를 다시 호출하여 새 ORDER BY 기준을 추가할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    # will erase all ORDER BY and ORDER BY new_col alone
    stmt = stmt.order_by(None).order_by(new_col)
    ```

    **매개변수:**
      ***clauses** –

      ORDER BY 절을 생성하는 데 사용될 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소입니다.

      또는 개별 항목이 문의 열 절 다른 곳에 있는 레이블의 문자열 이름일 수도 있으며, 이는 컨텍스트에 따라 백엔드별 방식으로 일치시켜 렌더링됩니다. ORDER BY 및 GROUP BY 표현식의 문자열 레이블 일치에 관한 배경 설명은 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)을 참고하세요.

    더 보기

    [ORDER BY](../tutorial/data_select.md#tutorial-order-by) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)set_label_style(*style: [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")*) → Self**
    지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다.

    사용할 수 있는 “레이블 스타일”은 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY"), [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL"), [`SelectLabelStyle.LABEL_STYLE_NONE`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")의 세 가지입니다. 기본 스타일은 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")입니다.

    최신 SQLAlchemy에서는 [`ColumnElement.label()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드를 활용하여 표현식별 레이블을 더 효과적으로 사용할 수 있으므로 일반적으로 레이블 지정 스타일을 변경할 필요가 없습니다. 이전 버전에서는 `LABEL_STYLE_TABLENAME_PLUS_COL`을 사용하여 서로 다른 테이블, 별칭 또는 서브쿼리의 같은 이름을 가진 열을 구별했습니다. 더 새로운 `LABEL_STYLE_DISAMBIGUATE_ONLY`는 이제 기존 이름과 충돌하는 이름에만 레이블을 적용하므로 이 레이블 지정의 영향이 최소화됩니다.

    이렇게 구별하는 근거는 주로 서브쿼리가 생성될 때 주어진 [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션에서 모든 열 표현식을 사용할 수 있게 하기 위한 것입니다.

    버전 1.4에 추가: - the
    [`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") method replaces the
    previous combination of `.apply_labels()`, `.with_labels()` and
    `use_labels=True` methods and/or parameters.

    더 보기

    [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")

    [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL")

    [`SelectLabelStyle.LABEL_STYLE_NONE`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")

    [`SelectLabelStyle.LABEL_STYLE_DEFAULT`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT")

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)slice(*start: int*, *stop: int*) → Self**
    슬라이스를 기반으로 이 문에 LIMIT / OFFSET을 적용합니다.

    시작 및 중지 인덱스는 Python 내장 `range()` 함수의 인수처럼 동작합니다. 이 메서드는 쿼리의 슬라이스를 얻기 위해 `LIMIT`/`OFFSET`을 사용하는 방법의 대안을 제공합니다.

    예를 들어,

    ```python
    stmt = select(User).order_by(User.id).slice(1, 3)
    ```

    다음과 같이 렌더링됩니다

    ```sql
    SELECT users.id AS users_id,
           users.name AS users_name
    FROM users ORDER BY users.id
    LIMIT ? OFFSET ?
    (2, 1)
    ```

    참고

    [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드는 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")로 적용된 모든 절을 교체합니다.

    버전 1.4에 추가: ORM에서 일반화한 [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드를 추가했습니다.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

  ***method* [`sqlalchemy.sql.expression.GenerativeSelect.`](#sqlalchemy.sql.expression.GenerativeSelect)with_for_update(*, *nowait: bool = False*, *read: bool = False*, *of: _ForUpdateOfArgument | None = None*, *skip_locked: bool = False*, *key_share: bool = False*) → Self**
    이 [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")에 `FOR UPDATE` 절을 지정합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table).with_for_update(nowait=True)
    ```

    PostgreSQL이나 Oracle Database와 같은 데이터베이스에서 위 코드는 다음과 같은 문을 렌더링합니다.

    ```sql
    SELECT table.a, table.b FROM table FOR UPDATE NOWAIT
    ```

    다른 백엔드에서는 `nowait` 옵션이 무시되고 대신 다음을 생성합니다.

    ```sql
    SELECT table.a, table.b FROM table FOR UPDATE
    ```

    인수 없이 호출하면 문은 접미사 `FOR UPDATE`와 함께 렌더링됩니다. 그런 다음 일반적인 데이터베이스별 변형을 허용하는 추가 인수를 제공할 수 있습니다.

    **매개변수:**
      - **nowait** – 불리언입니다. Oracle Database 및 PostgreSQL 방언에서 `FOR UPDATE NOWAIT`를 렌더링합니다.
      - **read** – 불리언입니다. MySQL에서는 `LOCK IN SHARE MODE`를, PostgreSQL에서는 `FOR SHARE`를 렌더링합니다. PostgreSQL에서 `nowait`와 결합하면 `FOR SHARE NOWAIT`를 렌더링합니다.
      - **of** – `FOR UPDATE OF` 절로 렌더링될 SQL 표현식 또는 SQL 표현식 요소의 리스트입니다(일반적으로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 또는 호환되는 표현식이며, 일부 백엔드에서는 테이블 표현식일 수도 있습니다). PostgreSQL, Oracle Database, 일부 MySQL 버전 및 기타 백엔드에서 지원될 수 있습니다. 백엔드에 따라 테이블 또는 열로 렌더링될 수 있습니다.
      - **skip_locked** – 불리언입니다. Oracle Database 및 PostgreSQL 방언에서 `FOR UPDATE SKIP LOCKED`를 렌더링하거나, `read=True`도 지정된 경우 `FOR SHARE SKIP LOCKED`를 렌더링합니다.
      - **key_share** – 불리언입니다. PostgreSQL 방언에서 `FOR NO KEY UPDATE`를 렌더링하거나, `read=True`와 결합하면 `FOR KEY SHARE`를 렌더링합니다.

***class* sqlalchemy.sql.expression.HasCTE**
  *상속 원본*: `sqlalchemy.sql.roles.HasCTERole`, `sqlalchemy.sql.expression.SelectsRows`

  CTE 지원을 포함하도록 클래스를 선언하는 믹스인입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [add_cte](#sqlalchemy.sql.expression.HasCTE.add_cte)() | 이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다. |
  | [cte](#sqlalchemy.sql.expression.HasCTE.cte)() | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
  | [name_cte_columns](#sqlalchemy.sql.expression.HasCTE.name_cte_columns) | CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다. |

  ***method* [`sqlalchemy.sql.expression.HasCTE.`](#sqlalchemy.sql.expression.HasCTE)add_cte(ctes: [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")*, *nest_here: bool = False*) → Self**
    이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다.

    이 메서드는 주어진 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 부모 문과 연관시켜, 문이나 하위 select의 다른 곳에서 참조되지 않더라도 각각이 최종 문의 WITH 절에 무조건 렌더링되게 합니다.

    선택적 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 True로 설정하면, 이 문이 더 큰 문 안의 서브쿼리로 렌더링되더라도 주어진 각 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 최종 렌더링된 문의 맨 위로 이동하지 않고 이 문과 함께 직접 렌더링되는 WITH 절에 렌더링되는 효과가 있습니다.

    이 메서드에는 두 가지 일반적인 용도가 있습니다. 하나는 명시적으로 참조되지 않으면서 어떤 목적을 수행하는 CTE 문을 포함하는 것입니다. 예를 들어 INSERT 또는 UPDATE와 같은 DML 문을, 그 결과를 간접적으로 활용할 수 있는 주 문에 인라인 CTE로 포함하는 사용 사례가 있습니다. 다른 하나는 더 큰 문에 중첩될 수 있는 특정 문을 기준으로 직접 렌더링된 상태로 남아야 하는 특정 CTE 구성 요소의 정확한 배치를 제어하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import table, column, select

    t = table("t", column("c1"), column("c2"))

    ins = t.insert().values({"c1": "x", "c2": "y"}).cte()

    stmt = select(t).add_cte(ins)
    ```

    다음을 렌더링합니다.

    ```sql
    WITH anon_1 AS (
        INSERT INTO t (c1, c2) VALUES (:param_1, :param_2)
    )
    SELECT t.c1, t.c2
    FROM t
    ```

    위에서 “anon_1” CTE는 SELECT 문에서 참조되지 않지만 여전히 INSERT 문을 실행하는 작업을 수행합니다.

    비슷하게 DML 관련 컨텍스트에서 PostgreSQL [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 구성 요소를 사용하여 “upsert”를 생성합니다:

    ```python
    from sqlalchemy import table, column
    from sqlalchemy.dialects.postgresql import insert

    t = table("t", column("c1"), column("c2"))

    delete_statement_cte = t.delete().where(t.c.c1 < 1).cte("deletions")

    insert_stmt = insert(t).values({"c1": 1, "c2": 2})
    update_statement = insert_stmt.on_conflict_do_update(
        index_elements=[t.c.c1],
        set_={
            "c1": insert_stmt.excluded.c1,
            "c2": insert_stmt.excluded.c2,
        },
    ).add_cte(delete_statement_cte)

    print(update_statement)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    WITH deletions AS (
        DELETE FROM t WHERE t.c1 < %(c1_1)s
    )
    INSERT INTO t (c1, c2) VALUES (%(c1)s, %(c2)s)
    ON CONFLICT (c1) DO UPDATE SET c1 = excluded.c1, c2 = excluded.c2
    ```

    버전 1.4.21에 추가.

    **매개변수:**
      - ***ctes** –

        0개 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소입니다.

        버전 2.0에서 변경: 여러 CTE 인스턴스가 허용됩니다
      - **nest_here** –

        True이면 주어진 CTE는 이 [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")에 추가될 때 [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 플래그를 `True`로 지정한 것처럼 렌더링됩니다. 주어진 CTE가 외부를 둘러싸는 문에서도 참조되지 않는다고 가정하면, 이 플래그가 주어졌을 때 해당 CTE는 이 문의 수준에서 렌더링되어야 합니다.

        버전 2.0에 추가.

        더 보기

        [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")

  ***method* [`sqlalchemy.sql.expression.HasCTE.`](#sqlalchemy.sql.expression.HasCTE)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")**
    새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

    공통 테이블 표현식은 SELECT 문이 “WITH”라는 절을 사용하여 주 문과 함께 지정된 보조 문을 활용할 수 있게 하는 SQL 표준입니다. UNION에 관한 특별한 의미 체계를 사용하여, SELECT 문이 이전에 선택된 행 집합을 활용할 수 있는 “재귀” 쿼리를 허용할 수도 있습니다.

    일부 데이터베이스에서는 CTE를 DML 구성 요소인 UPDATE, INSERT, DELETE에도 적용할 수 있으며, RETURNING과 결합될 때 CTE 행의 원본으로도, CTE 행의 소비자로도 사용할 수 있습니다.

    SQLAlchemy는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 비슷하게 취급되는 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체를 감지하여, 문의 FROM 절과 문의 맨 위에 있는 WITH 절에 전달될 특별한 요소로 다룹니다.

    PostgreSQL “MATERIALIZED” 및 “NOT MATERIALIZED”와 같은 특별한 접두사는 `CTE.prefix_with()` 메서드를 사용하여 설정할 수 있습니다.

    **매개변수:**
      - **name** – 공통 테이블 표현식에 지정할 이름입니다. [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")와 마찬가지로 이름을 `None`으로 둘 수 있으며, 이 경우 쿼리 컴파일 시점에 익명 심볼이 사용됩니다.
      - **recursive** – `True`이면 `WITH RECURSIVE`를 렌더링합니다. 재귀 공통 테이블 표현식은 이미 선택된 행에서 행을 파생하기 위해 UNION ALL과 함께 사용하도록 만들어졌습니다.
      - **nesting** –

        `True`이면 CTE가 참조되는 문에 로컬로 CTE를 렌더링합니다. 더 복잡한 시나리오에서는 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 사용하는 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 특정 CTE의 정확한 배치를 더 세심하게 제어할 수도 있습니다.

        버전 1.4.24에 추가.

        더 보기

        [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")

    다음 예제에는 <https://www.postgresql.org/docs/current/static/queries-with.html>에 있는 PostgreSQL 문서의 예제 두 개와 추가 예제가 포함되어 있습니다.

    예제 1, 비재귀:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    orders = Table(
        "orders",
        metadata,
        Column("region", String),
        Column("amount", Integer),
        Column("product", String),
        Column("quantity", Integer),
    )

    regional_sales = (
        select(orders.c.region, func.sum(orders.c.amount).label("total_sales"))
        .group_by(orders.c.region)
        .cte("regional_sales")
    )

    top_regions = (
        select(regional_sales.c.region)
        .where(
            regional_sales.c.total_sales
            > select(func.sum(regional_sales.c.total_sales) / 10)
        )
        .cte("top_regions")
    )

    statement = (
        select(
            orders.c.region,
            orders.c.product,
            func.sum(orders.c.quantity).label("product_units"),
            func.sum(orders.c.amount).label("product_sales"),
        )
        .where(orders.c.region.in_(select(top_regions.c.region)))
        .group_by(orders.c.region, orders.c.product)
    )

    result = conn.execute(statement).fetchall()
    ```

    예제 2, WITH RECURSIVE:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    parts = Table(
        "parts",
        metadata,
        Column("part", String),
        Column("sub_part", String),
        Column("quantity", Integer),
    )

    included_parts = (
        select(parts.c.sub_part, parts.c.part, parts.c.quantity)
        .where(parts.c.part == "our part")
        .cte(recursive=True)
    )

    incl_alias = included_parts.alias()
    parts_alias = parts.alias()
    included_parts = included_parts.union_all(
        select(
            parts_alias.c.sub_part, parts_alias.c.part, parts_alias.c.quantity
        ).where(parts_alias.c.part == incl_alias.c.sub_part)
    )

    statement = select(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)

    result = conn.execute(statement).fetchall()
    ```

    예제 3, CTE와 함께 UPDATE 및 INSERT를 사용하는 upsert:

    ```python
    from datetime import date
    from sqlalchemy import (
        MetaData,
        Table,
        Column,
        Integer,
        Date,
        select,
        literal,
        and_,
        exists,
    )

    metadata = MetaData()

    visitors = Table(
        "visitors",
        metadata,
        Column("product_id", Integer, primary_key=True),
        Column("date", Date, primary_key=True),
        Column("count", Integer),
    )

    # add 5 visitors for the product_id == 1
    product_id = 1
    day = date.today()
    count = 5

    update_cte = (
        visitors.update()
        .where(
            and_(visitors.c.product_id == product_id, visitors.c.date == day)
        )
        .values(count=visitors.c.count + count)
        .returning(literal(1))
        .cte("update_cte")
    )

    upsert = visitors.insert().from_select(
        [visitors.c.product_id, visitors.c.date, visitors.c.count],
        select(literal(product_id), literal(day), literal(count)).where(
            ~exists(update_cte.select())
        ),
    )

    connection.execute(upsert)
    ```

    예제 4, 중첩 CTE(SQLAlchemy 1.4.24 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte(
        "value_a", nesting=True
    )

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = select(value_a_nested.c.n).cte("value_b")

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    위 쿼리는 두 번째 CTE를 첫 번째 CTE 안에 중첩하여 렌더링하며, 아래에 인라인 매개변수와 함께 표시했습니다.

    ```sql
    WITH
        value_a AS
            (SELECT 'root' AS n),
        value_b AS
            (WITH value_a AS
                (SELECT 'nesting' AS n)
            SELECT value_a.n AS n FROM value_a)
    SELECT value_a.n AS a, value_b.n AS b
    FROM value_a, value_b
    ```

    같은 CTE를 다음과 같이 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 설정할 수 있습니다(SQLAlchemy 2.0 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte("value_a")

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = (
        select(value_a_nested.c.n)
        .add_cte(value_a_nested, nest_here=True)
        .cte("value_b")
    )

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    예제 5, 비선형 CTE(SQLAlchemy 1.4.28 이상):

    ```python
    edge = Table(
        "edge",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("left", Integer),
        Column("right", Integer),
    )

    root_node = select(literal(1).label("node")).cte("nodes", recursive=True)

    left_edge = select(edge.c.left).join(
        root_node, edge.c.right == root_node.c.node
    )
    right_edge = select(edge.c.right).join(
        root_node, edge.c.left == root_node.c.node
    )

    subgraph_cte = root_node.union(left_edge, right_edge)

    subgraph = select(subgraph_cte)
    ```

    위 쿼리는 재귀 CTE 안에 2개의 UNION을 렌더링합니다.

    ```sql
    WITH RECURSIVE nodes(node) AS (
            SELECT 1 AS node
        UNION
            SELECT edge."left" AS "left"
            FROM edge JOIN nodes ON edge."right" = nodes.node
        UNION
            SELECT edge."right" AS "right"
            FROM edge JOIN nodes ON edge."left" = nodes.node
    )
    SELECT nodes.node FROM nodes
    ```

    더 보기

    [`Query.cte()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.cte "sqlalchemy.orm.Query.cte") - [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")의 ORM 버전.

  ***attribute* [`sqlalchemy.sql.expression.HasCTE.`](#sqlalchemy.sql.expression.HasCTE)name_cte_columns*: bool* *= False***
    CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다.

    버전 2.0.42에 추가.

***class* sqlalchemy.sql.expression.HasPrefixes**
  | Member Name | 설명 |
  | --- | --- |
  | [prefix_with](#sqlalchemy.sql.expression.HasPrefixes.prefix_with)() | 문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다. |

  ***method* [`sqlalchemy.sql.expression.HasPrefixes.`](#sqlalchemy.sql.expression.HasPrefixes)prefix_with(prefixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다.

    이는 MySQL이 제공하는 것과 같은 백엔드별 접두사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = table.insert().prefix_with("LOW_PRIORITY", dialect="mysql")

    # MySQL 5.7 optimizer hints
    stmt = select(table).prefix_with("/*+ BKA(t1) */", dialect="mysql")
    ```

    [`HasPrefixes.prefix_with()`](#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with")를 여러 번 호출하여 여러 접두사를 지정할 수 있습니다.

    **매개변수:**
      - ***prefixes** – INSERT, UPDATE, DELETE 키워드 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접두사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

***class* sqlalchemy.sql.expression.HasSuffixes**
  | Member Name | 설명 |
  | --- | --- |
  | [suffix_with](#sqlalchemy.sql.expression.HasSuffixes.suffix_with)() | 문 전체의 뒤에 하나 이상의 표현식을 추가합니다. |

  ***method* [`sqlalchemy.sql.expression.HasSuffixes.`](#sqlalchemy.sql.expression.HasSuffixes)suffix_with(suffixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    문 전체의 뒤에 하나 이상의 표현식을 추가합니다.

    이는 특정 구성 요소에서 백엔드별 접미사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = (
        select(col1, col2)
        .cte()
        .suffix_with(
            "cycle empno set y_cycle to 1 default 0", dialect="oracle"
        )
    )
    ```

    [`HasSuffixes.suffix_with()`](#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with")를 여러 번 호출하여 여러 접미사를 지정할 수 있습니다.

    **매개변수:**
      - ***suffixes** – 대상 절 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접미사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

***class* sqlalchemy.sql.expression.Join**
  *상속 원본*: `sqlalchemy.sql.roles.DMLTableRole`, [`sqlalchemy.sql.expression.FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")

  두 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소 사이의 `JOIN` 구성 요소를 나타냅니다.

  [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")의 공개 생성자 함수는 모듈 수준의 [`join()`](#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") 함수와 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")(예: [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"))의 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") 메서드입니다.

  더 보기

  [`join()`](#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join")

  [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.expression.Join.__init__)() | 새 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 생성합니다. |
  | [description](#sqlalchemy.sql.expression.Join.description) |  |
  | [is_derived_from](#sqlalchemy.sql.expression.Join.is_derived_from)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다. |
  | [select](#sqlalchemy.sql.expression.Join.select)() | 이 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")에서 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 생성합니다. |
  | [self_group](#sqlalchemy.sql.expression.Join.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.Join.`](#sqlalchemy.sql.expression.Join)__init__(*left: _FromClauseArgument*, *right: _FromClauseArgument*, *onclause: _OnClauseArgument | None = None*, *isouter: bool = False*, *full: bool = False*)**
    새 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 생성합니다.

    일반적인 진입점은 [`join()`](#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") 함수 또는 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") 메서드입니다.

  ***attribute* [`sqlalchemy.sql.expression.Join.`](#sqlalchemy.sql.expression.Join)description**

  ***method* [`sqlalchemy.sql.expression.Join.`](#sqlalchemy.sql.expression.Join)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.Join.`](#sqlalchemy.sql.expression.Join)select() → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    이 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")에서 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = table_a.join(table_b, table_a.c.id == table_b.c.a_id)

    stmt = stmt.select()
    ```

    위 코드는 다음과 비슷한 SQL 문자열을 생성합니다.

    ```sql
    SELECT table_a.id, table_a.col, table_b.id, table_b.a_id
    FROM table_a JOIN table_b ON table_a.id = table_b.a_id
    ```

  ***method* [`sqlalchemy.sql.expression.Join.`](#sqlalchemy.sql.expression.Join)self_group(*against: OperatorType | None = None*) → FromGrouping**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.Join.self_group "sqlalchemy.sql.expression.Join.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.Join.self_group "sqlalchemy.sql.expression.Join.self_group") 메서드는 단순히 self를 반환합니다.

***class* sqlalchemy.sql.expression.Lateral**
  *상속 원본*: `sqlalchemy.sql.expression.FromClauseAlias`, `sqlalchemy.sql.expression.LateralFromClause`

  LATERAL 서브쿼리를 나타냅니다.

  이 객체는 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 모듈 수준 함수와 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스에서 사용할 수 있는 `FromClause.lateral()` 메서드로 생성합니다.

  LATERAL은 SQL 표준의 일부이지만 현재는 비교적 최신 PostgreSQL 버전만 이 키워드를 지원합니다.

  더 보기

  [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.sql.expression.Lateral.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |

  ***attribute* [`sqlalchemy.sql.expression.Lateral.`](#sqlalchemy.sql.expression.Lateral)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

***class* sqlalchemy.sql.expression.ReturnsRows**
  *상속 원본*: `sqlalchemy.sql.roles.ReturnsRowsRole`, `sqlalchemy.sql.expression.DQLDMLClauseElement`

  행을 나타낼 수 있는 열의 개념을 어느 정도 갖는 Core 구성 요소의 가장 기본이 되는 클래스입니다.

  이 범주에서 주로 떠올리는 것은 SELECT 문과 TABLE이지만, INSERT, UPDATE, DELETE와 같은 DML도 RETURNING을 지정할 수 있으므로 CTE 및 기타 형식에 사용할 수 있으며, PostgreSQL에는 행을 반환하는 함수도 있습니다.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [compile](#sqlalchemy.sql.expression.ReturnsRows.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.ReturnsRows.exported_columns) | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [get_children](#sqlalchemy.sql.expression.ReturnsRows.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.ReturnsRows.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.ReturnsRows.is_derived_from)() | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.ReturnsRows.`](#sqlalchemy.sql.expression.ReturnsRows)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***attribute* [`sqlalchemy.sql.expression.ReturnsRows.`](#sqlalchemy.sql.expression.ReturnsRows)exported_columns**
    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    “내보낸” 열은 이 SQL 구성 요소가 렌더링하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식의 컬렉션을 나타냅니다. 주된 종류로는 테이블, 조인 또는 서브쿼리와 같은 FROM 절의 “FROM 절 열”, SELECT 문의 “열 절”에 있는 열인 “SELECT된 열”, 그리고 DML 문의 RETURNING 열이 있습니다.

    버전 1.4에 추가.

    더 보기

    [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns")

    [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns")

  ***method* [`sqlalchemy.sql.expression.ReturnsRows.`](#sqlalchemy.sql.expression.ReturnsRows)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.ReturnsRows.`](#sqlalchemy.sql.expression.ReturnsRows)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.ReturnsRows.`](#sqlalchemy.sql.expression.ReturnsRows)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

***class* sqlalchemy.sql.expression.ScalarSelect**
  *상속 원본*: `sqlalchemy.sql.roles.InElementRole`, `sqlalchemy.sql.expression.Generative`, `sqlalchemy.sql.expression.GroupedElement`, [`sqlalchemy.sql.expression.ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  스칼라 서브쿼리를 나타냅니다.

  [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")는 [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery") 메서드를 호출하여 생성합니다. 그러면 객체는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 계층 구조 안의 SQL 열 표현식으로 다른 SQL 표현식에 참여합니다.

  더 보기

  [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")

  [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  | Member Name | 설명 |
  | --- | --- |
  | [correlate](#sqlalchemy.sql.expression.ScalarSelect.correlate)() | 주어진 FROM 절을 이를 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 FROM 절에 상관시키는 새 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 반환합니다. |
  | [correlate_except](#sqlalchemy.sql.expression.ScalarSelect.correlate_except)() | 주어진 FROM 절을 자동 상관 과정에서 제외하는 새 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.ScalarSelect.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [self_group](#sqlalchemy.sql.expression.ScalarSelect.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [where](#sqlalchemy.sql.expression.ScalarSelect.where)() | 이 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")가 참조하는 SELECT 문에 WHERE 절을 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.ScalarSelect.`](#sqlalchemy.sql.expression.ScalarSelect)correlate(fromclauses: Literal[None, False] | _FromClauseArgument*) → Self**
    주어진 FROM 절을 이를 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 FROM 절에 상관시키는 새 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 반환합니다.

    이 메서드는 기반 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [`Select.correlate()`](#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate") 메서드를 그대로 반영한 것입니다. 이 메서드는 :meth:_sql.Select.correlate` 메서드를 적용한 다음 해당 문에 대한 새 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 반환합니다.

    버전 1.4에 추가: 이전에는 [`ScalarSelect.correlate()`](#sqlalchemy.sql.expression.ScalarSelect.correlate "sqlalchemy.sql.expression.ScalarSelect.correlate") 메서드를 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에서만 사용할 수 있었습니다.

    **매개변수:**
      ***fromclauses** – 상관 컬렉션의 일부가 될 하나 이상의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 구성 요소 또는 기타 호환되는 구성 요소(즉 ORM 매핑된 클래스)의 리스트입니다.

    더 보기

    [`ScalarSelect.correlate_except()`](#sqlalchemy.sql.expression.ScalarSelect.correlate_except "sqlalchemy.sql.expression.ScalarSelect.correlate_except")

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  ***method* [`sqlalchemy.sql.expression.ScalarSelect.`](#sqlalchemy.sql.expression.ScalarSelect)correlate_except(fromclauses: Literal[None, False] | _FromClauseArgument*) → Self**
    주어진 FROM 절을 자동 상관 과정에서 제외하는 새 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 반환합니다.

    이 메서드는 기반 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [`Select.correlate_except()`](#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드를 그대로 반영한 것입니다. 이 메서드는 :meth:_sql.Select.correlate_except` 메서드를 적용한 다음 해당 문에 대한 새 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 반환합니다.

    버전 1.4에 추가: 이전에는 [`ScalarSelect.correlate_except()`](#sqlalchemy.sql.expression.ScalarSelect.correlate_except "sqlalchemy.sql.expression.ScalarSelect.correlate_except") 메서드를 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에서만 사용할 수 있었습니다.

    **매개변수:**
      ***fromclauses** – 상관 예외 컬렉션의 일부가 될 하나 이상의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 구성 요소 또는 기타 호환되는 구성 요소(즉 ORM 매핑된 클래스)의 리스트입니다.

    더 보기

    [`ScalarSelect.correlate()`](#sqlalchemy.sql.expression.ScalarSelect.correlate "sqlalchemy.sql.expression.ScalarSelect.correlate")

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  ***attribute* [`sqlalchemy.sql.expression.ScalarSelect.`](#sqlalchemy.sql.expression.ScalarSelect)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.ScalarSelect.`](#sqlalchemy.sql.expression.ScalarSelect)self_group(*against: OperatorType | None = None*) → Self**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.ScalarSelect.self_group "sqlalchemy.sql.expression.ScalarSelect.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.ScalarSelect.self_group "sqlalchemy.sql.expression.ScalarSelect.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ScalarSelect.`](#sqlalchemy.sql.expression.ScalarSelect)where(*crit: _ColumnExpressionArgument[bool]*) → Self**
    이 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")가 참조하는 SELECT 문에 WHERE 절을 적용합니다.

***class* sqlalchemy.sql.expression.Select**
  *상속 원본*: [`sqlalchemy.sql.expression.HasPrefixes`](#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes"), [`sqlalchemy.sql.expression.HasSuffixes`](#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes"), `sqlalchemy.sql.expression.HasHints`, `sqlalchemy.sql.expression.HasCompileState`, `sqlalchemy.sql.expression.HasSyntaxExtensions`, `sqlalchemy.sql.expression._SelectFromElements`, [`sqlalchemy.sql.expression.GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect"), `sqlalchemy.sql.expression.TypedReturnsRows`

  `SELECT` 문을 나타냅니다.

  [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체는 일반적으로 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수를 사용하여 생성합니다. 자세한 내용은 해당 함수를 참고하세요.

  사용할 수 있는 확장 지점은 다음과 같습니다.

  - `post_select`: `SELECT` 키워드 뒤에 추가 로직을 적용합니다.
  - **`pre_columns`: `DISTINCT` 키워드(있는 경우)와 열 목록 사이에**
      추가 로직을 적용합니다.
  - `post_criteria`: `HAVING` 절 뒤에 추가 로직을 적용합니다.
  - `post_body`: `FOR UPDATE` 절 뒤에 추가 로직을 적용합니다.

  더 보기

  [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")

  [SELECT 문 사용하기](../tutorial/data_select.md#tutorial-selecting-data) - 2.0 튜토리얼

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.expression.Select.__init__)() | 새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 생성합니다. |
  | [add_columns](#sqlalchemy.sql.expression.Select.add_columns)() | 주어진 엔티티가 열 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. |
  | [add_cte](#sqlalchemy.sql.expression.Select.add_cte)() | 이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다. |
  | [alias](#sqlalchemy.sql.expression.Select.alias)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다. |
  | [apply_syntax_extension_point](#sqlalchemy.sql.expression.Select.apply_syntax_extension_point)() | 알려진 확장 지점에 [`SyntaxExtension`](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 적용합니다. |
  | [argument_for](#sqlalchemy.sql.expression.Select.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [as_scalar](#sqlalchemy.sql.expression.Select.as_scalar)() |  |
  | [column](#sqlalchemy.sql.expression.Select.column)() | 주어진 열 표현식이 열 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. |
  | [column_descriptions](#sqlalchemy.sql.expression.Select.column_descriptions) | 이 문이 SELECT하는 열을 참조하는, [플러그인이 활성화된](../glossary.md#term-plugin-enabled) ‘열 설명’ 구조를 반환합니다. |
  | [columns_clause_froms](#sqlalchemy.sql.expression.Select.columns_clause_froms) | 이 SELECT 문의 열 절이 암시하는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 집합을 반환합니다. |
  | [compile](#sqlalchemy.sql.expression.Select.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [correlate](#sqlalchemy.sql.expression.Select.correlate)() | 주어진 FROM 절을 이를 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 FROM 절에 상관시키는 새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다. |
  | [correlate_except](#sqlalchemy.sql.expression.Select.correlate_except)() | 주어진 FROM 절을 자동 상관 과정에서 제외하는 새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다. |
  | [corresponding_column](#sqlalchemy.sql.expression.Select.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [cte](#sqlalchemy.sql.expression.Select.cte)() | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
  | [dialect_kwargs](#sqlalchemy.sql.expression.Select.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.sql.expression.Select.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [distinct](#sqlalchemy.sql.expression.Select.distinct)() | SELECT 문 전체에 DISTINCT를 적용하는 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. |
  | [except_](#sqlalchemy.sql.expression.Select.except_)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `EXCEPT`를 반환합니다. |
  | [except_all](#sqlalchemy.sql.expression.Select.except_all)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `EXCEPT ALL`을 반환합니다. |
  | [execution_options](#sqlalchemy.sql.expression.Select.execution_options)() | 실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다. |
  | [exists](#sqlalchemy.sql.expression.Select.exists)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.Select.exported_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [ext](#sqlalchemy.sql.expression.Select.ext)() | 이 문에 SQL 구문 확장을 적용합니다. |
  | [fetch](#sqlalchemy.sql.expression.Select.fetch)() | 주어진 FETCH FIRST 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [filter](#sqlalchemy.sql.expression.Select.filter)() | [`Select.where()`](#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드의 동의어입니다. |
  | [filter_by](#sqlalchemy.sql.expression.Select.filter_by)() | 키워드 표현식을 사용하여 주어진 필터링 기준을 이 select에 WHERE 절로 적용합니다. |
  | [from_statement](#sqlalchemy.sql.expression.Select.from_statement)() | 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 선택할 열을 다른 문에 적용합니다. |
  | [froms](#sqlalchemy.sql.expression.Select.froms) | 표시되는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소의 리스트를 반환합니다. |
  | [get_children](#sqlalchemy.sql.expression.Select.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_dialect_option](#sqlalchemy.sql.expression.Select.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [get_execution_options](#sqlalchemy.sql.expression.Select.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [get_final_froms](#sqlalchemy.sql.expression.Select.get_final_froms)() | 최종적으로 표시되는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소의 리스트를 계산합니다. |
  | [get_label_style](#sqlalchemy.sql.expression.Select.get_label_style)() | 현재 레이블 스타일을 조회합니다. |
  | [group_by](#sqlalchemy.sql.expression.Select.group_by)() | 주어진 GROUP BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다. |
  | [having](#sqlalchemy.sql.expression.Select.having)() | 주어진 표현식이 HAVING 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.Select.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [inner_columns](#sqlalchemy.sql.expression.Select.inner_columns) | 결과 SELECT 문의 열 절에 렌더링될 모든 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식의 이터레이터입니다. |
  | [intersect](#sqlalchemy.sql.expression.Select.intersect)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `INTERSECT`를 반환합니다. |
  | [intersect_all](#sqlalchemy.sql.expression.Select.intersect_all)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `INTERSECT ALL`을 반환합니다. |
  | [into](#sqlalchemy.sql.expression.Select.into)() | 이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.Select.is_derived_from)() | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |
  | [join](#sqlalchemy.sql.expression.Select.join)() | 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 기준에 대해 SQL JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다. |
  | [join_from](#sqlalchemy.sql.expression.Select.join_from)() | 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 기준에 대해 SQL JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다. |
  | [kwargs](#sqlalchemy.sql.expression.Select.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [label](#sqlalchemy.sql.expression.Select.label)() | 레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.Select.lateral)() | 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [limit](#sqlalchemy.sql.expression.Select.limit)() | 주어진 LIMIT 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [name_cte_columns](#sqlalchemy.sql.expression.Select.name_cte_columns) | CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다. |
  | [offset](#sqlalchemy.sql.expression.Select.offset)() | 주어진 OFFSET 기준이 적용된 새 선택 가능 객체를 반환합니다. |
  | [options](#sqlalchemy.sql.expression.Select.options)() | 이 문에 옵션을 적용합니다. |
  | [order_by](#sqlalchemy.sql.expression.Select.order_by)() | 주어진 ORDER BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다. |
  | [outerjoin](#sqlalchemy.sql.expression.Select.outerjoin)() | 왼쪽 외부 조인을 생성합니다. |
  | [outerjoin_from](#sqlalchemy.sql.expression.Select.outerjoin_from)() | 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 기준에 대해 SQL LEFT OUTER JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다. |
  | [params](#sqlalchemy.sql.expression.Select.params)() | 제공된 bindparam 값을 가진 복사본을 반환합니다. |
  | [prefix_with](#sqlalchemy.sql.expression.Select.prefix_with)() | 문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다. |
  | [reduce_columns](#sqlalchemy.sql.expression.Select.reduce_columns)() | 중복된 이름과 동등한 값을 가진 열이 열 절에서 제거된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. |
  | [reflect_only_elements](#sqlalchemy.sql.expression.Select.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |
  | [replace_selectable](#sqlalchemy.sql.expression.Select.replace_selectable)() | [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |
  | [scalar_subquery](#sqlalchemy.sql.expression.Select.scalar_subquery)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [select_from](#sqlalchemy.sql.expression.Select.select_from)() | 주어진 FROM 표현식(들)이 FROM 객체 목록에 병합된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. |
  | [selected_columns](#sqlalchemy.sql.expression.Select.selected_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [self_group](#sqlalchemy.sql.expression.Select.self_group)() | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 명세에 따른 ‘그룹화’ 구성 요소를 반환합니다. |
  | [set_label_style](#sqlalchemy.sql.expression.Select.set_label_style)() | 지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다. |
  | [slice](#sqlalchemy.sql.expression.Select.slice)() | 슬라이스를 기반으로 이 문에 LIMIT / OFFSET을 적용합니다. |
  | [subquery](#sqlalchemy.sql.expression.Select.subquery)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다. |
  | [suffix_with](#sqlalchemy.sql.expression.Select.suffix_with)() | 문 전체의 뒤에 하나 이상의 표현식을 추가합니다. |
  | [union](#sqlalchemy.sql.expression.Select.union)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `UNION`을 반환합니다. |
  | [union_all](#sqlalchemy.sql.expression.Select.union_all)() | 위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `UNION ALL`을 반환합니다. |
  | [where](#sqlalchemy.sql.expression.Select.where)() | 주어진 표현식이 WHERE 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다. |
  | [whereclause](#sqlalchemy.sql.expression.Select.whereclause) | 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문의 완성된 WHERE 절을 반환합니다. |
  | [with_for_update](#sqlalchemy.sql.expression.Select.with_for_update)() | 이 [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")에 `FOR UPDATE` 절을 지정합니다. |
  | [with_hint](#sqlalchemy.sql.expression.Select.with_hint)() | 주어진 선택 가능 객체에 대한 인덱싱 힌트나 다른 실행 컨텍스트 힌트를 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 추가합니다. |
  | [with_only_columns](#sqlalchemy.sql.expression.Select.with_only_columns)() | 열 절이 주어진 엔티티로 교체된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. |
  | [with_statement_hint](#sqlalchemy.sql.expression.Select.with_statement_hint)() | 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 문 힌트를 추가합니다. |

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)__init__(entities: _ColumnsClauseArgument[Any]*, *dialect_kw: Any*)**
    새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 생성합니다.

    [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 공개 생성자는 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)add_columns(entities: _ColumnsClauseArgument[Any]*) → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]]**
    주어진 엔티티가 열 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    my_select = my_select.add_columns(table.c.new_column)
    ```

    열 절의 원래 표현식은 그대로 유지됩니다. 원래 표현식을 새 표현식으로 교체하려면 [`Select.with_only_columns()`](#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 메서드를 참고하세요.

    **매개변수:**
      ***entities** – 열 절에 추가할 열, 테이블 또는 기타 엔티티 표현식입니다

    더 보기

    [`Select.with_only_columns()`](#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") - 추가하지 않고 기존 표현식을 교체합니다.

    [여러 ORM 엔티티를 동시에 선택하기](../orm/queryguide/select.md#orm-queryguide-select-multiple-entities) - ORM 중심 예제

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)add_cte(ctes: [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")*, *nest_here: bool = False*) → Self**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드

    이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다.

    이 메서드는 주어진 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 부모 문과 연관시켜, 문이나 하위 select의 다른 곳에서 참조되지 않더라도 각각이 최종 문의 WITH 절에 무조건 렌더링되게 합니다.

    선택적 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 True로 설정하면, 이 문이 더 큰 문 안의 서브쿼리로 렌더링되더라도 주어진 각 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 최종 렌더링된 문의 맨 위로 이동하지 않고 이 문과 함께 직접 렌더링되는 WITH 절에 렌더링되는 효과가 있습니다.

    이 메서드에는 두 가지 일반적인 용도가 있습니다. 하나는 명시적으로 참조되지 않으면서 어떤 목적을 수행하는 CTE 문을 포함하는 것입니다. 예를 들어 INSERT 또는 UPDATE와 같은 DML 문을, 그 결과를 간접적으로 활용할 수 있는 주 문에 인라인 CTE로 포함하는 사용 사례가 있습니다. 다른 하나는 더 큰 문에 중첩될 수 있는 특정 문을 기준으로 직접 렌더링된 상태로 남아야 하는 특정 CTE 구성 요소의 정확한 배치를 제어하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import table, column, select

    t = table("t", column("c1"), column("c2"))

    ins = t.insert().values({"c1": "x", "c2": "y"}).cte()

    stmt = select(t).add_cte(ins)
    ```

    다음을 렌더링합니다.

    ```sql
    WITH anon_1 AS (
        INSERT INTO t (c1, c2) VALUES (:param_1, :param_2)
    )
    SELECT t.c1, t.c2
    FROM t
    ```

    위에서 “anon_1” CTE는 SELECT 문에서 참조되지 않지만 여전히 INSERT 문을 실행하는 작업을 수행합니다.

    비슷하게 DML 관련 컨텍스트에서 PostgreSQL [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 구성 요소를 사용하여 “upsert”를 생성합니다:

    ```python
    from sqlalchemy import table, column
    from sqlalchemy.dialects.postgresql import insert

    t = table("t", column("c1"), column("c2"))

    delete_statement_cte = t.delete().where(t.c.c1 < 1).cte("deletions")

    insert_stmt = insert(t).values({"c1": 1, "c2": 2})
    update_statement = insert_stmt.on_conflict_do_update(
        index_elements=[t.c.c1],
        set_={
            "c1": insert_stmt.excluded.c1,
            "c2": insert_stmt.excluded.c2,
        },
    ).add_cte(delete_statement_cte)

    print(update_statement)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    WITH deletions AS (
        DELETE FROM t WHERE t.c1 < %(c1_1)s
    )
    INSERT INTO t (c1, c2) VALUES (%(c1)s, %(c2)s)
    ON CONFLICT (c1) DO UPDATE SET c1 = excluded.c1, c2 = excluded.c2
    ```

    버전 1.4.21에 추가.

    **매개변수:**
      - ***ctes** –

        0개 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소입니다.

        버전 2.0에서 변경: 여러 CTE 인스턴스가 허용됩니다
      - **nest_here** –

        True이면 주어진 CTE는 이 [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")에 추가될 때 [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 플래그를 `True`로 지정한 것처럼 렌더링됩니다. 주어진 CTE가 외부를 둘러싸는 문에서도 참조되지 않는다고 가정하면, 이 플래그가 주어졌을 때 해당 CTE는 이 문의 수준에서 렌더링되어야 합니다.

        버전 2.0에 추가.

        더 보기

        [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)alias(*name: str | None = None*, *flat: bool = False*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드

    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다.

    ([`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 달리) [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 경우, 이는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 함께 사용되는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 대체로 똑같이 동작하는 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 반환합니다.

    버전 1.4에서 변경: 이제 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)apply_syntax_extension_point(*apply_fn: Callable[[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]], [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]]*, *position: _L*) → None**
    *상속 원본*: `HasSyntaxExtensions`의 `HasSyntaxExtensions.apply_syntax_extension_point()` 메서드

    알려진 확장 지점에 [`SyntaxExtension`](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 적용합니다.

    [`SyntaxExtension`](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")이 내부적으로만 사용해야 합니다.

    예를 들면 다음과 같습니다:

    ```python
    class Qualify(SyntaxExtension, ClauseElement):

        # ...

        def apply_to_select(self, select_stmt: Select) -> None:
            # append self to existing
            select_stmt.apply_extension_point(
                lambda existing: [*existing, self], "post_criteria"
            )

    class ReplaceExt(SyntaxExtension, ClauseElement):

        # ...

        def apply_to_select(self, select_stmt: Select) -> None:
            # replace any existing elements regardless of type
            select_stmt.apply_extension_point(
                lambda existing: [self], "post_criteria"
            )

    class ReplaceOfTypeExt(SyntaxExtension, ClauseElement):

        # ...

        def apply_to_select(self, select_stmt: Select) -> None:
            # replace any existing elements of the same type
            select_stmt.apply_extension_point(
                self.append_replacing_same_type, "post_criteria"
            )
    ```

    **매개변수:**
      - **apply_fn** – 이미 확장 지점을 채우고 있는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 시퀀스(없으면 시퀀스는 비어 있음)를 받아, 해당 지점을 새로 채울 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 새 시퀀스를 반환해야 하는 콜러블 함수입니다. 이 함수는 일반적으로 기존 값에 새 값을 연결하거나, 단일 요소의 리스트를 반환하여 있던 값을 새 값으로 교체하거나, 입력 리스트에서 같은 타입의 요소만 제거하거나 이미 존재하는 같은 타입의 요소를 병합하는 것과 같은 더 복잡한 연산을 수행하도록 선택할 수 있습니다. 위 예제에 몇 가지 예가 나와 있습니다
      - **position** – 적용할 위치의 문자열 이름입니다. 이는 문 타입에 따라 다릅니다. 문별로 `typing.Literal`로 타입이 지정되어 있으므로 IDE는 각 문 타입에 가능한 값을 표시해야 합니다.

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

    [`ext()`](#sqlalchemy.sql.expression.Select.ext "sqlalchemy.sql.expression.Select.ext")

  ***classmethod* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.argument_for()` 메서드

    이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다.

    예를 들면 다음과 같습니다:

    ```python
    Index.argument_for("mydialect", "length", None)

    some_index = Index("a", "b", mydialect_length=5)
    ```

    [`DialectKWArgs.argument_for()`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드는 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 딕셔너리에 추가 인수를 인수별로 추가하는 방법입니다. 이 딕셔너리는 방언을 대신하여 다양한 스키마 수준 구성 요소가 받는 인수 이름의 목록을 제공합니다.

    새 방언은 보통 이 딕셔너리를 방언 클래스의 데이터 멤버로 한꺼번에 지정해야 합니다. 인수 이름을 임시로 추가하는 사용 사례는 보통, 추가 인수를 소비하는 사용자 정의 컴파일 체계도 함께 사용하는 최종 사용자 코드를 위한 것입니다.

    **매개변수:**
      - **dialect_name** – 방언의 이름입니다. 방언을 찾을 수 있어야 하며, 그렇지 않으면 [`NoSuchModuleError`](exceptions.md#sqlalchemy.exc.NoSuchModuleError "sqlalchemy.exc.NoSuchModuleError")가 발생합니다. 방언에는 키워드 인수 유효성 검사와 기본값 시스템에 참여함을 나타내는 기존 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 컬렉션도 있어야 하며, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 방언에 이 컬렉션이 없으면 이미 이 방언을 대신하여 어떤 키워드 인수든 지정할 수 있습니다. SQLAlchemy에 포함된 모든 방언에는 이 컬렉션이 있지만, 서드파티 방언의 지원은 다를 수 있습니다.
      - **argument_name** – 매개변수의 이름입니다.
      - **default** – 매개변수의 기본값입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)as_scalar() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드

    버전 1.4부터 폐지됨: [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)column(*column: _ColumnsClauseArgument[Any]*) → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]]**
    주어진 열 표현식이 열 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다.

    버전 1.4부터 폐지됨: [`Select.column()`](#sqlalchemy.sql.expression.Select.column "sqlalchemy.sql.expression.Select.column") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Select.add_columns()`](#sqlalchemy.sql.expression.Select.add_columns "sqlalchemy.sql.expression.Select.add_columns")를 사용하세요

    예를 들면 다음과 같습니다:

    ```python
    my_select = my_select.column(table.c.new_column)
    ```

    [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 열을 추가/교체하는 지침은 [`Select.with_only_columns()`](#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")의 문서를 참고하세요.

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)column_descriptions**
    이 문이 SELECT하는 열을 참조하는, [플러그인이 활성화된](../glossary.md#term-plugin-enabled) ‘열 설명’ 구조를 반환합니다.

    이 어트리뷰트는 매핑된 엔티티에 관한 정보를 포함하는 확장된 구조가 반환되므로 일반적으로 ORM을 사용할 때 유용합니다. 자세한 배경 설명은 [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](../orm/queryguide/api.md#queryguide-inspection) 절에 있습니다.

    Core 전용 문의 경우 이 접근자가 반환하는 구조는 [`Select.selected_columns`](#sqlalchemy.sql.expression.Select.selected_columns "sqlalchemy.sql.expression.Select.selected_columns") 접근자가 반환하는 것과 같은 객체에서 파생되며, 선택될 열 표현식을 나타내는 `name`, `type`, `expr` 키를 포함하는 딕셔너리의 리스트로 형식이 지정됩니다:

    ```python
    >>> stmt = select(user_table)
    >>> stmt.column_descriptions
    [
        {
            'name': 'id',
            'type': Integer(),
            'expr': Column('id', Integer(), ...)},
        {
            'name': 'name',
            'type': String(length=30),
            'expr': Column('name', String(length=30), ...)}
    ]
    ```

    버전 1.4.33에서 변경: [`Select.column_descriptions`](#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions") 어트리뷰트는 ORM 전용 엔티티뿐만 아니라 Core 전용 엔티티 집합에 대해서도 구조를 반환합니다.

    더 보기

    [`UpdateBase.entity_description`](dml.md#sqlalchemy.sql.expression.UpdateBase.entity_description "sqlalchemy.sql.expression.UpdateBase.entity_description") - [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")의 엔티티 정보

    [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](../orm/queryguide/api.md#queryguide-inspection) - ORM 배경 설명

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)columns_clause_froms**
    이 SELECT 문의 열 절이 암시하는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 집합을 반환합니다.

    버전 1.4.23에 추가.

    더 보기

    [`Select.froms`](#sqlalchemy.sql.expression.Select.froms "sqlalchemy.sql.expression.Select.froms") - 전체 문을 고려한 “최종” FROM 목록

    [`Select.with_only_columns()`](#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") - 이 컬렉션을 활용하여 새 FROM 목록을 설정합니다

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)correlate(fromclauses: Literal[None, False] | _FromClauseArgument*) → Self**
    주어진 FROM 절을 이를 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 FROM 절에 상관시키는 새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다.

    이 메서드를 호출하면 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 “자동 상관” 기본 동작이 꺼집니다. 일반적으로 이 객체를 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [WHERE 절](../glossary.md#term-WHERE-clause), ORDER BY, HAVING 또는 [열 절](../glossary.md#term-columns-clause)을 통해 이 객체를 포함하는 경우, 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 나타나는 FROM 요소는 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 [FROM 절](../glossary.md#term-FROM-clause)에서 생략됩니다. [`Select.correlate()`](#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate") 메서드를 사용하여 명시적 상관 컬렉션을 설정하면 이 과정에 참여할 가능성이 있는 FROM 객체의 고정된 목록을 제공합니다.

    [`Select.correlate()`](#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")를 사용하여 상관을 위한 특정 FROM 절을 적용하면, 같은 FROM 객체를 참조하는 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 대해 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체가 얼마나 깊이 중첩되어 있든 관계없이 FROM 요소는 상관의 후보가 됩니다. 이는 바로 바깥을 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에만 상관되는 “자동 상관”의 동작과 대조됩니다. 다중 수준 상관은 상관이 일어나기 위해 둘러싸인 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 둘러싸는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 사이의 연결이 항상 최소 하나의 WHERE/ORDER BY/HAVING/columns 절을 통하도록 보장합니다.

    `None`을 전달하면 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체는 어떤 FROM 항목도 상관시키지 않으며, 모두 로컬 FROM 절에 무조건 렌더링됩니다.

    **매개변수:**
      ***fromclauses** – 상관 컬렉션의 일부가 될 하나 이상의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 또는 ORM 매핑된 엔티티와 같은 기타 FROM 호환 구성 요소입니다. 또는 단일 값 `None`을 전달하여 기존 상관을 모두 제거할 수 있습니다.

    더 보기

    [`Select.correlate_except()`](#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery)

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)correlate_except(fromclauses: Literal[None, False] | _FromClauseArgument*) → Self**
    주어진 FROM 절을 자동 상관 과정에서 제외하는 새 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다.

    [`Select.correlate_except()`](#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")를 호출하면 주어진 FROM 요소에 대한 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 “자동 상관” 기본 동작이 꺼집니다. 여기에 지정된 요소는 FROM 목록에 무조건 나타나며, 다른 모든 FROM 요소는 일반적인 자동 상관 동작의 적용을 받습니다.

    `None`을 전달하거나 인수를 전달하지 않으면 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체는 모든 FROM 항목을 상관시킵니다.

    **매개변수:**
      ***fromclauses** – 상관 예외 컬렉션의 일부가 될 하나 이상의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 구성 요소 또는 기타 호환되는 구성 요소(즉 ORM 매핑된 클래스)의 리스트입니다.

    더 보기

    [`Select.correlate()`](#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery)

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.corresponding_column()`](#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") 메서드

    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드

    새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

    공통 테이블 표현식은 SELECT 문이 “WITH”라는 절을 사용하여 주 문과 함께 지정된 보조 문을 활용할 수 있게 하는 SQL 표준입니다. UNION에 관한 특별한 의미 체계를 사용하여, SELECT 문이 이전에 선택된 행 집합을 활용할 수 있는 “재귀” 쿼리를 허용할 수도 있습니다.

    일부 데이터베이스에서는 CTE를 DML 구성 요소인 UPDATE, INSERT, DELETE에도 적용할 수 있으며, RETURNING과 결합될 때 CTE 행의 원본으로도, CTE 행의 소비자로도 사용할 수 있습니다.

    SQLAlchemy는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 비슷하게 취급되는 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체를 감지하여, 문의 FROM 절과 문의 맨 위에 있는 WITH 절에 전달될 특별한 요소로 다룹니다.

    PostgreSQL “MATERIALIZED” 및 “NOT MATERIALIZED”와 같은 특별한 접두사는 `CTE.prefix_with()` 메서드를 사용하여 설정할 수 있습니다.

    **매개변수:**
      - **name** – 공통 테이블 표현식에 지정할 이름입니다. [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")와 마찬가지로 이름을 `None`으로 둘 수 있으며, 이 경우 쿼리 컴파일 시점에 익명 심볼이 사용됩니다.
      - **recursive** – `True`이면 `WITH RECURSIVE`를 렌더링합니다. 재귀 공통 테이블 표현식은 이미 선택된 행에서 행을 파생하기 위해 UNION ALL과 함께 사용하도록 만들어졌습니다.
      - **nesting** –

        `True`이면 CTE가 참조되는 문에 로컬로 CTE를 렌더링합니다. 더 복잡한 시나리오에서는 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 사용하는 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 특정 CTE의 정확한 배치를 더 세심하게 제어할 수도 있습니다.

        버전 1.4.24에 추가.

        더 보기

        [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")

    다음 예제에는 <https://www.postgresql.org/docs/current/static/queries-with.html>에 있는 PostgreSQL 문서의 예제 두 개와 추가 예제가 포함되어 있습니다.

    예제 1, 비재귀:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    orders = Table(
        "orders",
        metadata,
        Column("region", String),
        Column("amount", Integer),
        Column("product", String),
        Column("quantity", Integer),
    )

    regional_sales = (
        select(orders.c.region, func.sum(orders.c.amount).label("total_sales"))
        .group_by(orders.c.region)
        .cte("regional_sales")
    )

    top_regions = (
        select(regional_sales.c.region)
        .where(
            regional_sales.c.total_sales
            > select(func.sum(regional_sales.c.total_sales) / 10)
        )
        .cte("top_regions")
    )

    statement = (
        select(
            orders.c.region,
            orders.c.product,
            func.sum(orders.c.quantity).label("product_units"),
            func.sum(orders.c.amount).label("product_sales"),
        )
        .where(orders.c.region.in_(select(top_regions.c.region)))
        .group_by(orders.c.region, orders.c.product)
    )

    result = conn.execute(statement).fetchall()
    ```

    예제 2, WITH RECURSIVE:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    parts = Table(
        "parts",
        metadata,
        Column("part", String),
        Column("sub_part", String),
        Column("quantity", Integer),
    )

    included_parts = (
        select(parts.c.sub_part, parts.c.part, parts.c.quantity)
        .where(parts.c.part == "our part")
        .cte(recursive=True)
    )

    incl_alias = included_parts.alias()
    parts_alias = parts.alias()
    included_parts = included_parts.union_all(
        select(
            parts_alias.c.sub_part, parts_alias.c.part, parts_alias.c.quantity
        ).where(parts_alias.c.part == incl_alias.c.sub_part)
    )

    statement = select(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)

    result = conn.execute(statement).fetchall()
    ```

    예제 3, CTE와 함께 UPDATE 및 INSERT를 사용하는 upsert:

    ```python
    from datetime import date
    from sqlalchemy import (
        MetaData,
        Table,
        Column,
        Integer,
        Date,
        select,
        literal,
        and_,
        exists,
    )

    metadata = MetaData()

    visitors = Table(
        "visitors",
        metadata,
        Column("product_id", Integer, primary_key=True),
        Column("date", Date, primary_key=True),
        Column("count", Integer),
    )

    # add 5 visitors for the product_id == 1
    product_id = 1
    day = date.today()
    count = 5

    update_cte = (
        visitors.update()
        .where(
            and_(visitors.c.product_id == product_id, visitors.c.date == day)
        )
        .values(count=visitors.c.count + count)
        .returning(literal(1))
        .cte("update_cte")
    )

    upsert = visitors.insert().from_select(
        [visitors.c.product_id, visitors.c.date, visitors.c.count],
        select(literal(product_id), literal(day), literal(count)).where(
            ~exists(update_cte.select())
        ),
    )

    connection.execute(upsert)
    ```

    예제 4, 중첩 CTE(SQLAlchemy 1.4.24 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte(
        "value_a", nesting=True
    )

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = select(value_a_nested.c.n).cte("value_b")

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    위 쿼리는 두 번째 CTE를 첫 번째 CTE 안에 중첩하여 렌더링하며, 아래에 인라인 매개변수와 함께 표시했습니다.

    ```sql
    WITH
        value_a AS
            (SELECT 'root' AS n),
        value_b AS
            (WITH value_a AS
                (SELECT 'nesting' AS n)
            SELECT value_a.n AS n FROM value_a)
    SELECT value_a.n AS a, value_b.n AS b
    FROM value_a, value_b
    ```

    같은 CTE를 다음과 같이 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 설정할 수 있습니다(SQLAlchemy 2.0 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte("value_a")

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = (
        select(value_a_nested.c.n)
        .add_cte(value_a_nested, nest_here=True)
        .cte("value_b")
    )

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    예제 5, 비선형 CTE(SQLAlchemy 1.4.28 이상):

    ```python
    edge = Table(
        "edge",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("left", Integer),
        Column("right", Integer),
    )

    root_node = select(literal(1).label("node")).cte("nodes", recursive=True)

    left_edge = select(edge.c.left).join(
        root_node, edge.c.right == root_node.c.node
    )
    right_edge = select(edge.c.right).join(
        root_node, edge.c.left == root_node.c.node
    )

    subgraph_cte = root_node.union(left_edge, right_edge)

    subgraph = select(subgraph_cte)
    ```

    위 쿼리는 재귀 CTE 안에 2개의 UNION을 렌더링합니다.

    ```sql
    WITH RECURSIVE nodes(node) AS (
            SELECT 1 AS node
        UNION
            SELECT edge."left" AS "left"
            FROM edge JOIN nodes ON edge."right" = nodes.node
        UNION
            SELECT edge."right" AS "right"
            FROM edge JOIN nodes ON edge."left" = nodes.node
    )
    SELECT nodes.node FROM nodes
    ```

    더 보기

    [`Query.cte()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.cte "sqlalchemy.orm.Query.cte") - [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")의 ORM 버전.

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)dialect_options**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_options` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    이는 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 레지스트리입니다. 예를 들어 `postgresql_where` 인수는 다음과 같이 찾을 수 있습니다:

    ```python
    arg = my_object.dialect_options["postgresql"]["where"]
    ```

    버전 0.9.2에 추가.

    방언이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")로 선언한 인수는 이 컬렉션에 포함되지 않으며, [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")에서 사용할 수 있습니다.

    더 보기

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs") - 평면 딕셔너리 형식

    [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements") - 리플렉션이 보고한 데이터베이스 상태

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)distinct(expr: _ColumnExpressionArgument[Any]*) → Self**
    SELECT 문 전체에 DISTINCT를 적용하는 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import select

    stmt = select(users_table.c.id, users_table.c.name).distinct()
    ```

    위 코드는 다음과 비슷한 문을 생성합니다.

    ```sql
    SELECT DISTINCT user.id, user.name FROM user
    ```

    이 메서드는 역사적으로 PostgreSQL 방언별 `DISTINCT ON` 표현식을 생성하는 `*expr` 매개변수도 받았습니다. 이제 이는 [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") 확장을 사용하는 것으로 대체되었습니다:

    ```python
    from sqlalchemy import select
    from sqlalchemy.dialects.postgresql import distinct_on

    stmt = select(users_table).ext(distinct_on(users_table.c.name))
    ```

    이 구문을 지원하지 않는 다른 백엔드에서 이 매개변수를 사용하면 오류가 발생합니다.

    **매개변수:**
      ***expr** –

      선택적 열 표현식입니다. 있으면 PostgreSQL 방언은 `DISTINCT ON (<expressions>)` 구성 요소를 렌더링합니다. 다른 백엔드에서는 사용 중단 경고 및/또는 [`CompileError`](exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다.

      버전 2.1부터 폐지됨: [`Select.distinct()`](#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")에 표현식을 전달하는 것은 사용 중단되었습니다. 대신 [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on")을 사용하세요.

      버전 1.4부터 폐지됨: 다른 방언에서 *expr을 사용하는 것은 사용 중단되었으며 향후 버전에서는 [`CompileError`](exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다.

    더 보기

    [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on")

    [`ext()`](#sqlalchemy.sql.expression.Select.ext "sqlalchemy.sql.expression.Select.ext")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)except_(other: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `EXCEPT`를 반환합니다.

    **매개변수:**
      ***other** –

      UNION을 생성할 하나 이상의 요소입니다.

      버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)except_all(other: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `EXCEPT ALL`을 반환합니다.

    **매개변수:**
      ***other** –

      UNION을 생성할 하나 이상의 요소입니다.

      버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)execution_options(*kw: Any*) → Self**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드

    실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다.

    실행 옵션은 [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 같은 메서드, 그리고 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 및 [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")와 같이 옵션 딕셔너리를 받는 매개변수를 사용하여 문별, 연결별 또는 실행별을 포함한 여러 범위에서 설정할 수 있습니다.

    ORM 로더 옵션과 같은 다른 종류의 옵션과 대비되는 실행 옵션의 주된 특징은 **실행 옵션이 쿼리의 컴파일된 SQL에 절대 영향을 주지 않으며, SQL 문 자체가 호출되는 방식이나 결과를 가져오는 방식에만 영향을 준다**는 것입니다. 즉 실행 옵션은 SQL 컴파일이 수용하는 것의 일부가 아니며, 문의 캐시된 상태의 일부로 간주되지도 않습니다.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용되는 메서드와 마찬가지로 [생성적](../glossary.md#term-generative)입니다. 즉 메서드가 호출되면 객체의 복사본이 반환되며, 주어진 매개변수는 그 새 복사본에 적용되고 원본은 변경되지 않은 상태로 남습니다:

    ```python
    statement = select(table.c.x, table.c.y)
    new_statement = statement.execution_options(my_option=True)
    ```

    이 동작의 예외는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체이며, [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 명시적으로 생성적이지 **않습니다**.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 및 기타 관련 메서드와 매개변수 딕셔너리에 전달할 수 있는 옵션의 종류에는 SQLAlchemy Core 또는 ORM이 명시적으로 사용하는 매개변수뿐만 아니라 SQLAlchemy가 정의하지 않은 임의의 키워드 인수도 포함됩니다. 이는 메서드 및/또는 매개변수 딕셔너리를 사용자 정의 코드와 상호작용하는 사용자 정의 매개변수에 사용할 수 있다는 의미입니다. 사용자 정의 코드는 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 및 [`Connection.get_execution_options()`](connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")와 같은 메서드를 사용하거나, 선택된 이벤트 훅 안에서 [`ConnectionEvents.before_execute.execution_options`](events.md#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute") 또는 [`ORMExecuteState.execution_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")와 같은 전용 `execution_options` 이벤트 매개변수를 사용하여 매개변수에 접근할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import event

    @event.listens_for(some_engine, "before_execute")
    def _process_opt(conn, statement, multiparams, params, execution_options):
        "run a SQL function before invoking a statement"

        if execution_options.get("do_special_thing", False):
            conn.exec_driver_sql("run_special_function()")
    ```

    SQLAlchemy가 명시적으로 인식하는 옵션의 범위에서, 대부분은 특정 클래스의 객체에만 적용되고 다른 객체에는 적용되지 않습니다. 가장 흔한 실행 옵션은 다음과 같습니다.

    - [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - 연결 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 통한 연결의 클래스에 대한 격리 수준을 설정합니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")만 받습니다.
    - [`Connection.execution_options.stream_results`](connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") - 서버 측 커서를 사용하여 결과를 가져와야 함을 나타냅니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 매개변수, 추가로 SQL 문 객체의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.
    - [`Connection.execution_options.compiled_cache`](connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드의 [SQL 컴파일 캐시](connections.md#sql-caching) 역할을 할 딕셔너리를 나타냅니다. 문의 캐싱을 비활성화하려면 `None`으로 전달할 수 있습니다. 문 객체 안에 컴파일 캐시를 함께 전달하는 것은 바람직하지 않으므로 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")는 이 옵션을 받지 않습니다.
    - [`Connection.execution_options.schema_translate_map`](connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") - [스키마 변환 맵](connections.md#schema-translating) 기능이 사용하는 스키마 이름의 매핑입니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.

    더 보기

    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute")

    [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)exists() → [Exists](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.selectable.Exists")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드

    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다.

    반환되는 객체는 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")의 인스턴스입니다.

    더 보기

    [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")

    [EXISTS 서브쿼리](../tutorial/data_select.md#tutorial-exists) - [2.0 스타일](../glossary.md#term-2.0-style) 튜토리얼.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)exported_columns**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns") 어트리뷰트

    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체의 “내보낸” 열은 [`SelectBase.selected_columns`](#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 컬렉션과 같은 의미입니다.

    버전 1.4에 추가.

    더 보기

    [`Select.exported_columns`](#sqlalchemy.sql.expression.Select.exported_columns "sqlalchemy.sql.expression.Select.exported_columns")

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)ext(*extension: [SyntaxExtension](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.base.SyntaxExtension")*) → Self**
    *상속 원본*: `HasSyntaxExtensions`의 `HasSyntaxExtensions.ext()` 메서드

    이 문에 SQL 구문 확장을 적용합니다.

    SQL 구문 확장은 SQL 문의 특정 부분에 놓이는, 공급업체별 구문 구성 요소를 정의하는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체입니다. 예로는 PostgreSQL / SQLite의 “ON DUPLICATE KEY UPDATE”, PostgreSQL의 “DISTINCT ON”, UPDATE 및 DELETE 문에 적용할 수 있는 MySQL의 “LIMIT”와 같은 공급업체 확장이 있습니다.

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

    [`limit()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") - MySQL용 DML LIMIT

    [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") - PostgreSQL용 DISTINCT ON

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)fetch(*count: _LimitOffsetType*, *with_ties: bool = False*, *percent: bool = False*, *dialect_kw: Any*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch") 메서드

    주어진 FETCH FIRST 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `FETCH {FIRST | NEXT} [ count ] {ROW | ROWS} {ONLY | WITH TIES}` 표현식으로 렌더링되는 숫자 값입니다. 이 기능은 현재 Oracle Database, PostgreSQL, MSSQL에 구현되어 있습니다.

    오프셋을 지정하려면 [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")을 사용하세요.

    참고

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch") 메서드는 [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")로 적용된 모든 절을 교체합니다.

    버전 1.4에 추가.

    **매개변수:**
      - **count** – 정수 COUNT 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. `percent=True`이면 절댓값이 아니라 반환할 행의 백분율을 나타냅니다. 재설정하려면 `None`을 전달하세요.
      - **with_ties** – `True`이면 WITH TIES 옵션을 사용하여 `ORDER BY` 절에 따라 결과 집합의 마지막 자리에서 동률인 추가 행을 모두 반환합니다. 이 경우 `ORDER BY`가 필수일 수 있습니다. 기본값은 `False`입니다
      - **percent** – `True`이면 `count`는 반환할 선택된 전체 행 수의 백분율을 나타냅니다. 기본값은 `False`입니다
      - ****dialect_kw** –

        방언이 추가 방언별 키워드 인수를 받을 수 있습니다.

        버전 2.0.41에 추가.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)filter(criteria: _ColumnExpressionArgument[bool]*) → Self**
    [`Select.where()`](#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)filter_by(*kwargs: Any*) → Self**
    키워드 표현식을 사용하여 주어진 필터링 기준을 이 select에 WHERE 절로 적용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(User).filter_by(name="some name")
    ```

    쉼표로 구분하여 여러 기준을 지정할 수 있으며, 그 효과로 기준들이 [`and_()`](sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수를 사용하여 결합됩니다:

    ```python
    stmt = select(User).filter_by(name="some name", id=5)
    ```

    키워드 표현식은 문의 **FROM 절에 있는 모든 엔티티**를 검색하여 추출됩니다. 키워드 이름이 둘 이상의 엔티티에 있으면 [`AmbiguousColumnError`](exceptions.md#sqlalchemy.exc.AmbiguousColumnError "sqlalchemy.exc.AmbiguousColumnError")가 발생합니다. 이 경우 명시적인 열 참조와 함께 [`Select.filter()`](#sqlalchemy.sql.expression.Select.filter "sqlalchemy.sql.expression.Select.filter") 또는 [`Select.where()`](#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where")를 사용하세요:

    ```python
    # both User and Address have an 'id' attribute
    stmt = select(User).join(Address).filter_by(id=5)
    # raises AmbiguousColumnError

    # use filter() with explicit qualification instead
    stmt = select(User).join(Address).filter(Address.id == 5)
    ```

    버전 2.1에서 변경: 이제 [`Select.filter_by()`](#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")는 마지막으로 조인된 엔티티나 첫 번째 FROM 엔티티만 검색하지 않고 모든 FROM 절 엔티티를 검색합니다. 이를 통해 이 메서드는 조인된 여러 테이블에서 어트리뷰트를 모호하지 않게 찾을 수 있습니다. 어트리뷰트 이름이 둘 이상의 엔티티에 있으면 새로운 [`AmbiguousColumnError`](exceptions.md#sqlalchemy.exc.AmbiguousColumnError "sqlalchemy.exc.AmbiguousColumnError")가 발생합니다.

    마이그레이션에 관한 참고 사항은 [filter_by() now searches across all FROM clause entities](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-8601)을 참고하세요.

    더 보기

    [SELECT 문 사용하기](../tutorial/data_select.md#tutorial-selecting-data) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [`Select.filter()`](#sqlalchemy.sql.expression.Select.filter "sqlalchemy.sql.expression.Select.filter") - SQL 표현식으로 필터링합니다.

    [`Select.where()`](#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") - SQL 표현식으로 필터링합니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)from_statement(*statement: ReturnsRowsRole*) → ExecutableReturnsRows**
    이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 선택할 열을 다른 문에 적용합니다.

    이 연산은 [플러그인별](../glossary.md#term-plugin-specific) 연산이며, 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 플러그인이 활성화된 엔티티에서 선택하지 않으면 지원되지 않는다는 예외가 발생합니다.

    문은 일반적으로 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 또는 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소이며, 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 나타내는 엔티티에 적합한 열 집합을 반환해야 합니다.

    더 보기

    [텍스트 문에서 ORM 결과 얻기](../orm/queryguide/select.md#orm-queryguide-selecting-text) - ORM 쿼리 가이드의 사용 예제

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)froms**
    표시되는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소의 리스트를 반환합니다.

    버전 1.4.23부터 폐지됨: [`Select.froms`](#sqlalchemy.sql.expression.Select.froms "sqlalchemy.sql.expression.Select.froms") 어트리뷰트는 [`Select.get_final_froms()`](#sqlalchemy.sql.expression.Select.get_final_froms "sqlalchemy.sql.expression.Select.get_final_froms") 메서드로 이동되었습니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)get_children(*kw: Any*) → Iterable[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")]**
    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)get_execution_options() → _ExecuteOptions**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 메서드

    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)get_final_froms() → Sequence[[FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")]**
    최종적으로 표시되는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소의 리스트를 계산합니다.

    이 메서드는 개별 테이블을 JOIN 객체로 가리는 것과 즉시 로딩 절을 포함한 ORM 사용 사례에 대한 전체 계산을 포함하여, 결과 SELECT 문에 어떤 FROM 요소가 표시될지 결정하는 데 필요한 전체 계산을 수행합니다.

    ORM 사용의 경우 이 접근자는 **컴파일 후** FROM 객체 목록을 반환합니다. 이 컬렉션에는 즉시 로드된 테이블 및 조인과 같은 요소가 포함됩니다. 객체는 ORM이 활성화된 것이 **아니며** `Select.select_froms()` 컬렉션을 대체하는 데 사용할 수 없습니다. 또한 이 메서드는 전체 ORM 구성 과정을 유발하므로 ORM이 활성화된 문에서는 성능이 좋지 않습니다.

    원래 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 전달된 “columns” 컬렉션이 암시하는 FROM 목록을 조회하려면 [`Select.columns_clause_froms`](#sqlalchemy.sql.expression.Select.columns_clause_froms "sqlalchemy.sql.expression.Select.columns_clause_froms") 접근자를 사용하세요.

    FROM 목록을 유지하면서 다른 열 집합에서 선택하려면, [`Select.with_only_columns()`](#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 메서드를 사용하고 [`Select.with_only_columns.maintain_column_froms`](#sqlalchemy.sql.expression.Select.with_only_columns.params.maintain_column_froms "sqlalchemy.sql.expression.Select.with_only_columns") 매개변수를 전달하세요.

    버전 1.4.23에 추가: - the [`Select.get_final_froms()`](#sqlalchemy.sql.expression.Select.get_final_froms "sqlalchemy.sql.expression.Select.get_final_froms")
    method replaces the previous [`Select.froms`](#sqlalchemy.sql.expression.Select.froms "sqlalchemy.sql.expression.Select.froms") accessor,
    which is deprecated.

    더 보기

    [`Select.columns_clause_froms`](#sqlalchemy.sql.expression.Select.columns_clause_froms "sqlalchemy.sql.expression.Select.columns_clause_froms")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)get_label_style() → [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.get_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.get_label_style "sqlalchemy.sql.expression.GenerativeSelect.get_label_style") 메서드

    현재 레이블 스타일을 조회합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)group_by(*_GenerativeSelect__first: Literal[None, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any]*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.group_by()`](#sqlalchemy.sql.expression.GenerativeSelect.group_by "sqlalchemy.sql.expression.GenerativeSelect.group_by") 메서드

    주어진 GROUP BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다.

    `None`을 전달하여 기존의 모든 GROUP BY 설정을 억제할 수 있습니다.

    e.g.:

    ```python
    stmt = select(table.c.name, func.max(table.c.stat)).group_by(table.c.name)
    ```

    **매개변수:**
      ***clauses** –

      GROUP BY 절을 생성하는 데 사용될 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소입니다.

      또는 개별 항목이 문의 열 절 다른 곳에 있는 레이블의 문자열 이름일 수도 있으며, 이는 컨텍스트에 따라 백엔드별 방식으로 일치시켜 렌더링됩니다. ORDER BY 및 GROUP BY 표현식의 문자열 레이블 일치에 관한 배경 설명은 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)을 참고하세요.

    더 보기

    [GROUP BY / HAVING을 사용하는 집계 함수](../tutorial/data_select.md#tutorial-group-by-w-aggregates) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)having(having: _ColumnExpressionArgument[bool]*) → Self**
    주어진 표현식이 HAVING 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다.

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)inner_columns**
    결과 SELECT 문의 열 절에 렌더링될 모든 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식의 이터레이터입니다.

    이 메서드는 1.4부터 레거시이며 [`Select.exported_columns`](#sqlalchemy.sql.expression.Select.exported_columns "sqlalchemy.sql.expression.Select.exported_columns") 컬렉션으로 대체되었습니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)intersect(other: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `INTERSECT`를 반환합니다.

    **매개변수:**
      - ***other** –

        UNION을 생성할 하나 이상의 요소입니다.

        버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.
      - ****kwargs** – 키워드 인수는 새로 생성되는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 객체의 생성자로 전달됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)intersect_all(other: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `INTERSECT ALL`을 반환합니다.

    **매개변수:**
      - ***other** –

        UNION을 생성할 하나 이상의 요소입니다.

        버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.
      - ****kwargs** – 키워드 인수는 새로 생성되는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 객체의 생성자로 전달됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)into(*target: str*, *, *metadata: 'MetaData' | None = None*, *schema: str | None = None*, *temporary: bool = False*, *if_not_exists: bool = False*) → [CreateTableAs](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.into()`](#sqlalchemy.sql.expression.SelectBase.into "sqlalchemy.sql.expression.SelectBase.into") 메서드

    이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다.

    이 메서드는 SELECT 및 UNION과 같은 복합 SELECT에서 `CREATE TABLE ... AS` 문을 생성하는 편리한 방법을 제공합니다. 새 테이블은 SELECT 목록과 일치하는 열로 생성됩니다.

    포함된 모든 백엔드에서 지원되며, 이 구성 요소는 SQL Server를 제외한 모든 백엔드에서 `CREATE TABLE...AS`를 내보내고, SQL Server에서는 대신 `SELECT..INTO` 문을 내보냅니다.

    e.g.:

    ```python
    from sqlalchemy import select

    # Create a new table from a SELECT
    stmt = (
        select(users.c.id, users.c.name)
        .where(users.c.status == "active")
        .into("active_users")
    )

    with engine.begin() as conn:
        conn.execute(stmt)

    # With optional flags
    stmt = (
        select(users.c.id)
        .where(users.c.status == "inactive")
        .into("inactive_users", schema="analytics", if_not_exists=True)
    )
    ```

    버전 2.1에 추가.

    **매개변수:**
      - **target** – 생성할 테이블의 이름을 나타내는 문자열입니다. 한정되지 않은 이름이어야 합니다. 한정하려면 `schema` 매개변수를 사용하세요.
      - **metadata** – 선택적 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")입니다. 제공하면 [`CreateTableAs.table`](metadata.md#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트를 통해 사용할 수 있는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관됩니다. 그렇지 않으면 비어 있는 새 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 생성됩니다.
      - **schema** – 새 테이블의 선택적 스키마 이름입니다.
      - **temporary** – True이면 지원되는 경우 임시 테이블을 생성합니다
      - **if_not_exists** – True이면 지원되는 경우 IF NOT EXISTS 절을 추가합니다

    **반환:**
      [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소입니다.

    더 보기

    [CreateTableAs나 Select.into() 사용하기](metadata.md#metadata-create-table-as) - [MetaData로 데이터베이스 기술하기](metadata.md#metadata-toplevel)에 있음

    [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)join(*target: _JoinTargetArgument*, *onclause: _OnClauseArgument | None = None*, *, *isouter: bool = False*, *full: bool = False*) → Self**
    이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 기준에 대해 SQL JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(user_table).join(
        address_table, user_table.c.id == address_table.c.user_id
    )
    ```

    위 문은 다음과 비슷한 SQL을 생성합니다.

    ```sql
    SELECT user.id, user.name
    FROM user
    JOIN address ON user.id = address.user_id
    ```

    버전 1.4에서 변경: 이제 [`Select.join()`](#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")은 기존 SELECT의 FROM 절 안에 있는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 원본과 주어진 대상 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 사이에 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 생성한 다음, 이 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 새로 생성된 SELECT 문의 FROM 절에 추가합니다. 이는 전체 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 서브쿼리를 생성한 다음 그 서브쿼리를 대상에 조인하던 1.3의 동작에서 완전히 재작업된 것입니다.

    이는 **하위 호환되지 않는 변경**입니다. 이전 동작은 어차피 대부분의 데이터베이스가 거부하는 이름 없는 서브쿼리를 생성하여 대체로 쓸모가 없었습니다. 새 동작은 ORM에서 매우 성공적이었던 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드의 동작을 본떠 만들어졌으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 함께 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 사용하여 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 기능을 이용할 수 있도록 지원하기 위한 것입니다.

    이 변경에 관한 참고 사항은 [select().join() and outerjoin() add JOIN criteria to the current query, rather than creating a subquery](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-select-join)을 참고하세요.

    **매개변수:**
      - **target** – 조인할 대상 테이블입니다
      - **onclause** – 조인의 ON 절입니다. 생략하면, 모호하지 않게 결정할 수 있는 경우 두 테이블 사이의 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 연결을 기반으로 ON 절이 자동으로 생성되고, 그렇지 않으면 오류가 발생합니다.
      - **isouter** – True이면 LEFT OUTER 조인을 생성합니다. [`Select.outerjoin()`](#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")과 같습니다.
      - **full** – True이면 FULL OUTER 조인을 생성합니다.

    더 보기

    [명시적인 FROM 절과 JOIN](../tutorial/data_select.md#tutorial-select-join) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md)에 있음

    [조인](../orm/queryguide/select.md#orm-queryguide-joins) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

    [`Select.join_from()`](#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")

    [`Select.outerjoin()`](#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)join_from(*from_: _FromClauseArgument*, *target: _JoinTargetArgument*, *onclause: _OnClauseArgument | None = None*, *, *isouter: bool = False*, *full: bool = False*) → Self**
    이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 기준에 대해 SQL JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(user_table, address_table).join_from(
        user_table, address_table, user_table.c.id == address_table.c.user_id
    )
    ```

    위 문은 다음과 비슷한 SQL을 생성합니다.

    ```sql
    SELECT user.id, user.name, address.id, address.email, address.user_id
    FROM user JOIN address ON user.id = address.user_id
    ```

    버전 1.4에 추가.

    **매개변수:**
      - **from_** – 조인의 왼쪽입니다. FROM 절에 렌더링되며 [`Select.select_from()`](#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드를 사용하는 것과 대략 동등합니다.
      - **target** – 조인할 대상 테이블입니다
      - **onclause** – 조인의 ON 절입니다.
      - **isouter** – True이면 LEFT OUTER 조인을 생성합니다. [`Select.outerjoin()`](#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")과 같습니다.
      - **full** – True이면 FULL OUTER 조인을 생성합니다.

    더 보기

    [명시적인 FROM 절과 JOIN](../tutorial/data_select.md#tutorial-select-join) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md)에 있음

    [조인](../orm/queryguide/select.md#orm-queryguide-joins) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

    [`Select.join()`](#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)label(*name: str | None*) → [Label](sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.label()`](#sqlalchemy.sql.expression.SelectBase.label "sqlalchemy.sql.expression.SelectBase.label") 메서드

    레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    더 보기

    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)lateral(*name: str | None = None*) → LateralFromClause**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.lateral()`](#sqlalchemy.sql.expression.SelectBase.lateral "sqlalchemy.sql.expression.SelectBase.lateral") 메서드

    이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)limit(*limit: _LimitOffsetType*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit") 메서드

    주어진 LIMIT 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `LIMIT` 표현식으로 렌더링되는 숫자 값입니다. `LIMIT`를 지원하지 않는 백엔드는 비슷한 기능을 제공하려고 합니다.

    참고

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit") 메서드는 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")로 적용된 모든 절을 교체합니다.

    **매개변수:**
      **limit** – 정수 LIMIT 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. 재설정하려면 `None`을 전달하세요.

    더 보기

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)name_cte_columns*: bool* *= False***
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.name_cte_columns`](#sqlalchemy.sql.expression.HasCTE.name_cte_columns "sqlalchemy.sql.expression.HasCTE.name_cte_columns") 어트리뷰트

    CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다.

    버전 2.0.42에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)offset(*offset: _LimitOffsetType*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset") 메서드

    주어진 OFFSET 기준이 적용된 새 선택 가능 객체를 반환합니다.

    이는 보통 결과 select에서 `OFFSET` 표현식으로 렌더링되는 숫자 값입니다. `OFFSET`을 지원하지 않는 백엔드는 비슷한 기능을 제공하려고 합니다.

    **매개변수:**
      **offset** – 정수 OFFSET 매개변수 또는 정수 결과를 제공하는 SQL 표현식입니다. 재설정하려면 `None`을 전달하세요.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)options(options: ExecutableOption*) → Self**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드

    이 문에 옵션을 적용합니다.

    일반적인 의미에서 옵션은 일반 SQL 컴파일러 체인 밖에서 문을 사용하는 시스템이 해석할 수 있는 모든 종류의 Python 객체입니다. 구체적으로 이러한 옵션은 ORM 쿼리에 “즉시 로드” 및 기타 로딩 동작을 적용하는 ORM 수준 옵션입니다.

    특정 종류의 문에 대한 특정 종류의 옵션에 관한 배경 설명은 해당 옵션 객체의 문서를 참고하세요.

    버전 1.4에서 변경: - added [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") to
    Core statement objects towards the goal of allowing unified
    Core / ORM querying capabilities.

    더 보기

    [열 로딩 옵션](../orm/queryguide/columns.md#loading-columns) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

    [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)order_by(*_GenerativeSelect__first: Literal[None, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] | roles.OrderByRole = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any] | roles.OrderByRole*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.order_by()`](#sqlalchemy.sql.expression.GenerativeSelect.order_by "sqlalchemy.sql.expression.GenerativeSelect.order_by") 메서드

    주어진 ORDER BY 기준 목록이 적용된 새 선택 가능 객체를 반환합니다.

    e.g.:

    ```python
    stmt = select(table).order_by(table.c.id, table.c.name)
    ```

    이 메서드를 여러 번 호출하는 것은 모든 절을 이어 붙여 한 번 호출하는 것과 동등합니다. `None`만 단독으로 전달하면 기존의 모든 ORDER BY 기준을 취소할 수 있습니다. 그런 다음 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")를 다시 호출하여 새 ORDER BY 기준을 추가할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    # will erase all ORDER BY and ORDER BY new_col alone
    stmt = stmt.order_by(None).order_by(new_col)
    ```

    **매개변수:**
      ***clauses** –

      ORDER BY 절을 생성하는 데 사용될 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소입니다.

      또는 개별 항목이 문의 열 절 다른 곳에 있는 레이블의 문자열 이름일 수도 있으며, 이는 컨텍스트에 따라 백엔드별 방식으로 일치시켜 렌더링됩니다. ORDER BY 및 GROUP BY 표현식의 문자열 레이블 일치에 관한 배경 설명은 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)을 참고하세요.

    더 보기

    [ORDER BY](../tutorial/data_select.md#tutorial-order-by) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)outerjoin(*target: _JoinTargetArgument*, *onclause: _OnClauseArgument | None = None*, *, *full: bool = False*) → Self**
    왼쪽 외부 조인을 생성합니다.

    매개변수는 [`Select.join()`](#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 것과 같습니다.

    버전 1.4에서 변경: 이제 [`Select.outerjoin()`](#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")은 기존 SELECT의 FROM 절 안에 있는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 원본과 주어진 대상 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 사이에 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 생성한 다음, 이 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 새로 생성된 SELECT 문의 FROM 절에 추가합니다. 이는 전체 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 서브쿼리를 생성한 다음 그 서브쿼리를 대상에 조인하던 1.3의 동작에서 완전히 재작업된 것입니다.

    이는 **하위 호환되지 않는 변경**입니다. 이전 동작은 어차피 대부분의 데이터베이스가 거부하는 이름 없는 서브쿼리를 생성하여 대체로 쓸모가 없었습니다. 새 동작은 ORM에서 매우 성공적이었던 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드의 동작을 본떠 만들어졌으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 함께 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 사용하여 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 기능을 이용할 수 있도록 지원하기 위한 것입니다.

    이 변경에 관한 참고 사항은 [select().join() and outerjoin() add JOIN criteria to the current query, rather than creating a subquery](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-select-join)을 참고하세요.

    더 보기

    [명시적인 FROM 절과 JOIN](../tutorial/data_select.md#tutorial-select-join) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md)에 있음

    [조인](../orm/queryguide/select.md#orm-queryguide-joins) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

    [`Select.join()`](#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)outerjoin_from(*from_: _FromClauseArgument*, *target: _JoinTargetArgument*, *onclause: _OnClauseArgument | None = None*, *, *full: bool = False*) → Self**
    이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 기준에 대해 SQL LEFT OUTER JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 반환합니다.

    사용법은 `Select.join_from()`과 같습니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)params(*_ExecutableStatement__optionaldict: _CoreSingleExecuteParams | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ExecutableStatement`](#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement")의 [`ExecutableStatement.params()`](#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드

    제공된 bindparam 값을 가진 복사본을 반환합니다.

    bindparam 값이 주어진 딕셔너리로 설정된 이 Executable의 복사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo': None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo': 7}
    ```

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)prefix_with(prefixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    *상속 원본*: [`HasPrefixes`](#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes")의 [`HasPrefixes.prefix_with()`](#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with") 메서드

    문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다.

    이는 MySQL이 제공하는 것과 같은 백엔드별 접두사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = table.insert().prefix_with("LOW_PRIORITY", dialect="mysql")

    # MySQL 5.7 optimizer hints
    stmt = select(table).prefix_with("/*+ BKA(t1) */", dialect="mysql")
    ```

    [`HasPrefixes.prefix_with()`](#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with")를 여러 번 호출하여 여러 접두사를 지정할 수 있습니다.

    **매개변수:**
      - ***prefixes** – INSERT, UPDATE, DELETE 키워드 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접두사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)reduce_columns(*only_synonyms: bool = True*) → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    중복된 이름과 동등한 값을 가진 열이 열 절에서 제거된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다.

    여기서 “중복된”이란 외래 키를 기반으로 하거나 문의 WHERE 절에 있는 단순한 동등 비교를 통해 한 열이 다른 열을 참조하는 두 열을 의미합니다. 이 메서드의 주된 목적은 [`Select.set_label_style()`](#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style")처럼 테이블로 한정된 레이블을 사용할 필요 없이, 모든 열의 이름이 고유한 select 문을 자동으로 생성하는 것입니다.

    외래 키를 기반으로 열이 생략될 때는 참조되는 열이 유지됩니다. WHERE 동등성을 기반으로 열이 생략될 때는 열 절의 첫 번째 열이 유지됩니다.

    **매개변수:**
      **only_synonyms** – True이면 열 제거를 동등한 열과 이름이 같은 열로 제한합니다. 그렇지 않으면 다른 열과 동등한 모든 열이 제거됩니다.

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)replace_selectable(*old: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)scalar_subquery() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery") 메서드

    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    반환되는 객체는 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")의 인스턴스입니다.

    일반적으로 열 절에 열이 하나만 있는 select 문은 스칼라 표현식으로 사용할 수 있습니다. 그러면 스칼라 서브쿼리를 이를 둘러싸는 SELECT의 WHERE 절이나 열 절에서 사용할 수 있습니다.

    스칼라 서브쿼리는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드를 사용하여 생성할 수 있는 FROM 수준 서브쿼리와 구별된다는 점에 유의하세요.

    버전 1.4에서 변경: - the `.as_scalar()` method was renamed to
    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

    더 보기

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)select_from(froms: _FromClauseArgument*) → Self**
    주어진 FROM 표현식(들)이 FROM 객체 목록에 병합된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    table1 = table("t1", column("a"))
    table2 = table("t2", column("b"))
    s = select(table1.c.a).select_from(
        table1.join(table2, table1.c.a == table2.c.b)
    )
    ```

    “from” 목록은 각 요소의 아이덴티티에 대한 고유 집합이므로, 이미 존재하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 기타 선택 가능 객체를 추가해도 효과가 없습니다. 이미 존재하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 기타 선택 가능 객체를 참조하는 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 전달하면, 렌더링된 FROM 목록에서 해당 선택 가능 객체가 개별 요소로 나타나는 것을 숨기고 대신 JOIN 절로 렌더링하는 효과가 있습니다.

    [`Select.select_from()`](#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")의 일반적인 목적은 파생된 기본 FROM 절을 조인으로 교체하는 것이지만, FROM 절을 열 절에서 완전히 파생할 수 없는 경우 개별 테이블 요소로, 원하면 여러 번 호출할 수도 있습니다:

    ```python
    select(func.count("*")).select_from(table1)
    ```

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)selected_columns**
    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    이 컬렉션은 그 안의 열을 다른 SELECT 문 안에 직접 중첩할 수 없다는 점에서 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 다릅니다. SQL이 요구하는 필요한 괄호를 제공하는 서브쿼리를 먼저 적용해야 합니다.

    [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 경우 이 컬렉션은 “SELECT” 문 안에 렌더링될 것과 정확히 같으며, [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체는 주어진 그대로 직접 존재합니다. 예를 들면 다음과 같습니다:

    ```python
    col1 = column("q", Integer)
    col2 = column("p", Integer)
    stmt = select(col1, col2)
    ```

    위에서 `stmt.selected_columns`는 `col1` 및 `col2` 객체를 직접 포함하는 컬렉션입니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 기타 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 문의 경우, 컬렉션은 from 요소의 [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션에 있는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 사용합니다.

    [`Select.selected_columns`](#sqlalchemy.sql.expression.Select.selected_columns "sqlalchemy.sql.expression.Select.selected_columns") 컬렉션의 사용 사례는 추가 기준을 더할 때 기존 열을 참조할 수 있게 하는 것입니다. 예를 들면 다음과 같습니다:

    ```python
    def filter_on_id(my_select, id):
        return my_select.where(my_select.selected_columns["id"] == id)

    stmt = select(MyModel)

    # adds "WHERE id=:param" to the statement
    stmt = filter_on_id(stmt, 42)
    ```

    참고

    [`Select.selected_columns`](#sqlalchemy.sql.expression.Select.selected_columns "sqlalchemy.sql.expression.Select.selected_columns") 컬렉션에는 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하여 열 절에 설정된 표현식이 포함되지 않습니다. 이러한 표현식은 컬렉션에서 조용히 생략됩니다. [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소 안에서 일반 텍스트 열 표현식을 사용하려면 [`literal_column()`](sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소를 사용하세요.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)self_group(*against: OperatorType | None = None*) → SelectStatementGrouping | Self**
    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 명세에 따른 ‘그룹화’ 구성 요소를 반환합니다.

    이는 표현식에 포함할 수 있는 요소를 생성합니다. 이 메서드는 표현식을 생성할 때 필요에 따라 자동으로 호출되며 명시적으로 사용할 필요가 없다는 점에 유의하세요.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)set_label_style(*style: [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") 메서드

    지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다.

    사용할 수 있는 “레이블 스타일”은 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY"), [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL"), [`SelectLabelStyle.LABEL_STYLE_NONE`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")의 세 가지입니다. 기본 스타일은 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")입니다.

    최신 SQLAlchemy에서는 [`ColumnElement.label()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드를 활용하여 표현식별 레이블을 더 효과적으로 사용할 수 있으므로 일반적으로 레이블 지정 스타일을 변경할 필요가 없습니다. 이전 버전에서는 `LABEL_STYLE_TABLENAME_PLUS_COL`을 사용하여 서로 다른 테이블, 별칭 또는 서브쿼리의 같은 이름을 가진 열을 구별했습니다. 더 새로운 `LABEL_STYLE_DISAMBIGUATE_ONLY`는 이제 기존 이름과 충돌하는 이름에만 레이블을 적용하므로 이 레이블 지정의 영향이 최소화됩니다.

    이렇게 구별하는 근거는 주로 서브쿼리가 생성될 때 주어진 [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션에서 모든 열 표현식을 사용할 수 있게 하기 위한 것입니다.

    버전 1.4에 추가: - the
    [`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") method replaces the
    previous combination of `.apply_labels()`, `.with_labels()` and
    `use_labels=True` methods and/or parameters.

    더 보기

    [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")

    [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL")

    [`SelectLabelStyle.LABEL_STYLE_NONE`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")

    [`SelectLabelStyle.LABEL_STYLE_DEFAULT`](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)slice(*start: int*, *stop: int*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드

    슬라이스를 기반으로 이 문에 LIMIT / OFFSET을 적용합니다.

    시작 및 중지 인덱스는 Python 내장 `range()` 함수의 인수처럼 동작합니다. 이 메서드는 쿼리의 슬라이스를 얻기 위해 `LIMIT`/`OFFSET`을 사용하는 방법의 대안을 제공합니다.

    예를 들어,

    ```python
    stmt = select(User).order_by(User.id).slice(1, 3)
    ```

    다음과 같이 렌더링됩니다

    ```sql
    SELECT users.id AS users_id,
           users.name AS users_name
    FROM users ORDER BY users.id
    LIMIT ? OFFSET ?
    (2, 1)
    ```

    참고

    [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드는 [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")로 적용된 모든 절을 교체합니다.

    버전 1.4에 추가: ORM에서 일반화한 [`GenerativeSelect.slice()`](#sqlalchemy.sql.expression.GenerativeSelect.slice "sqlalchemy.sql.expression.GenerativeSelect.slice") 메서드를 추가했습니다.

    더 보기

    [`GenerativeSelect.limit()`](#sqlalchemy.sql.expression.GenerativeSelect.limit "sqlalchemy.sql.expression.GenerativeSelect.limit")

    [`GenerativeSelect.offset()`](#sqlalchemy.sql.expression.GenerativeSelect.offset "sqlalchemy.sql.expression.GenerativeSelect.offset")

    [`GenerativeSelect.fetch()`](#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)subquery(*name: str | None = None*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드

    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다.

    SQL 관점에서 서브쿼리는 다른 SELECT 문의 FROM 절에 놓을 수 있는, 괄호로 묶이고 이름이 지정된 구성 요소입니다.

    다음과 같은 SELECT 문이 주어지면:

    ```python
    stmt = select(table.c.id, table.c.name)
    ```

    위 문은 다음과 같은 모습일 수 있습니다.

    ```sql
    SELECT table.id, table.name FROM table
    ```

    서브쿼리 형식 자체는 똑같이 렌더링되지만, 다른 SELECT 문의 FROM 절에 포함되면 이름이 있는 하위 요소가 됩니다:

    ```python
    subq = stmt.subquery()
    new_stmt = select(subq)
    ```

    위 코드는 다음과 같이 렌더링됩니다.

    ```sql
    SELECT anon_1.id, anon_1.name
    FROM (SELECT table.id, table.name FROM table) AS anon_1
    ```

    역사적으로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")는 FROM 객체에서 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 호출하는 것과 동등합니다. 그러나 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체는 직접적인 FROM 객체가 아니므로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드가 더 명확한 의미 체계를 제공합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)suffix_with(suffixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    *상속 원본*: [`HasSuffixes`](#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes")의 [`HasSuffixes.suffix_with()`](#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with") 메서드

    문 전체의 뒤에 하나 이상의 표현식을 추가합니다.

    이는 특정 구성 요소에서 백엔드별 접미사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = (
        select(col1, col2)
        .cte()
        .suffix_with(
            "cycle empno set y_cycle to 1 default 0", dialect="oracle"
        )
    )
    ```

    [`HasSuffixes.suffix_with()`](#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with")를 여러 번 호출하여 여러 접미사를 지정할 수 있습니다.

    **매개변수:**
      - ***suffixes** – 대상 절 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접미사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)union(other: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `UNION`을 반환합니다.

    **매개변수:**
      - ***other** –

        UNION을 생성할 하나 이상의 요소입니다.

        버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.
      - ****kwargs** – 키워드 인수는 새로 생성되는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 객체의 생성자로 전달됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)union_all(other: _SelectStatementForCompoundArgument[Unpack[_Ts]]*) → [CompoundSelect](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")[Unpack[_Ts]]**
    위치 인수로 제공된 주어진 선택 가능 객체에 대한 이 select() 구성 요소의 SQL `UNION ALL`을 반환합니다.

    **매개변수:**
      - ***other** –

        UNION을 생성할 하나 이상의 요소입니다.

        버전 1.4.28에서 변경: 이제 여러 요소가 허용됩니다.
      - ****kwargs** – 키워드 인수는 새로 생성되는 [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 객체의 생성자로 전달됩니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)where(whereclause: _ColumnExpressionArgument[bool]*) → Self**
    주어진 표현식이 WHERE 절에 추가된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다.

  ***attribute* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)whereclause**
    이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문의 완성된 WHERE 절을 반환합니다.

    이는 현재 WHERE 기준 컬렉션을 단일 `BooleanClauseList` 구성 요소로 조립합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)with_for_update(*, *nowait: bool = False*, *read: bool = False*, *of: _ForUpdateOfArgument | None = None*, *skip_locked: bool = False*, *key_share: bool = False*) → Self**
    *상속 원본*: [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")의 [`GenerativeSelect.with_for_update()`](#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update") 메서드

    이 [`GenerativeSelect`](#sqlalchemy.sql.expression.GenerativeSelect "sqlalchemy.sql.expression.GenerativeSelect")에 `FOR UPDATE` 절을 지정합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table).with_for_update(nowait=True)
    ```

    PostgreSQL이나 Oracle Database와 같은 데이터베이스에서 위 코드는 다음과 같은 문을 렌더링합니다.

    ```sql
    SELECT table.a, table.b FROM table FOR UPDATE NOWAIT
    ```

    다른 백엔드에서는 `nowait` 옵션이 무시되고 대신 다음을 생성합니다.

    ```sql
    SELECT table.a, table.b FROM table FOR UPDATE
    ```

    인수 없이 호출하면 문은 접미사 `FOR UPDATE`와 함께 렌더링됩니다. 그런 다음 일반적인 데이터베이스별 변형을 허용하는 추가 인수를 제공할 수 있습니다.

    **매개변수:**
      - **nowait** – 불리언입니다. Oracle Database 및 PostgreSQL 방언에서 `FOR UPDATE NOWAIT`를 렌더링합니다.
      - **read** – 불리언입니다. MySQL에서는 `LOCK IN SHARE MODE`를, PostgreSQL에서는 `FOR SHARE`를 렌더링합니다. PostgreSQL에서 `nowait`와 결합하면 `FOR SHARE NOWAIT`를 렌더링합니다.
      - **of** – `FOR UPDATE OF` 절로 렌더링될 SQL 표현식 또는 SQL 표현식 요소의 리스트입니다(일반적으로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 또는 호환되는 표현식이며, 일부 백엔드에서는 테이블 표현식일 수도 있습니다). PostgreSQL, Oracle Database, 일부 MySQL 버전 및 기타 백엔드에서 지원될 수 있습니다. 백엔드에 따라 테이블 또는 열로 렌더링될 수 있습니다.
      - **skip_locked** – 불리언입니다. Oracle Database 및 PostgreSQL 방언에서 `FOR UPDATE SKIP LOCKED`를 렌더링하거나, `read=True`도 지정된 경우 `FOR SHARE SKIP LOCKED`를 렌더링합니다.
      - **key_share** – 불리언입니다. PostgreSQL 방언에서 `FOR NO KEY UPDATE`를 렌더링하거나, `read=True`와 결합하면 `FOR KEY SHARE`를 렌더링합니다.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)with_hint(*selectable: _FromClauseArgument*, *text: str*, *dialect_name: str = '*'*) → Self**
    *상속 원본*: `HasHints`의 `HasHints.with_hint()` 메서드

    주어진 선택 가능 객체에 대한 인덱싱 힌트나 다른 실행 컨텍스트 힌트를 이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 추가합니다.

    팁

    [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 메서드는 **방언별로 정해진** 위치에 **단일 테이블에만 해당하는** 힌트를 문에 추가합니다. MySQL이나 Oracle Database의 경우처럼 SELECT 키워드 앞쪽, 문의 **시작 부분**에 제네릭 옵티마이저 힌트를 추가하려면 [`Select.prefix_with()`](#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 메서드를 사용하세요. PostgreSQL의 경우처럼 문의 **끝**에 옵티마이저 힌트를 추가하려면 [`Select.with_statement_hint()`](#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint") 메서드를 사용하세요.

    힌트의 텍스트는 `selectable` 인수로 전달된 주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 기준으로, 사용 중인 데이터베이스 백엔드에 적절한 위치에 렌더링됩니다. 방언 구현은 보통 토큰 `%(name)s`와 함께 Python 문자열 치환 구문을 사용하여 테이블이나 별칭의 이름을 렌더링합니다. 예를 들어 Oracle Database를 사용할 때 다음 코드는:

    ```python
    select(mytable).with_hint(mytable, "index(%(name)s ix_mytable)")
    ```

    다음과 같은 SQL로 렌더링됩니다.

    ```sql
    select /*+ index(mytable ix_mytable) */ ... from mytable
    ```

    `dialect_name` 옵션은 특정 힌트의 렌더링을 특정 백엔드로 제한합니다. 예를 들어 Oracle Database와 MSSql에 대한 힌트를 동시에 추가하려면 다음과 같이 합니다:

    ```python
    select(mytable).with_hint(
        mytable, "index(%(name)s ix_mytable)", "oracle"
    ).with_hint(mytable, "WITH INDEX ix_mytable", "mssql")
    ```

    더 보기

    [`Select.with_statement_hint()`](#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")

    [`Select.prefix_with()`](#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") - MySQL이나 Oracle Database 옵티마이저 힌트 같은 일부 데이터베이스별 HINT 구문에도 적합할 수 있는 제네릭 SELECT 접두사 지정

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)with_only_columns(entities: _ColumnsClauseArgument[Any]*, *maintain_column_froms: bool = False*, *_Select__kw: Any*) → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]]**
    열 절이 주어진 엔티티로 교체된 새 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 반환합니다.

    기본적으로 이 메서드는 원래 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 주어진 엔티티로 호출된 것과 정확히 동등합니다. 예를 들어 다음 문은:

    ```python
    s = select(table1.c.a, table1.c.b)
    s = s.with_only_columns(table1.c.b)
    ```

    다음과 정확히 동등해야 합니다:

    ```python
    s = select(table1.c.b)
    ```

    이 동작 모드에서 [`Select.with_only_columns()`](#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")는 문의 FROM 절이 명시되지 않은 경우 이를 동적으로 변경하기도 합니다. 현재 열 절이 암시하는 FROM을 포함하여 기존 FROM 집합을 유지하려면 [`Select.with_only_columns.maintain_column_froms`](#sqlalchemy.sql.expression.Select.with_only_columns.params.maintain_column_froms "sqlalchemy.sql.expression.Select.with_only_columns") 매개변수를 추가하세요:

    ```python
    s = select(table1.c.a, table2.c.b)
    s = s.with_only_columns(table1.c.a, maintain_column_froms=True)
    ```

    위 매개변수는 다음을 호출한 것처럼 열 컬렉션의 유효한 FROM을 [`Select.select_from()`](#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드로 옮깁니다:

    ```python
    s = select(table1.c.a, table2.c.b)
    s = s.select_from(table1, table2).with_only_columns(table1.c.a)
    ```

    [`Select.with_only_columns.maintain_column_froms`](#sqlalchemy.sql.expression.Select.with_only_columns.params.maintain_column_froms "sqlalchemy.sql.expression.Select.with_only_columns") 매개변수는 [`Select.columns_clause_froms`](#sqlalchemy.sql.expression.Select.columns_clause_froms "sqlalchemy.sql.expression.Select.columns_clause_froms") 컬렉션을 활용하여 다음과 동등한 연산을 수행합니다:

    ```python
    s = select(table1.c.a, table2.c.b)
    s = s.select_from(*s.columns_clause_froms).with_only_columns(table1.c.a)
    ```

    **매개변수:**
      - ***entities** – 사용할 열 표현식입니다.
      - **maintain_column_froms** –

        현재 열 절에서 암시되는 FROM 목록이 먼저 [`Select.select_from()`](#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드로 옮겨지도록 보장하는 불리언 매개변수입니다.

        버전 1.4.23에 추가.

  ***method* [`sqlalchemy.sql.expression.Select.`](#sqlalchemy.sql.expression.Select)with_statement_hint(*text: str*, *dialect_name: str = '*'*) → Self**
    *상속 원본*: `HasHints`의 `HasHints.with_statement_hint()` 메서드

    이 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 문 힌트를 추가합니다.

    팁

    [`Select.with_statement_hint()`](#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")는 일반적으로 SELECT 문의 **맨 끝에** 힌트를 추가합니다. 옵티마이저 힌트 같은 방언별 힌트를 SELECT 키워드 뒤, SELECT 문의 **앞쪽**에 두려면 자유로운 공간에는 [`Select.prefix_with()`](#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 메서드를 사용하고, 테이블별 힌트에는 방언별로 정해진 위치에 힌트를 두는 [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")를 사용할 수 있습니다.

    이 메서드는 개별 테이블을 요구하지 않고 대신 문 전체에 적용된다는 점을 제외하면 [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")와 비슷합니다.

    여기의 힌트는 백엔드 데이터베이스에만 해당하며, 격리 수준, 파일 지시어, 가져오기 지시어 등의 지시어를 포함할 수 있습니다.

    더 보기

    [`Select.with_hint()`](#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")

    [`Select.prefix_with()`](#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") - MySQL이나 Oracle Database 옵티마이저 힌트 같은 일부 데이터베이스별 HINT 구문에도 적합할 수 있는 제네릭 SELECT 접두사 지정

***class* sqlalchemy.sql.expression.Selectable**
  *상속 원본*: [`sqlalchemy.sql.expression.ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")

  클래스를 선택 가능한 것으로 표시합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [compile](#sqlalchemy.sql.expression.Selectable.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [corresponding_column](#sqlalchemy.sql.expression.Selectable.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.Selectable.exported_columns) | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [get_children](#sqlalchemy.sql.expression.Selectable.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.Selectable.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.Selectable.is_derived_from)() | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.Selectable.lateral)() | 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [replace_selectable](#sqlalchemy.sql.expression.Selectable.replace_selectable)() | [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***attribute* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)exported_columns**
    *상속 원본*: [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 [`ReturnsRows.exported_columns`](#sqlalchemy.sql.expression.ReturnsRows.exported_columns "sqlalchemy.sql.expression.ReturnsRows.exported_columns") 어트리뷰트

    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    “내보낸” 열은 이 SQL 구성 요소가 렌더링하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식의 컬렉션을 나타냅니다. 주된 종류로는 테이블, 조인 또는 서브쿼리와 같은 FROM 절의 “FROM 절 열”, SELECT 문의 “열 절”에 있는 열인 “SELECT된 열”, 그리고 DML 문의 RETURNING 열이 있습니다.

    버전 1.4에 추가.

    더 보기

    [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns")

    [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns")

  ***method* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    *상속 원본*: [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 [`ReturnsRows.is_derived_from()`](#sqlalchemy.sql.expression.ReturnsRows.is_derived_from "sqlalchemy.sql.expression.ReturnsRows.is_derived_from") 메서드

    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)lateral(*name: str | None = None*) → LateralFromClause**
    이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***method* [`sqlalchemy.sql.expression.Selectable.`](#sqlalchemy.sql.expression.Selectable)replace_selectable(*old: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

***class* sqlalchemy.sql.expression.SelectBase**
  *상속 원본*: `sqlalchemy.sql.roles.SelectStatementRole`, `sqlalchemy.sql.roles.DMLSelectRole`, `sqlalchemy.sql.roles.CompoundElementRole`, `sqlalchemy.sql.roles.InElementRole`, [`sqlalchemy.sql.expression.HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE"), `sqlalchemy.sql.annotation.SupportsCloneAnnotations`, [`sqlalchemy.sql.expression.Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")

  SELECT 문의 기본 클래스입니다.

  여기에는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect"), [`TextualSelect`](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")가 포함됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [add_cte](#sqlalchemy.sql.expression.SelectBase.add_cte)() | 이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다. |
  | [alias](#sqlalchemy.sql.expression.SelectBase.alias)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다. |
  | [as_scalar](#sqlalchemy.sql.expression.SelectBase.as_scalar)() |  |
  | [compile](#sqlalchemy.sql.expression.SelectBase.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [corresponding_column](#sqlalchemy.sql.expression.SelectBase.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [cte](#sqlalchemy.sql.expression.SelectBase.cte)() | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
  | [exists](#sqlalchemy.sql.expression.SelectBase.exists)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.SelectBase.exported_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [get_children](#sqlalchemy.sql.expression.SelectBase.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_label_style](#sqlalchemy.sql.expression.SelectBase.get_label_style)() | 현재 레이블 스타일을 조회합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.SelectBase.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [into](#sqlalchemy.sql.expression.SelectBase.into)() | 이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.SelectBase.is_derived_from)() | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |
  | [label](#sqlalchemy.sql.expression.SelectBase.label)() | 레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.SelectBase.lateral)() | 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [name_cte_columns](#sqlalchemy.sql.expression.SelectBase.name_cte_columns) | CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다. |
  | [replace_selectable](#sqlalchemy.sql.expression.SelectBase.replace_selectable)() | [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |
  | [scalar_subquery](#sqlalchemy.sql.expression.SelectBase.scalar_subquery)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [selected_columns](#sqlalchemy.sql.expression.SelectBase.selected_columns) | 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [set_label_style](#sqlalchemy.sql.expression.SelectBase.set_label_style)() | 지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다. |
  | [subquery](#sqlalchemy.sql.expression.SelectBase.subquery)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)add_cte(ctes: [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")*, *nest_here: bool = False*) → Self**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드

    이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다.

    이 메서드는 주어진 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 부모 문과 연관시켜, 문이나 하위 select의 다른 곳에서 참조되지 않더라도 각각이 최종 문의 WITH 절에 무조건 렌더링되게 합니다.

    선택적 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 True로 설정하면, 이 문이 더 큰 문 안의 서브쿼리로 렌더링되더라도 주어진 각 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 최종 렌더링된 문의 맨 위로 이동하지 않고 이 문과 함께 직접 렌더링되는 WITH 절에 렌더링되는 효과가 있습니다.

    이 메서드에는 두 가지 일반적인 용도가 있습니다. 하나는 명시적으로 참조되지 않으면서 어떤 목적을 수행하는 CTE 문을 포함하는 것입니다. 예를 들어 INSERT 또는 UPDATE와 같은 DML 문을, 그 결과를 간접적으로 활용할 수 있는 주 문에 인라인 CTE로 포함하는 사용 사례가 있습니다. 다른 하나는 더 큰 문에 중첩될 수 있는 특정 문을 기준으로 직접 렌더링된 상태로 남아야 하는 특정 CTE 구성 요소의 정확한 배치를 제어하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import table, column, select

    t = table("t", column("c1"), column("c2"))

    ins = t.insert().values({"c1": "x", "c2": "y"}).cte()

    stmt = select(t).add_cte(ins)
    ```

    다음을 렌더링합니다.

    ```sql
    WITH anon_1 AS (
        INSERT INTO t (c1, c2) VALUES (:param_1, :param_2)
    )
    SELECT t.c1, t.c2
    FROM t
    ```

    위에서 “anon_1” CTE는 SELECT 문에서 참조되지 않지만 여전히 INSERT 문을 실행하는 작업을 수행합니다.

    비슷하게 DML 관련 컨텍스트에서 PostgreSQL [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 구성 요소를 사용하여 “upsert”를 생성합니다:

    ```python
    from sqlalchemy import table, column
    from sqlalchemy.dialects.postgresql import insert

    t = table("t", column("c1"), column("c2"))

    delete_statement_cte = t.delete().where(t.c.c1 < 1).cte("deletions")

    insert_stmt = insert(t).values({"c1": 1, "c2": 2})
    update_statement = insert_stmt.on_conflict_do_update(
        index_elements=[t.c.c1],
        set_={
            "c1": insert_stmt.excluded.c1,
            "c2": insert_stmt.excluded.c2,
        },
    ).add_cte(delete_statement_cte)

    print(update_statement)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    WITH deletions AS (
        DELETE FROM t WHERE t.c1 < %(c1_1)s
    )
    INSERT INTO t (c1, c2) VALUES (%(c1)s, %(c2)s)
    ON CONFLICT (c1) DO UPDATE SET c1 = excluded.c1, c2 = excluded.c2
    ```

    버전 1.4.21에 추가.

    **매개변수:**
      - ***ctes** –

        0개 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소입니다.

        버전 2.0에서 변경: 여러 CTE 인스턴스가 허용됩니다
      - **nest_here** –

        True이면 주어진 CTE는 이 [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")에 추가될 때 [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 플래그를 `True`로 지정한 것처럼 렌더링됩니다. 주어진 CTE가 외부를 둘러싸는 문에서도 참조되지 않는다고 가정하면, 이 플래그가 주어졌을 때 해당 CTE는 이 문의 수준에서 렌더링되어야 합니다.

        버전 2.0에 추가.

        더 보기

        [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)alias(*name: str | None = None*, *flat: bool = False*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다.

    ([`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 달리) [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 경우, 이는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 함께 사용되는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 대체로 똑같이 동작하는 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 반환합니다.

    버전 1.4에서 변경: 이제 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)as_scalar() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    버전 1.4부터 폐지됨: [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.corresponding_column()`](#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") 메서드

    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드

    새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

    공통 테이블 표현식은 SELECT 문이 “WITH”라는 절을 사용하여 주 문과 함께 지정된 보조 문을 활용할 수 있게 하는 SQL 표준입니다. UNION에 관한 특별한 의미 체계를 사용하여, SELECT 문이 이전에 선택된 행 집합을 활용할 수 있는 “재귀” 쿼리를 허용할 수도 있습니다.

    일부 데이터베이스에서는 CTE를 DML 구성 요소인 UPDATE, INSERT, DELETE에도 적용할 수 있으며, RETURNING과 결합될 때 CTE 행의 원본으로도, CTE 행의 소비자로도 사용할 수 있습니다.

    SQLAlchemy는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 비슷하게 취급되는 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체를 감지하여, 문의 FROM 절과 문의 맨 위에 있는 WITH 절에 전달될 특별한 요소로 다룹니다.

    PostgreSQL “MATERIALIZED” 및 “NOT MATERIALIZED”와 같은 특별한 접두사는 `CTE.prefix_with()` 메서드를 사용하여 설정할 수 있습니다.

    **매개변수:**
      - **name** – 공통 테이블 표현식에 지정할 이름입니다. [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")와 마찬가지로 이름을 `None`으로 둘 수 있으며, 이 경우 쿼리 컴파일 시점에 익명 심볼이 사용됩니다.
      - **recursive** – `True`이면 `WITH RECURSIVE`를 렌더링합니다. 재귀 공통 테이블 표현식은 이미 선택된 행에서 행을 파생하기 위해 UNION ALL과 함께 사용하도록 만들어졌습니다.
      - **nesting** –

        `True`이면 CTE가 참조되는 문에 로컬로 CTE를 렌더링합니다. 더 복잡한 시나리오에서는 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 사용하는 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 특정 CTE의 정확한 배치를 더 세심하게 제어할 수도 있습니다.

        버전 1.4.24에 추가.

        더 보기

        [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")

    다음 예제에는 <https://www.postgresql.org/docs/current/static/queries-with.html>에 있는 PostgreSQL 문서의 예제 두 개와 추가 예제가 포함되어 있습니다.

    예제 1, 비재귀:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    orders = Table(
        "orders",
        metadata,
        Column("region", String),
        Column("amount", Integer),
        Column("product", String),
        Column("quantity", Integer),
    )

    regional_sales = (
        select(orders.c.region, func.sum(orders.c.amount).label("total_sales"))
        .group_by(orders.c.region)
        .cte("regional_sales")
    )

    top_regions = (
        select(regional_sales.c.region)
        .where(
            regional_sales.c.total_sales
            > select(func.sum(regional_sales.c.total_sales) / 10)
        )
        .cte("top_regions")
    )

    statement = (
        select(
            orders.c.region,
            orders.c.product,
            func.sum(orders.c.quantity).label("product_units"),
            func.sum(orders.c.amount).label("product_sales"),
        )
        .where(orders.c.region.in_(select(top_regions.c.region)))
        .group_by(orders.c.region, orders.c.product)
    )

    result = conn.execute(statement).fetchall()
    ```

    예제 2, WITH RECURSIVE:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    parts = Table(
        "parts",
        metadata,
        Column("part", String),
        Column("sub_part", String),
        Column("quantity", Integer),
    )

    included_parts = (
        select(parts.c.sub_part, parts.c.part, parts.c.quantity)
        .where(parts.c.part == "our part")
        .cte(recursive=True)
    )

    incl_alias = included_parts.alias()
    parts_alias = parts.alias()
    included_parts = included_parts.union_all(
        select(
            parts_alias.c.sub_part, parts_alias.c.part, parts_alias.c.quantity
        ).where(parts_alias.c.part == incl_alias.c.sub_part)
    )

    statement = select(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)

    result = conn.execute(statement).fetchall()
    ```

    예제 3, CTE와 함께 UPDATE 및 INSERT를 사용하는 upsert:

    ```python
    from datetime import date
    from sqlalchemy import (
        MetaData,
        Table,
        Column,
        Integer,
        Date,
        select,
        literal,
        and_,
        exists,
    )

    metadata = MetaData()

    visitors = Table(
        "visitors",
        metadata,
        Column("product_id", Integer, primary_key=True),
        Column("date", Date, primary_key=True),
        Column("count", Integer),
    )

    # add 5 visitors for the product_id == 1
    product_id = 1
    day = date.today()
    count = 5

    update_cte = (
        visitors.update()
        .where(
            and_(visitors.c.product_id == product_id, visitors.c.date == day)
        )
        .values(count=visitors.c.count + count)
        .returning(literal(1))
        .cte("update_cte")
    )

    upsert = visitors.insert().from_select(
        [visitors.c.product_id, visitors.c.date, visitors.c.count],
        select(literal(product_id), literal(day), literal(count)).where(
            ~exists(update_cte.select())
        ),
    )

    connection.execute(upsert)
    ```

    예제 4, 중첩 CTE(SQLAlchemy 1.4.24 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte(
        "value_a", nesting=True
    )

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = select(value_a_nested.c.n).cte("value_b")

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    위 쿼리는 두 번째 CTE를 첫 번째 CTE 안에 중첩하여 렌더링하며, 아래에 인라인 매개변수와 함께 표시했습니다.

    ```sql
    WITH
        value_a AS
            (SELECT 'root' AS n),
        value_b AS
            (WITH value_a AS
                (SELECT 'nesting' AS n)
            SELECT value_a.n AS n FROM value_a)
    SELECT value_a.n AS a, value_b.n AS b
    FROM value_a, value_b
    ```

    같은 CTE를 다음과 같이 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 설정할 수 있습니다(SQLAlchemy 2.0 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte("value_a")

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = (
        select(value_a_nested.c.n)
        .add_cte(value_a_nested, nest_here=True)
        .cte("value_b")
    )

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    예제 5, 비선형 CTE(SQLAlchemy 1.4.28 이상):

    ```python
    edge = Table(
        "edge",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("left", Integer),
        Column("right", Integer),
    )

    root_node = select(literal(1).label("node")).cte("nodes", recursive=True)

    left_edge = select(edge.c.left).join(
        root_node, edge.c.right == root_node.c.node
    )
    right_edge = select(edge.c.right).join(
        root_node, edge.c.left == root_node.c.node
    )

    subgraph_cte = root_node.union(left_edge, right_edge)

    subgraph = select(subgraph_cte)
    ```

    위 쿼리는 재귀 CTE 안에 2개의 UNION을 렌더링합니다.

    ```sql
    WITH RECURSIVE nodes(node) AS (
            SELECT 1 AS node
        UNION
            SELECT edge."left" AS "left"
            FROM edge JOIN nodes ON edge."right" = nodes.node
        UNION
            SELECT edge."right" AS "right"
            FROM edge JOIN nodes ON edge."left" = nodes.node
    )
    SELECT nodes.node FROM nodes
    ```

    더 보기

    [`Query.cte()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.cte "sqlalchemy.orm.Query.cte") - [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")의 ORM 버전.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)exists() → [Exists](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.selectable.Exists")**
    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다.

    반환되는 객체는 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")의 인스턴스입니다.

    더 보기

    [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")

    [EXISTS 서브쿼리](../tutorial/data_select.md#tutorial-exists) - [2.0 스타일](../glossary.md#term-2.0-style) 튜토리얼.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)exported_columns**
    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체의 “내보낸” 열은 [`SelectBase.selected_columns`](#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 컬렉션과 같은 의미입니다.

    버전 1.4에 추가.

    더 보기

    [`Select.exported_columns`](#sqlalchemy.sql.expression.Select.exported_columns "sqlalchemy.sql.expression.Select.exported_columns")

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns")

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)get_label_style() → [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")**
    현재 레이블 스타일을 조회합니다.

    서브클래스가 구현합니다.

  ***attribute* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)into(*target: str*, *, *metadata: 'MetaData' | None = None*, *schema: str | None = None*, *temporary: bool = False*, *if_not_exists: bool = False*) → [CreateTableAs](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")**
    이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다.

    이 메서드는 SELECT 및 UNION과 같은 복합 SELECT에서 `CREATE TABLE ... AS` 문을 생성하는 편리한 방법을 제공합니다. 새 테이블은 SELECT 목록과 일치하는 열로 생성됩니다.

    포함된 모든 백엔드에서 지원되며, 이 구성 요소는 SQL Server를 제외한 모든 백엔드에서 `CREATE TABLE...AS`를 내보내고, SQL Server에서는 대신 `SELECT..INTO` 문을 내보냅니다.

    e.g.:

    ```python
    from sqlalchemy import select

    # Create a new table from a SELECT
    stmt = (
        select(users.c.id, users.c.name)
        .where(users.c.status == "active")
        .into("active_users")
    )

    with engine.begin() as conn:
        conn.execute(stmt)

    # With optional flags
    stmt = (
        select(users.c.id)
        .where(users.c.status == "inactive")
        .into("inactive_users", schema="analytics", if_not_exists=True)
    )
    ```

    버전 2.1에 추가.

    **매개변수:**
      - **target** – 생성할 테이블의 이름을 나타내는 문자열입니다. 한정되지 않은 이름이어야 합니다. 한정하려면 `schema` 매개변수를 사용하세요.
      - **metadata** – 선택적 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")입니다. 제공하면 [`CreateTableAs.table`](metadata.md#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트를 통해 사용할 수 있는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관됩니다. 그렇지 않으면 비어 있는 새 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 생성됩니다.
      - **schema** – 새 테이블의 선택적 스키마 이름입니다.
      - **temporary** – True이면 지원되는 경우 임시 테이블을 생성합니다
      - **if_not_exists** – True이면 지원되는 경우 IF NOT EXISTS 절을 추가합니다

    **반환:**
      [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소입니다.

    더 보기

    [CreateTableAs나 Select.into() 사용하기](metadata.md#metadata-create-table-as) - [MetaData로 데이터베이스 기술하기](metadata.md#metadata-toplevel)에 있음

    [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    *상속 원본*: [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 [`ReturnsRows.is_derived_from()`](#sqlalchemy.sql.expression.ReturnsRows.is_derived_from "sqlalchemy.sql.expression.ReturnsRows.is_derived_from") 메서드

    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)label(*name: str | None*) → [Label](sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[Any]**
    레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    더 보기

    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)lateral(*name: str | None = None*) → LateralFromClause**
    이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***attribute* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)name_cte_columns*: bool* *= False***
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.name_cte_columns`](#sqlalchemy.sql.expression.HasCTE.name_cte_columns "sqlalchemy.sql.expression.HasCTE.name_cte_columns") 어트리뷰트

    CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다.

    버전 2.0.42에 추가.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)replace_selectable(*old: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)scalar_subquery() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    반환되는 객체는 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")의 인스턴스입니다.

    일반적으로 열 절에 열이 하나만 있는 select 문은 스칼라 표현식으로 사용할 수 있습니다. 그러면 스칼라 서브쿼리를 이를 둘러싸는 SELECT의 WHERE 절이나 열 절에서 사용할 수 있습니다.

    스칼라 서브쿼리는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드를 사용하여 생성할 수 있는 FROM 수준 서브쿼리와 구별된다는 점에 유의하세요.

    버전 1.4에서 변경: - the `.as_scalar()` method was renamed to
    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

    더 보기

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  ***attribute* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)selected_columns**
    이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    이 컬렉션은 그 안의 열을 다른 SELECT 문 안에 직접 중첩할 수 없다는 점에서 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 다릅니다. SQL이 요구하는 필요한 괄호를 제공하는 서브쿼리를 먼저 적용해야 합니다.

    참고

    [`SelectBase.selected_columns`](#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 컬렉션에는 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하여 열 절에 설정된 표현식이 포함되지 않습니다. 이러한 표현식은 컬렉션에서 조용히 생략됩니다. [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소 안에서 일반 텍스트 열 표현식을 사용하려면 [`literal_column()`](sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소를 사용하세요.

    더 보기

    [`Select.selected_columns`](#sqlalchemy.sql.expression.Select.selected_columns "sqlalchemy.sql.expression.Select.selected_columns")

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)set_label_style(*style: [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")*) → Self**
    지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다.

    서브클래스가 구현합니다.

  ***method* [`sqlalchemy.sql.expression.SelectBase.`](#sqlalchemy.sql.expression.SelectBase)subquery(*name: str | None = None*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다.

    SQL 관점에서 서브쿼리는 다른 SELECT 문의 FROM 절에 놓을 수 있는, 괄호로 묶이고 이름이 지정된 구성 요소입니다.

    다음과 같은 SELECT 문이 주어지면:

    ```python
    stmt = select(table.c.id, table.c.name)
    ```

    위 문은 다음과 같은 모습일 수 있습니다.

    ```sql
    SELECT table.id, table.name FROM table
    ```

    서브쿼리 형식 자체는 똑같이 렌더링되지만, 다른 SELECT 문의 FROM 절에 포함되면 이름이 있는 하위 요소가 됩니다:

    ```python
    subq = stmt.subquery()
    new_stmt = select(subq)
    ```

    위 코드는 다음과 같이 렌더링됩니다.

    ```sql
    SELECT anon_1.id, anon_1.name
    FROM (SELECT table.id, table.name FROM table) AS anon_1
    ```

    역사적으로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")는 FROM 객체에서 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 호출하는 것과 동등합니다. 그러나 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체는 직접적인 FROM 객체가 아니므로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드가 더 명확한 의미 체계를 제공합니다.

    버전 1.4에 추가.

***class* sqlalchemy.sql.expression.Subquery**
  *상속 원본*: [`sqlalchemy.sql.expression.AliasedReturnsRows`](#sqlalchemy.sql.expression.AliasedReturnsRows "sqlalchemy.sql.expression.AliasedReturnsRows")

  SELECT의 서브쿼리를 나타냅니다.

  [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")는 [`Select`](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`CompoundSelect`](#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect"), [`TextualSelect`](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")를 포함하는 모든 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 서브클래스에서 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드 또는 편의를 위한 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드를 호출하여 생성합니다. FROM 절에 렌더링될 때 괄호 안의 SELECT 문 본문과, 그 뒤에 모든 “별칭” 객체를 정의하는 일반적인 “AS <somename>”을 나타냅니다.

  [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 매우 비슷하며 동등한 방식으로 사용할 수 있습니다. [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")와 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")의 차이점은 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")는 항상 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 포함하고 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")는 항상 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체를 포함한다는 것입니다.

  버전 1.4에 추가: 이제 SELECT 문의 별칭이 지정된 버전을 제공하는 역할을 하는 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 클래스가 추가되었습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [as_scalar](#sqlalchemy.sql.expression.Subquery.as_scalar)() |  |
  | [inherit_cache](#sqlalchemy.sql.expression.Subquery.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |

  ***method* [`sqlalchemy.sql.expression.Subquery.`](#sqlalchemy.sql.expression.Subquery)as_scalar() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    버전 1.4부터 폐지됨: 버전 1.4 이전에 `Alias.as_scalar()`였던 [`Subquery.as_scalar()`](#sqlalchemy.sql.expression.Subquery.as_scalar "sqlalchemy.sql.expression.Subquery.as_scalar") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 서브쿼리 객체를 생성하기 전에 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 [`Select.scalar_subquery()`](#sqlalchemy.sql.expression.Select.scalar_subquery "sqlalchemy.sql.expression.Select.scalar_subquery") 메서드를 사용하거나, ORM에서는 [`Query.scalar_subquery()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.scalar_subquery "sqlalchemy.orm.Query.scalar_subquery") 메서드를 사용하세요.

  ***attribute* [`sqlalchemy.sql.expression.Subquery.`](#sqlalchemy.sql.expression.Subquery)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

***class* sqlalchemy.sql.expression.TableClause**
  *상속 원본*: `sqlalchemy.sql.roles.DMLTableRole`, `sqlalchemy.sql.expression.Immutable`, `sqlalchemy.sql.expression.NamedFromClause`

  최소한의 “테이블” 구성 요소를 나타냅니다.

  이는 이름, 일반적으로 [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 함수로 생성되는 열의 컬렉션, 그리고 스키마만 갖는 경량 테이블 객체입니다:

  ```python
  from sqlalchemy import table, column

  user = table(
      "user",
      column("id"),
      column("name"),
      column("description"),
  )
  ```

  [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause") 구성 요소는 더 흔히 사용되는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 기반 역할을 하며, `.c.` 컬렉션과 문 생성 메서드를 포함하여 일반적인 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서비스 집합을 제공합니다.

  제약 조건, 다른 테이블에 대한 참조, [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 수준 서비스 지원을 포함하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 모든 추가 스키마 수준 서비스를 제공하지는 **않습니다**. 더 완전한 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 없을 때 빠르게 SQL 문을 생성하는 데 사용하는 임시 구성 요소로 그 자체로 유용합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [alias](#sqlalchemy.sql.expression.TableClause.alias)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 별칭을 반환합니다. |
  | [append_column](#sqlalchemy.sql.expression.TableClause.append_column)() | 이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 추가합니다. |
  | [c](#sqlalchemy.sql.expression.TableClause.c) | [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns")의 동의어입니다 |
  | [columns](#sqlalchemy.sql.expression.TableClause.columns) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 유지하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 이름 기반 컬렉션입니다. |
  | [compare](#sqlalchemy.sql.expression.TableClause.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.sql.expression.TableClause.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [corresponding_column](#sqlalchemy.sql.expression.TableClause.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [delete](#sqlalchemy.sql.expression.TableClause.delete)() | 이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소를 생성합니다. |
  | [description](#sqlalchemy.sql.expression.TableClause.description) |  |
  | [entity_namespace](#sqlalchemy.sql.expression.TableClause.entity_namespace) | SQL 표현식에서 이름 기반 접근에 사용하는 네임스페이스를 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.TableClause.exported_columns) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [foreign_keys](#sqlalchemy.sql.expression.TableClause.foreign_keys) | 이 FromClause가 참조하는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션을 반환합니다. |
  | [get_children](#sqlalchemy.sql.expression.TableClause.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [implicit_returning](#sqlalchemy.sql.expression.TableClause.implicit_returning) | [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")는 기본 키나 열 수준 기본값을 가질 수 없으므로 암묵적 returning이 적용되지 않습니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.TableClause.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [insert](#sqlalchemy.sql.expression.TableClause.insert)() | 이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 생성합니다. |
  | [insert_column](#sqlalchemy.sql.expression.TableClause.insert_column)() | 이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 특정 위치에 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 삽입합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.TableClause.is_derived_from)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다. |
  | [join](#sqlalchemy.sql.expression.TableClause.join)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.TableClause.lateral)() | 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [outerjoin](#sqlalchemy.sql.expression.TableClause.outerjoin)() | “isouter” 플래그를 True로 설정하여 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다. |
  | [params](#sqlalchemy.sql.expression.TableClause.params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [primary_key](#sqlalchemy.sql.expression.TableClause.primary_key) | 이 `_selectable.FromClause`의 기본 키를 구성하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션을 반환합니다. |
  | [replace_selectable](#sqlalchemy.sql.expression.TableClause.replace_selectable)() | [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |
  | [schema](#sqlalchemy.sql.expression.TableClause.schema) | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 ‘schema’ 어트리뷰트를 정의합니다. |
  | [select](#sqlalchemy.sql.expression.TableClause.select)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 SELECT를 반환합니다. |
  | [self_group](#sqlalchemy.sql.expression.TableClause.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [table_valued](#sqlalchemy.sql.expression.TableClause.table_valued)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 `TableValuedColumn` 객체를 반환합니다. |
  | [tablesample](#sqlalchemy.sql.expression.TableClause.tablesample)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 TABLESAMPLE 별칭을 반환합니다. |
  | [unique_params](#sqlalchemy.sql.expression.TableClause.unique_params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [update](#sqlalchemy.sql.expression.TableClause.update)() | 이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소를 생성합니다. |
  | [with_cols](#sqlalchemy.sql.expression.TableClause.with_cols)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 특정 [`TypedColumns`](metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대한 제네릭으로 캐스팅합니다. |

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)alias(*name: str | None = None*, *flat: bool = False*) → NamedFromClause[_KeyColCC_co]**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 별칭을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    a2 = some_table.alias("a2")
    ```

    위 코드는 모든 SELECT 문에서 FROM 절로 사용할 수 있는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체를 만듭니다.

    더 보기

    [별칭 사용하기](../tutorial/data_select.md#tutorial-using-aliases)

    [`alias()`](#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias")

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)append_column(*column: [ColumnClause](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.elements.ColumnClause")[Any]*) → None**
    이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 추가합니다.

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)c**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.c`](#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 어트리뷰트

    [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns")의 동의어입니다

    **반환:**
      a [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)columns**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 어트리뷰트

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 유지하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 이름 기반 컬렉션입니다.

    [`columns`](#sqlalchemy.sql.expression.TableClause.columns "sqlalchemy.sql.expression.TableClause.columns"), 즉 [`c`](#sqlalchemy.sql.expression.TableClause.c "sqlalchemy.sql.expression.TableClause.c") 컬렉션은 테이블에 바인딩된 열이나 다른 선택 가능 객체에 바인딩된 열을 사용하여 SQL 표현식을 생성하는 관문입니다:

    ```python
    select(mytable).where(mytable.c.somecolumn == 5)
    ```

    **반환:**
      [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 객체입니다.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.corresponding_column()`](#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") 메서드

    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)delete() → [Delete](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")**
    이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    table.delete().where(table.c.id == 7)
    ```

    인수와 사용법에 관한 정보는 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")를 참고하세요.

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)description**

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)entity_namespace**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.entity_namespace`](#sqlalchemy.sql.expression.FromClause.entity_namespace "sqlalchemy.sql.expression.FromClause.entity_namespace") 어트리뷰트

    SQL 표현식에서 이름 기반 접근에 사용하는 네임스페이스를 반환합니다.

    이는 다음과 같은 “filter_by()” 형태의 표현식을 해석하는 데 사용하는 네임스페이스입니다:

    ```python
    stmt.filter_by(address="some address")
    ```

    기본값은 `.c` 컬렉션이지만, 내부적으로 “entity_namespace” 어노테이션을 사용하여 재정의함으로써 다른 결과를 제공할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)exported_columns**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns") 어트리뷰트

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 “내보낸” 열은 [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 같은 뜻입니다.

    버전 1.4에 추가.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns")

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)foreign_keys**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.foreign_keys`](#sqlalchemy.sql.expression.FromClause.foreign_keys "sqlalchemy.sql.expression.FromClause.foreign_keys") 어트리뷰트

    이 FromClause가 참조하는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션을 반환합니다.

    각 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 전체 범위의 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 구성원입니다.

    더 보기

    [`Table.foreign_key_constraints`](metadata.md#sqlalchemy.schema.Table.foreign_key_constraints "sqlalchemy.schema.Table.foreign_key_constraints")

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)implicit_returning *= False***
    [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")는 기본 키나 열 수준 기본값을 가질 수 없으므로 암묵적 returning이 적용되지 않습니다.

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)insert() → [Insert](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.dml.Insert")**
    이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    table.insert().values(name="foo")
    ```

    인수와 사용법에 관한 정보는 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)insert_column(*column: [ColumnClause](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.elements.ColumnClause")[Any]*, *index: int*) → None**
    이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 특정 위치에 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 삽입합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.is_derived_from()`](#sqlalchemy.sql.expression.FromClause.is_derived_from "sqlalchemy.sql.expression.FromClause.is_derived_from") 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)join(*right: _FromClauseArgument*, *onclause: _ColumnExpressionArgument[bool] | None = None*, *isouter: bool = False*, *full: bool = False*) → [Join](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import join

    j = user_table.join(
        address_table, user_table.c.id == address_table.c.user_id
    )
    stmt = select(user_table).select_from(j)
    ```

    다음과 같은 SQL을 내보냅니다.

    ```sql
    SELECT user.id, user.name FROM user
    JOIN address ON user.id = address.user_id
    ```

    **매개변수:**
      - **right** – 조인의 오른쪽입니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
      - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
      - **isouter** – True이면 JOIN 대신 LEFT OUTER JOIN을 렌더링합니다.
      - **full** – True이면 LEFT OUTER JOIN 대신 FULL OUTER JOIN을 렌더링합니다. [`FromClause.join.isouter`](#sqlalchemy.sql.expression.FromClause.join.params.isouter "sqlalchemy.sql.expression.FromClause.join")를 내포합니다.

    더 보기

    [`join()`](#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") - 독립 함수

    [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") - 만들어지는 객체의 타입

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)lateral(*name: str | None = None*) → LateralFromClause**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.lateral()`](#sqlalchemy.sql.expression.Selectable.lateral "sqlalchemy.sql.expression.Selectable.lateral") 메서드

    이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)outerjoin(*right: _FromClauseArgument*, *onclause: _ColumnExpressionArgument[bool] | None = None*, *full: bool = False*) → [Join](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.outerjoin()`](#sqlalchemy.sql.expression.FromClause.outerjoin "sqlalchemy.sql.expression.FromClause.outerjoin") 메서드

    “isouter” 플래그를 True로 설정하여 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로의 [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import outerjoin

    j = user_table.outerjoin(
        address_table, user_table.c.id == address_table.c.user_id
    )
    ```

    위의 내용은 다음과 동등합니다:

    ```python
    j = user_table.join(
        address_table, user_table.c.id == address_table.c.user_id, isouter=True
    )
    ```

    **매개변수:**
      - **right** – 조인의 오른쪽입니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
      - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
      - **full** – True이면 LEFT OUTER JOIN 대신 FULL OUTER JOIN을 렌더링합니다.

    더 보기

    [`FromClause.join()`](#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")

    [`Join`](#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)params(optionaldict: Any*, *kwargs: Any*) → NoReturn**
    *상속 원본*: `Immutable`의 `Immutable.params()` 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소가 주어진 딕셔너리에서 가져온 값으로 교체된 이 ClauseElement의 사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo':None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo':7}
    ```

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)primary_key**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.primary_key`](#sqlalchemy.sql.expression.FromClause.primary_key "sqlalchemy.sql.expression.FromClause.primary_key") 어트리뷰트

    이 `_selectable.FromClause`의 기본 키를 구성하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션을 반환합니다.

    [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 경우 이 컬렉션은 [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")로 표현되며, 이 제약 조건 자체가 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션입니다.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)replace_selectable(*old: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)schema*: str | None* *= None***
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.schema`](#sqlalchemy.sql.expression.FromClause.schema "sqlalchemy.sql.expression.FromClause.schema") 어트리뷰트

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 ‘schema’ 어트리뷰트를 정의합니다.

    이는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 제외한 대부분의 객체에서 보통 `None`이며, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서는 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수의 값을 사용합니다.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)select() → [Select](#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.select()`](#sqlalchemy.sql.expression.FromClause.select "sqlalchemy.sql.expression.FromClause.select") 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 SELECT를 반환합니다.

    e.g.:

    ```python
    stmt = some_table.select().where(some_table.c.id == 5)
    ```

    더 보기

    [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") - 임의의 열 목록을 허용하는 범용 메서드.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)self_group(*against: OperatorType | None = None*) → [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.self_group()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.self_group "sqlalchemy.sql.expression.ClauseElement.self_group") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.TableClause.self_group "sqlalchemy.sql.expression.TableClause.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.TableClause.self_group "sqlalchemy.sql.expression.TableClause.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)table_valued() → TableValuedColumn[Any]**
    *상속 원본*: `NamedFromClause`의 `NamedFromClause.table_valued()` 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 `TableValuedColumn` 객체를 반환합니다.

    `TableValuedColumn`은 테이블의 완전한 한 행을 나타내는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다. 이 구성 요소의 지원은 백엔드에 따라 다르며, PostgreSQL, Oracle Database, SQL Server 같은 백엔드가 다양한 형태로 지원합니다.

    E.g.:

    ```pycon+sql
    >>> from sqlalchemy import select, column, func, table
    >>> a = table("a", column("id"), column("x"), column("y"))
    >>> stmt = select(func.row_to_json(a.table_valued()))
    >>> print(stmt)
    SELECT row_to_json(a) AS row_to_json_1
    FROM a
    ```

    버전 1.4.0b2에 추가.

    더 보기

    [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)tablesample(*sampling: float | [Function](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")[Any]*, *name: str | None = None*, *seed: roles.ExpressionElementRole[Any] | None = None*) → [TableSample](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample")**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.tablesample()`](#sqlalchemy.sql.expression.FromClause.tablesample "sqlalchemy.sql.expression.FromClause.tablesample") 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 TABLESAMPLE 별칭을 반환합니다.

    반환 값은 최상위 [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") 함수도 제공하는 [`TableSample`](#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample") 구성 요소입니다.

    더 보기

    [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") - 사용 지침과 매개변수

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)unique_params(optionaldict: Any*, *kwargs: Any*) → NoReturn**
    *상속 원본*: `Immutable`의 `Immutable.unique_params()` 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)update() → [Update](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")**
    이 [`TableClause`](#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    table.update().where(table.c.id == 7).values(name="foo")
    ```

    인수와 사용법에 관한 정보는 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.TableClause.`](#sqlalchemy.sql.expression.TableClause)with_cols(*type_: Type[_TC_co]*) → [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")[_TC_co]**
    *상속 원본*: [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.with_cols()`](#sqlalchemy.sql.expression.FromClause.with_cols "sqlalchemy.sql.expression.FromClause.with_cols") 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 특정 [`TypedColumns`](metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대한 제네릭으로 캐스팅합니다.

    런타임에는 아무런 유효성 검사도 수행하지 않고 self를 그대로 반환합니다.

***class* sqlalchemy.sql.expression.TableSample**
  *상속 원본*: `sqlalchemy.sql.expression.FromClauseAlias`

  TABLESAMPLE 절을 나타냅니다.

  이 객체는 [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") 모듈 수준 함수와 모든 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스에서 사용할 수 있는 [`FromClause.tablesample()`](#sqlalchemy.sql.expression.FromClause.tablesample "sqlalchemy.sql.expression.FromClause.tablesample") 메서드로 생성합니다.

  더 보기

  [`tablesample()`](#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample")

***class* sqlalchemy.sql.expression.TableValuedAlias**
  *상속 원본*: `sqlalchemy.sql.expression.LateralFromClause`, [`sqlalchemy.sql.expression.Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")

  “테이블 값” SQL 함수에 대한 별칭입니다.

  이 구성 요소는 SELECT 문의 FROM 절에서 사용할 열을 반환하는 SQL 함수를 제공합니다. 객체는 [`FunctionElement.table_valued()`](functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 메서드를 사용하여 생성합니다. 예를 들면 다음과 같습니다.

  ```pycon+sql
  >>> from sqlalchemy import select, func
  >>> fn = func.json_array_elements_text('["one", "two", "three"]').table_valued(
  ...     "value"
  ... )
  >>> print(select(fn.c.value))
  SELECT anon_1.value
  FROM json_array_elements_text(:json_array_elements_text_1) AS anon_1
  ```

  버전 1.4.0b2에 추가.

  더 보기

  [테이블 값 함수](../tutorial/data_select.md#tutorial-functions-table-valued) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  | Member Name | 설명 |
  | --- | --- |
  | [alias](#sqlalchemy.sql.expression.TableValuedAlias.alias)() | 이 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")의 새 별칭을 반환합니다. |
  | [column](#sqlalchemy.sql.expression.TableValuedAlias.column) | 이 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")를 나타내는 열 표현식을 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.TableValuedAlias.lateral)() | LATERAL로 렌더링되도록 lateral 플래그가 설정된 새 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")를 반환합니다. |
  | [render_derived](#sqlalchemy.sql.expression.TableValuedAlias.render_derived)() | 이 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")에 “파생 렌더링”을 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.TableValuedAlias.`](#sqlalchemy.sql.expression.TableValuedAlias)alias(*name: str | None = None*, *flat: bool = False*) → [TableValuedAlias](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.selectable.TableValuedAlias")**
    이 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")의 새 별칭을 반환합니다.

    이는 SQL 문에서 사용될 때 원래 객체와 구별되는 별개의 FROM 객체를 생성합니다.

  ***attribute* [`sqlalchemy.sql.expression.TableValuedAlias.`](#sqlalchemy.sql.expression.TableValuedAlias)column**
    이 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")를 나타내는 열 표현식을 반환합니다.

    이 접근자는 [`FunctionElement.column_valued()`](functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued") 메서드를 구현하는 데 사용됩니다. 추가 세부 사항은 해당 메서드를 참고하세요.

    E.g.:

    ```pycon+sql
    >>> print(select(func.some_func().table_valued("value").column))
    SELECT anon_1 FROM some_func() AS anon_1
    ```

    더 보기

    [`FunctionElement.column_valued()`](functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")

  ***method* [`sqlalchemy.sql.expression.TableValuedAlias.`](#sqlalchemy.sql.expression.TableValuedAlias)lateral(*name: str | None = None*) → LateralFromClause**
    LATERAL로 렌더링되도록 lateral 플래그가 설정된 새 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")를 반환합니다.

    더 보기

    [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral")

  ***method* [`sqlalchemy.sql.expression.TableValuedAlias.`](#sqlalchemy.sql.expression.TableValuedAlias)render_derived(*name: str | None = None*, *with_types: bool = False*) → [TableValuedAlias](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.selectable.TableValuedAlias")**
    이 [`TableValuedAlias`](#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")에 “파생 렌더링”을 적용합니다.

    이는 “AS” 시퀀스에서 별칭 이름 뒤에 개별 열 이름이 나열되는 효과가 있습니다. 예를 들면 다음과 같습니다.

    ```pycon+sql
    >>> print(
    ...     select(
    ...         func.unnest(array(["one", "two", "three"]))
    ...         .table_valued("x", with_ordinality="o")
    ...         .render_derived()
    ...     )
    ... )
    SELECT anon_1.x, anon_1.o
    FROM unnest(ARRAY[%(param_1)s, %(param_2)s, %(param_3)s]) WITH ORDINALITY AS anon_1(x, o)
    ```

    `with_types` 키워드는 별칭 표현식 안에 열 타입을 인라인으로 렌더링합니다(이 구문은 현재 PostgreSQL 데이터베이스에 적용됩니다).

    ```pycon+sql
    >>> print(
    ...     select(
    ...         func.json_to_recordset('[{"a":1,"b":"foo"},{"a":"2","c":"bar"}]')
    ...         .table_valued(column("a", Integer), column("b", String))
    ...         .render_derived(with_types=True)
    ...     )
    ... )
    SELECT anon_1.a, anon_1.b FROM json_to_recordset(:json_to_recordset_1)
    AS anon_1(a INTEGER, b VARCHAR)
    ```

    **매개변수:**
      - **name** – 생성된 별칭에 적용될 선택적 문자열 이름입니다. None으로 두면 고유한 익명 이름이 사용됩니다.
      - **with_types** – True이면 파생 열에 각 열의 데이터 타입 명세가 포함됩니다. 이는 현재 일부 SQL 함수에 대해 PostgreSQL이 요구하는 것으로 알려진 특별한 구문입니다.

***class* sqlalchemy.sql.expression.TextualSelect**
  *상속 원본*: [`sqlalchemy.sql.expression.SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase"), `sqlalchemy.sql.expression.ExecutableReturnsRows`, `sqlalchemy.sql.expression.Generative`

  [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 인터페이스 안에 래핑합니다.

  이를 통해 [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 객체는 `.c` 컬렉션과 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias"), [`SelectBase.cte()`](#sqlalchemy.sql.expression.SelectBase.cte "sqlalchemy.sql.expression.SelectBase.cte") 등 FROM과 비슷한 기타 기능을 갖게 됩니다.

  [`TextualSelect`](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 구성 요소는 [`TextClause.columns()`](sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드를 통해 생성합니다. 자세한 내용은 해당 메서드를 참고하세요.

  버전 1.4에서 변경: FROM 절이 아니라 SELECT 지향 객체로서의 역할에 더 정확하게 맞도록 [`TextualSelect`](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 클래스의 이름이 `TextAsFrom`에서 변경되었습니다.

  더 보기

  [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")

  [`TextClause.columns()`](sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") - 주된 생성 인터페이스.

  | Member Name | 설명 |
  | --- | --- |
  | [add_cte](#sqlalchemy.sql.expression.TextualSelect.add_cte)() | 이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다. |
  | [alias](#sqlalchemy.sql.expression.TextualSelect.alias)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다. |
  | [as_scalar](#sqlalchemy.sql.expression.TextualSelect.as_scalar)() |  |
  | [compare](#sqlalchemy.sql.expression.TextualSelect.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.sql.expression.TextualSelect.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [corresponding_column](#sqlalchemy.sql.expression.TextualSelect.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [cte](#sqlalchemy.sql.expression.TextualSelect.cte)() | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
  | [execution_options](#sqlalchemy.sql.expression.TextualSelect.execution_options)() | 실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다. |
  | [exists](#sqlalchemy.sql.expression.TextualSelect.exists)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.TextualSelect.exported_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [get_children](#sqlalchemy.sql.expression.TextualSelect.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_execution_options](#sqlalchemy.sql.expression.TextualSelect.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [get_label_style](#sqlalchemy.sql.expression.TextualSelect.get_label_style)() | 현재 레이블 스타일을 조회합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.TextualSelect.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [into](#sqlalchemy.sql.expression.TextualSelect.into)() | 이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.TextualSelect.is_derived_from)() | 이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |
  | [label](#sqlalchemy.sql.expression.TextualSelect.label)() | 레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [lateral](#sqlalchemy.sql.expression.TextualSelect.lateral)() | 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [name_cte_columns](#sqlalchemy.sql.expression.TextualSelect.name_cte_columns) | CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다. |
  | [options](#sqlalchemy.sql.expression.TextualSelect.options)() | 이 문에 옵션을 적용합니다. |
  | [params](#sqlalchemy.sql.expression.TextualSelect.params)() | 제공된 bindparam 값을 가진 복사본을 반환합니다. |
  | [replace_selectable](#sqlalchemy.sql.expression.TextualSelect.replace_selectable)() | [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |
  | [scalar_subquery](#sqlalchemy.sql.expression.TextualSelect.scalar_subquery)() | 열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다. |
  | [selected_columns](#sqlalchemy.sql.expression.TextualSelect.selected_columns) | [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [self_group](#sqlalchemy.sql.expression.TextualSelect.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [set_label_style](#sqlalchemy.sql.expression.TextualSelect.set_label_style)() | 지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다. |
  | [subquery](#sqlalchemy.sql.expression.TextualSelect.subquery)() | 이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다. |
  | [unique_params](#sqlalchemy.sql.expression.TextualSelect.unique_params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)add_cte(ctes: [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")*, *nest_here: bool = False*) → Self**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드

    이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다.

    이 메서드는 주어진 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 부모 문과 연관시켜, 문이나 하위 select의 다른 곳에서 참조되지 않더라도 각각이 최종 문의 WITH 절에 무조건 렌더링되게 합니다.

    선택적 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 True로 설정하면, 이 문이 더 큰 문 안의 서브쿼리로 렌더링되더라도 주어진 각 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 최종 렌더링된 문의 맨 위로 이동하지 않고 이 문과 함께 직접 렌더링되는 WITH 절에 렌더링되는 효과가 있습니다.

    이 메서드에는 두 가지 일반적인 용도가 있습니다. 하나는 명시적으로 참조되지 않으면서 어떤 목적을 수행하는 CTE 문을 포함하는 것입니다. 예를 들어 INSERT 또는 UPDATE와 같은 DML 문을, 그 결과를 간접적으로 활용할 수 있는 주 문에 인라인 CTE로 포함하는 사용 사례가 있습니다. 다른 하나는 더 큰 문에 중첩될 수 있는 특정 문을 기준으로 직접 렌더링된 상태로 남아야 하는 특정 CTE 구성 요소의 정확한 배치를 제어하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import table, column, select

    t = table("t", column("c1"), column("c2"))

    ins = t.insert().values({"c1": "x", "c2": "y"}).cte()

    stmt = select(t).add_cte(ins)
    ```

    다음을 렌더링합니다.

    ```sql
    WITH anon_1 AS (
        INSERT INTO t (c1, c2) VALUES (:param_1, :param_2)
    )
    SELECT t.c1, t.c2
    FROM t
    ```

    위에서 “anon_1” CTE는 SELECT 문에서 참조되지 않지만 여전히 INSERT 문을 실행하는 작업을 수행합니다.

    비슷하게 DML 관련 컨텍스트에서 PostgreSQL [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 구성 요소를 사용하여 “upsert”를 생성합니다:

    ```python
    from sqlalchemy import table, column
    from sqlalchemy.dialects.postgresql import insert

    t = table("t", column("c1"), column("c2"))

    delete_statement_cte = t.delete().where(t.c.c1 < 1).cte("deletions")

    insert_stmt = insert(t).values({"c1": 1, "c2": 2})
    update_statement = insert_stmt.on_conflict_do_update(
        index_elements=[t.c.c1],
        set_={
            "c1": insert_stmt.excluded.c1,
            "c2": insert_stmt.excluded.c2,
        },
    ).add_cte(delete_statement_cte)

    print(update_statement)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    WITH deletions AS (
        DELETE FROM t WHERE t.c1 < %(c1_1)s
    )
    INSERT INTO t (c1, c2) VALUES (%(c1)s, %(c2)s)
    ON CONFLICT (c1) DO UPDATE SET c1 = excluded.c1, c2 = excluded.c2
    ```

    버전 1.4.21에 추가.

    **매개변수:**
      - ***ctes** –

        0개 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소입니다.

        버전 2.0에서 변경: 여러 CTE 인스턴스가 허용됩니다
      - **nest_here** –

        True이면 주어진 CTE는 이 [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")에 추가될 때 [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 플래그를 `True`로 지정한 것처럼 렌더링됩니다. 주어진 CTE가 외부를 둘러싸는 문에서도 참조되지 않는다고 가정하면, 이 플래그가 주어졌을 때 해당 CTE는 이 문의 수준에서 렌더링되어야 합니다.

        버전 2.0에 추가.

        더 보기

        [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)alias(*name: str | None = None*, *flat: bool = False*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드

    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")에 대한 이름이 있는 서브쿼리를 반환합니다.

    ([`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 달리) [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 경우, 이는 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")와 함께 사용되는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 대체로 똑같이 동작하는 [`Subquery`](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 반환합니다.

    버전 1.4에서 변경: 이제 [`SelectBase.alias()`](#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)as_scalar() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드

    버전 1.4부터 폐지됨: [`SelectBase.as_scalar()`](#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.corresponding_column()`](#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") 메서드

    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드

    새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

    공통 테이블 표현식은 SELECT 문이 “WITH”라는 절을 사용하여 주 문과 함께 지정된 보조 문을 활용할 수 있게 하는 SQL 표준입니다. UNION에 관한 특별한 의미 체계를 사용하여, SELECT 문이 이전에 선택된 행 집합을 활용할 수 있는 “재귀” 쿼리를 허용할 수도 있습니다.

    일부 데이터베이스에서는 CTE를 DML 구성 요소인 UPDATE, INSERT, DELETE에도 적용할 수 있으며, RETURNING과 결합될 때 CTE 행의 원본으로도, CTE 행의 소비자로도 사용할 수 있습니다.

    SQLAlchemy는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 비슷하게 취급되는 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체를 감지하여, 문의 FROM 절과 문의 맨 위에 있는 WITH 절에 전달될 특별한 요소로 다룹니다.

    PostgreSQL “MATERIALIZED” 및 “NOT MATERIALIZED”와 같은 특별한 접두사는 `CTE.prefix_with()` 메서드를 사용하여 설정할 수 있습니다.

    **매개변수:**
      - **name** – 공통 테이블 표현식에 지정할 이름입니다. [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")와 마찬가지로 이름을 `None`으로 둘 수 있으며, 이 경우 쿼리 컴파일 시점에 익명 심볼이 사용됩니다.
      - **recursive** – `True`이면 `WITH RECURSIVE`를 렌더링합니다. 재귀 공통 테이블 표현식은 이미 선택된 행에서 행을 파생하기 위해 UNION ALL과 함께 사용하도록 만들어졌습니다.
      - **nesting** –

        `True`이면 CTE가 참조되는 문에 로컬로 CTE를 렌더링합니다. 더 복잡한 시나리오에서는 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 사용하는 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 특정 CTE의 정확한 배치를 더 세심하게 제어할 수도 있습니다.

        버전 1.4.24에 추가.

        더 보기

        [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")

    다음 예제에는 <https://www.postgresql.org/docs/current/static/queries-with.html>에 있는 PostgreSQL 문서의 예제 두 개와 추가 예제가 포함되어 있습니다.

    예제 1, 비재귀:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    orders = Table(
        "orders",
        metadata,
        Column("region", String),
        Column("amount", Integer),
        Column("product", String),
        Column("quantity", Integer),
    )

    regional_sales = (
        select(orders.c.region, func.sum(orders.c.amount).label("total_sales"))
        .group_by(orders.c.region)
        .cte("regional_sales")
    )

    top_regions = (
        select(regional_sales.c.region)
        .where(
            regional_sales.c.total_sales
            > select(func.sum(regional_sales.c.total_sales) / 10)
        )
        .cte("top_regions")
    )

    statement = (
        select(
            orders.c.region,
            orders.c.product,
            func.sum(orders.c.quantity).label("product_units"),
            func.sum(orders.c.amount).label("product_sales"),
        )
        .where(orders.c.region.in_(select(top_regions.c.region)))
        .group_by(orders.c.region, orders.c.product)
    )

    result = conn.execute(statement).fetchall()
    ```

    예제 2, WITH RECURSIVE:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    parts = Table(
        "parts",
        metadata,
        Column("part", String),
        Column("sub_part", String),
        Column("quantity", Integer),
    )

    included_parts = (
        select(parts.c.sub_part, parts.c.part, parts.c.quantity)
        .where(parts.c.part == "our part")
        .cte(recursive=True)
    )

    incl_alias = included_parts.alias()
    parts_alias = parts.alias()
    included_parts = included_parts.union_all(
        select(
            parts_alias.c.sub_part, parts_alias.c.part, parts_alias.c.quantity
        ).where(parts_alias.c.part == incl_alias.c.sub_part)
    )

    statement = select(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)

    result = conn.execute(statement).fetchall()
    ```

    예제 3, CTE와 함께 UPDATE 및 INSERT를 사용하는 upsert:

    ```python
    from datetime import date
    from sqlalchemy import (
        MetaData,
        Table,
        Column,
        Integer,
        Date,
        select,
        literal,
        and_,
        exists,
    )

    metadata = MetaData()

    visitors = Table(
        "visitors",
        metadata,
        Column("product_id", Integer, primary_key=True),
        Column("date", Date, primary_key=True),
        Column("count", Integer),
    )

    # add 5 visitors for the product_id == 1
    product_id = 1
    day = date.today()
    count = 5

    update_cte = (
        visitors.update()
        .where(
            and_(visitors.c.product_id == product_id, visitors.c.date == day)
        )
        .values(count=visitors.c.count + count)
        .returning(literal(1))
        .cte("update_cte")
    )

    upsert = visitors.insert().from_select(
        [visitors.c.product_id, visitors.c.date, visitors.c.count],
        select(literal(product_id), literal(day), literal(count)).where(
            ~exists(update_cte.select())
        ),
    )

    connection.execute(upsert)
    ```

    예제 4, 중첩 CTE(SQLAlchemy 1.4.24 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte(
        "value_a", nesting=True
    )

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = select(value_a_nested.c.n).cte("value_b")

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    위 쿼리는 두 번째 CTE를 첫 번째 CTE 안에 중첩하여 렌더링하며, 아래에 인라인 매개변수와 함께 표시했습니다.

    ```sql
    WITH
        value_a AS
            (SELECT 'root' AS n),
        value_b AS
            (WITH value_a AS
                (SELECT 'nesting' AS n)
            SELECT value_a.n AS n FROM value_a)
    SELECT value_a.n AS a, value_b.n AS b
    FROM value_a, value_b
    ```

    같은 CTE를 다음과 같이 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 설정할 수 있습니다(SQLAlchemy 2.0 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte("value_a")

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = (
        select(value_a_nested.c.n)
        .add_cte(value_a_nested, nest_here=True)
        .cte("value_b")
    )

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    예제 5, 비선형 CTE(SQLAlchemy 1.4.28 이상):

    ```python
    edge = Table(
        "edge",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("left", Integer),
        Column("right", Integer),
    )

    root_node = select(literal(1).label("node")).cte("nodes", recursive=True)

    left_edge = select(edge.c.left).join(
        root_node, edge.c.right == root_node.c.node
    )
    right_edge = select(edge.c.right).join(
        root_node, edge.c.left == root_node.c.node
    )

    subgraph_cte = root_node.union(left_edge, right_edge)

    subgraph = select(subgraph_cte)
    ```

    위 쿼리는 재귀 CTE 안에 2개의 UNION을 렌더링합니다.

    ```sql
    WITH RECURSIVE nodes(node) AS (
            SELECT 1 AS node
        UNION
            SELECT edge."left" AS "left"
            FROM edge JOIN nodes ON edge."right" = nodes.node
        UNION
            SELECT edge."right" AS "right"
            FROM edge JOIN nodes ON edge."left" = nodes.node
    )
    SELECT nodes.node FROM nodes
    ```

    더 보기

    [`Query.cte()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.cte "sqlalchemy.orm.Query.cte") - [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")의 ORM 버전.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)execution_options(*kw: Any*) → Self**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드

    실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다.

    실행 옵션은 [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 같은 메서드, 그리고 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 및 [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")와 같이 옵션 딕셔너리를 받는 매개변수를 사용하여 문별, 연결별 또는 실행별을 포함한 여러 범위에서 설정할 수 있습니다.

    ORM 로더 옵션과 같은 다른 종류의 옵션과 대비되는 실행 옵션의 주된 특징은 **실행 옵션이 쿼리의 컴파일된 SQL에 절대 영향을 주지 않으며, SQL 문 자체가 호출되는 방식이나 결과를 가져오는 방식에만 영향을 준다**는 것입니다. 즉 실행 옵션은 SQL 컴파일이 수용하는 것의 일부가 아니며, 문의 캐시된 상태의 일부로 간주되지도 않습니다.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용되는 메서드와 마찬가지로 [생성적](../glossary.md#term-generative)입니다. 즉 메서드가 호출되면 객체의 복사본이 반환되며, 주어진 매개변수는 그 새 복사본에 적용되고 원본은 변경되지 않은 상태로 남습니다:

    ```python
    statement = select(table.c.x, table.c.y)
    new_statement = statement.execution_options(my_option=True)
    ```

    이 동작의 예외는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체이며, [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 명시적으로 생성적이지 **않습니다**.

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 및 기타 관련 메서드와 매개변수 딕셔너리에 전달할 수 있는 옵션의 종류에는 SQLAlchemy Core 또는 ORM이 명시적으로 사용하는 매개변수뿐만 아니라 SQLAlchemy가 정의하지 않은 임의의 키워드 인수도 포함됩니다. 이는 메서드 및/또는 매개변수 딕셔너리를 사용자 정의 코드와 상호작용하는 사용자 정의 매개변수에 사용할 수 있다는 의미입니다. 사용자 정의 코드는 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 및 [`Connection.get_execution_options()`](connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")와 같은 메서드를 사용하거나, 선택된 이벤트 훅 안에서 [`ConnectionEvents.before_execute.execution_options`](events.md#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute") 또는 [`ORMExecuteState.execution_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")와 같은 전용 `execution_options` 이벤트 매개변수를 사용하여 매개변수에 접근할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import event

    @event.listens_for(some_engine, "before_execute")
    def _process_opt(conn, statement, multiparams, params, execution_options):
        "run a SQL function before invoking a statement"

        if execution_options.get("do_special_thing", False):
            conn.exec_driver_sql("run_special_function()")
    ```

    SQLAlchemy가 명시적으로 인식하는 옵션의 범위에서, 대부분은 특정 클래스의 객체에만 적용되고 다른 객체에는 적용되지 않습니다. 가장 흔한 실행 옵션은 다음과 같습니다.

    - [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - 연결 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 통한 연결의 클래스에 대한 격리 수준을 설정합니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")만 받습니다.
    - [`Connection.execution_options.stream_results`](connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") - 서버 측 커서를 사용하여 결과를 가져와야 함을 나타냅니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 매개변수, 추가로 SQL 문 객체의 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.
    - [`Connection.execution_options.compiled_cache`](connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드의 [SQL 컴파일 캐시](connections.md#sql-caching) 역할을 할 딕셔너리를 나타냅니다. 문의 캐싱을 비활성화하려면 `None`으로 전달할 수 있습니다. 문 객체 안에 컴파일 캐시를 함께 전달하는 것은 바람직하지 않으므로 [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")는 이 옵션을 받지 않습니다.
    - [`Connection.execution_options.schema_translate_map`](connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") - [스키마 변환 맵](connections.md#schema-translating) 기능이 사용하는 스키마 이름의 매핑입니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.

    더 보기

    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute")

    [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)exists() → [Exists](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.selectable.Exists")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.exists()`](#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드

    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 표현을 반환합니다.

    반환되는 객체는 [`Exists`](#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")의 인스턴스입니다.

    더 보기

    [`exists()`](#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")

    [EXISTS 서브쿼리](../tutorial/data_select.md#tutorial-exists) - [2.0 스타일](../glossary.md#term-2.0-style) 튜토리얼.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)exported_columns**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.exported_columns`](#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns") 어트리뷰트

    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체의 “내보낸” 열은 [`SelectBase.selected_columns`](#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 컬렉션과 같은 의미입니다.

    버전 1.4에 추가.

    더 보기

    [`Select.exported_columns`](#sqlalchemy.sql.expression.Select.exported_columns "sqlalchemy.sql.expression.Select.exported_columns")

    [`Selectable.exported_columns`](#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`FromClause.exported_columns`](#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns")

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)get_execution_options() → _ExecuteOptions**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.get_execution_options()`](#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 메서드

    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Executable.execution_options()`](#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)get_label_style() → [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.get_label_style()`](#sqlalchemy.sql.expression.SelectBase.get_label_style "sqlalchemy.sql.expression.SelectBase.get_label_style") 메서드

    현재 레이블 스타일을 조회합니다.

    서브클래스가 구현합니다.

  ***attribute* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)into(*target: str*, *, *metadata: 'MetaData' | None = None*, *schema: str | None = None*, *temporary: bool = False*, *if_not_exists: bool = False*) → [CreateTableAs](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.into()`](#sqlalchemy.sql.expression.SelectBase.into "sqlalchemy.sql.expression.SelectBase.into") 메서드

    이 SELECT에서 [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 생성합니다.

    이 메서드는 SELECT 및 UNION과 같은 복합 SELECT에서 `CREATE TABLE ... AS` 문을 생성하는 편리한 방법을 제공합니다. 새 테이블은 SELECT 목록과 일치하는 열로 생성됩니다.

    포함된 모든 백엔드에서 지원되며, 이 구성 요소는 SQL Server를 제외한 모든 백엔드에서 `CREATE TABLE...AS`를 내보내고, SQL Server에서는 대신 `SELECT..INTO` 문을 내보냅니다.

    e.g.:

    ```python
    from sqlalchemy import select

    # Create a new table from a SELECT
    stmt = (
        select(users.c.id, users.c.name)
        .where(users.c.status == "active")
        .into("active_users")
    )

    with engine.begin() as conn:
        conn.execute(stmt)

    # With optional flags
    stmt = (
        select(users.c.id)
        .where(users.c.status == "inactive")
        .into("inactive_users", schema="analytics", if_not_exists=True)
    )
    ```

    버전 2.1에 추가.

    **매개변수:**
      - **target** – 생성할 테이블의 이름을 나타내는 문자열입니다. 한정되지 않은 이름이어야 합니다. 한정하려면 `schema` 매개변수를 사용하세요.
      - **metadata** – 선택적 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")입니다. 제공하면 [`CreateTableAs.table`](metadata.md#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트를 통해 사용할 수 있는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관됩니다. 그렇지 않으면 비어 있는 새 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 생성됩니다.
      - **schema** – 새 테이블의 선택적 스키마 이름입니다.
      - **temporary** – True이면 지원되는 경우 임시 테이블을 생성합니다
      - **if_not_exists** – True이면 지원되는 경우 IF NOT EXISTS 절을 추가합니다

    **반환:**
      [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소입니다.

    더 보기

    [CreateTableAs나 Select.into() 사용하기](metadata.md#metadata-create-table-as) - [MetaData로 데이터베이스 기술하기](metadata.md#metadata-toplevel)에 있음

    [`CreateTableAs`](metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)is_derived_from(*fromclause: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    *상속 원본*: [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")의 [`ReturnsRows.is_derived_from()`](#sqlalchemy.sql.expression.ReturnsRows.is_derived_from "sqlalchemy.sql.expression.ReturnsRows.is_derived_from") 메서드

    이 [`ReturnsRows`](#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)label(*name: str | None*) → [Label](sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.label()`](#sqlalchemy.sql.expression.SelectBase.label "sqlalchemy.sql.expression.SelectBase.label") 메서드

    레이블이 있는 서브쿼리로 포함된, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    더 보기

    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)lateral(*name: str | None = None*) → LateralFromClause**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.lateral()`](#sqlalchemy.sql.expression.SelectBase.lateral "sqlalchemy.sql.expression.SelectBase.lateral") 메서드

    이 [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***attribute* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)name_cte_columns*: bool* *= False***
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.name_cte_columns`](#sqlalchemy.sql.expression.HasCTE.name_cte_columns "sqlalchemy.sql.expression.HasCTE.name_cte_columns") 어트리뷰트

    CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다.

    버전 2.0.42에 추가.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)options(options: ExecutableOption*) → Self**
    *상속 원본*: [`Executable`](#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드

    이 문에 옵션을 적용합니다.

    일반적인 의미에서 옵션은 일반 SQL 컴파일러 체인 밖에서 문을 사용하는 시스템이 해석할 수 있는 모든 종류의 Python 객체입니다. 구체적으로 이러한 옵션은 ORM 쿼리에 “즉시 로드” 및 기타 로딩 동작을 적용하는 ORM 수준 옵션입니다.

    특정 종류의 문에 대한 특정 종류의 옵션에 관한 배경 설명은 해당 옵션 객체의 문서를 참고하세요.

    버전 1.4에서 변경: - added [`Executable.options()`](#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") to
    Core statement objects towards the goal of allowing unified
    Core / ORM querying capabilities.

    더 보기

    [열 로딩 옵션](../orm/queryguide/columns.md#loading-columns) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

    [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)params(*_ExecutableStatement__optionaldict: _CoreSingleExecuteParams | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ExecutableStatement`](#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement")의 [`ExecutableStatement.params()`](#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드

    제공된 bindparam 값을 가진 복사본을 반환합니다.

    bindparam 값이 주어진 딕셔너리로 설정된 이 Executable의 복사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo': None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo': 7}
    ```

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)replace_selectable(*old: [FromClause](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    *상속 원본*: [`Selectable`](#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드

    [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)scalar_subquery() → [ScalarSelect](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.selectable.ScalarSelect")[Any]**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery") 메서드

    열 표현식으로 사용할 수 있는, 이 선택 가능 객체의 ‘스칼라’ 표현을 반환합니다.

    반환되는 객체는 [`ScalarSelect`](#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")의 인스턴스입니다.

    일반적으로 열 절에 열이 하나만 있는 select 문은 스칼라 표현식으로 사용할 수 있습니다. 그러면 스칼라 서브쿼리를 이를 둘러싸는 SELECT의 WHERE 절이나 열 절에서 사용할 수 있습니다.

    스칼라 서브쿼리는 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드를 사용하여 생성할 수 있는 FROM 수준 서브쿼리와 구별된다는 점에 유의하세요.

    버전 1.4에서 변경: - the `.as_scalar()` method was renamed to
    [`SelectBase.scalar_subquery()`](#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery").

    더 보기

    [스칼라 서브쿼리와 상관 서브쿼리](../tutorial/data_select.md#tutorial-scalar-subquery) - 2.0 튜토리얼

  ***attribute* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)selected_columns**
    [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소를 제외하고, 이 SELECT 문 또는 비슷한 구성 요소가 결과 집합에서 반환하는 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    이 컬렉션은 그 안의 열을 다른 SELECT 문 안에 직접 중첩할 수 없다는 점에서 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.columns`](#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 다릅니다. SQL이 요구하는 필요한 괄호를 제공하는 서브쿼리를 먼저 적용해야 합니다.

    [`TextualSelect`](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 구성 요소의 경우, 컬렉션에는 일반적으로 [`TextClause.columns()`](sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드를 통해 생성자에 전달된 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체가 포함됩니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)self_group(*against: OperatorType | None = None*) → [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.self_group()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.self_group "sqlalchemy.sql.expression.ClauseElement.self_group") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.TextualSelect.self_group "sqlalchemy.sql.expression.TextualSelect.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.TextualSelect.self_group "sqlalchemy.sql.expression.TextualSelect.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)set_label_style(*style: [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")*) → [TextualSelect](#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.selectable.TextualSelect")**
    지정된 레이블 스타일을 가진 새 선택 가능 객체를 반환합니다.

    서브클래스가 구현합니다.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)subquery(*name: str | None = None*) → [Subquery](#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.selectable.Subquery")**
    *상속 원본*: [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드

    이 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")의 서브쿼리를 반환합니다.

    SQL 관점에서 서브쿼리는 다른 SELECT 문의 FROM 절에 놓을 수 있는, 괄호로 묶이고 이름이 지정된 구성 요소입니다.

    다음과 같은 SELECT 문이 주어지면:

    ```python
    stmt = select(table.c.id, table.c.name)
    ```

    위 문은 다음과 같은 모습일 수 있습니다.

    ```sql
    SELECT table.id, table.name FROM table
    ```

    서브쿼리 형식 자체는 똑같이 렌더링되지만, 다른 SELECT 문의 FROM 절에 포함되면 이름이 있는 하위 요소가 됩니다:

    ```python
    subq = stmt.subquery()
    new_stmt = select(subq)
    ```

    위 코드는 다음과 같이 렌더링됩니다.

    ```sql
    SELECT anon_1.id, anon_1.name
    FROM (SELECT table.id, table.name FROM table) AS anon_1
    ```

    역사적으로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")는 FROM 객체에서 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 호출하는 것과 동등합니다. 그러나 [`SelectBase`](#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체는 직접적인 FROM 객체가 아니므로 [`SelectBase.subquery()`](#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드가 더 명확한 의미 체계를 제공합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.TextualSelect.`](#sqlalchemy.sql.expression.TextualSelect)unique_params(*_ClauseElement__optionaldict: Dict[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.unique_params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

***class* sqlalchemy.sql.expression.Values**
  *상속 원본*: `sqlalchemy.sql.roles.InElementRole`, [`sqlalchemy.sql.expression.HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE"), `sqlalchemy.sql.expression.Generative`, `sqlalchemy.sql.expression.LateralFromClause`

  문에서 FROM 요소로 사용할 수 있는 `VALUES` 구성 요소를 나타냅니다.

  [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 객체는 [`values()`](#sqlalchemy.sql.expression.values "sqlalchemy.sql.expression.values") 함수로 생성합니다.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [add_cte](#sqlalchemy.sql.expression.Values.add_cte)() | 이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다. |
  | [alias](#sqlalchemy.sql.expression.Values.alias)() | 주어진 이름을 가진 이 객체의 복사본인 새 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소를 반환합니다. |
  | [compile](#sqlalchemy.sql.expression.Values.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [cte](#sqlalchemy.sql.expression.Values.cte)() | 새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다. |
  | [data](#sqlalchemy.sql.expression.Values.data)() | 주어진 데이터를 데이터 리스트에 추가한 새 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소를 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.Values.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [lateral](#sqlalchemy.sql.expression.Values.lateral)() | LATERAL로 렌더링되도록 lateral 플래그가 설정된 새 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")를 반환합니다. |
  | [name_cte_columns](#sqlalchemy.sql.expression.Values.name_cte_columns) | CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다. |
  | [scalar_values](#sqlalchemy.sql.expression.Values.scalar_values)() | 문에서 COLUMN 요소로 사용할 수 있는 스칼라 `VALUES` 구성 요소를 반환합니다. |
  | [table_valued](#sqlalchemy.sql.expression.Values.table_valued)() | 이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 `TableValuedColumn` 객체를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)add_cte(ctes: [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")*, *nest_here: bool = False*) → Self**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드

    이 문에 하나 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 추가합니다.

    이 메서드는 주어진 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 부모 문과 연관시켜, 문이나 하위 select의 다른 곳에서 참조되지 않더라도 각각이 최종 문의 WITH 절에 무조건 렌더링되게 합니다.

    선택적 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 True로 설정하면, 이 문이 더 큰 문 안의 서브쿼리로 렌더링되더라도 주어진 각 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 최종 렌더링된 문의 맨 위로 이동하지 않고 이 문과 함께 직접 렌더링되는 WITH 절에 렌더링되는 효과가 있습니다.

    이 메서드에는 두 가지 일반적인 용도가 있습니다. 하나는 명시적으로 참조되지 않으면서 어떤 목적을 수행하는 CTE 문을 포함하는 것입니다. 예를 들어 INSERT 또는 UPDATE와 같은 DML 문을, 그 결과를 간접적으로 활용할 수 있는 주 문에 인라인 CTE로 포함하는 사용 사례가 있습니다. 다른 하나는 더 큰 문에 중첩될 수 있는 특정 문을 기준으로 직접 렌더링된 상태로 남아야 하는 특정 CTE 구성 요소의 정확한 배치를 제어하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import table, column, select

    t = table("t", column("c1"), column("c2"))

    ins = t.insert().values({"c1": "x", "c2": "y"}).cte()

    stmt = select(t).add_cte(ins)
    ```

    다음을 렌더링합니다.

    ```sql
    WITH anon_1 AS (
        INSERT INTO t (c1, c2) VALUES (:param_1, :param_2)
    )
    SELECT t.c1, t.c2
    FROM t
    ```

    위에서 “anon_1” CTE는 SELECT 문에서 참조되지 않지만 여전히 INSERT 문을 실행하는 작업을 수행합니다.

    비슷하게 DML 관련 컨텍스트에서 PostgreSQL [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 구성 요소를 사용하여 “upsert”를 생성합니다:

    ```python
    from sqlalchemy import table, column
    from sqlalchemy.dialects.postgresql import insert

    t = table("t", column("c1"), column("c2"))

    delete_statement_cte = t.delete().where(t.c.c1 < 1).cte("deletions")

    insert_stmt = insert(t).values({"c1": 1, "c2": 2})
    update_statement = insert_stmt.on_conflict_do_update(
        index_elements=[t.c.c1],
        set_={
            "c1": insert_stmt.excluded.c1,
            "c2": insert_stmt.excluded.c2,
        },
    ).add_cte(delete_statement_cte)

    print(update_statement)
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    WITH deletions AS (
        DELETE FROM t WHERE t.c1 < %(c1_1)s
    )
    INSERT INTO t (c1, c2) VALUES (%(c1)s, %(c2)s)
    ON CONFLICT (c1) DO UPDATE SET c1 = excluded.c1, c2 = excluded.c2
    ```

    버전 1.4.21에 추가.

    **매개변수:**
      - ***ctes** –

        0개 이상의 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소입니다.

        버전 2.0에서 변경: 여러 CTE 인스턴스가 허용됩니다
      - **nest_here** –

        True이면 주어진 CTE는 이 [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")에 추가될 때 [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 플래그를 `True`로 지정한 것처럼 렌더링됩니다. 주어진 CTE가 외부를 둘러싸는 문에서도 참조되지 않는다고 가정하면, 이 플래그가 주어졌을 때 해당 CTE는 이 문의 수준에서 렌더링되어야 합니다.

        버전 2.0에 추가.

        더 보기

        [`HasCTE.cte.nesting`](#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)alias(*name: str | None = None*, *flat: bool = False*) → Self**
    주어진 이름을 가진 이 객체의 복사본인 새 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소를 반환합니다.

    이 메서드는 [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 VALUES 전용으로 특수화한 것입니다.

    더 보기

    [별칭 사용하기](../tutorial/data_select.md#tutorial-using-aliases)

    [`alias()`](#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias")

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.selectable.CTE")**
    *상속 원본*: [`HasCTE`](#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE")의 [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드

    새 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), 즉 공통 테이블 표현식 인스턴스를 반환합니다.

    공통 테이블 표현식은 SELECT 문이 “WITH”라는 절을 사용하여 주 문과 함께 지정된 보조 문을 활용할 수 있게 하는 SQL 표준입니다. UNION에 관한 특별한 의미 체계를 사용하여, SELECT 문이 이전에 선택된 행 집합을 활용할 수 있는 “재귀” 쿼리를 허용할 수도 있습니다.

    일부 데이터베이스에서는 CTE를 DML 구성 요소인 UPDATE, INSERT, DELETE에도 적용할 수 있으며, RETURNING과 결합될 때 CTE 행의 원본으로도, CTE 행의 소비자로도 사용할 수 있습니다.

    SQLAlchemy는 [`Alias`](#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 비슷하게 취급되는 [`CTE`](#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체를 감지하여, 문의 FROM 절과 문의 맨 위에 있는 WITH 절에 전달될 특별한 요소로 다룹니다.

    PostgreSQL “MATERIALIZED” 및 “NOT MATERIALIZED”와 같은 특별한 접두사는 `CTE.prefix_with()` 메서드를 사용하여 설정할 수 있습니다.

    **매개변수:**
      - **name** – 공통 테이블 표현식에 지정할 이름입니다. [`FromClause.alias()`](#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")와 마찬가지로 이름을 `None`으로 둘 수 있으며, 이 경우 쿼리 컴파일 시점에 익명 심볼이 사용됩니다.
      - **recursive** – `True`이면 `WITH RECURSIVE`를 렌더링합니다. 재귀 공통 테이블 표현식은 이미 선택된 행에서 행을 파생하기 위해 UNION ALL과 함께 사용하도록 만들어졌습니다.
      - **nesting** –

        `True`이면 CTE가 참조되는 문에 로컬로 CTE를 렌더링합니다. 더 복잡한 시나리오에서는 [`HasCTE.add_cte.nest_here`](#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte") 매개변수를 사용하는 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 특정 CTE의 정확한 배치를 더 세심하게 제어할 수도 있습니다.

        버전 1.4.24에 추가.

        더 보기

        [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")

    다음 예제에는 <https://www.postgresql.org/docs/current/static/queries-with.html>에 있는 PostgreSQL 문서의 예제 두 개와 추가 예제가 포함되어 있습니다.

    예제 1, 비재귀:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    orders = Table(
        "orders",
        metadata,
        Column("region", String),
        Column("amount", Integer),
        Column("product", String),
        Column("quantity", Integer),
    )

    regional_sales = (
        select(orders.c.region, func.sum(orders.c.amount).label("total_sales"))
        .group_by(orders.c.region)
        .cte("regional_sales")
    )

    top_regions = (
        select(regional_sales.c.region)
        .where(
            regional_sales.c.total_sales
            > select(func.sum(regional_sales.c.total_sales) / 10)
        )
        .cte("top_regions")
    )

    statement = (
        select(
            orders.c.region,
            orders.c.product,
            func.sum(orders.c.quantity).label("product_units"),
            func.sum(orders.c.amount).label("product_sales"),
        )
        .where(orders.c.region.in_(select(top_regions.c.region)))
        .group_by(orders.c.region, orders.c.product)
    )

    result = conn.execute(statement).fetchall()
    ```

    예제 2, WITH RECURSIVE:

    ```python
    from sqlalchemy import (
        Table,
        Column,
        String,
        Integer,
        MetaData,
        select,
        func,
    )

    metadata = MetaData()

    parts = Table(
        "parts",
        metadata,
        Column("part", String),
        Column("sub_part", String),
        Column("quantity", Integer),
    )

    included_parts = (
        select(parts.c.sub_part, parts.c.part, parts.c.quantity)
        .where(parts.c.part == "our part")
        .cte(recursive=True)
    )

    incl_alias = included_parts.alias()
    parts_alias = parts.alias()
    included_parts = included_parts.union_all(
        select(
            parts_alias.c.sub_part, parts_alias.c.part, parts_alias.c.quantity
        ).where(parts_alias.c.part == incl_alias.c.sub_part)
    )

    statement = select(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)

    result = conn.execute(statement).fetchall()
    ```

    예제 3, CTE와 함께 UPDATE 및 INSERT를 사용하는 upsert:

    ```python
    from datetime import date
    from sqlalchemy import (
        MetaData,
        Table,
        Column,
        Integer,
        Date,
        select,
        literal,
        and_,
        exists,
    )

    metadata = MetaData()

    visitors = Table(
        "visitors",
        metadata,
        Column("product_id", Integer, primary_key=True),
        Column("date", Date, primary_key=True),
        Column("count", Integer),
    )

    # add 5 visitors for the product_id == 1
    product_id = 1
    day = date.today()
    count = 5

    update_cte = (
        visitors.update()
        .where(
            and_(visitors.c.product_id == product_id, visitors.c.date == day)
        )
        .values(count=visitors.c.count + count)
        .returning(literal(1))
        .cte("update_cte")
    )

    upsert = visitors.insert().from_select(
        [visitors.c.product_id, visitors.c.date, visitors.c.count],
        select(literal(product_id), literal(day), literal(count)).where(
            ~exists(update_cte.select())
        ),
    )

    connection.execute(upsert)
    ```

    예제 4, 중첩 CTE(SQLAlchemy 1.4.24 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte(
        "value_a", nesting=True
    )

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = select(value_a_nested.c.n).cte("value_b")

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    위 쿼리는 두 번째 CTE를 첫 번째 CTE 안에 중첩하여 렌더링하며, 아래에 인라인 매개변수와 함께 표시했습니다.

    ```sql
    WITH
        value_a AS
            (SELECT 'root' AS n),
        value_b AS
            (WITH value_a AS
                (SELECT 'nesting' AS n)
            SELECT value_a.n AS n FROM value_a)
    SELECT value_a.n AS a, value_b.n AS b
    FROM value_a, value_b
    ```

    같은 CTE를 다음과 같이 [`HasCTE.add_cte()`](#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드를 사용하여 설정할 수 있습니다(SQLAlchemy 2.0 이상):

    ```python
    value_a = select(literal("root").label("n")).cte("value_a")

    # A nested CTE with the same name as the root one
    value_a_nested = select(literal("nesting").label("n")).cte("value_a")

    # Nesting CTEs takes ascendency locally
    # over the CTEs at a higher level
    value_b = (
        select(value_a_nested.c.n)
        .add_cte(value_a_nested, nest_here=True)
        .cte("value_b")
    )

    value_ab = select(value_a.c.n.label("a"), value_b.c.n.label("b"))
    ```

    예제 5, 비선형 CTE(SQLAlchemy 1.4.28 이상):

    ```python
    edge = Table(
        "edge",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("left", Integer),
        Column("right", Integer),
    )

    root_node = select(literal(1).label("node")).cte("nodes", recursive=True)

    left_edge = select(edge.c.left).join(
        root_node, edge.c.right == root_node.c.node
    )
    right_edge = select(edge.c.right).join(
        root_node, edge.c.left == root_node.c.node
    )

    subgraph_cte = root_node.union(left_edge, right_edge)

    subgraph = select(subgraph_cte)
    ```

    위 쿼리는 재귀 CTE 안에 2개의 UNION을 렌더링합니다.

    ```sql
    WITH RECURSIVE nodes(node) AS (
            SELECT 1 AS node
        UNION
            SELECT edge."left" AS "left"
            FROM edge JOIN nodes ON edge."right" = nodes.node
        UNION
            SELECT edge."right" AS "right"
            FROM edge JOIN nodes ON edge."left" = nodes.node
    )
    SELECT nodes.node FROM nodes
    ```

    더 보기

    [`Query.cte()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.cte "sqlalchemy.orm.Query.cte") - [`HasCTE.cte()`](#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")의 ORM 버전.

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)data(*values: Sequence[Tuple[Any, ...]]*) → Self**
    주어진 데이터를 데이터 리스트에 추가한 새 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    my_values = my_values.data([(1, "value 1"), (2, "value2")])
    ```

    **매개변수:**
      **values** – [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 생성자에 주어진 열 표현식에 매핑되는 튜플의 시퀀스(즉 리스트)입니다.

  ***attribute* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)lateral(*name: str | None = None*) → Self**
    LATERAL로 렌더링되도록 lateral 플래그가 설정된 새 [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")를 반환합니다.

    더 보기

    [`lateral()`](#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral")

  ***attribute* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)name_cte_columns*: bool* *= True***
    CTE 안에 포함된 이 HasCTE가 CTE에 WITH 절에서 이 객체의 열 이름을 렌더링하도록 강제해야 하는지 나타냅니다.

    버전 2.0.42에 추가.

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)scalar_values() → [ScalarValues](#sqlalchemy.sql.expression.ScalarValues "sqlalchemy.sql.selectable.ScalarValues")**
    문에서 COLUMN 요소로 사용할 수 있는 스칼라 `VALUES` 구성 요소를 반환합니다.

    버전 2.0.0b4에 추가.

  ***method* [`sqlalchemy.sql.expression.Values.`](#sqlalchemy.sql.expression.Values)table_valued() → TableValuedColumn[Any]**
    *상속 원본*: `NamedFromClause`의 `NamedFromClause.table_valued()` 메서드

    이 [`FromClause`](#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 `TableValuedColumn` 객체를 반환합니다.

    `TableValuedColumn`은 테이블의 완전한 한 행을 나타내는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다. 이 구성 요소의 지원은 백엔드에 따라 다르며, PostgreSQL, Oracle Database, SQL Server 같은 백엔드가 다양한 형태로 지원합니다.

    E.g.:

    ```pycon+sql
    >>> from sqlalchemy import select, column, func, table
    >>> a = table("a", column("id"), column("x"), column("y"))
    >>> stmt = select(func.row_to_json(a.table_valued()))
    >>> print(stmt)
    SELECT row_to_json(a) AS row_to_json_1
    FROM a
    ```

    버전 1.4.0b2에 추가.

    더 보기

    [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

***class* sqlalchemy.sql.expression.ScalarValues**
  *상속 원본*: `sqlalchemy.sql.roles.InElementRole`, `sqlalchemy.sql.expression.GroupedElement`, [`sqlalchemy.sql.expression.ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  문에서 COLUMN 요소로 사용할 수 있는 스칼라 `VALUES` 구성 요소를 나타냅니다.

  [`ScalarValues`](#sqlalchemy.sql.expression.ScalarValues "sqlalchemy.sql.expression.ScalarValues") 객체는 [`Values.scalar_values()`](#sqlalchemy.sql.expression.Values.scalar_values "sqlalchemy.sql.expression.Values.scalar_values") 메서드로 생성합니다. [`Values`](#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")가 `IN` 또는 `NOT IN` 조건에서 사용될 때 자동으로 생성되기도 합니다.

  버전 2.0.0b4에 추가.

## 레이블 스타일 상수

[`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") 메서드와 함께 사용하는 상수입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [SelectLabelStyle](#sqlalchemy.sql.expression.SelectLabelStyle) | [`Select.set_label_style()`](#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style")에 전달할 수 있는 레이블 스타일 상수입니다. |

***class* sqlalchemy.sql.expression.SelectLabelStyle**
  *상속 원본*: `enum.Enum`

  [`Select.set_label_style()`](#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style")에 전달할 수 있는 레이블 스타일 상수입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [LABEL_STYLE_DEFAULT](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DEFAULT) | `LABEL_STYLE_DISAMBIGUATE_ONLY`를 가리키는 기본 레이블 스타일입니다. |
  | [LABEL_STYLE_DISAMBIGUATE_ONLY](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY) | SELECT 문의 열 절을 생성할 때 기존 이름과 충돌하는 이름을 가진 열에 반익명 레이블을 지정해야 함을 나타내는 레이블 스타일입니다. |
  | [LABEL_STYLE_NONE](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE) | SELECT 문의 열 절에 자동 레이블 지정을 적용하지 않아야 함을 나타내는 레이블 스타일입니다. |
  | [LABEL_STYLE_TABLENAME_PLUS_COL](#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL) | 서로 다른 테이블, 별칭 또는 서브쿼리에서 참조되는 같은 이름의 열을 구별하기 위해, SELECT 문의 열 절을 생성할 때 모든 열에 `<tablename>_<columnname>` 레이블을 지정해야 함을 나타내는 레이블 스타일입니다. |

  ***attribute* [`sqlalchemy.sql.expression.SelectLabelStyle.`](#sqlalchemy.sql.expression.SelectLabelStyle)LABEL_STYLE_DEFAULT *= 2***
    `LABEL_STYLE_DISAMBIGUATE_ONLY`를 가리키는 기본 레이블 스타일입니다.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.SelectLabelStyle.`](#sqlalchemy.sql.expression.SelectLabelStyle)LABEL_STYLE_DISAMBIGUATE_ONLY *= 2***
    SELECT 문의 열 절을 생성할 때 기존 이름과 충돌하는 이름을 가진 열에 반익명 레이블을 지정해야 함을 나타내는 레이블 스타일입니다.

    아래에서 대부분의 열 이름은 영향을 받지 않지만, 두 번째로 나오는 이름 `columna`는 예외로, `tablea.columna`의 이름과 구별하기 위해 레이블 `columna_1`이 지정됩니다.

    ```pycon+sql
    >>> from sqlalchemy import (
    ...     table,
    ...     column,
    ...     select,
    ...     true,
    ...     LABEL_STYLE_DISAMBIGUATE_ONLY,
    ... )
    >>> table1 = table("table1", column("columna"), column("columnb"))
    >>> table2 = table("table2", column("columna"), column("columnc"))
    >>> print(
    ...     select(table1, table2)
    ...     .join(table2, true())
    ...     .set_label_style(LABEL_STYLE_DISAMBIGUATE_ONLY)
    ... )
    SELECT table1.columna, table1.columnb, table2.columna AS columna_1, table2.columnc
    FROM table1 JOIN table2 ON true
    ```

    [`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") 메서드와 함께 사용하며, `LABEL_STYLE_DISAMBIGUATE_ONLY`는 [1.x 스타일](../glossary.md#term-1.x-style) ORM 쿼리를 제외한 모든 SELECT 문의 기본 레이블 지정 스타일입니다.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.SelectLabelStyle.`](#sqlalchemy.sql.expression.SelectLabelStyle)LABEL_STYLE_NONE *= 0***
    SELECT 문의 열 절에 자동 레이블 지정을 적용하지 않아야 함을 나타내는 레이블 스타일입니다.

    아래에서 이름이 `columna`인 두 열은 모두 그대로 렌더링됩니다. 이는 이름 `columna`가 결과 집합 안에서, 그리고 문이 서브쿼리로 사용될 경우에도 이 이름의 첫 번째 출현만 참조할 수 있다는 의미입니다.

    ```pycon+sql
    >>> from sqlalchemy import table, column, select, true, LABEL_STYLE_NONE
    >>> table1 = table("table1", column("columna"), column("columnb"))
    >>> table2 = table("table2", column("columna"), column("columnc"))
    >>> print(
    ...     select(table1, table2)
    ...     .join(table2, true())
    ...     .set_label_style(LABEL_STYLE_NONE)
    ... )
    SELECT table1.columna, table1.columnb, table2.columna, table2.columnc
    FROM table1 JOIN table2 ON true
    ```

    [`Select.set_label_style()`](#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style") 메서드와 함께 사용합니다.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.sql.expression.SelectLabelStyle.`](#sqlalchemy.sql.expression.SelectLabelStyle)LABEL_STYLE_TABLENAME_PLUS_COL *= 1***
    서로 다른 테이블, 별칭 또는 서브쿼리에서 참조되는 같은 이름의 열을 구별하기 위해, SELECT 문의 열 절을 생성할 때 모든 열에 `<tablename>_<columnname>` 레이블을 지정해야 함을 나타내는 레이블 스타일입니다.

    아래에서는 모든 열 이름에 레이블이 지정되어, 이름이 같은 두 열 `columna`가 `table1_columna`와 `table2_columna`로 구별됩니다.

    ```pycon+sql
    >>> from sqlalchemy import (
    ...     table,
    ...     column,
    ...     select,
    ...     true,
    ...     LABEL_STYLE_TABLENAME_PLUS_COL,
    ... )
    >>> table1 = table("table1", column("columna"), column("columnb"))
    >>> table2 = table("table2", column("columna"), column("columnc"))
    >>> print(
    ...     select(table1, table2)
    ...     .join(table2, true())
    ...     .set_label_style(LABEL_STYLE_TABLENAME_PLUS_COL)
    ... )
    SELECT table1.columna AS table1_columna, table1.columnb AS table1_columnb, table2.columna AS table2_columna, table2.columnc AS table2_columnc
    FROM table1 JOIN table2 ON true
    ```

    [`GenerativeSelect.set_label_style()`](#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style") 메서드와 함께 사용합니다. 레거시 메서드 `Select.apply_labels()`와 동등합니다. `LABEL_STYLE_TABLENAME_PLUS_COL`은 SQLAlchemy의 레거시 자동 레이블 지정 스타일입니다. `LABEL_STYLE_DISAMBIGUATE_ONLY`는 같은 이름의 열 표현식을 구별하는 데 덜 침습적인 접근 방식을 제공합니다.

    버전 1.4에 추가.

더 보기

[`Select.set_label_style()`](#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style")

[`Select.get_label_style()`](#sqlalchemy.sql.expression.Select.get_label_style "sqlalchemy.sql.expression.Select.get_label_style")
