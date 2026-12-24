<!-- 원문: https://docs.sqlalchemy.org/en/21/core/functions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQL 및 제네릭 함수

SQL 함수는 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스를 사용하여 호출합니다. 문에서 SQL 함수를 렌더링하기 위해 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 객체를 사용하는 방법에 관한 배경 설명은 [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) 튜토리얼을 참고하세요.

더 보기

[SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

## 함수 API

[`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스와 확장성을 위해 사용할 수 있는 클래스를 제공하는, SQL 함수의 기본 API입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [AnsiFunction](#sqlalchemy.sql.functions.AnsiFunction) | 괄호를 렌더링하지 않는 “ansi” 형식의 함수를 정의합니다. |
| [Function](#sqlalchemy.sql.functions.Function) | 이름이 있는 SQL 함수를 기술합니다. |
| [FunctionElement](#sqlalchemy.sql.functions.FunctionElement) | SQL 함수 지향 구성 요소의 기반입니다. |
| [GenericFunction](#sqlalchemy.sql.functions.GenericFunction) | ‘제네릭’ 함수를 정의합니다. |
| [register_function](#sqlalchemy.sql.functions.register_function)(identifier, fn[, package]) | 콜러블을 특정 func. 이름과 연관시킵니다. |

***class* sqlalchemy.sql.functions.AnsiFunction**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  괄호를 렌더링하지 않는 “ansi” 형식의 함수를 정의합니다.

***class* sqlalchemy.sql.functions.Function**
  *상속 원본*: [`sqlalchemy.sql.functions.FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")

  이름이 있는 SQL 함수를 기술합니다.

  [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 객체는 일반적으로 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 생성 객체에서 생성됩니다.

  **매개변수:**
    - ***clauses** – SQL 함수 호출의 인수를 이루는 열 표현식의 리스트입니다.
    - **type_** – 이 함수 호출로 생성되는 열 표현식의 반환값으로 사용될 선택적 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 데이터 타입 객체입니다.
    - **packagenames** –

      SQL이 생성될 때 함수 이름 앞에 붙일 패키지 접두사 이름을 나타내는 문자열입니다. [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 생성기는 점이 있는 형식으로 호출될 때 이를 생성합니다. 예를 들면 다음과 같습니다:

      ```python
      func.mypackage.some_function(col1, col2)
      ```

  더 보기

  [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") - 등록된 또는 임시 [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 인스턴스를 생성하는 네임스페이스.

  [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") - 등록된 함수 타입을 생성할 수 있게 합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.functions.Function.__init__)() | [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")을 생성합니다. |

  ***method* [`sqlalchemy.sql.functions.Function.`](#sqlalchemy.sql.functions.Function)__init__(*name: str*, clauses: _ColumnExpressionOrLiteralArgument[Any]*, *type_: _CovariantTypeEngineArgument[_T] | None = None*, *packagenames: [Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[str, ...] | None = None*, *monotonic: bool = False*) → None**
    [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")을 생성합니다.

    새 [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 인스턴스를 생성하는 데는 일반적으로 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 구성 요소를 사용합니다.

***class* sqlalchemy.sql.functions.FunctionElement**
  *상속 원본*: [`sqlalchemy.sql.expression.ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement"), [`sqlalchemy.sql.expression.ExecutableStatement`](selectable.md#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement"), [`sqlalchemy.sql.expression.FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause"), `sqlalchemy.sql.expression.Generative`

  SQL 함수 지향 구성 요소의 기반입니다.

  이는 [제네릭 타입](https://peps.python.org/pep-0484/#generics)이며, 타입 검사기와 IDE에 이 함수의 [`Result`](connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")에서 예상되는 타입을 알려 줄 수 있음을 의미합니다. 이를 수행하는 방법의 예제는 [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")을 참고하세요.

  더 보기

  [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") - 이름이 있는 SQL 함수.

  [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") - 등록된 또는 임시 [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 인스턴스를 생성하는 네임스페이스.

  [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") - 등록된 함수 타입을 생성할 수 있게 합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.functions.FunctionElement.__init__)() | [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")를 생성합니다. |
  | [aggregate_order_by](#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by)() | 함수에 대해 [`AggregateOrderBy`](sqlelement.md#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy") 객체를 생성합니다. |
  | [alias](#sqlalchemy.sql.functions.FunctionElement.alias)() | 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 대해 [`Alias`](selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소를 생성합니다. |
  | [as_comparison](#sqlalchemy.sql.functions.FunctionElement.as_comparison)() | 이 표현식을 두 값 사이의 불리언 비교로 해석합니다. |
  | [c](#sqlalchemy.sql.functions.FunctionElement.c) | [`FunctionElement.columns`](#sqlalchemy.sql.functions.FunctionElement.columns "sqlalchemy.sql.functions.FunctionElement.columns")의 동의어입니다. |
  | [clauses](#sqlalchemy.sql.functions.FunctionElement.clauses) | 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 인수를 포함하는 기반 [`ClauseList`](sqlelement.md#sqlalchemy.sql.expression.ClauseList "sqlalchemy.sql.expression.ClauseList")를 반환합니다. |
  | [column_valued](#sqlalchemy.sql.functions.FunctionElement.column_valued)() | 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")를, FROM 절로서의 자신에서 선택하는 열 표현식으로 반환합니다. |
  | [columns](#sqlalchemy.sql.functions.FunctionElement.columns) | 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")가 내보내는 열의 집합입니다. |
  | [entity_namespace](#sqlalchemy.sql.functions.FunctionElement.entity_namespace) | 함수는 일반적으로 열 표현식이며 FromClause가 아니므로 FromClause.entity_namespace를 재정의합니다. |
  | [exported_columns](#sqlalchemy.sql.functions.FunctionElement.exported_columns) |  |
  | [filter](#sqlalchemy.sql.functions.FunctionElement.filter)() | 이 함수에 대해 FILTER 절을 생성합니다. |
  | [over](#sqlalchemy.sql.functions.FunctionElement.over)() | 이 함수에 대해 OVER 절을 생성합니다. |
  | [scalar_table_valued](#sqlalchemy.sql.functions.FunctionElement.scalar_table_valued)() | 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 대한 열 표현식을 스칼라 테이블 값 표현식으로 반환합니다. |
  | [select](#sqlalchemy.sql.functions.FunctionElement.select)() | 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 대해 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 생성합니다. |
  | [self_group](#sqlalchemy.sql.functions.FunctionElement.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [table_valued](#sqlalchemy.sql.functions.FunctionElement.table_valued)() | 테이블 값 표현식이 추가된, 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 [`TableValuedAlias`](selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias") 표현을 반환합니다. |
  | [within_group](#sqlalchemy.sql.functions.FunctionElement.within_group)() | 이 함수에 대해 WITHIN GROUP (ORDER BY expr) 절을 생성합니다. |
  | [within_group_type](#sqlalchemy.sql.functions.FunctionElement.within_group_type)() | WITHIN GROUP (ORDER BY) 표현식 안의 기준을 기반으로 반환 타입을 정의하는 타입을 위한 것으로, [`WithinGroup`](sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구성 요소가 호출합니다. |

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)__init__(clauses: _ColumnExpressionOrLiteralArgument[Any]*) → None**
    [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")를 생성합니다.

    **매개변수:**
      - ***clauses** – SQL 함수 호출의 인수를 이루는 열 표현식의 리스트입니다.
      - ****kwargs** – 추가 kwargs는 일반적으로 서브클래스가 사용합니다.

    더 보기

    [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")

    [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)aggregate_order_by(order_by: _ColumnExpressionArgument[Any]*) → [AggregateOrderBy](sqlelement.md#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy")[_T]**
    함수에 대해 [`AggregateOrderBy`](sqlelement.md#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy") 객체를 생성합니다.

    PostgreSQL, MySQL/MariaDB, SQLite처럼 내장된 ORDER BY 매개변수를 통한 정렬을 지원하는 백엔드에서 [`array_agg`](#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg"), `group_concat`, `json_agg`와 같은 집계 함수에 사용합니다. Oracle 및 SQL Server와 같은 백엔드에서 사용하면 SQL 컴파일은 [`WithinGroup`](sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup")의 컴파일을 사용합니다.

    전체 설명은 [`aggregate_order_by()`](sqlelement.md#sqlalchemy.sql.expression.aggregate_order_by "sqlalchemy.sql.expression.aggregate_order_by")를 참고하세요.

    버전 2.1에 추가: PostgreSQL 전용 [`aggregate_order_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by") 함수를 백엔드에 구애받지 않는 [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")의 메서드로 일반화했습니다.

    더 보기

    [`aggregate_strings`](#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings") - ORDER BY도 지원하는, 백엔드에 구애받지 않는 문자열 연결 함수

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)alias(*name: str | None = None*, *joins_implicitly: bool = False*) → [TableValuedAlias](selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.selectable.TableValuedAlias")**
    이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 대해 [`Alias`](selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소를 생성합니다.

    팁

    [`FunctionElement.alias()`](#sqlalchemy.sql.functions.FunctionElement.alias "sqlalchemy.sql.functions.FunctionElement.alias") 메서드는 “테이블 값” SQL 함수를 생성하는 메커니즘의 일부입니다. 그러나 대부분의 사용 사례는 [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")와 [`FunctionElement.column_valued()`](#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")를 포함한 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 상위 수준 메서드로 다룰 수 있습니다.

    이 구성 요소는 예를 들어 PostgreSQL이 허용하는 스타일로, FROM 절에 적합한 이름이 있는 별칭으로 함수를 래핑합니다. 특별한 `.column` 어트리뷰트를 사용하여 열 표현식도 제공하며, 이는 PostgreSQL과 같은 백엔드에서 columns 절이나 where 절에서 함수의 출력을 스칼라 값으로 참조하는 데 사용할 수 있습니다.

    완전한 테이블 값 표현식을 사용하려면 먼저 [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 메서드를 사용하여 이름이 있는 열을 설정하세요.

    e.g.:

    ```pycon+sql
    >>> from sqlalchemy import func, select, column
    >>> data_view = func.unnest([1, 2, 3]).alias("data_view")
    >>> print(select(data_view.column))
    SELECT data_view
    FROM unnest(:unnest_1) AS data_view
    ```

    [`FunctionElement.column_valued()`](#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued") 메서드는 위 패턴의 축약형을 제공합니다.

    ```pycon+sql
    >>> data_view = func.unnest([1, 2, 3]).column_valued("data_view")
    >>> print(select(data_view))
    SELECT data_view
    FROM unnest(:unnest_1) AS data_view
    ```

    버전 1.4.0b2에 추가: `.column` 접근자를 추가했습니다

    **매개변수:**
      - **name** – 별칭 이름입니다. FROM 절에 `AS <name>`으로 렌더링됩니다
      - **joins_implicitly** –

        True이면 SQL 쿼리에서 다른 테이블에 대한 명시적 JOIN 없이 FROM 절에 테이블 값 함수를 사용할 수 있으며, “카테시안 곱” 경고가 생성되지 않습니다. `func.json_each()`와 같은 SQL 함수에 유용할 수 있습니다.

        버전 1.4.33에 추가.

    더 보기

    [테이블 값 함수](../tutorial/data_select.md#tutorial-functions-table-valued) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")

    [`FunctionElement.scalar_table_valued()`](#sqlalchemy.sql.functions.FunctionElement.scalar_table_valued "sqlalchemy.sql.functions.FunctionElement.scalar_table_valued")

    [`FunctionElement.column_valued()`](#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)as_comparison(*left_index: int*, *right_index: int*) → FunctionAsBinary**
    이 표현식을 두 값 사이의 불리언 비교로 해석합니다.

    이 메서드는 [SQL 함수 기반의 사용자 정의 연산자](../orm/join_conditions.md#relationship-custom-operator-sql-function)에서 설명하는 ORM 사용 사례에 사용됩니다.

    값이 같은지 비교하는 가상의 SQL 함수 “is_equal()”은 Core 표현식 언어로 다음과 같이 작성합니다:

    ```python
    expr = func.is_equal("a", "b")
    ```

    위 “is_equal()”이 “a”와 “b”가 같은지 비교한다면, [`FunctionElement.as_comparison()`](#sqlalchemy.sql.functions.FunctionElement.as_comparison "sqlalchemy.sql.functions.FunctionElement.as_comparison") 메서드는 다음과 같이 호출합니다:

    ```python
    expr = func.is_equal("a", "b").as_comparison(1, 2)
    ```

    위에서 정수 값 “1”은 “is_equal()” 함수의 첫 번째 인수를, 정수 값 “2”는 두 번째 인수를 가리킵니다.

    이는 다음과 동등한 [`BinaryExpression`](sqlelement.md#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")을 생성합니다:

    ```python
    BinaryExpression("a", "b", operator=op.eq)
    ```

    그러나 SQL 수준에서는 여전히 “is_equal(‘a’, ‘b’)”로 렌더링됩니다.

    ORM은 관련 객체나 컬렉션을 로드할 때 JOIN 표현식의 ON 절의 “왼쪽”과 “오른쪽”을 조작할 수 있어야 합니다. 이 메서드의 목적은 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 매개변수와 함께 사용할 때 이 정보를 ORM에 제공할 수도 있는 SQL 함수 구성 요소를 제공하는 것입니다. 반환값은 `FunctionAsBinary`라는 포함 객체입니다.

    ORM 예제는 다음과 같습니다:

    ```python
    class Venue(Base):
        __tablename__ = "venue"
        id = Column(Integer, primary_key=True)
        name = Column(String)

        descendants = relationship(
            "Venue",
            primaryjoin=func.instr(
                remote(foreign(name)), name + "/"
            ).as_comparison(1, 2)
            == 1,
            viewonly=True,
            order_by=name,
        )
    ```

    위에서 “Venue” 클래스는 부모 Venue의 이름이 가상의 하위 값 이름의 시작 부분에 포함되어 있는지 판별하여 하위 “Venue” 객체를 로드할 수 있습니다. 예를 들어 “parent1”은 “parent1/child1”과 일치하지만 “parent2/child1”과는 일치하지 않습니다.

    가능한 사용 사례로는 위에 제시한 “구체화된 경로” 예제와, 기하 함수와 같은 특별한 SQL 함수를 활용하여 조인 조건을 생성하는 것이 있습니다.

    **매개변수:**
      - **left_index** – 표현식의 “왼쪽” 역할을 하는 함수 인수의 1부터 시작하는 정수 인덱스입니다.
      - **right_index** – 표현식의 “오른쪽” 역할을 하는 함수 인수의 1부터 시작하는 정수 인덱스입니다.

    더 보기

    [SQL 함수 기반의 사용자 정의 연산자](../orm/join_conditions.md#relationship-custom-operator-sql-function) - ORM 안에서 사용하는 예제

  ***attribute* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)c**
    [`FunctionElement.columns`](#sqlalchemy.sql.functions.FunctionElement.columns "sqlalchemy.sql.functions.FunctionElement.columns")의 동의어입니다.

  ***attribute* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)clauses**
    이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 인수를 포함하는 기반 [`ClauseList`](sqlelement.md#sqlalchemy.sql.expression.ClauseList "sqlalchemy.sql.expression.ClauseList")를 반환합니다.

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)column_valued(*name: str | None = None*, *joins_implicitly: bool = False*) → TableValuedColumn[_T]**
    이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")를, FROM 절로서의 자신에서 선택하는 열 표현식으로 반환합니다.

    E.g.:

    ```pycon+sql
    >>> from sqlalchemy import select, func
    >>> gs = func.generate_series(1, 5, -1).column_valued()
    >>> print(select(gs))
    SELECT anon_1
    FROM generate_series(:generate_series_1, :generate_series_2, :generate_series_3) AS anon_1
    ```

    이는 다음의 축약형입니다:

    ```python
    gs = func.generate_series(1, 5, -1).alias().column
    ```

    **매개변수:**
      - **name** – 생성되는 별칭 이름에 할당할 선택적 이름입니다. 생략하면 고유한 익명 이름이 사용됩니다.
      - **joins_implicitly** –

        True이면 SQL 쿼리에서 다른 테이블에 대한 명시적 JOIN 없이 열 값 함수의 “테이블” 부분이 FROM 절의 구성원이 될 수 있으며, “카테시안 곱” 경고가 생성되지 않습니다. `func.json_array_elements()`와 같은 SQL 함수에 유용할 수 있습니다.

        버전 1.4.46에 추가.

    더 보기

    [열 값 함수 - 스칼라 열로서의 테이블 값 함수](../tutorial/data_select.md#tutorial-functions-column-valued) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [열 값 함수](../dialects/postgresql.md#postgresql-column-valued) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 문서

    [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")

  ***attribute* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)columns**
    이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")가 내보내는 열의 집합입니다.

    이는 함수를 문의 FROM 절에 둘 수 있게 하는 자리 표시자 컬렉션입니다.

    ```pycon+sql
    >>> from sqlalchemy import column, select, func
    >>> stmt = select(column("x"), column("y")).select_from(func.myfunction())
    >>> print(stmt)
    SELECT x, y FROM myfunction()
    ```

    위 형식은 이제 완전한 기능을 갖춘 [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 메서드로 대체된 레거시 기능입니다. 자세한 내용은 해당 메서드를 참고하세요.

    더 보기

    [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") - 테이블 값 SQL 함수 표현식을 생성합니다.

  ***attribute* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)entity_namespace**
    함수는 일반적으로 열 표현식이며 FromClause가 아니므로 FromClause.entity_namespace를 재정의합니다.

  ***attribute* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)exported_columns**

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)filter(criterion: _ColumnExpressionArgument[bool]*) → Self | [FunctionFilter](sqlelement.md#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter")[_T]**
    이 함수에 대해 FILTER 절을 생성합니다.

    “FILTER” 절을 지원하는 데이터베이스 백엔드에서 집계 및 윈도 함수에 사용합니다.

    다음 표현식은:

    ```python
    func.count(1).filter(True)
    ```

    다음의 축약형입니다:

    ```python
    from sqlalchemy import funcfilter

    funcfilter(func.count(1), True)
    ```

    더 보기

    [특수 수정자 ORDER BY, WITHIN GROUP, FILTER](../tutorial/data_select.md#tutorial-functions-within-group) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [`FunctionFilter`](sqlelement.md#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter")

    [`funcfilter()`](sqlelement.md#sqlalchemy.sql.expression.funcfilter "sqlalchemy.sql.expression.funcfilter")

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)over(*, *partition_by: _ByArgument | None = None*, *order_by: _ByArgument | None = None*, *rows: _FrameIntTuple | [FrameClause](sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *range_: _FrameIntTuple | [FrameClause](sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *groups: _FrameIntTuple | [FrameClause](sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *exclude: str | None = None*) → [Over](sqlelement.md#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over")[_T]**
    이 함수에 대해 OVER 절을 생성합니다.

    윈도 함수를 지원하는 데이터베이스 백엔드에서 집계 함수 또는 이른바 “윈도” 함수에 사용합니다.

    다음 표현식은:

    ```python
    func.row_number().over(order_by="x")
    ```

    다음의 축약형입니다:

    ```python
    from sqlalchemy import over

    over(func.row_number(), order_by="x")
    ```

    전체 설명은 [`over()`](sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")를 참고하세요.

    더 보기

    [`over()`](sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")

    [윈도 함수 사용하기](../tutorial/data_select.md#tutorial-window-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)scalar_table_valued(*name: str*, *type_: _TypeEngineArgument[_T] | None = None*) → ScalarFunctionColumn[_T]**
    이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 대한 열 표현식을 스칼라 테이블 값 표현식으로 반환합니다.

    반환되는 표현식은 [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 구성 요소에서 접근한 단일 열이 반환하는 것과 비슷하지만, FROM 절이 생성되지 않는다는 점이 다릅니다. 함수는 스칼라 서브쿼리와 비슷한 방식으로 렌더링됩니다.

    E.g.:

    ```pycon+sql
    >>> from sqlalchemy import func, select
    >>> fn = func.jsonb_each("{'k', 'v'}").scalar_table_valued("key")
    >>> print(select(fn))
    SELECT (jsonb_each(:jsonb_each_1)).key
    ```

    버전 1.4.0b2에 추가.

    더 보기

    [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")

    [`FunctionElement.alias()`](#sqlalchemy.sql.functions.FunctionElement.alias "sqlalchemy.sql.functions.FunctionElement.alias")

    [`FunctionElement.column_valued()`](#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)select() → [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 대해 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 생성합니다.

    이는 다음의 축약형입니다:

    ```python
    s = select(function_element)
    ```

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)self_group(*against: OperatorType | None = None*) → [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.functions.FunctionElement.self_group "sqlalchemy.sql.functions.FunctionElement.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.functions.FunctionElement.self_group "sqlalchemy.sql.functions.FunctionElement.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)table_valued(expr: _ColumnExpressionOrStrLabelArgument[Any]*, *kw: Any*) → [TableValuedAlias](selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")**
    테이블 값 표현식이 추가된, 이 [`FunctionElement`](#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 [`TableValuedAlias`](selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias") 표현을 반환합니다.

    예를 들어 SQLite 형식의 `generate_series()`(숨겨진 열 “start”, “stop”, “step” 포함)를 사용하려면 다음과 같이 합니다.

    ```pycon+sql
    >>> fn = func.generate_series(1, 5).table_valued(
    ...     "value", "start", "stop", "step"
    ... )

    >>> print(select(fn))
    SELECT anon_1.value, anon_1.start, anon_1.stop, anon_1.step
    FROM generate_series(:generate_series_1, :generate_series_2) AS anon_1
    >>> print(select(fn.c.value, fn.c.stop).where(fn.c.value > 2))
    SELECT anon_1.value, anon_1.stop
    FROM generate_series(:generate_series_1, :generate_series_2) AS anon_1
    WHERE anon_1.value > :value_1
    ```

    PostgreSQL과 같은 백엔드에서는 접근하는 열의 이름을 “AS” 절에 명시해야 합니다. 이를 위해 [`TableValuedAlias.render_derived()`](selectable.md#sqlalchemy.sql.expression.TableValuedAlias.render_derived "sqlalchemy.sql.expression.TableValuedAlias.render_derived")를 사용하세요. 추가 예제는 [테이블 값 함수에 관한 PostgreSQL 전용 문서](../dialects/postgresql.md#postgresql-table-valued)를 반드시 확인하세요.

    ```pycon+sql
    >>> fn = func.generate_series(1, 5).table_valued("value").render_derived()

    >>> print(select(fn))
    SELECT anon_1.value FROM
    generate_series(:generate_series_1, :generate_series_2) AS anon_1(value)
    ```

    키워드 인수 [`FunctionElement.table_valued.with_ordinality`](#sqlalchemy.sql.functions.FunctionElement.table_valued.params.with_ordinality "sqlalchemy.sql.functions.FunctionElement.table_valued")를 전달하여 WITH ORDINALITY 표현식을 생성할 수 있습니다. 아래에서는 PostgreSQL 구문을 사용하여 이를 보여 줍니다.

    ```pycon+sql
    >>> fn = func.generate_series(4, 1, -1).table_valued(
    ...     "gen", with_ordinality="ordinality"
    ... )
    >>> print(select(fn.render_derived()))
    SELECT anon_1.gen, anon_1.ordinality
    FROM generate_series(:generate_series_1, :generate_series_2, :generate_series_3)
    WITH ORDINALITY AS anon_1(gen, ordinality)
    ```

    **매개변수:**
      - ***expr** – 결과 [`TableValuedAlias`](selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias") 구성 요소의 `.c` 컬렉션에 열로 추가될 일련의 문자열 열 이름입니다. 데이터 타입이 있거나 없는 [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 객체도 사용할 수 있습니다.
      - **name** – 생성되는 별칭 이름에 할당할 선택적 이름입니다. 생략하면 고유한 익명 이름이 사용됩니다.
      - **with_ordinality** – 있으면 별칭에 `WITH ORDINALITY` 절이 추가되게 하는 문자열 이름이며, 주어진 문자열 이름은 결과 [`TableValuedAlias`](selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")의 .c 컬렉션에 열로 추가됩니다.
      - **joins_implicitly** –

        True이면 SQL 쿼리에서 다른 테이블에 대한 명시적 JOIN 없이 FROM 절에 테이블 값 함수를 사용할 수 있으며, “카테시안 곱” 경고가 생성되지 않습니다. `func.json_each()`와 같은 SQL 함수에 유용할 수 있습니다.

        버전 1.4.33에 추가.

    버전 1.4.0b2에 추가.

    더 보기

    [테이블 값 함수](../tutorial/data_select.md#tutorial-functions-table-valued) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [PostgreSQL의 테이블 값 함수](../dialects/postgresql.md#postgresql-table-valued) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 문서

    [`FunctionElement.scalar_table_valued()`](#sqlalchemy.sql.functions.FunctionElement.scalar_table_valued "sqlalchemy.sql.functions.FunctionElement.scalar_table_valued") - 완전한 테이블 값 표현식을 스칼라 열 표현식으로 전달하는 [`FunctionElement.table_valued()`](#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")의 변형

    [`FunctionElement.column_valued()`](#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")

    [`TableValuedAlias.render_derived()`](selectable.md#sqlalchemy.sql.expression.TableValuedAlias.render_derived "sqlalchemy.sql.expression.TableValuedAlias.render_derived") - `AS name(col1, col2, ...)`와 같은 파생 열 절을 사용하여 별칭을 렌더링합니다

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)within_group(order_by: _ColumnExpressionArgument[Any]*) → [WithinGroup](sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup")[_T]**
    이 함수에 대해 WITHIN GROUP (ORDER BY expr) 절을 생성합니다.

    [`percentile_cont`](#sqlalchemy.sql.functions.percentile_cont "sqlalchemy.sql.functions.percentile_cont"), [`rank`](#sqlalchemy.sql.functions.rank "sqlalchemy.sql.functions.rank"), [`dense_rank`](#sqlalchemy.sql.functions.dense_rank "sqlalchemy.sql.functions.dense_rank") 등을 포함한 이른바 “순서 집합 집계” 및 “가상 집합 집계” 함수에 사용합니다. 이 기능은 일반적으로 PostgreSQL, Oracle Database, Microsoft SQL Server에서 사용됩니다.

    PostgreSQL, MySQL/MariaDB, SQLite에서 집계 함수 안의 단순한 ORDER BY 표현식은 [`aggregate_order_by()`](sqlelement.md#sqlalchemy.sql.expression.aggregate_order_by "sqlalchemy.sql.expression.aggregate_order_by")를 참고하세요.

    전체 설명은 [`within_group()`](sqlelement.md#sqlalchemy.sql.expression.within_group "sqlalchemy.sql.expression.within_group")을 참고하세요.

    더 보기

    [특수 수정자 ORDER BY, WITHIN GROUP, FILTER](../tutorial/data_select.md#tutorial-functions-within-group) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.functions.FunctionElement.`](#sqlalchemy.sql.functions.FunctionElement)within_group_type(*within_group: [WithinGroup](sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.elements.WithinGroup")[_S]*) → [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine") | None**
    WITHIN GROUP (ORDER BY) 표현식 안의 기준을 기반으로 반환 타입을 정의하는 타입을 위한 것으로, [`WithinGroup`](sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구성 요소가 호출합니다.

    기본적으로 None을 반환하며, 이 경우 함수의 일반 `.type`이 사용됩니다.

***class* sqlalchemy.sql.functions.GenericFunction**
  *상속 원본*: [`sqlalchemy.sql.functions.Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")

  ‘제네릭’ 함수를 정의합니다.

  제네릭 함수는 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 어트리뷰트에서 이름으로 호출될 때 자동으로 인스턴스화되는 미리 설정된 [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 클래스입니다. [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에서 어떤 이름이든 호출하면 그 이름으로 새 [`Function`](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 인스턴스가 자동으로 생성되는 효과가 있다는 점에 유의하세요. [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") 클래스를 정의하는 주된 사용 사례는 특정 이름의 함수에 고정된 반환 타입을 지정하는 것입니다. 추가 메서드뿐만 아니라 사용자 정의 인수 파싱 방식도 포함할 수 있습니다.

  [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")의 서브클래스는 클래스 이름으로 자동 등록됩니다. 예를 들어 사용자 정의 함수 `as_utc()`는 즉시 사용할 수 있습니다:

  ```python
  from sqlalchemy.sql.functions import GenericFunction
  from sqlalchemy.types import DateTime

  class as_utc(GenericFunction):
      type = DateTime()
      inherit_cache = True

  print(select(func.as_utc()))
  ```

  사용자 정의 제네릭 함수는 [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")을 정의할 때 “package” 어트리뷰트를 지정하여 패키지로 구성할 수 있습니다. 많은 함수를 포함하는 서드파티 라이브러리는 다른 시스템과의 이름 충돌을 피하기 위해 이를 사용할 수 있습니다. 예를 들어 `as_utc()` 함수가 패키지 “time”의 일부라면 다음과 같습니다:

  ```python
  class as_utc(GenericFunction):
      type = DateTime()
      package = "time"
      inherit_cache = True
  ```

  위 함수는 패키지 이름 `time`을 사용하여 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에서 사용할 수 있습니다:

  ```python
  print(select(func.time.as_utc()))
  ```

  마지막 옵션은 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에서 한 이름으로 함수에 접근하지만 다른 이름으로 렌더링되게 하는 것입니다. `identifier` 어트리뷰트는 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에서 로드될 때 함수에 접근하는 데 사용되는 이름을 재정의하지만, 렌더링되는 이름으로는 `name`의 사용을 유지합니다:

  ```python
  class GeoBuffer(GenericFunction):
      type = Geometry()
      package = "geo"
      name = "ST_Buffer"
      identifier = "buffer"
      inherit_cache = True
  ```

  위 함수는 다음과 같이 렌더링됩니다.

  ```pycon+sql
  >>> print(func.geo.buffer())
  ST_Buffer()
  ```

  이름은 그대로 렌더링되지만, 따옴표 처리가 필요한 특수 문자가 이름에 포함되지 않는 한 따옴표로 묶이지 않습니다. 이름의 따옴표 처리를 강제로 켜거나 끄려면 `quoted_name` 구성 요소를 사용하세요:

  ```python
  from sqlalchemy.sql import quoted_name

  class GeoBuffer(GenericFunction):
      type = Geometry()
      package = "geo"
      name = quoted_name("ST_Buffer", True)
      identifier = "buffer"
      inherit_cache = True
  ```

  위 함수는 다음과 같이 렌더링됩니다.

  ```pycon+sql
  >>> print(func.geo.buffer())
  "ST_Buffer"()
  ```

  이 클래스의 타입 매개변수를 [제네릭 타입](https://peps.python.org/pep-0484/#generics)으로 전달할 수 있으며, 이는 [`Result`](connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")에 나타나는 타입과 일치해야 합니다. 예를 들면 다음과 같습니다:

  ```python
  class as_utc(GenericFunction[datetime.datetime]):
      type = DateTime()
      inherit_cache = True
  ```

  위 코드는 다음 표현식이 `datetime` 객체를 반환함을 나타냅니다:

  ```python
  connection.scalar(select(func.as_utc()))
  ```

***function* sqlalchemy.sql.functions.register_function(*identifier: str*, *fn: Type[[Function](#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")[Any]]*, *package: str = '_default'*) → None**
  콜러블을 특정 func. 이름과 연관시킵니다.

  이는 일반적으로 GenericFunction이 호출하지만, Function이 아닌 구성 요소(즉 CAST, EXTRACT)를 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 접근자와 연관시킬 수 있도록 단독으로도 사용할 수 있습니다.

## 선택된 “알려진” 함수

이는 선택된 일반적인 SQL 함수 집합에 대한 [`GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") 구현으로, 각 함수에 예상되는 반환 타입을 자동으로 설정합니다. [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스의 다른 멤버와 같은 방식으로 호출합니다:

```python
select(func.count("*")).select_from(some_table)
```

[`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에 알려지지 않은 이름은 함수 이름을 그대로 생성한다는 점에 유의하세요. SQLAlchemy에 알려져 있든 아니든, 내장이든 사용자 정의든 호출할 수 있는 SQL 함수에는 제한이 없습니다. 이 절에서는 SQLAlchemy가 사용되는 인수 및 반환 타입을 이미 알고 있는 함수만 설명합니다.

| 객체 이름 | 설명 |
| --- | --- |
| [aggregate_strings](#sqlalchemy.sql.functions.aggregate_strings) | 제네릭 문자열 집계 함수를 구현합니다. |
| [array_agg](#sqlalchemy.sql.functions.array_agg) | ARRAY_AGG 함수를 지원합니다. |
| [char_length](#sqlalchemy.sql.functions.char_length) | CHAR_LENGTH() SQL 함수입니다. |
| [coalesce](#sqlalchemy.sql.functions.coalesce) |  |
| [concat](#sqlalchemy.sql.functions.concat) | 문자열을 연결하는 SQL CONCAT() 함수입니다. |
| [count](#sqlalchemy.sql.functions.count) | ANSI COUNT 집계 함수입니다. 인수가 없으면 COUNT *를 내보냅니다. |
| [cube](#sqlalchemy.sql.functions.cube) | `CUBE` 그룹화 연산을 구현합니다. |
| [cume_dist](#sqlalchemy.sql.functions.cume_dist) | `cume_dist` 가상 집합 집계 함수를 구현합니다. |
| [current_date](#sqlalchemy.sql.functions.current_date) | CURRENT_DATE() SQL 함수입니다. |
| [current_time](#sqlalchemy.sql.functions.current_time) | CURRENT_TIME() SQL 함수입니다. |
| [current_timestamp](#sqlalchemy.sql.functions.current_timestamp) | CURRENT_TIMESTAMP() SQL 함수입니다. |
| [current_user](#sqlalchemy.sql.functions.current_user) | CURRENT_USER() SQL 함수입니다. |
| [dense_rank](#sqlalchemy.sql.functions.dense_rank) | `dense_rank` 가상 집합 집계 함수를 구현합니다. |
| [grouping_sets](#sqlalchemy.sql.functions.grouping_sets) | `GROUPING SETS` 그룹화 연산을 구현합니다. |
| [localtime](#sqlalchemy.sql.functions.localtime) | localtime() SQL 함수입니다. |
| [localtimestamp](#sqlalchemy.sql.functions.localtimestamp) | localtimestamp() SQL 함수입니다. |
| [max](#sqlalchemy.sql.functions.max) | SQL MAX() 집계 함수입니다. |
| [min](#sqlalchemy.sql.functions.min) | SQL MIN() 집계 함수입니다. |
| [mode](#sqlalchemy.sql.functions.mode) | `mode` 순서 집합 집계 함수를 구현합니다. |
| [next_value](#sqlalchemy.sql.functions.next_value) | 단일 인수로 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 주어지면 ‘next value’를 나타냅니다. |
| [now](#sqlalchemy.sql.functions.now) | SQL now() datetime 함수입니다. |
| [percent_rank](#sqlalchemy.sql.functions.percent_rank) | `percent_rank` 가상 집합 집계 함수를 구현합니다. |
| [percentile_cont](#sqlalchemy.sql.functions.percentile_cont) | `percentile_cont` 순서 집합 집계 함수를 구현합니다. |
| [percentile_disc](#sqlalchemy.sql.functions.percentile_disc) | `percentile_disc` 순서 집합 집계 함수를 구현합니다. |
| [pow](#sqlalchemy.sql.functions.pow) | 거듭제곱 연산을 수행하는 SQL POW() 함수입니다. |
| [random](#sqlalchemy.sql.functions.random) | RANDOM() SQL 함수입니다. |
| [rank](#sqlalchemy.sql.functions.rank) | `rank` 가상 집합 집계 함수를 구현합니다. |
| [rollup](#sqlalchemy.sql.functions.rollup) | `ROLLUP` 그룹화 연산을 구현합니다. |
| [session_user](#sqlalchemy.sql.functions.session_user) | SESSION_USER() SQL 함수입니다. |
| [sum](#sqlalchemy.sql.functions.sum) | SQL SUM() 집계 함수입니다. |
| [sysdate](#sqlalchemy.sql.functions.sysdate) | SYSDATE() SQL 함수입니다. |
| [user](#sqlalchemy.sql.functions.user) | USER() SQL 함수입니다. |

***class* sqlalchemy.sql.functions.aggregate_strings**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  제네릭 문자열 집계 함수를 구현합니다.

  이 함수는 null이 아닌 값을 문자열로 연결하고 구분자로 값을 구분합니다.

  이 함수는 백엔드별로 `group_concat()`, `string_agg()`, `LISTAGG()`와 같은 함수로 컴파일됩니다.

  예를 들어 구분자 ‘.’를 사용하는 예제는 다음과 같습니다:

  ```python
  stmt = select(func.aggregate_strings(table.c.str_col, "."))
  ```

  버전 2.0.21에 추가.

  표현식에 정렬을 추가하려면 [`FunctionElement.aggregate_order_by()`](#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by "sqlalchemy.sql.functions.FunctionElement.aggregate_order_by") 수정자 메서드를 사용하세요. 이 메서드는 열 표현식의 적절한 부분(백엔드에 따라 다름)에 ORDER BY를 내보냅니다:

  ```python
  stmt = select(
      func.aggregate_strings(table.c.str_col, ".").aggregate_order_by(
          table.c.str_col
      )
  )
  ```

  버전 2.1에 추가: 모든 집계 함수에 [`FunctionElement.aggregate_order_by()`](#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by "sqlalchemy.sql.functions.FunctionElement.aggregate_order_by")를 추가했습니다.

  **매개변수:**
    - **clause** – 연결할 SQL 표현식입니다
    - **separator** – 구분자 문자열입니다

***class* sqlalchemy.sql.functions.array_agg**
  *상속 원본*: `sqlalchemy.sql.functions.ReturnTypeFromArgs`

  ARRAY_AGG 함수를 지원합니다.

  `func.array_agg(expr)` 구성 요소는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입의 표현식을 반환합니다.

  e.g.:

  ```python
  stmt = select(func.array_agg(table.c.values)[2:5])
  ```

  더 보기

  [`array_agg()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array_agg "sqlalchemy.dialects.postgresql.array_agg") - PG 전용 연산자가 추가된 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")를 반환하는 PostgreSQL 전용 버전.

***class* sqlalchemy.sql.functions.char_length**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  CHAR_LENGTH() SQL 함수입니다.

***class* sqlalchemy.sql.functions.coalesce**
  *상속 원본*: `sqlalchemy.sql.functions.ReturnTypeFromOptionalArgs`

***class* sqlalchemy.sql.functions.concat**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  문자열을 연결하는 SQL CONCAT() 함수입니다.

  E.g.:

  ```pycon+sql
  >>> print(select(func.concat("a", "b")))
  SELECT concat(:concat_2, :concat_3) AS concat_1
  ```

  SQLAlchemy에서 문자열 연결은 문자열 데이터 타입에 Python `+` 연산자를 사용하는 것이 더 일반적이며, 이는 다음과 같은 백엔드별 연결 연산자를 렌더링합니다.

  ```pycon+sql
  >>> print(select(literal("a") + "b"))
  SELECT :param_1 || :param_2 AS anon_1
  ```

***class* sqlalchemy.sql.functions.count**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  ANSI COUNT 집계 함수입니다. 인수가 없으면 COUNT *를 내보냅니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import func
  from sqlalchemy import select
  from sqlalchemy import table, column

  my_table = table("some_table", column("id"))

  stmt = select(func.count()).select_from(my_table)
  ```

  `stmt`를 실행하면 다음을 내보냅니다.

  ```sql
  SELECT count(*) AS count_1
  FROM some_table
  ```

***class* sqlalchemy.sql.functions.cube**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `CUBE` 그룹화 연산을 구현합니다.

  이 함수는 [`Select.group_by()`](selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by")와 같이 문의 GROUP BY의 일부로 사용됩니다:

  ```python
  stmt = select(
      func.sum(table.c.value), table.c.col_1, table.c.col_2
  ).group_by(func.cube(table.c.col_1, table.c.col_2))
  ```

***class* sqlalchemy.sql.functions.cume_dist**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `cume_dist` 가상 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 [`Numeric`](type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")입니다.

***class* sqlalchemy.sql.functions.current_date**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  CURRENT_DATE() SQL 함수입니다.

***class* sqlalchemy.sql.functions.current_time**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  CURRENT_TIME() SQL 함수입니다.

***class* sqlalchemy.sql.functions.current_timestamp**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  CURRENT_TIMESTAMP() SQL 함수입니다.

***class* sqlalchemy.sql.functions.current_user**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  CURRENT_USER() SQL 함수입니다.

***class* sqlalchemy.sql.functions.dense_rank**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `dense_rank` 가상 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")입니다.

***class* sqlalchemy.sql.functions.grouping_sets**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `GROUPING SETS` 그룹화 연산을 구현합니다.

  이 함수는 [`Select.group_by()`](selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by")와 같이 문의 GROUP BY의 일부로 사용됩니다:

  ```python
  stmt = select(
      func.sum(table.c.value), table.c.col_1, table.c.col_2
  ).group_by(func.grouping_sets(table.c.col_1, table.c.col_2))
  ```

  여러 집합으로 그룹화하려면 [`tuple_()`](sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_") 구성 요소를 사용하세요:

  ```python
  from sqlalchemy import tuple_

  stmt = select(
      func.sum(table.c.value), table.c.col_1, table.c.col_2, table.c.col_3
  ).group_by(
      func.grouping_sets(
          tuple_(table.c.col_1, table.c.col_2),
          tuple_(table.c.value, table.c.col_3),
      )
  )
  ```

***class* sqlalchemy.sql.functions.localtime**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  localtime() SQL 함수입니다.

***class* sqlalchemy.sql.functions.localtimestamp**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  localtimestamp() SQL 함수입니다.

***class* sqlalchemy.sql.functions.max**
  *상속 원본*: `sqlalchemy.sql.functions.ReturnTypeFromArgs`

  SQL MAX() 집계 함수입니다.

***class* sqlalchemy.sql.functions.min**
  *상속 원본*: `sqlalchemy.sql.functions.ReturnTypeFromArgs`

  SQL MIN() 집계 함수입니다.

***class* sqlalchemy.sql.functions.mode**
  *상속 원본*: `sqlalchemy.sql.functions.OrderedSetAgg`

  `mode` 순서 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 정렬 표현식과 같습니다.

***class* sqlalchemy.sql.functions.next_value**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  단일 인수로 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 주어지면 ‘next value’를 나타냅니다.

  각 백엔드에서 적절한 함수로 컴파일되며, 시퀀스를 지원하지 않는 백엔드에서 사용하면 NotImplementedError가 발생합니다.

***class* sqlalchemy.sql.functions.now**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  SQL now() datetime 함수입니다.

  SQLAlchemy 방언은 보통 이 특정 함수를 `CURRENT_TIMESTAMP`로 렌더링하는 것과 같이 백엔드별 방식으로 렌더링합니다.

***class* sqlalchemy.sql.functions.percent_rank**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `percent_rank` 가상 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 [`Numeric`](type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")입니다.

***class* sqlalchemy.sql.functions.percentile_cont**
  *상속 원본*: `sqlalchemy.sql.functions.OrderedSetAgg`

  `percentile_cont` 순서 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 정렬 표현식과 같으며, 인수가 배열이면 정렬 표현식 타입의 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")입니다.

***class* sqlalchemy.sql.functions.percentile_disc**
  *상속 원본*: `sqlalchemy.sql.functions.OrderedSetAgg`

  `percentile_disc` 순서 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 정렬 표현식과 같으며, 인수가 배열이면 정렬 표현식 타입의 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")입니다.

***class* sqlalchemy.sql.functions.pow**
  *상속 원본*: `sqlalchemy.sql.functions.ReturnTypeFromArgs`

  거듭제곱 연산을 수행하는 SQL POW() 함수입니다.

  E.g.:

  ```pycon+sql
  >>> print(select(func.pow(2, 8)))
  SELECT pow(:pow_2, :pow_3) AS pow_1
  ```

  버전 2.1에 추가.

***class* sqlalchemy.sql.functions.random**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  RANDOM() SQL 함수입니다.

***class* sqlalchemy.sql.functions.rank**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `rank` 가상 집합 집계 함수를 구현합니다.

  이 함수는 작업할 정렬 표현식을 제공하기 위해 반드시 [`FunctionElement.within_group()`](#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자와 함께 사용해야 합니다.

  이 함수의 반환 타입은 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")입니다.

***class* sqlalchemy.sql.functions.rollup**
  *상속 원본*: [`sqlalchemy.sql.functions.GenericFunction`](#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  `ROLLUP` 그룹화 연산을 구현합니다.

  이 함수는 [`Select.group_by()`](selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by")와 같이 문의 GROUP BY의 일부로 사용됩니다:

  ```python
  stmt = select(
      func.sum(table.c.value), table.c.col_1, table.c.col_2
  ).group_by(func.rollup(table.c.col_1, table.c.col_2))
  ```

***class* sqlalchemy.sql.functions.session_user**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  SESSION_USER() SQL 함수입니다.

***class* sqlalchemy.sql.functions.sum**
  *상속 원본*: `sqlalchemy.sql.functions.ReturnTypeFromArgs`

  SQL SUM() 집계 함수입니다.

***class* sqlalchemy.sql.functions.sysdate**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  SYSDATE() SQL 함수입니다.

***class* sqlalchemy.sql.functions.user**
  *상속 원본*: [`sqlalchemy.sql.functions.AnsiFunction`](#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction")

  USER() SQL 함수입니다.
