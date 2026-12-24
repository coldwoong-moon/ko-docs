<!-- 원문: https://docs.sqlalchemy.org/en/21/core/sqlelement.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 열 요소와 표현식

표현식 API는 일련의 클래스로 구성되며, 각 클래스는 SQL 문자열 안의 특정한 어휘 요소를 나타냅니다. 이들을 더 큰 구조로 합성하면 데이터베이스에 전달할 수 있는 문자열 표현으로 *컴파일*할 수 있는 문 구성 요소를 이룹니다. 클래스들은 가장 기본이 되는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 클래스에서 시작하는 계층 구조로 구성되어 있습니다. 주요 서브클래스로는 열 절, WHERE 절, ORDER BY 절 등 SQL 문에서 모든 열 기반 표현식의 역할을 나타내는 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")와, SELECT 문의 FROM 절에 놓이는 토큰의 역할을 나타내는 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 있습니다.

## 열 요소 기본 생성자

SQLAlchemy 표현식 언어 구성 요소를 만들 때 사용하는, `sqlalchemy` 네임스페이스에서 임포트되는 독립 함수입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [aggregate_order_by](#sqlalchemy.sql.expression.aggregate_order_by)(element, *order_by) | 함수에 대해 [`AggregateOrderBy`](#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy") 객체를 생성합니다. |
| [and_](#sqlalchemy.sql.expression.and_)(*clauses) | `AND`로 결합된 표현식의 논리곱을 생성합니다. |
| [bindparam](#sqlalchemy.sql.expression.bindparam)(key[, value, type_, unique, ...]) | “바인딩된 표현식”을 생성합니다. |
| [bitwise_not](#sqlalchemy.sql.expression.bitwise_not)(expr) | 일반적으로 `~` 연산자를 통해 단항 비트 NOT 절을 생성합니다. |
| [case](#sqlalchemy.sql.expression.case)(*whens, [value, else_]) | `CASE` 표현식을 생성합니다. |
| [cast](#sqlalchemy.sql.expression.cast)(expression, type_) | `CAST` 표현식을 생성합니다. |
| [column](#sqlalchemy.sql.expression.column)(text[, type_, is_literal, _selectable]) | [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체를 생성합니다. |
| [custom_op](#sqlalchemy.sql.expression.custom_op) | ‘사용자 정의’ 연산자를 나타냅니다. |
| [distinct](#sqlalchemy.sql.expression.distinct)(expr) | 열 표현식 수준의 단항 `DISTINCT` 절을 생성합니다. |
| [extract](#sqlalchemy.sql.expression.extract)(field, expr) | [`Extract`](#sqlalchemy.sql.expression.Extract "sqlalchemy.sql.expression.Extract") 구성 요소를 반환합니다. |
| [false](#sqlalchemy.sql.expression.false)() | [`False_`](#sqlalchemy.sql.expression.False_ "sqlalchemy.sql.expression.False_") 구성 요소를 반환합니다. |
| [from_dml_column](#sqlalchemy.sql.expression.from_dml_column)(column) | 컴파일된 INSERT 또는 UPDATE 표현식에서 다른 열에 적용되는 SQL 표현식이나 값을 참조하는 데 사용할 수 있는 자리 표시자입니다. |
| [func](#sqlalchemy.sql.expression.func) | SQL 함수 표현식을 생성합니다. |
| [lambda_stmt](#sqlalchemy.sql.expression.lambda_stmt)(lmb[, enable_tracking, track_closure_variables, track_on, ...]) | 람다로 캐시되는 SQL 문을 생성합니다. |
| [literal](#sqlalchemy.sql.expression.literal)(value[, type_, literal_execute]) | 바인드 매개변수에 바인딩된 리터럴 절을 반환합니다. |
| [literal_column](#sqlalchemy.sql.expression.literal_column)(text[, type_]) | [`column.is_literal`](#sqlalchemy.sql.expression.column.params.is_literal "sqlalchemy.sql.expression.column") 플래그가 True로 설정된 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체를 생성합니다. |
| [not_](#sqlalchemy.sql.expression.not_)(clause) | 주어진 절의 부정, 즉 `NOT(clause)`를 반환합니다. |
| [null](#sqlalchemy.sql.expression.null)() | 상수 [`Null`](#sqlalchemy.sql.expression.Null "sqlalchemy.sql.expression.Null") 구성 요소를 반환합니다. |
| [or_](#sqlalchemy.sql.expression.or_)(*clauses) | `OR`로 결합된 표현식의 논리합을 생성합니다. |
| [outparam](#sqlalchemy.sql.expression.outparam)(key[, type_]) | 함수(저장 프로시저)에서 사용할 ‘OUT’ 매개변수를 생성합니다. 이를 지원하는 데이터베이스를 위한 것입니다. |
| [quoted_name](#sqlalchemy.sql.expression.quoted_name) | 따옴표 처리 설정이 결합된 SQL 식별자를 나타냅니다. |
| [text](#sqlalchemy.sql.expression.text)(text) | 텍스트 SQL 문자열을 직접 나타내는 새 [`TextClause`](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 절을 생성합니다. |
| [true](#sqlalchemy.sql.expression.true)() | 상수 [`True_`](#sqlalchemy.sql.expression.True_ "sqlalchemy.sql.expression.True_") 구성 요소를 반환합니다. |
| [try_cast](#sqlalchemy.sql.expression.try_cast)(expression, type_) | 이를 지원하는 백엔드에서 `TRY_CAST` 표현식을 생성합니다. 이는 캐스트할 수 없는 변환에 대해 NULL을 반환하는 `CAST`입니다. |
| [tstring](#sqlalchemy.sql.expression.tstring)(template) | Python 3.14 이상의 t-string을 사용하여 SQL 템플릿 문자열을 나타내는 새 [`TString`](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString") 절을 생성합니다. |
| [tuple_](#sqlalchemy.sql.expression.tuple_)(*clauses, [types]) | [`Tuple`](#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")을 반환합니다. |
| [type_coerce](#sqlalchemy.sql.expression.type_coerce)(expression, type_) | `CAST`를 렌더링하지 않고 SQL 표현식을 특정 타입과 연관시킵니다. |

***function* sqlalchemy.sql.expression.aggregate_order_by(*element: [FunctionElement](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")[_T]*, order_by: _ColumnExpressionArgument[Any]*) → [AggregateOrderBy](#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy")[_T]**
  함수에 대해 [`AggregateOrderBy`](#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy") 객체를 생성합니다.

  PostgreSQL, MySQL/MariaDB, SQLite처럼 내장된 `ORDER BY` 매개변수를 통한 정렬을 지원하는 백엔드에서 [`array_agg`](functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg"), `group_concat`, `json_agg`와 같은 집계 함수에 사용합니다. Oracle 및 SQL Server와 같은 백엔드에서 사용하면 SQL 컴파일은 [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup")의 컴파일을 사용합니다. PostgreSQL에서 컴파일은 내장된 `ORDER BY`로 고정됩니다. PostgreSQL이 `WITHIN GROUP`의 사용을 요구하는 집합 집계 함수의 경우 [`within_group()`](#sqlalchemy.sql.expression.within_group "sqlalchemy.sql.expression.within_group")을 명시적으로 사용해야 합니다.

  [`aggregate_order_by()`](#sqlalchemy.sql.expression.aggregate_order_by "sqlalchemy.sql.expression.aggregate_order_by")는 보통 [`FunctionElement.aggregate_order_by()`](functions.md#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by "sqlalchemy.sql.functions.FunctionElement.aggregate_order_by") 메서드를 사용하여 호출합니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = select(
      func.array_agg(department.c.code).aggregate_order_by(
          department.c.code.desc()
      ),
  )
  ```

  이는 다음과 비슷한 표현식을 생성합니다.

  ```sql
  SELECT array_agg(department.code ORDER BY department.code DESC)
  AS array_agg_1 FROM department
  ```

  ORDER BY 인수는 여러 항일 수도 있습니다.

  백엔드에 구애받지 않는 [`aggregate_strings`](functions.md#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings") 문자열 집계 함수를 사용할 때는 [`aggregate_strings.order_by`](functions.md#sqlalchemy.sql.functions.aggregate_strings.params.order_by "sqlalchemy.sql.functions.aggregate_strings") 매개변수를 사용하여 방언에 구애받지 않는 ORDER BY 표현식을 나타내세요.

  버전 2.1에 추가: PostgreSQL 전용 [`aggregate_order_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by") 함수를 백엔드에 구애받지 않는 [`Function`](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")의 메서드로 일반화했습니다.

  더 보기

  [`aggregate_strings`](functions.md#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings") - ORDER BY도 지원하는, 백엔드에 구애받지 않는 문자열 연결 함수

***function* sqlalchemy.sql.expression.and_(clauses*)**
  `AND`로 결합된 표현식의 논리곱을 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import and_

  stmt = select(users_table).where(
      and_(users_table.c.name == "wendy", users_table.c.enrolled == True)
  )
  ```

  [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 논리곱은 Python `&` 연산자를 사용하여 이용할 수도 있습니다(다만 Python 연산자 우선순위 동작에 맞게 동작하려면 복합 표현식을 괄호로 묶어야 한다는 점에 유의하세요):

  ```python
  stmt = select(users_table).where(
      (users_table.c.name == "wendy") & (users_table.c.enrolled == True)
  )
  ```

  [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 연산은 일부 경우에 암묵적이기도 합니다. 예를 들어 [`Select.where()`](selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드는 하나의 문에 대해 여러 번 호출할 수 있으며, 이는 각 절이 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")를 사용하여 결합되는 효과를 갖습니다:

  ```python
  stmt = (
      select(users_table)
      .where(users_table.c.name == "wendy")
      .where(users_table.c.enrolled == True)
  )
  ```

  [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 구성 요소가 유효하려면 최소 하나의 위치 인수가 주어져야 합니다. 인수가 없는 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 구성 요소는 모호합니다. 주어진 표현식 리스트에서 “비어 있는” 또는 동적으로 생성된 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 표현식을 생성하려면 [`true()`](#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")(또는 그냥 `True`)의 “기본” 요소를 지정해야 합니다:

  ```python
  from sqlalchemy import true

  criteria = and_(true(), *expressions)
  ```

  다른 표현식이 없으면 위 표현식은 백엔드에 따라 표현식 `true` 또는 `1 = 1`로 SQL에 컴파일됩니다. 표현식이 있으면 [`true()`](#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 값은 다른 요소가 있는 AND 표현식의 결과에 영향을 주지 않으므로 무시됩니다.

  버전 1.4부터 폐지됨: 이제 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 요소에는 최소 하나의 인수를 전달해야 합니다. 인수 없이 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 구성 요소를 생성하는 것은 사용 중단되었으며, 계속해서 빈 SQL 문자열을 생성하지만 사용 중단 경고를 내보냅니다.

  더 보기

  [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")

***function* sqlalchemy.sql.expression.bindparam(*key: str | None*, *value: Any = _NoArg.NO_ARG*, *type_: _CovariantTypeEngineArgument[_T] | None = None*, *unique: bool = False*, *required: bool | Literal[_NoArg.NO_ARG] = _NoArg.NO_ARG*, *quote: bool | None = None*, *callable_: Callable[[], Any] | None = None*, *expanding: bool = False*, *isoutparam: bool = False*, *literal_execute: bool = False*) → [BindParameter](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[_T]**
  “바인딩된 표현식”을 생성합니다.

  반환값은 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")의 인스턴스입니다. 이는 SQL 표현식에서 이른바 “자리 표시자” 값을 나타내는 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 서브클래스이며, 그 값은 문이 데이터베이스 연결에 대해 실행되는 시점에 제공됩니다.

  SQLAlchemy에서 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소는 표현식 시점에 최종적으로 사용될 실제 값을 함께 전달하는 능력을 갖습니다. 이런 방식으로 이는 최종적으로 채워질 “자리 표시자”일 뿐만 아니라, SQL 문에 직접 렌더링해서는 안 되고 올바르게 이스케이프되어야 하며 타입 안전성을 위해 처리될 수도 있는 값으로 [DBAPI](../glossary.md#term-DBAPI)에 전달되어야 하는 이른바 “안전하지 않은” 값을 나타내는 수단으로도 사용됩니다.

  [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 명시적으로 사용할 때의 사용 사례는 일반적으로 전통적인 매개변수 지연입니다. [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소는 실행 시점에 참조할 수 있는 이름을 받습니다:

  ```python
  from sqlalchemy import bindparam

  stmt = select(users_table).where(
      users_table.c.name == bindparam("username")
  )
  ```

  위 문을 렌더링하면 다음과 비슷한 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user WHERE name = :username
  ```

  위 `:username`의 값을 채우려면 일반적으로 실행 시점에 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 같은 메서드에 값을 적용합니다:

  ```python
  result = connection.execute(stmt, {"username": "wendy"})
  ```

  [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")의 명시적 사용은 문의 WHERE 기준이 호출할 때마다 바뀌는, 여러 번 호출될 UPDATE 또는 DELETE 문을 생성할 때도 흔합니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = (
      users_table.update()
      .where(user_table.c.name == bindparam("username"))
      .values(fullname=bindparam("fullname"))
  )

  connection.execute(
      stmt,
      [
          {"username": "wendy", "fullname": "Wendy Smith"},
          {"username": "jack", "fullname": "Jack Jones"},
      ],
  )
  ```

  SQLAlchemy의 Core 표현식 시스템은 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 암묵적인 의미로 폭넓게 사용합니다. 거의 모든 SQL 표현식 함수에 전달되는 Python 리터럴 값은 일반적으로 고정된 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소로 강제 변환됩니다. 예를 들어 다음과 같은 비교 연산이 주어지면:

  ```python
  expr = users_table.c.name == "Wendy"
  ```

  위 표현식은 [`BinaryExpression`](#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression") 구성 요소를 생성합니다. 왼쪽은 `name` 열을 나타내는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이고, 오른쪽은 리터럴 값을 나타내는 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")입니다:

  ```python
  print(repr(expr.right))
  BindParameter("%(4327771088 name)s", "Wendy", type_=String())
  ```

  위 표현식은 다음과 같은 SQL을 렌더링합니다.

  ```sql
  user.name = :name_1
  ```

  여기서 `:name_1` 매개변수 이름은 익명 이름입니다. 실제 문자열 `Wendy`는 렌더링된 문자열에 없지만, 나중에 문 실행에서 사용될 위치까지 함께 전달됩니다. 다음과 같은 문을 호출하면:

  ```python
  stmt = select(users_table).where(users_table.c.name == "Wendy")
  result = connection.execute(stmt)
  ```

  다음과 같은 SQL 로깅 출력을 보게 됩니다.

  ```sql
  SELECT "user".id, "user".name
  FROM "user"
  WHERE "user".name = %(name_1)s
  {'name_1': 'Wendy'}
  ```

  위에서 `Wendy`는 데이터베이스에 매개변수로 전달되고, 자리 표시자 `:name_1`은 대상 데이터베이스(이 경우 PostgreSQL 데이터베이스)에 적합한 형식으로 렌더링된 것을 볼 수 있습니다.

  비슷하게 [CRUD](../glossary.md#term-CRUD) 문을 다룰 때 “VALUES” 부분에 관해서는 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")이 자동으로 호출됩니다. [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소는 문 실행 시점에 전달된 인수를 기반으로 바인딩된 자리 표시자를 생성하는 `INSERT` 표현식을 만듭니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = users_table.insert()
  result = connection.execute(stmt, {"name": "Wendy"})
  ```

  위 코드는 다음과 같은 SQL 출력을 생성합니다.

  ```sql
  INSERT INTO "user" (name) VALUES (%(name)s)
  {'name': 'Wendy'}
  ```

  [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 컴파일/실행 시점에, [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 전달한 단일 `name` 매개변수의 결과로 열 이름 `name`을 그대로 반영하는 단일 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 렌더링했습니다.

  **매개변수:**
    - **key** –

      이 바인드 매개변수의 키(예: 이름)입니다. 이름이 있는 매개변수를 사용하는 방언에서는 생성된 SQL 문에 사용됩니다. 같은 키를 가진 다른 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 존재하거나 길이가 너무 길어 잘라야 하는 경우, 컴파일 연산의 일부로 이 값이 수정될 수 있습니다.

      생략하면 바인딩된 매개변수에 “익명” 이름이 생성됩니다. 바인딩할 값이 주어지면 최종 결과는 바인딩할 값으로 [`literal()`](#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal") 함수를 호출하는 것과 동등하며, 특히 [`bindparam.unique`](#sqlalchemy.sql.expression.bindparam.params.unique "sqlalchemy.sql.expression.bindparam") 매개변수도 제공된 경우에 그렇습니다.
    - **value** – 이 바인드 매개변수의 초깃값입니다. 이 특정 매개변수 이름에 대해 문 실행 메서드에 다른 값이 지정되지 않으면, 문 실행 시점에 DBAPI에 전달되는 이 매개변수의 값으로 사용됩니다. 기본값은 `None`입니다.
    - **callable_** – “value”를 대신하는 콜러블 함수입니다. 최종 값을 결정하기 위해 문 실행 시점에 함수가 호출됩니다. 절 구성 요소가 생성되는 시점에는 실제 바인드 값을 결정할 수 없지만 내장된 바인드 값이 여전히 바람직한 시나리오에 사용합니다.
    - **type_** –

      이 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")의 선택적 데이터 타입을 나타내는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스입니다. 전달하지 않으면 주어진 값을 기반으로 바인드의 타입이 자동으로 결정될 수 있습니다. 예를 들어 `str`, `int`, `bool`과 같은 단순한 Python 타입의 경우 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String"), [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 또는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입이 자동으로 선택될 수 있습니다.

      [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")의 타입은 특히 값이 데이터베이스에 전달되기 전에 타입이 값에 전처리를 적용한다는 점에서 중요합니다. 예를 들어 datetime 값을 참조하고 [`DateTime`](type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 타입을 갖는 것으로 지정된 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")은 값을 데이터베이스에 전달하기 전에 값에 필요한 변환(예: SQLite에서의 문자열화)을 적용할 수 있습니다.
    - **unique** – True이면, 이 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")를 포함하는 표현식 안에 같은 이름의 다른 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")가 이미 있는 경우 이 객체의 키 이름이 수정됩니다. 이 플래그는 일반적으로 내부에서 이른바 “익명” 바인딩된 표현식을 생성할 때 사용되며, 명시적으로 이름을 지정한 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소에는 일반적으로 적용할 일이 없습니다.
    - **required** – `True`이면 실행 시점에 값이 필수입니다. 전달하지 않으면 [`bindparam.value`](#sqlalchemy.sql.expression.bindparam.params.value "sqlalchemy.sql.expression.bindparam")와 [`bindparam.callable`](#sqlalchemy.sql.expression.bindparam.params.callable "sqlalchemy.sql.expression.bindparam")이 모두 전달되지 않은 경우 기본값이 `True`입니다. 이 매개변수 중 하나라도 있으면 [`bindparam.required`](#sqlalchemy.sql.expression.bindparam.params.required "sqlalchemy.sql.expression.bindparam")의 기본값은 `False`입니다.
    - **quote** – 이 매개변수 이름에 따옴표 처리가 필요하고 현재 SQLAlchemy 예약어로 알려져 있지 않으면 True입니다. 현재 이는 바인딩된 이름을 때때로 따옴표로 묶어야 하는 Oracle Database 백엔드에만 적용됩니다.
    - **isoutparam** – True이면 매개변수를 저장 프로시저의 “OUT” 매개변수처럼 취급해야 합니다. 이는 OUT 매개변수를 지원하는 Oracle Database와 같은 백엔드에 적용됩니다.
    - **expanding** –

      True이면 이 매개변수는 실행 시점에 “확장” 매개변수로 취급됩니다. 매개변수 값은 스칼라 값이 아니라 시퀀스여야 하며, 문자열 SQL 문은 DBAPI에 전달되는 가변 개수의 매개변수 슬롯으로 시퀀스를 수용하도록 실행별로 변환됩니다. 이는 IN 절과 함께 문 캐싱을 사용할 수 있게 하기 위한 것입니다.

      더 보기

      [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

      [IN 표현식 사용하기](../orm/extensions/baked.md#baked-in) - baked 쿼리와 함께 사용

      참고

      ”확장” 기능은 “executemany” 스타일의 매개변수 집합을 지원하지 않습니다.
    - **literal_execute** –

      True이면 바인딩된 매개변수는 컴파일 단계에서 특별한 “POSTCOMPILE” 토큰으로 렌더링되며, SQLAlchemy 컴파일러는 문 실행 시점에 매개변수의 최종 값을 SQL 문에 렌더링하고, DBAPI `cursor.execute()`에 전달되는 매개변수 딕셔너리/리스트에서 값을 생략합니다. 이는 `literal_binds` 컴파일 플래그를 사용하는 것과 비슷한 효과를 내지만, 문이 컴파일될 때가 아니라 DBAPI `cursor.execute()` 메서드로 전송될 때 이루어집니다. 이 기능의 주된 용도는 LIMIT / OFFSET 절에서 바인딩된 매개변수를 수용할 수 없는 데이터베이스 드라이버를 위해 이러한 절을 렌더링하면서, SQL 구성 요소를 컴파일 수준에서 캐시할 수 있게 하는 것입니다.

      버전 1.4에 추가: “post compile” 바인딩된 매개변수를 추가했습니다

      더 보기

      [New “post compile” bound parameters used for LIMIT/OFFSET in Oracle, SQL Server](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4808).

  더 보기

  [매개변수 보내기](../tutorial/dbapi_transactions.md#tutorial-sending-parameters) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

***function* sqlalchemy.sql.expression.bitwise_not(*expr: _ColumnExpressionArgument[_T]*) → [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")[_T]**
  일반적으로 `~` 연산자를 통해 단항 비트 NOT 절을 생성합니다.

  불리언 부정인 [`not_()`](#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")과 혼동하지 마세요.

  버전 2.0.2에 추가.

  더 보기

  [비트 연산자](operators.md#operators-bitwise)

***function* sqlalchemy.sql.expression.case(whens: typing_Tuple[_ColumnExpressionArgument[bool], Any] | Mapping[Any, Any]*, *value: Any | None = None*, *else_: Any | None = None*) → [Case](#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case")[Any]**
  `CASE` 표현식을 생성합니다.

  SQL의 `CASE` 구성 요소는 다른 언어의 “if/then” 구성 요소와 어느 정도 비슷하게 동작하는 조건 객체입니다. [`Case`](#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case")의 인스턴스를 반환합니다.

  일반적인 형태의 [`case()`](#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case")에는 일련의 “when” 구성 요소, 즉 조건과 결과를 튜플로 나열한 목록을 전달합니다:

  ```python
  from sqlalchemy import case

  stmt = select(users_table).where(
      case(
          (users_table.c.name == "wendy", "W"),
          (users_table.c.name == "jack", "J"),
          else_="E",
      )
  )
  ```

  위 문은 다음과 비슷한 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user
  WHERE CASE
      WHEN (name = :name_1) THEN :param_1
      WHEN (name = :name_2) THEN :param_2
      ELSE :param_3
  END
  ```

  단일 부모 열에 대해 여러 값의 단순한 동등 표현식이 필요할 때, [`case()`](#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case")에는 비교할 열 표현식을 전달하는 [`case.value`](#sqlalchemy.sql.expression.case.params.value "sqlalchemy.sql.expression.case") 매개변수를 통해 사용하는 “축약” 형식도 있습니다. 이 형태에서 [`case.whens`](#sqlalchemy.sql.expression.case.params.whens "sqlalchemy.sql.expression.case") 매개변수는 비교 대상 표현식을 키로, 결과 표현식을 값으로 하는 딕셔너리로 전달합니다. 아래 문은 앞의 문과 동등합니다:

  ```python
  stmt = select(users_table).where(
      case({"wendy": "W", "jack": "J"}, value=users_table.c.name, else_="E")
  )
  ```

  [`case.whens`](#sqlalchemy.sql.expression.case.params.whens "sqlalchemy.sql.expression.case")와 [`case.else_`](#sqlalchemy.sql.expression.case.params.else_ "sqlalchemy.sql.expression.case")에서 결과 값으로 허용되는 값은 Python 리터럴에서 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소로 강제 변환됩니다. [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소와 같은 SQL 표현식도 허용됩니다. 리터럴 문자열 표현식을 인라인으로 렌더링되는 상수 표현식으로 강제 변환하려면 다음과 같이 [`literal_column()`](#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소를 사용하세요:

  ```python
  from sqlalchemy import case, literal_column

  case(
      (orderline.c.qty > 100, literal_column("'greaterthan100'")),
      (orderline.c.qty > 10, literal_column("'greaterthan10'")),
      else_=literal_column("'lessthan10'"),
  )
  ```

  위 코드는 다음과 같이 결과 값에 바인딩된 매개변수를 사용하지 않고(비교 값에는 여전히 사용) 주어진 상수를 렌더링합니다.

  ```sql
  CASE
      WHEN (orderline.qty > :qty_1) THEN 'greaterthan100'
      WHEN (orderline.qty > :qty_2) THEN 'greaterthan10'
      ELSE 'lessthan10'
  END
  ```

  **매개변수:**
    - ***whens** –

      비교 대상이 되는 기준입니다. [`case.whens`](#sqlalchemy.sql.expression.case.params.whens "sqlalchemy.sql.expression.case")는 [`case.value`](#sqlalchemy.sql.expression.case.params.value "sqlalchemy.sql.expression.case")의 사용 여부에 따라 두 가지 다른 형태를 받습니다.

      버전 1.4에서 변경: 이제 [`case()`](#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 함수는 일련의 WHEN 조건을 위치 인수로 받습니다

      첫 번째 형태에서는 위치 인수로 전달되는 여러 개의 2-튜플을 받습니다. 각 2-튜플은 `(<sql expression>, <value>)`로 구성되며, 여기서 SQL 표현식은 불리언 표현식이고 “value”는 결과 값입니다. 예를 들면 다음과 같습니다:

      ```python
      case(
          (users_table.c.name == "wendy", "W"),
          (users_table.c.name == "jack", "J"),
      )
      ```

      두 번째 형태에서는 비교 값을 결과 값에 매핑하는 Python 딕셔너리를 받습니다. 이 형태에는 [`case.value`](#sqlalchemy.sql.expression.case.params.value "sqlalchemy.sql.expression.case")가 있어야 하며, 값은 `==` 연산자를 사용하여 비교됩니다. 예를 들면 다음과 같습니다:

      ```python
      case({"wendy": "W", "jack": "J"}, value=users_table.c.name)
      ```
    - **value** – [`case.whens`](#sqlalchemy.sql.expression.case.params.whens "sqlalchemy.sql.expression.case")에 전달된 딕셔너리 안의 후보 값에 대한 고정된 “비교 지점”으로 사용될 선택적 SQL 표현식입니다.
    - **else_** – [`case.whens`](#sqlalchemy.sql.expression.case.params.whens "sqlalchemy.sql.expression.case") 안의 모든 표현식이 false로 평가되면 `CASE` 구성 요소의 평가 결과가 될 선택적 SQL 표현식입니다. 생략하면 대부분의 데이터베이스는 “when” 표현식 중 true로 평가되는 것이 없을 때 NULL 결과를 생성합니다.

***function* sqlalchemy.sql.expression.cast(*expression: _ColumnExpressionOrLiteralArgument[Any]*, *type_: _CovariantTypeEngineArgument[_T]*) → [Cast](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")[_T]**
  `CAST` 표현식을 생성합니다.

  [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")는 [`Cast`](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")의 인스턴스를 반환합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import cast, Numeric

  stmt = select(cast(product_table.c.unit_price, Numeric(10, 4)))
  ```

  위 문은 다음과 비슷한 SQL을 생성합니다.

  ```sql
  SELECT CAST(unit_price AS NUMERIC(10, 4)) FROM product
  ```

  [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수는 사용될 때 두 가지 서로 다른 기능을 수행합니다. 첫 번째는 결과 SQL 문자열 안에 `CAST` 표현식을 렌더링하는 것입니다. 두 번째는 주어진 타입(예: [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스)을 Python 쪽에서 열 표현식과 연관시키는 것입니다. 이는 표현식이 해당 타입과 연관된 표현식 연산자 동작뿐만 아니라 타입의 바인딩된 값 처리 및 결과 행 처리 동작도 갖게 된다는 의미입니다.

  [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")의 대안은 [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수입니다. 이 함수는 표현식을 특정 타입과 연관시키는 두 번째 작업을 수행하지만 SQL에 `CAST` 표현식을 렌더링하지 않습니다.

  **매개변수:**
    - **expression** – [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식과 같은 SQL 표현식, 또는 바인딩된 리터럴 값으로 강제 변환될 Python 문자열입니다.
    - **type_** – `CAST`를 적용할 타입을 나타내는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스입니다.

  더 보기

  [데이터 캐스트와 타입 강제 변환](../tutorial/data_select.md#tutorial-casts)

  [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast") - 캐스트가 실패할 때 오류를 발생시키는 대신 NULL을 결과로 내는 CAST의 대안입니다. 일부 방언에서만 지원됩니다.

  [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") - Python 쪽에서만 타입을 강제 변환하는 CAST의 대안입니다. 올바른 SQL과 데이터 강제 변환을 생성하는 데 흔히 이것으로 충분합니다.

***function* sqlalchemy.sql.expression.column(*text: str*, *type_: _CovariantTypeEngineArgument[_T] | None = None*, *is_literal: bool = False*, *_selectable: [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") | None = None*) → [ColumnClause](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")[_T]**
  [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체를 생성합니다.

  [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 클래스의 경량 대응물입니다. [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 함수는 다음과 같이 이름만으로 호출할 수 있습니다:

  ```python
  from sqlalchemy import column

  id, name = column("id"), column("name")
  stmt = select(id, name).select_from("user")
  ```

  위 문은 다음과 같은 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user
  ```

  일단 생성되면 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")은 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소 안에서와 같이 다른 SQL 표현식 요소처럼 사용할 수 있습니다:

  ```python
  from sqlalchemy.sql import column

  id, name = column("id"), column("name")
  stmt = select(id, name).select_from("user")
  ```

  [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")이 처리하는 텍스트는 데이터베이스 열의 이름처럼 처리되는 것으로 간주됩니다. 문자열이 대소문자 혼용이나 특수 문자를 포함하거나 대상 백엔드에서 알려진 예약어와 일치하면, 열 표현식은 백엔드가 결정하는 따옴표 처리 동작을 사용하여 렌더링됩니다. 따옴표 없이 정확히 그대로 렌더링되는 텍스트 SQL 표현식을 생성하려면 대신 [`literal_column()`](#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")을 사용하거나, [`column.is_literal`](#sqlalchemy.sql.expression.column.params.is_literal "sqlalchemy.sql.expression.column")의 값으로 `True`를 전달하세요. 또한 완전한 SQL 문은 [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하여 처리하는 것이 가장 좋습니다.

  [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")은 [`table()`](selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 함수([`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 경량 대응물)와 결합하여 테이블과 비슷한 방식으로 사용할 수 있으며, 최소한의 상용구로 동작하는 테이블 구성 요소를 생성합니다:

  ```python
  from sqlalchemy import table, column, select

  user = table(
      "user",
      column("id"),
      column("name"),
      column("description"),
  )

  stmt = select(user.c.description).where(user.c.name == "wendy")
  ```

  위에서 보여 준 것과 같은 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") / [`table()`](selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구성 요소는 임시로 생성할 수 있으며, 대응하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 달리 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), DDL 또는 이벤트와 연관되지 않습니다.

  **매개변수:**
    - **text** – 요소의 텍스트입니다.
    - **type** – 이 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 타입과 연관시킬 수 있는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체입니다.
    - **is_literal** – True이면 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")는 대소문자 구분 설정과 관계없이 따옴표 규칙을 적용하지 않고 출력에 전달될 정확한 표현식으로 간주됩니다. [`literal_column()`](#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 함수는 본질적으로 `is_literal=True`를 전달하면서 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")을 호출합니다.

  더 보기

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")

  [`literal_column()`](#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")

  [`table()`](selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table")

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")

  [텍스트 열 표현식으로 선택하기](../tutorial/data_select.md#tutorial-select-arbitrary-text)

***class* sqlalchemy.sql.expression.custom_op**
  *상속 원본*: `sqlalchemy.sql.expression.OperatorType`, `typing.Generic`

  ‘사용자 정의’ 연산자를 나타냅니다.

  [`custom_op`](#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")는 일반적으로 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 또는 [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하여 사용자 정의 연산자 콜러블을 생성할 때 인스턴스화됩니다. 프로그래밍 방식으로 표현식을 생성할 때 이 클래스를 직접 사용할 수도 있습니다. 예를 들어 “팩토리얼” 연산을 나타내려면 다음과 같이 합니다:

  ```python
  from sqlalchemy.sql import UnaryExpression
  from sqlalchemy.sql import operators
  from sqlalchemy import Numeric

  unary = UnaryExpression(
      table.c.somecolumn, modifier=operators.custom_op("!"), type_=Numeric
  )
  ```

  더 보기

  [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.expression.custom_op.__init__)() | 새 [`custom_op`](#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")를 생성합니다. |

  ***method* [`sqlalchemy.sql.expression.custom_op.`](#sqlalchemy.sql.expression.custom_op)__init__(*opstring: str, *, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[_T]], TypeEngine[_T]]] = None, natural_self_precedent: bool = False, eager_grouping: bool = False, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*)**
    새 [`custom_op`](#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")를 생성합니다.

    매개변수 정보는 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 참고하세요.

***function* sqlalchemy.sql.expression.distinct(*expr: _ColumnExpressionArgument[_T]*) → [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")[_T]**
  열 표현식 수준의 단항 `DISTINCT` 절을 생성합니다.

  이는 (문 전체가 아니라) **개별 열 표현식**에 `DISTINCT` 키워드를 적용하며, **정확히 해당 열 위치에** 렌더링됩니다. 다음과 같이 집계 함수 안에 포함하는 데 사용됩니다:

  ```python
  from sqlalchemy import distinct, func

  stmt = select(users_table.c.id, func.count(distinct(users_table.c.name)))
  ```

  위 코드는 다음과 비슷한 문을 생성합니다.

  ```sql
  SELECT user.id, count(DISTINCT user.name) FROM user
  ```

  팁

  [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 함수는 전체 SELECT 문에 DISTINCT를 적용하지 **않으며**, 대신 **개별 열 표현식**에 DISTINCT 수정자를 적용합니다. 일반적인 `SELECT DISTINCT` 지원에는 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [`Select.distinct()`](selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct") 메서드를 사용하세요.

  [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 함수는 열 수준 메서드(예: [`ColumnElement.distinct()`](#sqlalchemy.sql.expression.ColumnElement.distinct "sqlalchemy.sql.expression.ColumnElement.distinct"))로도 사용할 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = select(func.count(users_table.c.name.distinct()))
  ```

  [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 연산자는 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [`Select.distinct()`](selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct") 메서드와 다릅니다. 후자는 결과 집합 전체에 `DISTINCT`가 적용된 `SELECT` 문, 예를 들어 `SELECT DISTINCT` 표현식을 생성합니다. 자세한 내용은 해당 메서드를 참고하세요.

  더 보기

  [`ColumnElement.distinct()`](#sqlalchemy.sql.expression.ColumnElement.distinct "sqlalchemy.sql.expression.ColumnElement.distinct")

  [`Select.distinct()`](selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")

***function* sqlalchemy.sql.expression.extract(*field: str*, *expr: _ColumnExpressionArgument[Any]*) → [Extract](#sqlalchemy.sql.expression.Extract "sqlalchemy.sql.expression.Extract")**
  [`Extract`](#sqlalchemy.sql.expression.Extract "sqlalchemy.sql.expression.Extract") 구성 요소를 반환합니다.

  이는 일반적으로 [`extract()`](#sqlalchemy.sql.expression.extract "sqlalchemy.sql.expression.extract")로도, [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스의 `func.extract`로도 사용할 수 있습니다.

  **매개변수:**
    - **field** –

      추출할 필드입니다.

      경고

      이 필드는 리터럴 SQL 문자열로 사용됩니다. **신뢰할 수 없는 입력을 이 문자열에 전달하지 마세요**.
    - **expr** – `EXTRACT` 표현식의 오른쪽 역할을 하는 열 또는 Python 스칼라 표현식입니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import extract
  from sqlalchemy import table, column

  logged_table = table(
      "user",
      column("id"),
      column("date_created"),
  )

  stmt = select(logged_table.c.id).where(
      extract("YEAR", logged_table.c.date_created) == 2021
  )
  ```

  위 예제에서 문은 `YEAR` 구성 요소가 특정 값과 일치하는 id를 데이터베이스에서 선택하는 데 사용됩니다.

  비슷하게 추출된 구성 요소를 선택할 수도 있습니다:

  ```python
  stmt = select(extract("YEAR", logged_table.c.date_created)).where(
      logged_table.c.id == 1
  )
  ```

  `EXTRACT`의 구현은 데이터베이스 백엔드마다 다를 수 있습니다. 사용하는 데이터베이스의 문서를 확인하시기 바랍니다.

***function* sqlalchemy.sql.expression.false() → [False_](#sqlalchemy.sql.expression.False_ "sqlalchemy.sql.elements.False_")**
  [`False_`](#sqlalchemy.sql.expression.False_ "sqlalchemy.sql.expression.False_") 구성 요소를 반환합니다.

  E.g.:

  ```pycon+sql
  >>> from sqlalchemy import false
  >>> print(select(t.c.x).where(false()))
  SELECT x FROM t WHERE false
  ```

  true/false 상수를 지원하지 않는 백엔드는 1 또는 0에 대한 표현식으로 렌더링합니다.

  ```pycon+sql
  >>> print(select(t.c.x).where(false()))
  SELECT x FROM t WHERE 0 = 1
  ```

  [`true()`](#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 및 [`false()`](#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 상수는 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 또는 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 결합 안에서 “단락” 연산 기능도 제공합니다.

  ```pycon+sql
  >>> print(select(t.c.x).where(or_(t.c.x > 5, true())))
  SELECT x FROM t WHERE true
  >>> print(select(t.c.x).where(and_(t.c.x > 5, false())))
  SELECT x FROM t WHERE false
  ```

  더 보기

  [`true()`](#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")

***function* sqlalchemy.sql.expression.from_dml_column(*column: _OnlyColumnArgument[_T]*) → [DMLTargetCopy](#sqlalchemy.sql.expression.DMLTargetCopy "sqlalchemy.sql.expression.DMLTargetCopy")[_T]**
  컴파일된 INSERT 또는 UPDATE 표현식에서 다른 열에 적용되는 SQL 표현식이나 값을 참조하는 데 사용할 수 있는 자리 표시자입니다.

  다음과 같은 테이블이 주어지면:

  ```python
  t = Table(
      "t",
      MetaData(),
      Column("x", Integer),
      Column("y", Integer),
  )
  ```

  [`from_dml_column()`](#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column") 구성 요소를 사용하면 다른 열에 할당된 표현식을 자동으로 복사하여 재사용할 수 있습니다:

  ```python
  >>> stmt = t.insert().values(x=func.foobar(3), y=from_dml_column(t.c.x) + 5)
  >>> print(stmt)
  INSERT INTO t (x, y) VALUES (foobar(:foobar_1), (foobar(:foobar_1) + :param_1))
  ```

  [`from_dml_column()`](#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column") 구성 요소는 주로 ORM 하이브리드에서 사용하는 것과 같은 이벤트 기반 훅에서 유용하도록 만들어졌습니다.

  더 보기

  [ORM 대량 INSERT 및 UPDATE 지원하기](../orm/extensions/hybrid.md#hybrid-bulk-update)

  버전 2.1에 추가.

**sqlalchemy.sql.expression.func *= <sqlalchemy.sql.functions._FunctionGenerator object>***
  SQL 함수 표현식을 생성합니다.

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")는 이름 기반 어트리뷰트를 바탕으로 SQL 함수를 생성하는 특별한 객체 인스턴스입니다. 예를 들면 다음과 같습니다.

  ```pycon+sql
  >>> print(func.count(1))
  count(:param_1)
  ```

  반환되는 객체는 [`Function`](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")의 인스턴스이며, 다른 것과 마찬가지로 열 지향 SQL 요소이고, 그러한 방식으로 사용됩니다.

  ```pycon+sql
  >>> print(select(func.count(table.c.id)))
  SELECT count(sometable.id) FROM sometable
  ```

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에는 어떤 이름이든 지정할 수 있습니다. 함수 이름이 SQLAlchemy에 알려지지 않은 것이면 정확히 그대로 렌더링됩니다. SQLAlchemy가 알고 있는 일반적인 SQL 함수의 경우, 이름은 대상 데이터베이스에 적합하게 컴파일되는 *제네릭 함수*로 해석될 수 있습니다.

  ```pycon+sql
  >>> print(func.current_timestamp())
  CURRENT_TIMESTAMP
  ```

  점으로 구분된 패키지에 있는 함수를 호출하려면 같은 방식으로 지정합니다.

  ```pycon+sql
  >>> print(func.stats.yield_curve(5, 10))
  stats.yield_curve(:yield_curve_1, :yield_curve_2)
  ```

  SQLAlchemy가 함수의 반환 타입을 인식하게 하여 타입별 어휘 동작과 결과 기반 동작을 사용할 수 있습니다. 예를 들어 문자열 기반 함수가 유니코드 값을 반환하고 표현식에서 마찬가지로 문자열로 취급되도록 하려면 타입으로 [`Unicode`](type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")를 지정하세요.

  ```pycon+sql
  >>> print(
  ...     func.my_string("hi", type_=Unicode)
  ...     + " "
  ...     + func.my_string("there", type_=Unicode)
  ... )
  my_string(:my_string_1) || :my_string_2 || my_string(:my_string_3)
  ```

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 호출이 반환하는 객체는 보통 [`Function`](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")의 인스턴스입니다. 이 객체는 비교 및 레이블 지정 함수를 포함하여 “열” 인터페이스를 충족합니다. 객체를 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 `Connectable.execute()` 메서드에 전달할 수도 있으며, 이때 먼저 SELECT 문 안에 래핑됩니다:

  ```python
  print(connection.execute(func.current_timestamp()).scalar())
  ```

  몇 가지 예외적인 경우 [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 접근자는 이름을 [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 또는 [`extract()`](#sqlalchemy.sql.expression.extract "sqlalchemy.sql.expression.extract")와 같은 내장 표현식으로 전환합니다. 이러한 이름은 잘 알려진 의미를 갖지만 SQLAlchemy 관점에서는 “함수”와 정확히 같지 않기 때문입니다.

  “제네릭” 함수로 해석되는 함수는 자신의 반환 타입을 자동으로 계산하는 방법을 압니다. 알려진 제네릭 함수의 목록은 [SQL 및 제네릭 함수](functions.md#generic-functions)를 참고하세요.

  참고

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 구성 요소는 독립적인 “저장 프로시저”, 특히 특별한 매개변수화 문제가 있는 저장 프로시저를 호출하는 것을 제한적으로만 지원합니다.

  완전히 전통적인 저장 프로시저에 DBAPI 수준의 `callproc()` 메서드를 사용하는 방법에 관한 자세한 내용은 [저장 프로시저와 사용자 정의 함수 호출하기](connections.md#stored-procedures) 절을 참고하세요.

  더 보기

  [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  [`Function`](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")

***function* sqlalchemy.sql.expression.lambda_stmt(*lmb: Callable[[], Any]*, *enable_tracking: bool = True*, *track_closure_variables: bool = True*, *track_on: object | None = None*, *global_track_bound_values: bool = True*, *track_bound_values: bool = True*, *lambda_cache: MutableMapping[Tuple[Any, ...], NonAnalyzedFunction | AnalyzedFunction] | None = None*) → [StatementLambdaElement](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.lambdas.StatementLambdaElement")**
  람다로 캐시되는 SQL 문을 생성합니다.

  람다 안의 Python 코드 객체를 스캔하여, 바인딩된 매개변수가 될 Python 리터럴과 달라질 수 있는 Core 또는 ORM 구성 요소를 참조하는 클로저 변수를 모두 찾습니다. 람다 자체는 감지된 특정 구성 요소 집합별로 한 번만 호출됩니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import lambda_stmt

  stmt = lambda_stmt(lambda: table.select())
  stmt += lambda s: s.where(table.c.id == 5)

  result = connection.execute(stmt)
  ```

  반환되는 객체는 [`StatementLambdaElement`](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")의 인스턴스입니다.

  버전 1.4에 추가.

  **매개변수:**
    - **lmb** – 인수를 받지 않고 SQL 표현식 구성 요소를 반환하는 Python 함수로, 일반적으로 람다입니다
    - **enable_tracking** – False이면 클로저 변수 또는 바인딩된 매개변수의 변경에 대한 주어진 람다의 모든 스캔이 비활성화됩니다. 매개변수화 없이 모든 경우에 동일한 결과를 생성하는 람다에 사용하세요.
    - **track_closure_variables** – False이면 람다 안의 클로저 변수 변경을 스캔하지 않습니다. 클로저 변수의 상태가 람다가 반환하는 SQL 구조를 절대 변경하지 않는 람다에 사용하세요.
    - **track_bound_values** – False이면 주어진 람다에 대해 바인딩된 매개변수 추적이 비활성화됩니다. 바인딩된 값을 생성하지 않거나 초기 바인딩된 값이 절대 변경되지 않는 람다에 사용하세요.
    - **global_track_bound_values** – False이면 [`StatementLambdaElement.add_criteria()`](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement.add_criteria "sqlalchemy.sql.expression.StatementLambdaElement.add_criteria") 메서드를 통해 추가된 추가 링크를 포함하여 문 전체에 대해 바인딩된 매개변수 추적이 비활성화됩니다.
    - **lambda_cache** – 람다의 Python 코드와 람다 자체에서 추적되는 클로저 변수에 관한 정보가 저장될 딕셔너리 또는 기타 매핑과 비슷한 객체입니다. 기본값은 전역 LRU 캐시입니다. 이 캐시는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 사용하는 “compiled_cache”와는 독립적입니다.

  더 보기

  [람다를 사용하여 문 생성 속도를 크게 높이기](connections.md#engine-lambda-caching)

***function* sqlalchemy.sql.expression.literal(*value: Any*, *type_: _CovariantTypeEngineArgument[Any] | None = None*, *literal_execute: bool = False*) → [BindParameter](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]**
  바인드 매개변수에 바인딩된 리터럴 절을 반환합니다.

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 같은 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 서브클래스와의 비교 연산에서 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")가 아닌 객체(문자열, 정수, 날짜 등)를 사용하면 리터럴 절이 자동으로 생성됩니다. 리터럴 절의 생성을 강제하려면 이 함수를 사용하세요. 이 절은 바인딩된 값을 갖는 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")로 생성됩니다.

  **매개변수:**
    - **value** – 바인딩할 값입니다. 기반 DB-API가 지원하거나 주어진 type 인수를 통해 변환할 수 있는 모든 Python 객체일 수 있습니다.
    - **type_** – 이 리터럴에 대한 바인드 매개변수 변환을 제공할 선택적 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")입니다.
    - **literal_execute** –

      선택적 bool입니다. True이면 SQL 엔진은 바인딩된 값을 매개변수 값으로 제공하는 대신 실행 시점에 SQL 문에 직접 렌더링하려고 합니다.

      버전 2.0에 추가.

***function* sqlalchemy.sql.expression.literal_column(*text: str*, *type_: _CovariantTypeEngineArgument[_T] | None = None*) → [ColumnClause](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")[_T]**
  [`column.is_literal`](#sqlalchemy.sql.expression.column.params.is_literal "sqlalchemy.sql.expression.column") 플래그가 True로 설정된 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체를 생성합니다.

  [`literal_column()`](#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")은 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")과 비슷하지만, 정확히 명시된 대로 렌더링되는 “독립적인” 열 표현식으로 더 자주 사용된다는 점이 다릅니다. [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")은 테이블의 일부로 간주되어 그에 맞게 따옴표로 묶일 수 있는 문자열 이름을 저장하지만, [`literal_column()`](#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")은 그러한 것일 수도 있고 다른 임의의 열 지향 표현식일 수도 있습니다.

  **매개변수:**
    - **text** – 표현식의 텍스트이며, 모든 SQL 표현식일 수 있습니다. 따옴표 규칙은 적용되지 않습니다. 따옴표 규칙을 적용해야 하는 열 이름 표현식을 지정하려면 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 함수를 사용하세요.
    - **type_** – 이 열에 대한 결과 집합 변환과 추가적인 표현식 의미 체계를 제공할 선택적 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체입니다. `None`으로 두면 타입은 [`NullType`](type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")이 됩니다.

  더 보기

  [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")

  [텍스트 열 표현식으로 선택하기](../tutorial/data_select.md#tutorial-select-arbitrary-text)

***function* sqlalchemy.sql.expression.not_(*clause: _ColumnExpressionArgument[_T]*) → [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T]**
  주어진 절의 부정, 즉 `NOT(clause)`를 반환합니다.

  `~` 연산자도 같은 결과를 생성하도록 모든 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 서브클래스에서 오버로드되어 있습니다.

***function* sqlalchemy.sql.expression.null() → [Null](#sqlalchemy.sql.expression.Null "sqlalchemy.sql.elements.Null")**
  상수 [`Null`](#sqlalchemy.sql.expression.Null "sqlalchemy.sql.expression.Null") 구성 요소를 반환합니다.

***function* sqlalchemy.sql.expression.or_(clauses*)**
  `OR`로 결합된 표현식의 논리합을 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import or_

  stmt = select(users_table).where(
      or_(users_table.c.name == "wendy", users_table.c.name == "jack")
  )
  ```

  [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 논리합은 Python `|` 연산자를 사용하여 이용할 수도 있습니다(다만 Python 연산자 우선순위 동작에 맞게 동작하려면 복합 표현식을 괄호로 묶어야 한다는 점에 유의하세요):

  ```python
  stmt = select(users_table).where(
      (users_table.c.name == "wendy") | (users_table.c.name == "jack")
  )
  ```

  [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구성 요소가 유효하려면 최소 하나의 위치 인수가 주어져야 합니다. 인수가 없는 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구성 요소는 모호합니다. 주어진 표현식 리스트에서 “비어 있는” 또는 동적으로 생성된 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 표현식을 생성하려면 [`false()`](#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false")(또는 그냥 `False`)의 “기본” 요소를 지정해야 합니다:

  ```python
  from sqlalchemy import false

  or_criteria = or_(false(), *expressions)
  ```

  다른 표현식이 없으면 위 표현식은 백엔드에 따라 표현식 `false` 또는 `0 = 1`로 SQL에 컴파일됩니다. 표현식이 있으면 [`false()`](#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 값은 다른 요소가 있는 OR 표현식의 결과에 영향을 주지 않으므로 무시됩니다.

  버전 1.4부터 폐지됨: 이제 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 요소에는 최소 하나의 인수를 전달해야 합니다. 인수 없이 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구성 요소를 생성하는 것은 사용 중단되었으며, 계속해서 빈 SQL 문자열을 생성하지만 사용 중단 경고를 내보냅니다.

  더 보기

  [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")

***function* sqlalchemy.sql.expression.outparam(*key: str*, *type_: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[_T] | None = None*) → [BindParameter](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[_T]**
  함수(저장 프로시저)에서 사용할 ‘OUT’ 매개변수를 생성합니다. 이를 지원하는 데이터베이스를 위한 것입니다.

  `outparam`은 일반 함수 매개변수처럼 사용할 수 있습니다. “출력” 값은 [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 객체에서 값을 포함하는 딕셔너리를 반환하는 `out_parameters` 어트리뷰트를 통해 사용할 수 있습니다.

***function* sqlalchemy.sql.expression.text(*text: str*) → [TextClause](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.elements.TextClause")**
  텍스트 SQL 문자열을 직접 나타내는 새 [`TextClause`](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 절을 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import text

  t = text("SELECT * FROM users")
  result = connection.execute(t)
  ```

  일반 문자열에 비해 [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")가 제공하는 장점은 바인드 매개변수에 대한 백엔드 중립적 지원, 문별 실행 옵션, 그리고 바인드 매개변수 및 결과 열의 타입 지정 동작이며, 이를 통해 문자 그대로 지정된 문을 실행할 때 SQLAlchemy 타입 구성 요소가 역할을 할 수 있습니다. 이 구성 요소에는 열 요소의 `.c` 컬렉션도 제공할 수 있어, 다른 SQL 표현식 구성 요소에 서브쿼리로 포함할 수 있습니다.

  바인드 매개변수는 `:name` 형식을 사용하여 이름으로 지정합니다. 예를 들면 다음과 같습니다:

  ```python
  t = text("SELECT * FROM users WHERE id=:user_id")
  result = connection.execute(t, {"user_id": 12})
  ```

  인라인 문자열 안에서와 같이 콜론이 그대로 필요한 SQL 문에서는 백슬래시를 사용하여 이스케이프하세요:

  ```python
  t = text(r"SELECT * FROM users WHERE name='\:username'")
  ```

  참고

  `:this:that` 또는 `:value::int`와 같이 바로 뒤에 다른 콜론이 오는 이름은 현재 바인딩된 매개변수로 해석되지 않고 리터럴 텍스트로 렌더링됩니다. `:value ::int`와 같이 공백을 사용하여 이름과 콜론을 분리할 수 있습니다. 이 동작은 향후 릴리스에서 변경될 수 있습니다.

  [`TextClause`](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소에는 바인딩된 매개변수에 관한 정보와, 실행 가능한 SELECT 종류의 문이라고 가정할 때 텍스트 문에서 반환될 열 값에 관한 정보를 제공할 수 있는 메서드가 포함되어 있습니다. [`TextClause.bindparams()`](#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams") 메서드는 바인딩된 매개변수의 세부 정보를 제공하는 데 사용되고, [`TextClause.columns()`](#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드는 이름과 타입을 포함한 반환 열의 지정을 허용합니다:

  ```python
  t = (
      text("SELECT * FROM users WHERE id=:user_id")
      .bindparams(user_id=7)
      .columns(id=Integer, name=String)
  )

  for id, name in connection.execute(t):
      print(id, name)
  ```

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소는 SELECT 문의 WHERE 절과 같이 리터럴 문자열 SQL 조각을 더 큰 쿼리의 일부로 지정하는 경우에 사용됩니다:

  ```python
  s = select(users.c.id, users.c.name).where(text("id=:user_id"))
  result = connection.execute(s, {"user_id": 12})
  ```

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")는 일반 텍스트를 사용하여 완전한 독립 문을 생성하는 데도 사용됩니다. 따라서 SQLAlchemy는 이를 [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 객체로 지칭하며, `.execute()` 메서드에 전달되는 다른 문처럼 사용할 수 있습니다.

  **매개변수:**
    **text** – 생성할 SQL 문의 텍스트입니다. `:<param>`을 사용하여 바인드 매개변수를 지정하세요. 엔진별 형식으로 컴파일됩니다.

  더 보기

  [텍스트 열 표현식으로 선택하기](../tutorial/data_select.md#tutorial-select-arbitrary-text)

***function* sqlalchemy.sql.expression.tstring(*template: Template*) → [TString](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString")**
  Python 3.14 이상의 t-string을 사용하여 SQL 템플릿 문자열을 나타내는 새 [`TString`](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString") 절을 생성합니다.

  버전 2.1에 추가.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import tstring

  a = 5
  b = 10
  stmt = tstring(t"select {a}, {b}")
  result = connection.execute(stmt)
  ```

  [`tstring()`](#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 함수는 Python 3.14 이상의 템플릿 문자열(t-string)을 받아 처리하여 SQL 문을 생성합니다. 바인드 매개변수를 수동으로 지정해야 하는 [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 달리, [`tstring()`](#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring")은 Python 값과 SQLAlchemy 표현식의 보간을 자동으로 처리합니다.

  **보간 동작**:

  - 템플릿의 일반 문자열 부분에 표현된 **SQL 내용**은 SQL로 직접 렌더링됩니다
  - **SQLAlchemy 표현식**(열, 함수 등)은 절 요소로 포함됩니다
  - **일반 Python 값**은 자동으로 [`literal()`](#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")로 래핑됩니다

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import tstring, select, literal, JSON, table, column

  # Python values become bound parameters
  user_id = 42
  stmt = tstring(t"SELECT * FROM users WHERE id = {user_id}")
  # renders: SELECT * FROM users WHERE id = :param_1

  # SQLAlchemy expressions are embedded
  stmt = tstring(t"SELECT {column('q')} FROM {table('t')}")
  # renders: SELECT q FROM t

  # Apply explicit SQL types to bound values using literal()
  some_json = {"foo": "bar"}
  stmt = tstring(t"SELECT {literal(some_json, JSON)}")
  ```

  **리터럴 SQL 텍스트**:

  템플릿의 일반 문자열 부분은 주어진 그대로 정확히 렌더링됩니다. [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 달리 `:name` 형식의 바인딩된 매개변수 이름을 찾기 위해 스캔되지 않으며, 콜론에 대한 `\:`와 같은 이스케이프 규칙도 없습니다. 따옴표로 묶인 SQL 문자열 안에 있는 것과 같은 템플릿의 콜론은 변경 없이 렌더링됩니다. 실행 시점에 값이 전달되는 이름이 있는 바인딩된 매개변수는 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하여 명시적으로 포함할 수 있습니다:

  ```python
  from sqlalchemy import tstring, bindparam, Integer

  user_id = bindparam("user_id", type_=Integer)
  stmt = tstring(t"SELECT * FROM users WHERE id = {user_id}")
  result = connection.execute(stmt, {"user_id": 42})
  ```

  버전 2.1.2에서 변경: 2.1.0 및 2.1.1에서와 달리, [`tstring()`](#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring")의 일반 문자열 부분은 더 이상 바인딩된 매개변수 이름이나 `\:` 이스케이프를 찾기 위해 스캔되지 않습니다.

  **열 지정**:

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 마찬가지로, [`tstring()`](#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 구성 요소는 반환 열과 그 타입을 지정하는 [`TString.columns()`](#sqlalchemy.sql.expression.TString.columns "sqlalchemy.sql.expression.TString.columns") 메서드를 지원합니다:

  ```python
  from sqlalchemy import tstring, column, Integer, String

  stmt = tstring(t"SELECT id, name FROM users").columns(
      column("id", Integer), column("name", String)
  )

  for id, name in connection.execute(stmt):
      print(id, name)
  ```

  **매개변수:**
    **template** – SQL 조각과 보간될 Python 표현식을 포함하는 Python 3.14 이상의 템플릿 문자열(t-string)입니다.

  더 보기

  [텍스트 열 표현식으로 선택하기](../tutorial/data_select.md#tutorial-select-arbitrary-text) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  [`TString`](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString")

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")

  [PEP 750](https://peps.python.org/pep-0750/) - 템플릿 문자열

***function* sqlalchemy.sql.expression.true() → [True_](#sqlalchemy.sql.expression.True_ "sqlalchemy.sql.elements.True_")**
  상수 [`True_`](#sqlalchemy.sql.expression.True_ "sqlalchemy.sql.expression.True_") 구성 요소를 반환합니다.

  E.g.:

  ```pycon+sql
  >>> from sqlalchemy import true
  >>> print(select(t.c.x).where(true()))
  SELECT x FROM t WHERE true
  ```

  true/false 상수를 지원하지 않는 백엔드는 1 또는 0에 대한 표현식으로 렌더링합니다.

  ```pycon+sql
  >>> print(select(t.c.x).where(true()))
  SELECT x FROM t WHERE 1 = 1
  ```

  [`true()`](#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 및 [`false()`](#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 상수는 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 또는 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 결합 안에서 “단락” 연산 기능도 제공합니다.

  ```pycon+sql
  >>> print(select(t.c.x).where(or_(t.c.x > 5, true())))
  SELECT x FROM t WHERE true
  >>> print(select(t.c.x).where(and_(t.c.x > 5, false())))
  SELECT x FROM t WHERE false
  ```

  더 보기

  [`false()`](#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false")

***function* sqlalchemy.sql.expression.try_cast(*expression: _ColumnExpressionOrLiteralArgument[Any]*, *type_: _CovariantTypeEngineArgument[_T]*) → [TryCast](#sqlalchemy.sql.expression.TryCast "sqlalchemy.sql.expression.TryCast")[_T]**
  이를 지원하는 백엔드에서 `TRY_CAST` 표현식을 생성합니다. 이는 캐스트할 수 없는 변환에 대해 NULL을 반환하는 `CAST`입니다.

  SQLAlchemy에서 이 구성 요소는 SQL Server 방언에서**만** 지원되며, 포함된 다른 백엔드에서 사용하면 [`CompileError`](exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. 그러나 서드파티 백엔드도 이 구성 요소를 지원할 수 있습니다.

  팁

  [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")는 SQL Server 방언에서 유래했으므로 `sqlalchemy.`와 `sqlalchemy.dialects.mssql` 모두에서 임포트할 수 있습니다.

  [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")는 [`TryCast`](#sqlalchemy.sql.expression.TryCast "sqlalchemy.sql.expression.TryCast")의 인스턴스를 반환하며 일반적으로 [`Cast`](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast") 구성 요소와 비슷하게 동작합니다. SQL 수준에서 `CAST`와 `TRY_CAST`의 차이점은, 문자열 `"hi"`를 정수 값으로 캐스트하려는 것과 같이 캐스트할 수 없는 표현식에 대해 `TRY_CAST`가 NULL을 반환한다는 것입니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import select, try_cast, Numeric

  stmt = select(try_cast(product_table.c.unit_price, Numeric(10, 4)))
  ```

  위 코드는 Microsoft SQL Server에서 다음과 같이 렌더링됩니다.

  ```sql
  SELECT TRY_CAST (product_table.unit_price AS NUMERIC(10, 4))
  FROM product_table
  ```

  버전 2.0.14에 추가: [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")는 SQL Server 방언에서 추가 방언이 지원할 수 있는 범용 구성 요소로 일반화되었습니다.

***function* sqlalchemy.sql.expression.tuple_(clauses: _ColumnExpressionOrLiteralArgument[Any]*, *types: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_TypeEngineArgument[Any]] | None = None*) → [Tuple](#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")**
  [`Tuple`](#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")을 반환합니다.

  주된 용도는 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")을 사용하여 복합 IN 구성 요소를 생성하는 것입니다

  ```python
  from sqlalchemy import tuple_

  tuple_(table.c.col1, table.c.col2).in_([(1, 2), (5, 12), (10, 19)])
  ```

  경고

  복합 IN 구성 요소는 모든 백엔드에서 지원되지는 않으며, 현재 PostgreSQL, MySQL, SQLite에서 동작하는 것으로 알려져 있습니다. 지원하지 않는 백엔드에서는 이러한 표현식을 호출할 때 [`DBAPIError`](exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")의 서브클래스가 발생합니다.

***function* sqlalchemy.sql.expression.type_coerce(*expression: _ColumnExpressionOrLiteralArgument[Any]*, *type_: _CovariantTypeEngineArgument[_T]*) → [TypeCoerce](#sqlalchemy.sql.expression.TypeCoerce "sqlalchemy.sql.expression.TypeCoerce")[_T]**
  `CAST`를 렌더링하지 않고 SQL 표현식을 특정 타입과 연관시킵니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import type_coerce

  stmt = select(type_coerce(log_table.date_string, StringDateTime()))
  ```

  위 구성 요소는 [`TypeCoerce`](#sqlalchemy.sql.expression.TypeCoerce "sqlalchemy.sql.expression.TypeCoerce") 객체를 생성하며, 이는 열 절 컨텍스트에서 사용될 때 생성되는 레이블을 제외하면 SQL 쪽의 렌더링을 어떤 식으로든 수정하지 않습니다.

  ```sql
  SELECT date_string AS date_string FROM log
  ```

  결과 행을 가져올 때 `date_string` 열을 대신하여 결과 행에 `StringDateTime` 타입 처리기가 적용됩니다.

  참고

  [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 구성 요소는 괄호로 묶는 것을 포함하여 자체적인 SQL 구문을 렌더링하지 않습니다. 명시적인 괄호가 필요하면 [`TypeCoerce.self_group()`](#sqlalchemy.sql.expression.TypeCoerce.self_group "sqlalchemy.sql.expression.TypeCoerce.self_group")을 사용하세요.

  표현식에 이름이 있는 레이블을 제공하려면 [`ColumnElement.label()`](#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label")을 사용하세요:

  ```python
  stmt = select(
      type_coerce(log_table.date_string, StringDateTime()).label("date")
  )
  ```

  바인딩된 값 처리 기능이 있는 타입은 리터럴 값이나 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소가 [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")에 대상으로 전달될 때도 그 동작이 적용됩니다. 예를 들어 타입이 [`TypeEngine.bind_expression()`](type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 메서드나 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드 또는 이와 동등한 것을 구현하면, 다음과 같이 리터럴 값이 전달될 때 문 컴파일/실행 시점에 이러한 함수가 적용됩니다:

  ```python
  # bound-value handling of MyStringType will be applied to the
  # literal value "some string"
  stmt = select(type_coerce("some string", MyStringType))
  ```

  합성된 표현식에 [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용할 때는 **괄호가 적용되지 않는다**는 점에 유의하세요. 일반적으로 CAST에 있는 괄호가 필요한 연산자 컨텍스트에서 [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 경우, [`TypeCoerce.self_group()`](#sqlalchemy.sql.expression.TypeCoerce.self_group "sqlalchemy.sql.expression.TypeCoerce.self_group") 메서드를 사용하세요.

  ```pycon+sql
  >>> some_integer = column("someint", Integer)
  >>> some_string = column("somestr", String)
  >>> expr = type_coerce(some_integer + 5, String) + some_string
  >>> print(expr)
  someint + :someint_1 || somestr
  >>> expr = type_coerce(some_integer + 5, String).self_group() + some_string
  >>> print(expr)
  (someint + :someint_1) || somestr
  ```

  **매개변수:**
    - **expression** – [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식과 같은 SQL 표현식, 또는 바인딩된 리터럴 값으로 강제 변환될 Python 문자열입니다.
    - **type_** – 표현식이 강제 변환될 타입을 나타내는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스입니다.

  더 보기

  [데이터 캐스트와 타입 강제 변환](../tutorial/data_select.md#tutorial-casts)

  [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")

***class* sqlalchemy.sql.expression.quoted_name**
  *상속 원본*: `sqlalchemy.util.langhelpers.MemoizedSlots`, `builtins.str`

  따옴표 처리 설정이 결합된 SQL 식별자를 나타냅니다.

  [`quoted_name`](#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")은 `quote` 플래그와 함께 특정 식별자 이름을 나타내는 Python unicode/str 서브클래스입니다. 이 `quote` 플래그를 `True` 또는 `False`로 설정하면, 이름을 무조건 따옴표로 묶거나 묶지 않도록 이 식별자에 대한 자동 따옴표 처리 동작을 재정의합니다. 기본값인 `None`으로 두면 토큰 자체를 검사한 결과에 따라 백엔드별로 식별자에 따옴표 처리 동작이 적용됩니다.

  `quote=True`인 [`quoted_name`](#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체는 이른바 “이름 정규화” 옵션의 경우에도 수정되지 않습니다. Oracle Database, Firebird, DB2와 같은 특정 데이터베이스 백엔드는 대소문자를 구분하지 않는 이름을 대문자로 “정규화”합니다. 이러한 백엔드에 대한 SQLAlchemy 방언은 소문자가 대소문자 비구분을 의미하는 SQLAlchemy의 규칙을 대문자가 대소문자 비구분을 의미하는 해당 백엔드의 규칙으로 변환합니다. 여기서 `quote=True` 플래그는 이러한 백엔드에 대해 모두 소문자로 따옴표 처리된 식별자를 지원하기 위해 이 변환이 일어나는 것을 방지합니다.

  [`quoted_name`](#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체는 일반적으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 등 주요 스키마 구성 요소의 이름을 지정할 때 자동으로 생성됩니다. 무조건 따옴표로 묶인 이름으로 [`Inspector.has_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")을 호출하는 것과 같이, 따옴표 처리할 수 있는 이름을 받는 모든 함수에 이 클래스를 이름으로 명시적으로 전달할 수도 있습니다:

  ```python
  from sqlalchemy import create_engine
  from sqlalchemy import inspect
  from sqlalchemy.sql import quoted_name

  engine = create_engine("oracle+oracledb://some_dsn")
  print(inspect(engine).has_table(quoted_name("some_table", True)))
  ```

  위 로직은 Oracle Database 백엔드에 대해 “has table” 로직을 실행하며, 이름을 대문자로 변환하지 않고 정확히 `"some_table"`로 전달합니다.

  PostgreSQL `INHERITS` 옵션이 `my_schema.some_table`과 같이 스키마로 한정된 테이블 이름을 참조할 때처럼, 주어진 이름을 따옴표 없이 유지하기 위해 자동 따옴표 처리를 적용하는 API에 `quote=False`인 [`quoted_name`](#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체를 전달할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [quote](#sqlalchemy.sql.expression.quoted_name.quote) | 문자열을 무조건 따옴표로 묶어야 하는지 여부입니다 |

  ***attribute* [`sqlalchemy.sql.expression.quoted_name.`](#sqlalchemy.sql.expression.quoted_name)quote**
    문자열을 무조건 따옴표로 묶어야 하는지 여부입니다

## 열 요소 수정자 생성자

여기에 나열된 함수는 모든 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소의 메서드로 더 흔히 사용됩니다. 예를 들어 [`label()`](#sqlalchemy.sql.expression.label "sqlalchemy.sql.expression.label") 함수는 보통 [`ColumnElement.label()`](#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드를 통해 호출됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [all_](#sqlalchemy.sql.expression.all_)(expr) | ALL 표현식을 생성합니다. |
| [any_](#sqlalchemy.sql.expression.any_)(expr) | ANY 표현식을 생성합니다. |
| [asc](#sqlalchemy.sql.expression.asc)(column) | 오름차순 `ORDER BY` 절 요소를 생성합니다. |
| [between](#sqlalchemy.sql.expression.between)(expr, lower_bound, upper_bound[, symmetric]) | `BETWEEN` 술어 절을 생성합니다. |
| [collate](#sqlalchemy.sql.expression.collate)(expression, collation[, collation_schema]) | `expression COLLATE collation` 절을 반환합니다. |
| [desc](#sqlalchemy.sql.expression.desc)(column) | 내림차순 `ORDER BY` 절 요소를 생성합니다. |
| [funcfilter](#sqlalchemy.sql.expression.funcfilter)(func, *criterion) | 함수에 대해 [`FunctionFilter`](#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter") 객체를 생성합니다. |
| [label](#sqlalchemy.sql.expression.label)(name, element[, type_]) | 주어진 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대한 [`Label`](#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 객체를 반환합니다. |
| [nulls_first](#sqlalchemy.sql.expression.nulls_first)(column) | `ORDER BY` 표현식에 대한 `NULLS FIRST` 수정자를 생성합니다. |
| [nulls_last](#sqlalchemy.sql.expression.nulls_last)(column) | `ORDER BY` 표현식에 대한 `NULLS LAST` 수정자를 생성합니다. |
| [nullsfirst](#sqlalchemy.sql.expression.nullsfirst) | [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 함수의 동의어입니다. |
| [nullslast](#sqlalchemy.sql.expression.nullslast) | [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 함수의 레거시 동의어입니다. |
| [over](#sqlalchemy.sql.expression.over)(element[, partition_by, order_by, range_, ...]) | 함수에 대해 [`Over`](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 객체를 생성합니다. |
| [within_group](#sqlalchemy.sql.expression.within_group)(element, *order_by) | 함수에 대해 [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 객체를 생성합니다. |

***function* sqlalchemy.sql.expression.all_(*expr: _ColumnExpressionArgument[_T]*) → CollectionAggregate[bool]**
  ALL 표현식을 생성합니다.

  PostgreSQL과 같은 방언에서 이 연산자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입의 사용에 적용되고, MySQL의 경우 서브쿼리에 적용될 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  # renders on PostgreSQL:
  # '5 = ALL (somearray)'
  expr = 5 == all_(mytable.c.somearray)

  # renders on MySQL:
  # '5 = ALL (SELECT value FROM table)'
  expr = 5 == all_(select(table.c.value))
  ```

  PostgreSQL에서 Python 시퀀스를 사용할 때는 [`literal()`](#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")로 래핑하여 SQL 표현식을 생성하세요. 시퀀스를 배열 매개변수로 조정할 수 있는지 여부는 DBAPI에 따라 다릅니다:

  ```python
  expr = 5 == all_(literal([1, 2, 3]))
  ```

  NULL과의 비교는 `None`을 사용하여 동작할 수 있습니다:

  ```python
  None == all_(mytable.c.somearray)
  ```

  any_() / all_() 연산자는 특별한 “피연산자 뒤집기” 동작도 제공합니다. `==`, `!=` 등의 독립 연산자([`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")와 같은 연산자 메서드는 제외)를 사용하는 비교의 왼쪽에 any_() / all_()이 사용되면 렌더링되는 표현식이 뒤집힙니다:

  ```python
  # would render '5 = ALL (column)`
  all_(mytable.c.column) == 5
  ```

  또는 `None`을 사용할 수도 있으며, 이 경우 일반적으로 NULL에 대해 수행하는 “IS” 렌더링 단계를 수행하지 않는다는 점에 유의하세요:

  ```python
  # would render 'NULL = ALL(somearray)'
  all_(mytable.c.somearray) == None
  ```

  열 수준의 [`ColumnElement.all_()`](#sqlalchemy.sql.expression.ColumnElement.all_ "sqlalchemy.sql.expression.ColumnElement.all_") 메서드(사용 중단된 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 수준의 [`Comparator.all()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all")과 혼동하지 마세요)는 `all_(col)`의 축약형입니다:

  ```python
  5 == mytable.c.somearray.all_()
  ```

  더 보기

  [`ColumnOperators.all_()`](#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_")

  [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")

***function* sqlalchemy.sql.expression.any_(*expr: _ColumnExpressionArgument[_T]*) → CollectionAggregate[bool]**
  ANY 표현식을 생성합니다.

  PostgreSQL과 같은 방언에서 이 연산자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입의 사용에 적용되고, MySQL의 경우 서브쿼리에 적용될 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  # renders on PostgreSQL:
  # '5 = ANY (somearray)'
  expr = 5 == any_(mytable.c.somearray)

  # renders on MySQL:
  # '5 = ANY (SELECT value FROM table)'
  expr = 5 == any_(select(table.c.value))
  ```

  PostgreSQL에서 Python 시퀀스를 사용할 때는 [`literal()`](#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")로 래핑하여 SQL 표현식을 생성하세요. 시퀀스를 배열 매개변수로 조정할 수 있는지 여부는 DBAPI에 따라 다릅니다:

  ```python
  expr = 5 == any_(literal([1, 2, 3]))
  ```

  NULL과의 비교는 `None` 또는 [`null()`](#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null")을 사용하여 동작할 수 있습니다:

  ```python
  None == any_(mytable.c.somearray)
  ```

  any_() / all_() 연산자는 특별한 “피연산자 뒤집기” 동작도 제공합니다. `==`, `!=` 등의 독립 연산자([`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")와 같은 연산자 메서드는 제외)를 사용하는 비교의 왼쪽에 any_() / all_()이 사용되면 렌더링되는 표현식이 뒤집힙니다:

  ```python
  # would render '5 = ANY (column)`
  any_(mytable.c.column) == 5
  ```

  또는 `None`을 사용할 수도 있으며, 이 경우 일반적으로 NULL에 대해 수행하는 “IS” 렌더링 단계를 수행하지 않는다는 점에 유의하세요:

  ```python
  # would render 'NULL = ANY(somearray)'
  any_(mytable.c.somearray) == None
  ```

  열 수준의 [`ColumnElement.any_()`](#sqlalchemy.sql.expression.ColumnElement.any_ "sqlalchemy.sql.expression.ColumnElement.any_") 메서드(사용 중단된 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 수준의 [`Comparator.any()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any")와 혼동하지 마세요)는 `any_(col)`의 축약형입니다:

  ```python
  5 = mytable.c.somearray.any_()
  ```

  더 보기

  [`ColumnOperators.any_()`](#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_")

  [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")

***function* sqlalchemy.sql.expression.asc(*column: _ColumnExpressionOrStrLabelArgument[_T]*) → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.expression.OrderByList") | [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")[_T]**
  오름차순 `ORDER BY` 절 요소를 생성합니다.

  e.g.:

  ```python
  from sqlalchemy import asc

  stmt = select(users_table).order_by(asc(users_table.c.name))
  ```

  다음과 같은 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user ORDER BY name ASC
  ```

  [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 함수는 모든 SQL 표현식에서 사용할 수 있는 [`ColumnElement.asc()`](#sqlalchemy.sql.expression.ColumnElement.asc "sqlalchemy.sql.expression.ColumnElement.asc") 메서드의 독립 버전입니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = select(users_table).order_by(users_table.c.name.asc())
  ```

  **매개변수:**
    **column** – [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 연산을 적용할 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")(예: 스칼라 SQL 표현식)입니다.

  더 보기

  [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")

  [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first")

  [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")

  [`Select.order_by()`](selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")

***function* sqlalchemy.sql.expression.between(*expr: _ColumnExpressionOrLiteralArgument[_T]*, *lower_bound: Any*, *upper_bound: Any*, *symmetric: bool = False*) → [BinaryExpression](#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")[bool]**
  `BETWEEN` 술어 절을 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import between

  stmt = select(users_table).where(between(users_table.c.id, 5, 7))
  ```

  다음과 비슷한 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user WHERE id BETWEEN :id_1 AND :id_2
  ```

  [`between()`](#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 함수는 모든 SQL 표현식에서 사용할 수 있는 [`ColumnElement.between()`](#sqlalchemy.sql.expression.ColumnElement.between "sqlalchemy.sql.expression.ColumnElement.between") 메서드의 독립 버전입니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = select(users_table).where(users_table.c.id.between(5, 7))
  ```

  왼쪽 열 표현식을 포함하여 [`between()`](#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between")에 전달되는 모든 인수는, 값이 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 서브클래스가 아니면 Python 스칼라 값에서 강제 변환됩니다. 예를 들어 세 개의 고정된 값을 다음과 같이 비교할 수 있습니다:

  ```python
  print(between(5, 3, 7))
  ```

  이는 다음을 생성합니다:

  ```python
  :param_1 BETWEEN :param_2 AND :param_3
  ```

  **매개변수:**
    - **expr** – `BETWEEN` 표현식의 왼쪽 역할을 하는 열 표현식입니다. 일반적으로 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 인스턴스이거나, 열 표현식으로 강제 변환될 Python 스칼라 표현식입니다.
    - **lower_bound** – `BETWEEN` 표현식 오른쪽의 하한 역할을 하는 열 또는 Python 스칼라 표현식입니다.
    - **upper_bound** – `BETWEEN` 표현식 오른쪽의 상한 역할을 하는 열 또는 Python 스칼라 표현식입니다.
    - **symmetric** – True이면 “ BETWEEN SYMMETRIC “을 렌더링합니다. 모든 데이터베이스가 이 구문을 지원하지는 않는다는 점에 유의하세요.

  더 보기

  [`ColumnElement.between()`](#sqlalchemy.sql.expression.ColumnElement.between "sqlalchemy.sql.expression.ColumnElement.between")

***function* sqlalchemy.sql.expression.collate(*expression: _ColumnExpressionArgument[str]*, *collation: str*, *collation_schema: str | None = None*) → [BinaryExpression](#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")[str]**
  `expression COLLATE collation` 절을 반환합니다.

  e.g.:

  ```python
  collate(mycolumn, "utf8_bin")
  ```

  다음을 생성합니다.

  ```sql
  mycolumn COLLATE utf8_bin
  ```

  콜레이션 표현식이 대문자를 포함하는 것과 같이 대소문자를 구분하는 식별자이면 역시 따옴표로 묶습니다.

  **매개변수:**
    - **expression** – 콜레이션을 적용할 열 표현식입니다.
    - **collation** – 콜레이션의 이름입니다.
    - **collation_schema** –

      선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

      버전 2.1에 추가.

***function* sqlalchemy.sql.expression.desc(*column: _ColumnExpressionOrStrLabelArgument[_T]*) → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.expression.OrderByList") | [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")[_T]**
  내림차순 `ORDER BY` 절 요소를 생성합니다.

  e.g.:

  ```python
  from sqlalchemy import desc

  stmt = select(users_table).order_by(desc(users_table.c.name))
  ```

  다음과 같은 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user ORDER BY name DESC
  ```

  [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 함수는 모든 SQL 표현식에서 사용할 수 있는 [`ColumnElement.desc()`](#sqlalchemy.sql.expression.ColumnElement.desc "sqlalchemy.sql.expression.ColumnElement.desc") 메서드의 독립 버전입니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = select(users_table).order_by(users_table.c.name.desc())
  ```

  **매개변수:**
    **column** – [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 연산을 적용할 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")(예: 스칼라 SQL 표현식)입니다.

  더 보기

  [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc")

  [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first")

  [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")

  [`Select.order_by()`](selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")

***function* sqlalchemy.sql.expression.funcfilter(*func: [FunctionElement](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")[_T]*, criterion: _ColumnExpressionArgument[bool]*) → [FunctionFilter](#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter")[_T]**
  함수에 대해 [`FunctionFilter`](#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter") 객체를 생성합니다.

  “FILTER” 절을 지원하는 데이터베이스 백엔드에서 집계 및 윈도 함수에 사용합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import funcfilter

  funcfilter(func.count(1), MyClass.name == "some name")
  ```

  “COUNT(1) FILTER (WHERE myclass.name = ‘some name’)”을 생성합니다.

  이 함수는 [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 구성 요소 자체에서 [`FunctionElement.filter()`](functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter") 메서드를 통해서도 사용할 수 있습니다.

  더 보기

  [특수 수정자 ORDER BY, WITHIN GROUP, FILTER](../tutorial/data_select.md#tutorial-functions-within-group) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  [`FunctionElement.filter()`](functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")

***function* sqlalchemy.sql.expression.label(*name: str*, *element: _ColumnExpressionArgument[_T]*, *type_: _CovariantTypeEngineArgument[_T] | None = None*) → [Label](#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[_T]**
  주어진 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대한 [`Label`](#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 객체를 반환합니다.

  레이블은 일반적으로 `AS` SQL 키워드를 통해 `SELECT` 문의 열 절에 있는 요소의 이름을 변경합니다.

  이 기능은 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.label()`](#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드를 통해 더 편리하게 사용할 수 있습니다.

  **매개변수:**
    - **name** – 레이블 이름입니다
    - **obj** – a [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement").

***function* sqlalchemy.sql.expression.nulls_first(*column: _ColumnExpressionArgument[_T]*) → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.expression.OrderByList") | [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")[_T]**
  `ORDER BY` 표현식에 대한 `NULLS FIRST` 수정자를 생성합니다.

  [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first")는 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 또는 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")가 생성한 표현식을 수정하기 위한 것이며, 정렬 중에 NULL 값을 만났을 때 어떻게 처리해야 하는지 나타냅니다:

  ```python
  from sqlalchemy import desc, nulls_first

  stmt = select(users_table).order_by(nulls_first(desc(users_table.c.name)))
  ```

  위의 SQL 표현식은 다음과 비슷합니다.

  ```sql
  SELECT id, name FROM user ORDER BY name DESC NULLS FIRST
  ```

  [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 및 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")와 마찬가지로, [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first")는 독립 함수 버전보다는 다음과 같이 [`ColumnElement.nulls_first()`](#sqlalchemy.sql.expression.ColumnElement.nulls_first "sqlalchemy.sql.expression.ColumnElement.nulls_first")를 사용하여 열 표현식 자체에서 호출하는 것이 일반적입니다:

  ```python
  stmt = select(users_table).order_by(
      users_table.c.name.desc().nulls_first()
  )
  ```

  버전 1.4에서 변경: [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first")는 이전 릴리스의 [`nullsfirst()`](#sqlalchemy.sql.expression.nullsfirst "sqlalchemy.sql.expression.nullsfirst")에서 이름이 변경되었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  더 보기

  [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc")

  [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")

  [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")

  [`Select.order_by()`](selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")

***function* sqlalchemy.sql.expression.nullsfirst()**
  [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 함수의 동의어입니다.

  버전 2.0.5에서 변경: 누락되었던 레거시 심볼 [`nullsfirst()`](#sqlalchemy.sql.expression.nullsfirst "sqlalchemy.sql.expression.nullsfirst")를 복원했습니다.

***function* sqlalchemy.sql.expression.nulls_last(*column: _ColumnExpressionArgument[_T]*) → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.expression.OrderByList") | [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")[_T]**
  `ORDER BY` 표현식에 대한 `NULLS LAST` 수정자를 생성합니다.

  [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")는 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 또는 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")가 생성한 표현식을 수정하기 위한 것이며, 정렬 중에 NULL 값을 만났을 때 어떻게 처리해야 하는지 나타냅니다:

  ```python
  from sqlalchemy import desc, nulls_last

  stmt = select(users_table).order_by(nulls_last(desc(users_table.c.name)))
  ```

  위의 SQL 표현식은 다음과 비슷합니다.

  ```sql
  SELECT id, name FROM user ORDER BY name DESC NULLS LAST
  ```

  [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 및 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")와 마찬가지로, [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")는 독립 함수 버전보다는 다음과 같이 [`ColumnElement.nulls_last()`](#sqlalchemy.sql.expression.ColumnElement.nulls_last "sqlalchemy.sql.expression.ColumnElement.nulls_last")를 사용하여 열 표현식 자체에서 호출하는 것이 일반적입니다:

  ```python
  stmt = select(users_table).order_by(users_table.c.name.desc().nulls_last())
  ```

  버전 1.4에서 변경: [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")는 이전 릴리스의 [`nullslast()`](#sqlalchemy.sql.expression.nullslast "sqlalchemy.sql.expression.nullslast")에서 이름이 변경되었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  더 보기

  [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc")

  [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")

  [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first")

  [`Select.order_by()`](selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")

***function* sqlalchemy.sql.expression.nullslast()**
  [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 함수의 레거시 동의어입니다.

  버전 2.0.5에서 변경: 누락되었던 레거시 심볼 [`nullslast()`](#sqlalchemy.sql.expression.nullslast "sqlalchemy.sql.expression.nullslast")를 복원했습니다.

***function* sqlalchemy.sql.expression.over(*element: [FunctionElement](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")[_T]*, *partition_by: _ByArgument | None = None*, *order_by: _ByArgument | None = None*, *range_: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *rows: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *groups: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *exclude: str | None = None*) → [Over](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over")[_T]**
  함수에 대해 [`Over`](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 객체를 생성합니다.

  윈도 함수를 지원하는 데이터베이스 백엔드에서 집계 함수 또는 이른바 “윈도” 함수에 사용합니다.

  [`over()`](#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")는 보통 [`FunctionElement.over()`](functions.md#sqlalchemy.sql.functions.FunctionElement.over "sqlalchemy.sql.functions.FunctionElement.over") 메서드를 사용하여 호출합니다. 예를 들면 다음과 같습니다:

  ```python
  func.row_number().over(order_by=mytable.c.some_column)
  ```

  다음을 생성합니다.

  ```sql
  ROW_NUMBER() OVER(ORDER BY some_column)
  ```

  [`over.range_`](#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over"), [`over.rows`](#sqlalchemy.sql.expression.over.params.rows "sqlalchemy.sql.expression.over"), [`over.groups`](#sqlalchemy.sql.expression.over.params.groups "sqlalchemy.sql.expression.over") 매개변수를 사용하여 범위를 지정할 수도 있습니다. 상호 배타적인 이 매개변수들은 각각 정수와 None의 조합을 포함하는 2-튜플을 받습니다:

  ```python
  func.row_number().over(order_by=my_table.c.some_column, range_=(None, 0))
  ```

  위 코드는 다음을 생성합니다.

  ```sql
  ROW_NUMBER() OVER(ORDER BY some_column
  RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
  ```

  `None` 값은 “unbounded”를, 0 값은 “current row”를, 음수/양수 정수는 “preceding”과 “following”을 나타냅니다.

  - RANGE BETWEEN 5 PRECEDING AND 10 FOLLOWING:

    ```python
    func.row_number().over(order_by="x", range_=(-5, 10))
    ```
  - ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW:

    ```python
    func.row_number().over(order_by="x", rows=(None, 0))
    ```
  - RANGE BETWEEN 2 PRECEDING AND UNBOUNDED FOLLOWING:

    ```python
    func.row_number().over(order_by="x", range_=(-2, None))
    ```
  - RANGE BETWEEN 1 FOLLOWING AND 3 FOLLOWING:

    ```python
    func.row_number().over(order_by="x", range_=(1, 3))
    ```
  - GROUPS BETWEEN 1 FOLLOWING AND 3 FOLLOWING:

    ```python
    func.row_number().over(order_by="x", groups=(1, 3))
    ```

  정렬 열의 타입에 따라 ‘RANGE’ 값이 정수가 아닐 수 있습니다. 이 경우 [`FrameClause`](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause")를 직접 사용하여 프레임 경계를 지정하세요. 예를 들면 다음과 같습니다:

  ```python
  from datetime import timedelta
  from sqlalchemy import FrameClause, FrameClauseType

  func.sum(my_table.c.amount).over(
      order_by=my_table.c.date,
      range_=FrameClause(
          start=timedelta(days=7),
          end=None,
          start_frame_type=FrameClauseType.PRECEDING,
          end_frame_type=FrameClauseType.UNBOUNDED,
      ),
  )
  ```

  버전 2.1에서 변경: [`FrameClause`](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 구성 요소를 통해 정수 기반이 아닌 범위 타입에 대한 지원을 추가했습니다.

  **매개변수:**
    - **element** – [`FunctionElement`](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement"), [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 또는 기타 호환되는 구성 요소입니다.
    - **partition_by** – OVER 구성 요소의 PARTITION BY 절로 사용될 열 요소나 문자열, 또는 그 리스트입니다.
    - **order_by** – OVER 구성 요소의 ORDER BY 절로 사용될 열 요소나 문자열, 또는 그 리스트입니다.
    - **range_** –

      윈도의 선택적 range 절입니다. 정수 값 또는 `None`을 포함할 수 있는 2-튜플 값이며, RANGE BETWEEN PRECEDING / FOLLOWING 절을 렌더링합니다. 정수가 아닌 값을 지정하기 위한 [`FrameClause`](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 인스턴스일 수도 있습니다.

      버전 2.1에서 변경: [`FrameClause`](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 구성 요소를 통해 정수 기반이 아닌 범위 타입에 대한 지원을 추가했습니다.
    - **rows** – 윈도의 선택적 rows 절입니다. 정수 값 또는 None을 포함할 수 있는 2-튜플 값이며, ROWS BETWEEN PRECEDING / FOLLOWING 절을 렌더링합니다. [`FrameClause`](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 인스턴스일 수도 있습니다.
    - **groups** –

      윈도의 선택적 groups 절입니다. 정수 값 또는 `None`을 포함할 수 있는 2-튜플 값이며, GROUPS BETWEEN PRECEDING / FOLLOWING 절을 렌더링합니다. [`FrameClause`](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 인스턴스일 수도 있습니다.

      버전 2.0.40에 추가.
    - **exclude** –

      프레임 제외 절의 선택적 문자열입니다. `CURRENT ROW`, `GROUP`, `TIES`, `NO OTHERS` 중 하나일 수 있는 문자열 값이며, 윈도 프레임 명세 안에 EXCLUDE 절을 렌더링합니다. [`over.rows`](#sqlalchemy.sql.expression.over.params.rows "sqlalchemy.sql.expression.over"), [`over.range_`](#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over"), [`over.groups`](#sqlalchemy.sql.expression.over.params.groups "sqlalchemy.sql.expression.over") 중 하나도 지정해야 합니다.

      버전 2.1에 추가.

  이 함수는 [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 구성 요소 자체에서 [`FunctionElement.over()`](functions.md#sqlalchemy.sql.functions.FunctionElement.over "sqlalchemy.sql.functions.FunctionElement.over") 메서드를 통해서도 사용할 수 있습니다.

  더 보기

  [윈도 함수 사용하기](../tutorial/data_select.md#tutorial-window-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")

  [`within_group()`](#sqlalchemy.sql.expression.within_group "sqlalchemy.sql.expression.within_group")

***function* sqlalchemy.sql.expression.within_group(*element: [FunctionElement](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")[_T]*, order_by: _ColumnExpressionArgument[Any]*) → [WithinGroup](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup")[_T]**
  함수에 대해 [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 객체를 생성합니다.

  [`percentile_cont`](functions.md#sqlalchemy.sql.functions.percentile_cont "sqlalchemy.sql.functions.percentile_cont"), [`rank`](functions.md#sqlalchemy.sql.functions.rank "sqlalchemy.sql.functions.rank"), [`dense_rank`](functions.md#sqlalchemy.sql.functions.dense_rank "sqlalchemy.sql.functions.dense_rank") 등을 포함한 이른바 “순서 집합 집계” 및 “가상 집합 집계” 함수에 사용합니다. 이 기능은 일반적으로 Oracle Database, Microsoft SQL Server에서 사용됩니다.

  PostgreSQL, MySQL/MariaDB, SQLite뿐만 아니라 Oracle과 SQL Server를 포함하여 포함된 모든 백엔드에서 집계 함수의 일반화된 ORDER BY를 사용하려면, [`aggregate_order_by()`](#sqlalchemy.sql.expression.aggregate_order_by "sqlalchemy.sql.expression.aggregate_order_by")가 “WITHIN GROUP”을 요구하는 백엔드에서만 이로 컴파일되는 더 일반적인 접근 방식을 제공합니다.

  [`within_group()`](#sqlalchemy.sql.expression.within_group "sqlalchemy.sql.expression.within_group")은 보통 [`FunctionElement.within_group()`](functions.md#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 메서드를 사용하여 호출합니다. 예를 들면 다음과 같습니다:

  ```python
  stmt = select(
      func.percentile_cont(0.5).within_group(department.c.salary.desc()),
  )
  ```

  위 문은 `SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY department.salary DESC)`와 비슷한 SQL을 생성합니다.

  **매개변수:**
    - **element** – 일반적으로 [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")가 생성하는 [`FunctionElement`](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement") 구성 요소입니다.
    - ***order_by** – WITHIN GROUP 구성 요소의 ORDER BY 절로 사용될 하나 이상의 열 요소입니다.

  더 보기

  [특수 수정자 ORDER BY, WITHIN GROUP, FILTER](../tutorial/data_select.md#tutorial-functions-within-group) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  **[`aggregate_order_by()`](#sqlalchemy.sql.expression.aggregate_order_by "sqlalchemy.sql.expression.aggregate_order_by") - PostgreSQL, MySQL,**
    SQLite 집계 함수를 위한 도우미

  [`func`](#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")

  [`over()`](#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")

## 열 요소 클래스 문서

여기의 클래스는 [열 요소 기본 생성자](#sqlelement-foundational-constructors) 및 [열 요소 수정자 생성자](#sqlelement-modifier-constructors)에 나열된 생성자를 사용하여 생성됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [AggregateOrderBy](#sqlalchemy.sql.expression.AggregateOrderBy) | 집계 ORDER BY 표현식을 나타냅니다. |
| [BinaryExpression](#sqlalchemy.sql.expression.BinaryExpression) | `LEFT <operator> RIGHT`인 표현식을 나타냅니다. |
| [BindParameter](#sqlalchemy.sql.expression.BindParameter) | “바인딩된 표현식”을 나타냅니다. |
| [Case](#sqlalchemy.sql.expression.Case) | `CASE` 표현식을 나타냅니다. |
| [Cast](#sqlalchemy.sql.expression.Cast) | `CAST` 표현식을 나타냅니다. |
| [ClauseList](#sqlalchemy.sql.expression.ClauseList) | 연산자로 구분된 절의 목록을 기술합니다. |
| [ColumnClause](#sqlalchemy.sql.expression.ColumnClause) | 임의의 텍스트 문자열로 된 열 표현식을 나타냅니다. |
| [ColumnCollection](#sqlalchemy.sql.expression.ColumnCollection) | 일반적으로 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 위한, [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 인스턴스 컬렉션의 기본 클래스입니다. |
| [ColumnElement](#sqlalchemy.sql.expression.ColumnElement) | 문의 “columns” 절, WHERE 절 등에서 사용하기에 적합한 열 지향 SQL 표현식을 나타냅니다. |
| [ColumnExpressionArgument](#sqlalchemy.sql.expression.ColumnExpressionArgument) | 범용 “열 표현식” 인수입니다. |
| [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators) | [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식에 대한 불리언, 비교 및 기타 연산자를 정의합니다. |
| [DMLTargetCopy](#sqlalchemy.sql.expression.DMLTargetCopy) | INSERT 또는 UPDATE 문에서 다른 열의 VALUES 또는 SET 표현식을 참조합니다. |
| [Extract](#sqlalchemy.sql.expression.Extract) | SQL EXTRACT 절 `extract(field FROM expr)`를 나타냅니다. |
| [False_](#sqlalchemy.sql.expression.False_) | SQL 문에서 `false` 키워드 또는 이와 동등한 것을 나타냅니다. |
| [FrameClause](#sqlalchemy.sql.expression.FrameClause) | [`Over`](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over")를 사용하는 것과 같은 윈도 함수의 ‘rows’, ‘range’ 또는 ‘group’ 필드를 나타냅니다. |
| [FrameClauseType](#sqlalchemy.sql.expression.FrameClauseType) | FrameClause의 lower_type 및 upper_type에 대한 프레임 절 타입 enum입니다. |
| [FunctionFilter](#sqlalchemy.sql.expression.FunctionFilter) | 함수 FILTER 절을 나타냅니다. |
| [Label](#sqlalchemy.sql.expression.Label) | 열 레이블(AS)을 나타냅니다. |
| [Null](#sqlalchemy.sql.expression.Null) | SQL 문에서 NULL 키워드를 나타냅니다. |
| [OperatorClass](#sqlalchemy.sql.expression.OperatorClass) | 특정 타입에서 사용할 수 있어야 하는 SQLAlchemy 내장 연산자의 클래스를 기술합니다. |
| [Operators](#sqlalchemy.sql.expression.Operators) | 비교 및 논리 연산자의 기반입니다. |
| [OrderByList](#sqlalchemy.sql.expression.OrderByList) | ORDER BY 안에 중첩되도록 쉼표로 구분될 절의 목록을 기술합니다. |
| [Over](#sqlalchemy.sql.expression.Over) | OVER 절을 나타냅니다. |
| [SQLColumnExpression](#sqlalchemy.sql.expression.SQLColumnExpression) | 모든 SQL 열 요소 또는 이를 대신하는 객체를 나타내는 데 사용할 수 있는 타입입니다. |
| [TextClause](#sqlalchemy.sql.expression.TextClause) | 리터럴 SQL 텍스트 조각을 나타냅니다. |
| [True_](#sqlalchemy.sql.expression.True_) | SQL 문에서 `true` 키워드 또는 이와 동등한 것을 나타냅니다. |
| [TryCast](#sqlalchemy.sql.expression.TryCast) | TRY_CAST 표현식을 나타냅니다. |
| [TString](#sqlalchemy.sql.expression.TString) | Python 3.14 이상의 t-string을 사용하는 SQL 템플릿 문자열을 나타냅니다. |
| [Tuple](#sqlalchemy.sql.expression.Tuple) | SQL 튜플을 나타냅니다. |
| [TypeCoerce](#sqlalchemy.sql.expression.TypeCoerce) | Python 쪽 타입 강제 변환 래퍼를 나타냅니다. |
| [UnaryExpression](#sqlalchemy.sql.expression.UnaryExpression) | ‘단항’ 표현식을 정의합니다. |
| [WithinGroup](#sqlalchemy.sql.expression.WithinGroup) | WITHIN GROUP (ORDER BY) 절을 나타냅니다. |
| [WrapsColumnExpression](#sqlalchemy.sql.elements.WrapsColumnExpression) | [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")를, 이미 이름이 있는 표현식에 대해 특별한 레이블 지정 동작을 갖는 래퍼로 정의하는 믹스인입니다. |

***class* sqlalchemy.sql.expression.BinaryExpression**
  *상속 원본*: `sqlalchemy.sql.expression.OperatorExpression`

  `LEFT <operator> RIGHT`인 표현식을 나타냅니다.

  [`BinaryExpression`](#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")은 Python 이항 표현식에 두 열 표현식이 사용될 때마다 자동으로 생성됩니다.

  ```pycon+sql
  >>> from sqlalchemy.sql import column
  >>> column("a") + column("b")
  <sqlalchemy.sql.expression.BinaryExpression object at 0x101029dd0>
  >>> print(column("a") + column("b"))
  a + b
  ```

***class* sqlalchemy.sql.expression.BindParameter**
  *상속 원본*: `sqlalchemy.sql.roles.InElementRole`, `sqlalchemy.sql.expression.KeyedColumnElement`

  “바인딩된 표현식”을 나타냅니다.

  [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")는 다음과 같이 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 함수를 사용하여 명시적으로 호출합니다:

  ```python
  from sqlalchemy import bindparam

  stmt = select(users_table).where(
      users_table.c.name == bindparam("username")
  )
  ```

  [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")의 사용 방법에 관한 자세한 설명은 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")에 있습니다.

  더 보기

  [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")

  | Member Name | 설명 |
  | --- | --- |
  | [effective_value](#sqlalchemy.sql.expression.BindParameter.effective_value) | `callable` 매개변수가 설정되었는지 고려하여 이 바인딩된 매개변수의 값을 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.BindParameter.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [render_literal_execute](#sqlalchemy.sql.expression.BindParameter.render_literal_execute)() | [`BindParameter.literal_execute`](#sqlalchemy.sql.expression.BindParameter.params.literal_execute "sqlalchemy.sql.expression.BindParameter") 플래그를 활성화하는, 이 바인딩된 매개변수의 복사본을 생성합니다. |

  ***attribute* [`sqlalchemy.sql.expression.BindParameter.`](#sqlalchemy.sql.expression.BindParameter)effective_value**
    `callable` 매개변수가 설정되었는지 고려하여 이 바인딩된 매개변수의 값을 반환합니다.

    `callable` 값이 있으면 평가되어 반환되고, 없으면 `value`가 반환됩니다.

  ***attribute* [`sqlalchemy.sql.expression.BindParameter.`](#sqlalchemy.sql.expression.BindParameter)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.BindParameter.`](#sqlalchemy.sql.expression.BindParameter)render_literal_execute() → Self**
    [`BindParameter.literal_execute`](#sqlalchemy.sql.expression.BindParameter.params.literal_execute "sqlalchemy.sql.expression.BindParameter") 플래그를 활성화하는, 이 바인딩된 매개변수의 복사본을 생성합니다.

    [`BindParameter.literal_execute`](#sqlalchemy.sql.expression.BindParameter.params.literal_execute "sqlalchemy.sql.expression.BindParameter") 플래그는 컴파일된 SQL 문자열에 `[POSTCOMPILE]` 형식을 사용하여 매개변수를 렌더링하는 효과가 있습니다. 이는 SQL 실행 시점에 매개변수의 리터럴 값 렌더링으로 변환되는 특별한 형식입니다. 이렇게 하는 근거는 DBAPI에 전달되는 최종 SQL 문자열에 LIMIT 및 OFFSET 매개변수와 같은 문별 리터럴 값을 포함할 수 있는 SQL 문 문자열의 캐싱을 지원하기 위한 것입니다. 특히 방언은 사용자 정의 컴파일 방식 안에서 이 메서드를 사용할 수 있습니다.

    버전 1.4.5에 추가.

    더 보기

    [서드파티 방언의 캐싱](connections.md#engine-thirdparty-caching)

***class* sqlalchemy.sql.expression.Case**
  *상속 원본*: [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  `CASE` 표현식을 나타냅니다.

  [`Case`](#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case")는 다음과 같이 [`case()`](#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 팩토리 함수를 사용하여 생성합니다:

  ```python
  from sqlalchemy import case

  stmt = select(users_table).where(
      case(
          (users_table.c.name == "wendy", "W"),
          (users_table.c.name == "jack", "J"),
          else_="E",
      )
  )
  ```

  [`Case`](#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case") 사용에 관한 자세한 내용은 [`case()`](#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case")에 있습니다.

  더 보기

  [`case()`](#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case")

***class* sqlalchemy.sql.expression.Cast**
  *상속 원본*: `sqlalchemy.sql.expression.WrapsColumnExpression`

  `CAST` 표현식을 나타냅니다.

  [`Cast`](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")는 다음과 같이 [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 팩토리 함수를 사용하여 생성합니다:

  ```python
  from sqlalchemy import cast, Numeric

  stmt = select(cast(product_table.c.unit_price, Numeric(10, 4)))
  ```

  [`Cast`](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast") 사용에 관한 자세한 내용은 [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")에 있습니다.

  더 보기

  [데이터 캐스트와 타입 강제 변환](../tutorial/data_select.md#tutorial-casts)

  [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")

  [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")

  [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") - Python 쪽에서만 타입을 강제 변환하는 CAST의 대안입니다. 올바른 SQL과 데이터 강제 변환을 생성하는 데 흔히 이것으로 충분합니다.

***class* sqlalchemy.sql.expression.ClauseList**
  *상속 원본*: `sqlalchemy.sql.roles.InElementRole`, `sqlalchemy.sql.roles.OrderByRole`, `sqlalchemy.sql.roles.ColumnsClauseRole`, `sqlalchemy.sql.roles.DMLColumnRole`, `sqlalchemy.sql.expression.DQLDMLClauseElement`

  연산자로 구분된 절의 목록을 기술합니다.

  기본적으로 열 목록과 같이 쉼표로 구분됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [self_group](#sqlalchemy.sql.expression.ClauseList.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.ClauseList.`](#sqlalchemy.sql.expression.ClauseList)self_group(*against: OperatorType | None = None*) → Self | Grouping[Any]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.ClauseList.self_group "sqlalchemy.sql.expression.ClauseList.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.ClauseList.self_group "sqlalchemy.sql.expression.ClauseList.self_group") 메서드는 단순히 self를 반환합니다.

***class* sqlalchemy.sql.expression.ColumnClause**
  *상속 원본*: `sqlalchemy.sql.roles.DDLReferredColumnRole`, `sqlalchemy.sql.roles.LabeledColumnExprRole`, `sqlalchemy.sql.roles.StrAsPlainColumnRole`, `sqlalchemy.sql.expression.Immutable`, `sqlalchemy.sql.expression.NamedColumn`

  임의의 텍스트 문자열로 된 열 표현식을 나타냅니다.

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 클래스의 경량 대응물인 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")는 일반적으로 다음과 같이 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 함수를 사용하여 호출합니다:

  ```python
  from sqlalchemy import column

  id, name = column("id"), column("name")
  stmt = select(id, name).select_from("user")
  ```

  위 문은 다음과 같은 SQL을 생성합니다.

  ```sql
  SELECT id, name FROM user
  ```

  [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")는 스키마 전용 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 직접적인 상위 클래스입니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 클래스는 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")와 같은 기능을 모두 갖추고 있지만, 동작 요구 사항이 단순한 SQL 표현식 생성으로 제한되는 경우 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 클래스를 단독으로 사용할 수 있습니다. 이 객체는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 갖는 스키마 수준 메타데이터나 실행 시점 동작과의 연관을 전혀 갖지 않으므로, 그런 의미에서 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 “경량” 버전입니다.

  [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 사용에 관한 전체 세부 사항은 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")에 있습니다.

  더 보기

  [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")

  | Member Name | 설명 |
  | --- | --- |
  | [get_children](#sqlalchemy.sql.expression.ColumnClause.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.ColumnClause.`](#sqlalchemy.sql.expression.ColumnClause)get_children(*, *column_tables=False*, *kw*)**
    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

***class* sqlalchemy.sql.expression.ColumnCollection**
  *상속 원본*: `typing.Generic`

  일반적으로 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 위한, [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 인스턴스 컬렉션의 기본 클래스입니다.

  [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 객체는 [테이블과 열에 접근하기](metadata.md#metadata-tables-and-columns)에서 소개한 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 [`Table.c`](metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 또는 [`Table.columns`](metadata.md#sqlalchemy.schema.Table.columns "sqlalchemy.schema.Table.columns") 컬렉션으로 가장 흔히 사용됩니다.

  [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 매핑 및 시퀀스와 비슷한 동작을 모두 갖습니다. [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 보통 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 저장하며, 이는 매핑 스타일 접근과 어트리뷰트 접근 스타일을 통해 모두 접근할 수 있습니다.

  일반적인 어트리뷰트 스타일 접근을 사용하여 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 접근하려면 다른 객체 어트리뷰트처럼 이름을 지정하세요. 아래에서는 `employee_name`이라는 열에 접근합니다:

  ```python
  >>> employee_table.c.employee_name
  ```

  이름에 특수 문자나 공백이 있는 열에 접근하려면 인덱스 스타일 접근을 사용합니다. 아래에서는 `employee ' payment`라는 열에 접근하는 것을 보여 줍니다:

  ```python
  >>> employee_table.c["employee ' payment"]
  ```

  [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 객체는 Python 딕셔너리 인터페이스를 제공하므로 [`ColumnCollection.keys()`](#sqlalchemy.sql.expression.ColumnCollection.keys "sqlalchemy.sql.expression.ColumnCollection.keys"), [`ColumnCollection.values()`](#sqlalchemy.sql.expression.ColumnCollection.values "sqlalchemy.sql.expression.ColumnCollection.values"), [`ColumnCollection.items()`](#sqlalchemy.sql.expression.ColumnCollection.items "sqlalchemy.sql.expression.ColumnCollection.items")와 같은 일반적인 딕셔너리 메서드 이름을 사용할 수 있습니다. 이는 이러한 이름을 키로 갖는 데이터베이스 열에도 인덱스 접근을 사용해야 함을 의미합니다:

  ```python
  >>> employee_table.c["values"]
  ```

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 존재하는 이름은 일반적으로 [`Column.key`](metadata.md#sqlalchemy.schema.Column.params.key "sqlalchemy.schema.Column") 매개변수의 이름입니다. [`Select.set_label_style()`](selectable.md#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style") 메서드로 설정한 레이블 스타일을 사용하는 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체와 같은 일부 컨텍스트에서는, 특정 키의 열이 대신 `tablename_columnname`과 같은 특정 레이블 이름으로 표현될 수 있습니다:

  ```python
  >>> from sqlalchemy import select, column, table
  >>> from sqlalchemy import LABEL_STYLE_TABLENAME_PLUS_COL
  >>> t = table("t", column("c"))
  >>> stmt = select(t).set_label_style(LABEL_STYLE_TABLENAME_PLUS_COL)
  >>> subq = stmt.subquery()
  >>> subq.c.t_c
  <sqlalchemy.sql.elements.ColumnClause at 0x7f59dcf04fa0; t_c>
  ```

  [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 열을 순서대로 인덱싱하며 정수 위치로도 접근할 수 있게 합니다:

  ```python
  >>> cc[0]
  Column('x', Integer(), table=None)
  >>> cc[1]
  Column('y', Integer(), table=None)
  ```

  버전 1.4에 추가: [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 컬렉션에 대한 정수 기반 인덱스 접근을 허용합니다.

  컬렉션을 순회하면 열 표현식을 순서대로 산출합니다:

  ```python
  >>> list(cc)
  [Column('x', Integer(), table=None),
   Column('y', Integer(), table=None)]
  ```

  [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 기본 클래스는 읽기 전용입니다. 변경 연산을 위해 `WriteableColumnCollection` 서브클래스가 `WriteableColumnCollection.add()`와 같은 메서드를 제공합니다. 중복을 허용하지 않는 SQLAlchemy의 이전 동작을 유지하는 특별한 서브클래스 `DedupeColumnCollection`도 존재합니다. 이 컬렉션은 이러한 중복 제거가 유용한 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")와 같은 스키마 수준 객체에 사용됩니다. 스키마 구성 요소에는 열의 제거와 교체가 필요한 사용 사례가 더 많으므로 `DedupeColumnCollection` 클래스에는 추가적인 변경 메서드도 있습니다.

  버전 1.4에서 변경: 이제 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 중복된 열 키뿐만 아니라 여러 위치에 있는 같은 열도 저장합니다. 중복 제거와 추가적인 교체/제거 연산이 필요한 경우 이전 동작을 유지하기 위해 `DedupeColumnCollection` 클래스가 추가되었습니다.

  버전 2.1에서 변경: 이제 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 읽기 전용 기본 클래스입니다. 변경 연산은 `WriteableColumnCollection` 및 `DedupeColumnCollection` 서브클래스를 통해 사용할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [compare](#sqlalchemy.sql.expression.ColumnCollection.compare)() | 키의 이름을 기반으로 이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")을 다른 것과 비교합니다 |
  | [contains_column](#sqlalchemy.sql.expression.ColumnCollection.contains_column)() | 이 컬렉션에 열 객체가 존재하는지 확인합니다 |
  | [corresponding_column](#sqlalchemy.sql.expression.ColumnCollection.corresponding_column)() | [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 공통 조상 열을 통해 원래 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는, 이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")에서 내보낸 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [get](#sqlalchemy.sql.expression.ColumnCollection.get)() | 이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")에서 문자열 키 이름을 기반으로 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 가져옵니다. |
  | [items](#sqlalchemy.sql.expression.ColumnCollection.items)() | 이 컬렉션의 모든 열에 대해, 각각 문자열 키 이름과 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체로 구성되는 (key, column) 튜플의 시퀀스를 반환합니다. |
  | [keys](#sqlalchemy.sql.expression.ColumnCollection.keys)() | 이 컬렉션의 모든 열에 대한 문자열 키 이름의 시퀀스를 반환합니다. |
  | [values](#sqlalchemy.sql.expression.ColumnCollection.values)() | 이 컬렉션의 모든 열에 대한 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 시퀀스를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)compare(*other: [ColumnCollection](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.base.ColumnCollection")[_COLKEY, _COL_co]*) → bool**
    키의 이름을 기반으로 이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")을 다른 것과 비교합니다

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)contains_column(*col: [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]*) → bool**
    이 컬렉션에 열 객체가 존재하는지 확인합니다

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)corresponding_column(*column: _COL*, *require_embedded: bool = False*) → _COL | _COL_co | None**
    [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 공통 조상 열을 통해 원래 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는, 이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")에서 내보낸 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.corresponding_column()`](selectable.md#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") - [`Selectable.exported_columns`](selectable.md#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")가 반환하는 컬렉션에 대해 이 메서드를 호출합니다.

    버전 1.4에서 변경: `corresponding_column`의 구현이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 자체로 이동되었습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)get(*key: str*, *default: _COL | None = None*) → _COL | _COL_co | None**
    이 [`ColumnCollection`](#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")에서 문자열 키 이름을 기반으로 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 가져옵니다.

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)items() → List[Tuple[_COLKEY, _COL_co]]**
    이 컬렉션의 모든 열에 대해, 각각 문자열 키 이름과 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체로 구성되는 (key, column) 튜플의 시퀀스를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)keys() → List[_COLKEY]**
    이 컬렉션의 모든 열에 대한 문자열 키 이름의 시퀀스를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnCollection.`](#sqlalchemy.sql.expression.ColumnCollection)values() → List[_COL_co]**
    이 컬렉션의 모든 열에 대한 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 시퀀스를 반환합니다.

***class* sqlalchemy.sql.expression.ColumnElement**
  *상속 원본*: `sqlalchemy.sql.roles.ColumnArgumentOrKeyRole`, `sqlalchemy.sql.roles.StatementOptionRole`, `sqlalchemy.sql.roles.WhereHavingRole`, `sqlalchemy.sql.roles.BinaryElementRole`, `sqlalchemy.sql.roles.OrderByRole`, `sqlalchemy.sql.roles.ColumnsClauseRole`, `sqlalchemy.sql.roles.LimitOffsetRole`, `sqlalchemy.sql.roles.DMLColumnRole`, `sqlalchemy.sql.roles.DDLConstraintColumnRole`, `sqlalchemy.sql.roles.DDLExpressionRole`, [`sqlalchemy.sql.expression.SQLColumnExpression`](#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression"), `sqlalchemy.sql.expression.DQLDMLClauseElement`

  문의 “columns” 절, WHERE 절 등에서 사용하기에 적합한 열 지향 SQL 표현식을 나타냅니다.

  가장 친숙한 종류의 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이지만, [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")는 표현식 자체, SQL 함수, 바인딩된 매개변수, 리터럴 표현식, `NULL`과 같은 키워드 등을 포함하여 SQL 표현식에 존재할 수 있는 모든 단위의 기반 역할을 합니다. [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")는 이러한 모든 요소의 궁극적인 기본 클래스입니다.

  매우 다양한 SQLAlchemy Core 함수가 SQL 표현식 수준에서 동작하며, [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 인스턴스를 인수로 받도록 만들어졌습니다. 이러한 함수의 문서에는 일반적으로 “SQL 표현식”을 인수로 받는다고 나와 있습니다. SQLAlchemy의 관점에서 이는 보통 이미 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체 형태이거나, 그러한 객체로 **강제 변환**될 수 있는 값인 입력을 가리킵니다. SQL 표현식과 관련하여 전부는 아니지만 대부분의 SQLAlchemy Core 함수가 따르는 강제 변환 규칙은 다음과 같습니다.

  > - 문자열, 정수 또는 부동 소수점 값, 불리언, datetime, `Decimal` 객체, 또는 거의 모든 다른 Python 객체와 같은 리터럴 Python 값은 “리터럴 바인딩된 값”으로 강제 변환됩니다. 이는 일반적으로 주어진 값이 구성 요소에 포함된 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")이 생성됨을 의미합니다. 결과로 얻은 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체는 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 인스턴스입니다. Python 값은 SQLAlchemy의 타입별 변환기(예: 연관된 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체가 제공하는 변환기)가 값에 적용된 후, 최종적으로 실행 시점에 `execute()` 또는 `executemany()` 메서드의 매개변수화된 인수로 DBAPI에 전송됩니다.
  > - `__clause_element__()`라는 접근자를 제공하는 모든 특별한 객체 값이며, 일반적으로 ORM 수준의 구성 요소입니다. Core 표현식 시스템은 인수를 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement"), 때로는 [`SelectBase`](selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 표현식으로 강제 변환하려는 함수에 달리 알려지지 않은 타입의 객체가 전달될 때 이 메서드를 찾습니다. 이는 ORM 안에서 매핑된 클래스와 매핑된 어트리뷰트 같은 ORM 전용 객체를 Core 표현식 객체로 변환하는 데 사용됩니다.
  > - Python `None` 값은 일반적으로 `NULL`로 해석되며, SQLAlchemy Core에서는 [`null()`](#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null")의 인스턴스를 생성합니다.

  [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")는 Python 표현식을 사용하여 새로운 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 생성하는 능력을 제공합니다. 이는 `==`, `!=`, `<`와 같은 Python 연산자가 SQL 연산을 흉내 내도록 오버로드되어 있으며, 더 기본적인 다른 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체로 구성된 추가 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 인스턴스를 생성할 수 있게 한다는 의미입니다. 예를 들어 두 [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체를 더하기 연산자 `+`로 더하여 [`BinaryExpression`](#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")을 생성할 수 있습니다. [`ColumnClause`](#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")와 [`BinaryExpression`](#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")은 모두 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 서브클래스입니다.

  ```pycon+sql
  >>> from sqlalchemy.sql import column
  >>> column("a") + column("b")
  <sqlalchemy.sql.expression.BinaryExpression object at 0x101029dd0>
  >>> print(column("a") + column("b"))
  a + b
  ```

  더 보기

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")

  [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")

  | Member Name | 설명 |
  | --- | --- |
  | [__eq__](#sqlalchemy.sql.expression.ColumnElement.__eq__)() | `==` 연산자를 구현합니다. |
  | [__le__](#sqlalchemy.sql.expression.ColumnElement.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.sql.expression.ColumnElement.__lt__)() | `<` 연산자를 구현합니다. |
  | [__ne__](#sqlalchemy.sql.expression.ColumnElement.__ne__)() | `!=` 연산자를 구현합니다. |
  | [all_](#sqlalchemy.sql.expression.ColumnElement.all_)() | 부모 객체에 대한 [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [allows_lambda](#sqlalchemy.sql.expression.ColumnElement.allows_lambda) |  |
  | [anon_key_label](#sqlalchemy.sql.expression.ColumnElement.anon_key_label) |  |
  | [anon_label](#sqlalchemy.sql.expression.ColumnElement.anon_label) |  |
  | [any_](#sqlalchemy.sql.expression.ColumnElement.any_)() | 부모 객체에 대한 [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [asc](#sqlalchemy.sql.expression.ColumnElement.asc)() | 부모 객체에 대한 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [base_columns](#sqlalchemy.sql.expression.ColumnElement.base_columns) |  |
  | [between](#sqlalchemy.sql.expression.ColumnElement.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.sql.expression.ColumnElement.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.sql.expression.ColumnElement.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.sql.expression.ColumnElement.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.sql.expression.ColumnElement.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.sql.expression.ColumnElement.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.sql.expression.ColumnElement.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.sql.expression.ColumnElement.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [cast](#sqlalchemy.sql.expression.ColumnElement.cast)() | 타입 캐스트, 즉 `CAST(<expression> AS <type>)`를 만듭니다. |
  | [collate](#sqlalchemy.sql.expression.ColumnElement.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [comparator](#sqlalchemy.sql.expression.ColumnElement.comparator) |  |
  | [compare](#sqlalchemy.sql.expression.ColumnElement.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.sql.expression.ColumnElement.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [concat](#sqlalchemy.sql.expression.ColumnElement.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.sql.expression.ColumnElement.contains)() | ‘contains’ 연산자를 구현합니다. |
  | [desc](#sqlalchemy.sql.expression.ColumnElement.desc)() | 부모 객체에 대한 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [description](#sqlalchemy.sql.expression.ColumnElement.description) |  |
  | [distinct](#sqlalchemy.sql.expression.ColumnElement.distinct)() | 부모 객체에 대한 [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.sql.expression.ColumnElement.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [entity_namespace](#sqlalchemy.sql.expression.ColumnElement.entity_namespace) |  |
  | [expression](#sqlalchemy.sql.expression.ColumnElement.expression) | 열 표현식을 반환합니다. |
  | [foreign_keys](#sqlalchemy.sql.expression.ColumnElement.foreign_keys) |  |
  | [get_children](#sqlalchemy.sql.expression.ColumnElement.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [icontains](#sqlalchemy.sql.expression.ColumnElement.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.sql.expression.ColumnElement.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.sql.expression.ColumnElement.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.sql.expression.ColumnElement.in_)() | `in` 연산자를 구현합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.ColumnElement.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [is_](#sqlalchemy.sql.expression.ColumnElement.is_)() | `IS` 연산자를 구현합니다. |
  | [is_clause_element](#sqlalchemy.sql.expression.ColumnElement.is_clause_element) |  |
  | [is_distinct_from](#sqlalchemy.sql.expression.ColumnElement.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_dml](#sqlalchemy.sql.expression.ColumnElement.is_dml) |  |
  | [is_not](#sqlalchemy.sql.expression.ColumnElement.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.sql.expression.ColumnElement.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [is_selectable](#sqlalchemy.sql.expression.ColumnElement.is_selectable) |  |
  | [isnot](#sqlalchemy.sql.expression.ColumnElement.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.sql.expression.ColumnElement.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.sql.expression.ColumnElement.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [key](#sqlalchemy.sql.expression.ColumnElement.key) | 일부 상황에서 Python 네임스페이스의 이 객체를 가리키는 ‘키’입니다. |
  | [label](#sqlalchemy.sql.expression.ColumnElement.label)() | 열 레이블, 즉 `<columnname> AS <name>`을 만듭니다. |
  | [like](#sqlalchemy.sql.expression.ColumnElement.like)() | `like` 연산자를 구현합니다. |
  | [match](#sqlalchemy.sql.expression.ColumnElement.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [negation_clause](#sqlalchemy.sql.expression.ColumnElement.negation_clause) |  |
  | [not_ilike](#sqlalchemy.sql.expression.ColumnElement.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.sql.expression.ColumnElement.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.sql.expression.ColumnElement.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.sql.expression.ColumnElement.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.sql.expression.ColumnElement.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.sql.expression.ColumnElement.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.sql.expression.ColumnElement.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.sql.expression.ColumnElement.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.sql.expression.ColumnElement.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.sql.expression.ColumnElement.nullslast)() | 부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [op](#sqlalchemy.sql.expression.ColumnElement.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.sql.expression.ColumnElement.operate)() | 인수에 대해 연산합니다. |
  | [params](#sqlalchemy.sql.expression.ColumnElement.params)() | [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [primary_key](#sqlalchemy.sql.expression.ColumnElement.primary_key) |  |
  | [proxy_set](#sqlalchemy.sql.expression.ColumnElement.proxy_set) | 우리가 프록시하는 모든 열의 집합 |
  | [regexp_match](#sqlalchemy.sql.expression.ColumnElement.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.sql.expression.ColumnElement.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [reverse_operate](#sqlalchemy.sql.expression.ColumnElement.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [self_group](#sqlalchemy.sql.expression.ColumnElement.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [shares_lineage](#sqlalchemy.sql.expression.ColumnElement.shares_lineage)() | 주어진 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 이 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")와 공통 조상을 가지면 True를 반환합니다. |
  | [startswith](#sqlalchemy.sql.expression.ColumnElement.startswith)() | `startswith` 연산자를 구현합니다. |
  | [stringify_dialect](#sqlalchemy.sql.expression.ColumnElement.stringify_dialect) |  |
  | [supports_execution](#sqlalchemy.sql.expression.ColumnElement.supports_execution) |  |
  | [timetuple](#sqlalchemy.sql.expression.ColumnElement.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |
  | [type](#sqlalchemy.sql.expression.ColumnElement.type) |  |
  | [unique_params](#sqlalchemy.sql.expression.ColumnElement.unique_params)() | [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [uses_inspection](#sqlalchemy.sql.expression.ColumnElement.uses_inspection) |  |

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)__eq__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__eq__` 메서드

    `==` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a = b`를 만듭니다. 대상이 `None`이면 `a IS NULL`을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)__le__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__le__` 메서드

    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)__lt__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__lt__` 메서드

    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)__ne__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__ne__` 메서드

    `!=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a != b`를 만듭니다. 대상이 `None`이면 `a IS NOT NULL`을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)all_() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.all_()`](#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드

    부모 객체에 대한 [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)allows_lambda *= True***

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)anon_key_label**
    버전 1.4부터 폐지됨: [`ColumnElement.anon_key_label`](#sqlalchemy.sql.expression.ColumnElement.anon_key_label "sqlalchemy.sql.expression.ColumnElement.anon_key_label") 어트리뷰트는 이제 비공개이며, 공개 접근자는 사용 중단되었습니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)anon_label**
    버전 1.4부터 폐지됨: [`ColumnElement.anon_label`](#sqlalchemy.sql.expression.ColumnElement.anon_label "sqlalchemy.sql.expression.ColumnElement.anon_label") 어트리뷰트는 이제 비공개이며, 공개 접근자는 사용 중단되었습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)any_() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.any_()`](#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드

    부모 객체에 대한 [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)base_columns**

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.between()`](#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between") 메서드

    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bitwise_and(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_and()`](#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and") 메서드

    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bitwise_lshift(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_lshift()`](#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") 메서드

    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bitwise_not() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_not()`](#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not") 메서드

    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bitwise_or(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_or()`](#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or") 메서드

    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bitwise_rshift(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_rshift()`](#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift") 메서드

    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bitwise_xor(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_xor()`](#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor") 메서드

    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)cast(*type_: _CovariantTypeEngineArgument[_OPT]*) → [Cast](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")[_OPT]**
    타입 캐스트, 즉 `CAST(<expression> AS <type>)`를 만듭니다.

    이는 [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수의 단축 방법입니다.

    더 보기

    [데이터 캐스트와 타입 강제 변환](../tutorial/data_select.md#tutorial-casts)

    [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")

    [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.collate()`](#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 메서드

    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)comparator**

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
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

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)concat(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.concat()`](#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat") 메서드

    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)contains(*other: Any*, *kw: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드

    ‘contains’ 연산자를 구현합니다.

    문자열 값의 중간 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.contains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.contains.escape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.escape "sqlalchemy.sql.expression.ColumnOperators.contains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.contains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)description**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 `ClauseElement.description` 어트리뷰트

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)distinct() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.distinct()`](#sqlalchemy.sql.expression.ColumnOperators.distinct "sqlalchemy.sql.expression.ColumnOperators.distinct") 메서드

    부모 객체에 대한 [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 메서드

    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)entity_namespace**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 `ClauseElement.entity_namespace` 어트리뷰트

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)expression**
    열 표현식을 반환합니다.

    인스펙션 인터페이스의 일부입니다. self를 반환합니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)foreign_keys*: AbstractSet[[ForeignKey](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")]* *= frozenset({})***

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.icontains()`](#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains") 메서드

    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.iendswith()`](#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith") 메서드

    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") 메서드

    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)in_(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드

    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 메서드

    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_clause_element *= True***

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_distinct_from(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_distinct_from()`](#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from") 메서드

    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_dml *= False***

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_not(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not()`](#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_not_distinct_from(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not_distinct_from()`](#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)is_selectable *= False***

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)isnot(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot()`](#sqlalchemy.sql.expression.ColumnOperators.isnot "sqlalchemy.sql.expression.ColumnOperators.isnot") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)isnot_distinct_from(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot_distinct_from()`](#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.istartswith()`](#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith") 메서드

    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)key*: str | None* *= None***
    일부 상황에서 Python 네임스페이스의 이 객체를 가리키는 ‘키’입니다.

    이는 보통 선택 가능 객체의 `.c` 컬렉션에 있는 열의 “키”를 가리킵니다. 예를 들어 `sometable.c["somekey"]`는 `.key`가 “somekey”인 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)label(*name: str | None*) → [Label](#sqlalchemy.sql.expression.Label "sqlalchemy.sql.elements.Label")[_T]**
    열 레이블, 즉 `<columnname> AS <name>`을 만듭니다.

    이는 [`label()`](#sqlalchemy.sql.expression.label "sqlalchemy.sql.expression.label") 함수의 단축 방법입니다.

    ‘name’이 `None`이면 익명 레이블 이름이 생성됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 메서드

    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.match()`](#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 메서드

    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)negation_clause*: [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]***

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_ilike()`](#sqlalchemy.sql.expression.ColumnOperators.not_ilike "sqlalchemy.sql.expression.ColumnOperators.not_ilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)not_in(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_in()`](#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_like()`](#sqlalchemy.sql.expression.ColumnOperators.not_like "sqlalchemy.sql.expression.ColumnOperators.not_like") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notilike()`](#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)notin_(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notin_()`](#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notlike()`](#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../orm/join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]**
    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)params(*_ClauseElement__optionaldict: Mapping[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 메서드

    [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소가 주어진 딕셔너리에서 가져온 값으로 교체된 이 ClauseElement의 사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo':None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo':7}
    ```

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)primary_key*: bool* *= False***

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)proxy_set*: util.generic_fn_descriptor[FrozenSet[Any]]***
    우리가 프록시하는 모든 열의 집합

    2.0부터 이는 명시적으로 어노테이션이 제거된 열입니다. 이전에도 사실상 어노테이션이 제거된 열이었지만 강제되지는 않았습니다. 어노테이션이 있는 열은 해싱 동작의 성능이 매우 좋지 않으므로 기본적으로 가능하면 집합에 들어가지 않아야 합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_match()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 메서드

    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_replace()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace") 메서드

    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]**
    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.sql.expression.ColumnElement.operate "sqlalchemy.sql.expression.ColumnElement.operate")와 같습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)self_group(*against: OperatorType | None = None*) → [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.ColumnElement.self_group "sqlalchemy.sql.expression.ColumnElement.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.ColumnElement.self_group "sqlalchemy.sql.expression.ColumnElement.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)shares_lineage(*othercolumn: [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]*) → bool**
    주어진 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 이 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")와 공통 조상을 가지면 True를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 메서드

    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)stringify_dialect *= 'default'***

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)supports_execution *= False***

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)timetuple*: Literal[None]* *= None***
    *상속 원본*: [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.timetuple`](#sqlalchemy.sql.expression.ColumnOperators.timetuple "sqlalchemy.sql.expression.ColumnOperators.timetuple") 어트리뷰트

    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)type*: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[_T]***

  ***method* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)unique_params(*_ClauseElement__optionaldict: Dict[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.unique_params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드

    [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

  ***attribute* [`sqlalchemy.sql.expression.ColumnElement.`](#sqlalchemy.sql.expression.ColumnElement)uses_inspection *= True***

**sqlalchemy.sql.expression.ColumnExpressionArgument**
  범용 “열 표현식” 인수입니다.

  버전 2.0.13에 추가.

  이 타입은 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")와 `__clause_element__()` 메서드를 갖는 ORM 매핑된 어트리뷰트를 포함하여, 일반적으로 단일 SQL 열 표현식을 나타내는 “열” 종류의 표현식에 사용됩니다.

***class* sqlalchemy.sql.expression.AggregateOrderBy**
  *상속 원본*: `sqlalchemy.sql.expression.WrapsColumnExpression`

  집계 ORDER BY 표현식을 나타냅니다.

  이는 `array_agg()`, `json_arrayagg()`, `string_agg()` 등과 같은 집계 함수에 대한 특별한 연산자로, 백엔드와 호환되는 구문을 사용하여 ORDER BY 표현식을 제공합니다.

  [`AggregateOrderBy`](#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy")는 [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구성 요소의 일반화된 버전이며, 후자는 항상 “WITHIN GROUP (ORDER BY …)” 표현식을 제공합니다. [`AggregateOrderBy`](#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy")도 다른 스타일의 집계 함수 정렬이 없는 Oracle 및 SQL Server와 같은 백엔드에서는 “WITHIN GROUP (ORDER BY …)”로 컴파일됩니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [filter](#sqlalchemy.sql.expression.AggregateOrderBy.filter)() | 이 함수에 대해 FILTER 절을 생성합니다. |
  | [over](#sqlalchemy.sql.expression.AggregateOrderBy.over)() | 이 [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구성 요소에 대해 OVER 절을 생성합니다. |

  ***method* [`sqlalchemy.sql.expression.AggregateOrderBy.`](#sqlalchemy.sql.expression.AggregateOrderBy)filter(criterion: _ColumnExpressionArgument[bool]*) → Self | [FunctionFilter](#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter")[_T]**
    이 함수에 대해 FILTER 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.AggregateOrderBy.`](#sqlalchemy.sql.expression.AggregateOrderBy)over(*, *partition_by: _ByArgument | None = None*, *order_by: _ByArgument | None = None*, *rows: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *range_: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *groups: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *exclude: str | None = None*) → [Over](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over")[_T]**
    이 [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구성 요소에 대해 OVER 절을 생성합니다.

    이 함수의 시그니처는 [`FunctionElement.over()`](functions.md#sqlalchemy.sql.functions.FunctionElement.over "sqlalchemy.sql.functions.FunctionElement.over")와 같습니다.

***class* sqlalchemy.sql.expression.ColumnOperators**
  *상속 원본*: `sqlalchemy.sql.expression.OrderingOperators`

  [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식에 대한 불리언, 비교 및 기타 연산자를 정의합니다.

  기본적으로 모든 메서드는 Python 내장 `operator` 모듈의 적절한 연산자 함수나 `sqlalchemy.expression.operators`의 SQLAlchemy 전용 연산자 함수를 전달하면서 [`operate()`](#sqlalchemy.sql.expression.ColumnOperators.operate "sqlalchemy.sql.expression.ColumnOperators.operate") 또는 [`reverse_operate()`](#sqlalchemy.sql.expression.ColumnOperators.reverse_operate "sqlalchemy.sql.expression.ColumnOperators.reverse_operate")를 호출합니다. 예를 들어 `__eq__` 함수는 다음과 같습니다:

  ```python
  def __eq__(self, other):
      return self.operate(operators.eq, other)
  ```

  여기서 `operators.eq`는 본질적으로 다음과 같습니다:

  ```python
  def eq(a, b):
      return a == b
  ```

  핵심 열 표현식 단위인 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")는 추가 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구성 요소를 반환하도록 [`Operators.operate()`](#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate") 등을 재정의하므로, 위의 `==` 연산은 절 구성 요소로 대체됩니다.

  더 보기

  [연산자 재정의하기와 새로 만들기](custom_types.md#types-operators)

  [`TypeEngine.comparator_factory`](type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")

  [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")

  [`PropComparator`](../orm/internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

  | Member Name | 설명 |
  | --- | --- |
  | [__add__](#sqlalchemy.sql.expression.ColumnOperators.__add__)() | `+` 연산자를 구현합니다. |
  | [__and__](#sqlalchemy.sql.expression.ColumnOperators.__and__)() | `&` 연산자를 구현합니다. |
  | [__eq__](#sqlalchemy.sql.expression.ColumnOperators.__eq__)() | `==` 연산자를 구현합니다. |
  | [__floordiv__](#sqlalchemy.sql.expression.ColumnOperators.__floordiv__)() | `//` 연산자를 구현합니다. |
  | [__ge__](#sqlalchemy.sql.expression.ColumnOperators.__ge__)() | `>=` 연산자를 구현합니다. |
  | [__getitem__](#sqlalchemy.sql.expression.ColumnOperators.__getitem__)() | [] 연산자를 구현합니다. |
  | [__gt__](#sqlalchemy.sql.expression.ColumnOperators.__gt__)() | `>` 연산자를 구현합니다. |
  | [__hash__](#sqlalchemy.sql.expression.ColumnOperators.__hash__)() | hash(self)를 반환합니다. |
  | [__invert__](#sqlalchemy.sql.expression.ColumnOperators.__invert__)() | `~` 연산자를 구현합니다. |
  | [__le__](#sqlalchemy.sql.expression.ColumnOperators.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lshift__](#sqlalchemy.sql.expression.ColumnOperators.__lshift__)() | `<<` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.sql.expression.ColumnOperators.__lt__)() | `<` 연산자를 구현합니다. |
  | [__matmul__](#sqlalchemy.sql.expression.ColumnOperators.__matmul__)() | `@` 연산자를 구현합니다. |
  | [__mod__](#sqlalchemy.sql.expression.ColumnOperators.__mod__)() | `%` 연산자를 구현합니다. |
  | [__mul__](#sqlalchemy.sql.expression.ColumnOperators.__mul__)() | `*` 연산자를 구현합니다. |
  | [__ne__](#sqlalchemy.sql.expression.ColumnOperators.__ne__)() | `!=` 연산자를 구현합니다. |
  | [__neg__](#sqlalchemy.sql.expression.ColumnOperators.__neg__)() | `-` 연산자를 구현합니다. |
  | [__or__](#sqlalchemy.sql.expression.ColumnOperators.__or__)() | `|` 연산자를 구현합니다. |
  | [__pow__](#sqlalchemy.sql.expression.ColumnOperators.__pow__)() | `**` 연산자를 구현합니다. |
  | [__radd__](#sqlalchemy.sql.expression.ColumnOperators.__radd__)() | `+` 연산자를 역방향으로 구현합니다. |
  | [__rfloordiv__](#sqlalchemy.sql.expression.ColumnOperators.__rfloordiv__)() | `//` 연산자를 역방향으로 구현합니다. |
  | [__rlshift__](#sqlalchemy.sql.expression.ColumnOperators.__rlshift__)() | `<<` 연산자를 역방향으로 구현합니다. |
  | [__rmatmul__](#sqlalchemy.sql.expression.ColumnOperators.__rmatmul__)() | `@` 연산자를 역방향으로 구현합니다. |
  | [__rmod__](#sqlalchemy.sql.expression.ColumnOperators.__rmod__)() | `%` 연산자를 역방향으로 구현합니다. |
  | [__rmul__](#sqlalchemy.sql.expression.ColumnOperators.__rmul__)() | `*` 연산자를 역방향으로 구현합니다. |
  | [__rpow__](#sqlalchemy.sql.expression.ColumnOperators.__rpow__)() | `**` 연산자를 역방향으로 구현합니다. |
  | [__rrshift__](#sqlalchemy.sql.expression.ColumnOperators.__rrshift__)() | `>>` 연산자를 역방향으로 구현합니다. |
  | [__rshift__](#sqlalchemy.sql.expression.ColumnOperators.__rshift__)() | `>>` 연산자를 구현합니다. |
  | [__rsub__](#sqlalchemy.sql.expression.ColumnOperators.__rsub__)() | `-` 연산자를 역방향으로 구현합니다. |
  | [__rtruediv__](#sqlalchemy.sql.expression.ColumnOperators.__rtruediv__)() | `/` 연산자를 역방향으로 구현합니다. |
  | [__sa_operate__](#sqlalchemy.sql.expression.ColumnOperators.__sa_operate__)() | 인수에 대해 연산합니다. |
  | [__sub__](#sqlalchemy.sql.expression.ColumnOperators.__sub__)() | `-` 연산자를 구현합니다. |
  | [__truediv__](#sqlalchemy.sql.expression.ColumnOperators.__truediv__)() | `/` 연산자를 구현합니다. |
  | [all_](#sqlalchemy.sql.expression.ColumnOperators.all_)() | 부모 객체에 대한 [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [any_](#sqlalchemy.sql.expression.ColumnOperators.any_)() | 부모 객체에 대한 [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [asc](#sqlalchemy.sql.expression.ColumnOperators.asc)() | 부모 객체에 대한 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [between](#sqlalchemy.sql.expression.ColumnOperators.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.sql.expression.ColumnOperators.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.sql.expression.ColumnOperators.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.sql.expression.ColumnOperators.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.sql.expression.ColumnOperators.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [collate](#sqlalchemy.sql.expression.ColumnOperators.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [concat](#sqlalchemy.sql.expression.ColumnOperators.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.sql.expression.ColumnOperators.contains)() | ‘contains’ 연산자를 구현합니다. |
  | [desc](#sqlalchemy.sql.expression.ColumnOperators.desc)() | 부모 객체에 대한 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [distinct](#sqlalchemy.sql.expression.ColumnOperators.distinct)() | 부모 객체에 대한 [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.sql.expression.ColumnOperators.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [icontains](#sqlalchemy.sql.expression.ColumnOperators.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.sql.expression.ColumnOperators.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.sql.expression.ColumnOperators.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.sql.expression.ColumnOperators.in_)() | `in` 연산자를 구현합니다. |
  | [is_](#sqlalchemy.sql.expression.ColumnOperators.is_)() | `IS` 연산자를 구현합니다. |
  | [is_distinct_from](#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_not](#sqlalchemy.sql.expression.ColumnOperators.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [isnot](#sqlalchemy.sql.expression.ColumnOperators.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.sql.expression.ColumnOperators.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [like](#sqlalchemy.sql.expression.ColumnOperators.like)() | `like` 연산자를 구현합니다. |
  | [match](#sqlalchemy.sql.expression.ColumnOperators.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [not_ilike](#sqlalchemy.sql.expression.ColumnOperators.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.sql.expression.ColumnOperators.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.sql.expression.ColumnOperators.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.sql.expression.ColumnOperators.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.sql.expression.ColumnOperators.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.sql.expression.ColumnOperators.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.sql.expression.ColumnOperators.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.sql.expression.ColumnOperators.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.sql.expression.ColumnOperators.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.sql.expression.ColumnOperators.nullslast)() | 부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [op](#sqlalchemy.sql.expression.ColumnOperators.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.sql.expression.ColumnOperators.operate)() | 인수에 대해 연산합니다. |
  | [regexp_match](#sqlalchemy.sql.expression.ColumnOperators.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.sql.expression.ColumnOperators.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [reverse_operate](#sqlalchemy.sql.expression.ColumnOperators.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [startswith](#sqlalchemy.sql.expression.ColumnOperators.startswith)() | `startswith` 연산자를 구현합니다. |
  | [timetuple](#sqlalchemy.sql.expression.ColumnOperators.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__add__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `+` 연산자를 구현합니다.

    열 컨텍스트에서 부모 객체의 친화성이 문자열이 아니면 `a + b` 절을 생성합니다. 부모 객체에 문자열 친화성이 있으면 연결 연산자 `a || b`를 생성합니다. [`ColumnOperators.concat()`](#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat")을 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__and__(*other: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 `sqlalchemy.sql.expression.Operators.__and__` 메서드

    `&` 연산자를 구현합니다.

    SQL 표현식과 함께 사용하면 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")와 동등한 AND 연산이 됩니다. 즉 다음은:

    ```python
    a & b
    ```

    다음과 동등합니다:

    ```python
    from sqlalchemy import and_

    and_(a, b)
    ```

    `&`를 사용할 때는 연산자 우선순위에 주의해야 합니다. `&` 연산자는 우선순위가 가장 높습니다. 피연산자가 추가 하위 표현식을 포함하면 괄호로 묶어야 합니다:

    ```python
    (a == 2) & (b == 4)
    ```

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__eq__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `==` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a = b`를 만듭니다. 대상이 `None`이면 `a IS NULL`을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__floordiv__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `//` 연산자를 구현합니다.

    열 컨텍스트에서 `a / b` 절을 생성합니다. 이는 “truediv”와 같지만 결과 타입을 정수로 간주합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__ge__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `>=` 연산자를 구현합니다.

    열 컨텍스트에서 `a >= b` 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__getitem__(*index: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    [] 연산자를 구현합니다.

    이는 PostgreSQL ARRAY 및 HSTORE와 같은 일부 데이터베이스 전용 타입에서 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__gt__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `>` 연산자를 구현합니다.

    열 컨텍스트에서 `a > b` 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__hash__()**
    hash(self)를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__invert__() → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 `sqlalchemy.sql.expression.Operators.__invert__` 메서드

    `~` 연산자를 구현합니다.

    SQL 표현식과 함께 사용하면 [`not_()`](#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")과 동등한 NOT 연산이 됩니다. 즉 다음은:

    ```python
    ~a
    ```

    다음과 동등합니다:

    ```python
    from sqlalchemy import not_

    not_(a)
    ```

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__le__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__lshift__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `<<` 연산자를 구현합니다.

    SQLAlchemy Core에서는 사용하지 않으며, <<를 확장 지점으로 사용하려는 사용자 정의 연산자 시스템을 위해 제공됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__lt__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__matmul__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `@` 연산자를 구현합니다.

    SQLAlchemy Core에서는 사용하지 않으며, @를 확장 지점으로 사용하려는 사용자 정의 연산자 시스템을 위해 제공됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__mod__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `%` 연산자를 구현합니다.

    열 컨텍스트에서 `a % b` 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__mul__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `*` 연산자를 구현합니다.

    열 컨텍스트에서 `a * b` 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__ne__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `!=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a != b`를 만듭니다. 대상이 `None`이면 `a IS NOT NULL`을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__neg__() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `-` 연산자를 구현합니다.

    열 컨텍스트에서 `-a` 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__or__(*other: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 `sqlalchemy.sql.expression.Operators.__or__` 메서드

    `|` 연산자를 구현합니다.

    SQL 표현식과 함께 사용하면 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")와 동등한 OR 연산이 됩니다. 즉 다음은:

    ```python
    a | b
    ```

    다음과 동등합니다:

    ```python
    from sqlalchemy import or_

    or_(a, b)
    ```

    `|`를 사용할 때는 연산자 우선순위에 주의해야 합니다. `|` 연산자는 우선순위가 가장 높습니다. 피연산자가 추가 하위 표현식을 포함하면 괄호로 묶어야 합니다:

    ```python
    (a == 2) | (b == 4)
    ```

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__pow__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `**` 연산자를 구현합니다.

    열 컨텍스트에서 `pow(a, b)` 절 또는 비슷한 방언별 표현식을 생성합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__radd__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `+` 연산자를 역방향으로 구현합니다.

    [`ColumnOperators.__add__()`](#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rfloordiv__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `//` 연산자를 역방향으로 구현합니다.

    [`ColumnOperators.__floordiv__()`](#sqlalchemy.sql.expression.ColumnOperators.__floordiv__ "sqlalchemy.sql.expression.ColumnOperators.__floordiv__")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rlshift__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `<<` 연산자를 역방향으로 구현합니다.

    SQLAlchemy Core에서는 사용하지 않으며, <<를 확장 지점으로 사용하려는 사용자 정의 연산자 시스템을 위해 제공됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rmatmul__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `@` 연산자를 역방향으로 구현합니다.

    SQLAlchemy Core에서는 사용하지 않으며, @를 확장 지점으로 사용하려는 사용자 정의 연산자 시스템을 위해 제공됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rmod__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `%` 연산자를 역방향으로 구현합니다.

    [`ColumnOperators.__mod__()`](#sqlalchemy.sql.expression.ColumnOperators.__mod__ "sqlalchemy.sql.expression.ColumnOperators.__mod__")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rmul__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `*` 연산자를 역방향으로 구현합니다.

    [`ColumnOperators.__mul__()`](#sqlalchemy.sql.expression.ColumnOperators.__mul__ "sqlalchemy.sql.expression.ColumnOperators.__mul__")을 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rpow__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `**` 연산자를 역방향으로 구현합니다.

    더 보기

    [`ColumnOperators.__pow__()`](#sqlalchemy.sql.expression.ColumnOperators.__pow__ "sqlalchemy.sql.expression.ColumnOperators.__pow__").

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rrshift__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `>>` 연산자를 역방향으로 구현합니다.

    SQLAlchemy Core에서는 사용하지 않으며, >>를 확장 지점으로 사용하려는 사용자 정의 연산자 시스템을 위해 제공됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rshift__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `>>` 연산자를 구현합니다.

    SQLAlchemy Core에서는 사용하지 않으며, >>를 확장 지점으로 사용하려는 사용자 정의 연산자 시스템을 위해 제공됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rsub__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `-` 연산자를 역방향으로 구현합니다.

    [`ColumnOperators.__sub__()`](#sqlalchemy.sql.expression.ColumnOperators.__sub__ "sqlalchemy.sql.expression.ColumnOperators.__sub__")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__rtruediv__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `/` 연산자를 역방향으로 구현합니다.

    [`ColumnOperators.__truediv__()`](#sqlalchemy.sql.expression.ColumnOperators.__truediv__ "sqlalchemy.sql.expression.ColumnOperators.__truediv__")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__sa_operate__(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 `sqlalchemy.sql.expression.Operators.__sa_operate__` 메서드

    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__sub__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `-` 연산자를 구현합니다.

    열 컨텍스트에서 `a - b` 절을 생성합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)__truediv__(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `/` 연산자를 구현합니다.

    열 컨텍스트에서 `a / b` 절을 생성하며, 결과 타입을 숫자로 간주합니다.

    버전 2.0에서 변경: 이제 두 정수에 대한 truediv 연산자는 숫자 값을 반환하는 것으로 간주됩니다. 특정 백엔드에서의 동작은 다를 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)all_() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    부모 객체에 대한 [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)any_() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    부모 객체에 대한 [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bitwise_and(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bitwise_lshift(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bitwise_not() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bitwise_or(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bitwise_rshift(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bitwise_xor(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)concat(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)contains(*other: Any*, *kw: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    ‘contains’ 연산자를 구현합니다.

    문자열 값의 중간 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.contains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.contains.escape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.escape "sqlalchemy.sql.expression.ColumnOperators.contains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.contains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)distinct() → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    부모 객체에 대한 [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)in_(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)is_(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)is_distinct_from(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)is_not(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)is_not_distinct_from(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)isnot(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)isnot_distinct_from(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)not_in(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)notin_(*other: Any*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../orm/join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.operate()`](#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate") 메서드

    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.reverse_operate()`](#sqlalchemy.sql.expression.Operators.reverse_operate "sqlalchemy.sql.expression.Operators.reverse_operate") 메서드

    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.sql.expression.ColumnOperators.operate "sqlalchemy.sql.expression.ColumnOperators.operate")와 같습니다.

  ***method* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.sql.expression.ColumnOperators.`](#sqlalchemy.sql.expression.ColumnOperators)timetuple*: Literal[None]* *= None***
    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

***class* sqlalchemy.sql.expression.DMLTargetCopy**
  *상속 원본*: `sqlalchemy.sql.roles.InElementRole`, `sqlalchemy.sql.expression.KeyedColumnElement`

  INSERT 또는 UPDATE 문에서 다른 열의 VALUES 또는 SET 표현식을 참조합니다.

  배경 설명은 공개용 [`from_dml_column()`](#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column") 생성자를 참고하세요.

  버전 2.1에 추가.

***class* sqlalchemy.sql.expression.Extract**
  *상속 원본*: [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  SQL EXTRACT 절 `extract(field FROM expr)`를 나타냅니다.

***class* sqlalchemy.sql.expression.False_**
  *상속 원본*: `sqlalchemy.sql.expression.SingletonConstant`, `sqlalchemy.sql.roles.ConstExprRole`, [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  SQL 문에서 `false` 키워드 또는 이와 동등한 것을 나타냅니다.

  [`False_`](#sqlalchemy.sql.expression.False_ "sqlalchemy.sql.expression.False_")는 [`false()`](#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 함수를 통해 상수로 접근합니다.

***class* sqlalchemy.sql.expression.FunctionFilter**
  *상속 원본*: `sqlalchemy.sql.expression.Generative`, [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  함수 FILTER 절을 나타냅니다.

  이는 집계 및 윈도 함수에 대한 특별한 연산자로, 함수에 어떤 행이 전달되는지 제어합니다. 특정 데이터베이스 백엔드에서만 지원됩니다.

  [`FunctionFilter`](#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter")는 [`FunctionElement.filter()`](functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")를 통해 호출합니다:

  ```python
  func.count(1).filter(True)
  ```

  더 보기

  [`FunctionElement.filter()`](functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")

  | Member Name | 설명 |
  | --- | --- |
  | [filter](#sqlalchemy.sql.expression.FunctionFilter.filter)() | 함수에 대해 추가 FILTER를 생성합니다. |
  | [over](#sqlalchemy.sql.expression.FunctionFilter.over)() | 이 필터링된 함수에 대해 OVER 절을 생성합니다. |
  | [self_group](#sqlalchemy.sql.expression.FunctionFilter.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [within_group](#sqlalchemy.sql.expression.FunctionFilter.within_group)() | 이 함수에 대해 WITHIN GROUP (ORDER BY expr) 절을 생성합니다. |

  ***method* [`sqlalchemy.sql.expression.FunctionFilter.`](#sqlalchemy.sql.expression.FunctionFilter)filter(criterion: _ColumnExpressionArgument[bool]*) → Self**
    함수에 대해 추가 FILTER를 생성합니다.

    이 메서드는 [`FunctionElement.filter()`](functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")로 설정한 초기 기준에 추가 기준을 더합니다.

    여러 기준은 SQL 렌더링 시점에 `AND`로 결합됩니다.

  ***method* [`sqlalchemy.sql.expression.FunctionFilter.`](#sqlalchemy.sql.expression.FunctionFilter)over(*partition_by: _ByArgument | None = None*, *order_by: _ByArgument | None = None*, *range_: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *rows: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *groups: _FrameIntTuple | [FrameClause](#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") | None = None*, *exclude: str | None = None*) → [Over](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over")[_T]**
    이 필터링된 함수에 대해 OVER 절을 생성합니다.

    윈도 함수를 지원하는 데이터베이스 백엔드에서 집계 함수 또는 이른바 “윈도” 함수에 사용합니다.

    다음 표현식은:

    ```python
    func.rank().filter(MyClass.y > 5).over(order_by="x")
    ```

    다음의 축약형입니다:

    ```python
    from sqlalchemy import over, funcfilter

    over(funcfilter(func.rank(), MyClass.y > 5), order_by="x")
    ```

    전체 설명은 [`over()`](#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")를 참고하세요.

  ***method* [`sqlalchemy.sql.expression.FunctionFilter.`](#sqlalchemy.sql.expression.FunctionFilter)self_group(*against: OperatorType | None = None*) → Self | Grouping[_T]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.FunctionFilter.self_group "sqlalchemy.sql.expression.FunctionFilter.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.FunctionFilter.self_group "sqlalchemy.sql.expression.FunctionFilter.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.FunctionFilter.`](#sqlalchemy.sql.expression.FunctionFilter)within_group(order_by: _ColumnExpressionArgument[Any]*) → [WithinGroup](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup")[_T]**
    이 함수에 대해 WITHIN GROUP (ORDER BY expr) 절을 생성합니다.

***class* sqlalchemy.sql.expression.Label**
  *상속 원본*: `sqlalchemy.sql.roles.LabeledColumnExprRole`, `sqlalchemy.sql.expression.NamedColumn`

  열 레이블(AS)을 나타냅니다.

  일반적으로 `AS` SQL 키워드를 사용하여 모든 열 수준 요소에 적용되는 레이블을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [as_reference](#sqlalchemy.sql.expression.Label.as_reference)() | GROUP BY, ORDER BY 등의 절에서 이 레이블이 지정된 표현식을, 전체 표현식으로 확장하지 않고 레이블 이름 자체로 참조합니다. |
  | [foreign_keys](#sqlalchemy.sql.expression.Label.foreign_keys) |  |
  | [primary_key](#sqlalchemy.sql.expression.Label.primary_key) |  |
  | [self_group](#sqlalchemy.sql.expression.Label.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.Label.`](#sqlalchemy.sql.expression.Label)as_reference() → _label_reference[_T]**
    GROUP BY, ORDER BY 등의 절에서 이 레이블이 지정된 표현식을, 전체 표현식으로 확장하지 않고 레이블 이름 자체로 참조합니다.

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.sql.expression.Label.`](#sqlalchemy.sql.expression.Label)foreign_keys*: AbstractSet[[ForeignKey](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")]***

  ***attribute* [`sqlalchemy.sql.expression.Label.`](#sqlalchemy.sql.expression.Label)primary_key*: bool***

  ***method* [`sqlalchemy.sql.expression.Label.`](#sqlalchemy.sql.expression.Label)self_group(*against: OperatorType | None = None*) → [Label](#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[_T]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.Label.self_group "sqlalchemy.sql.expression.Label.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.Label.self_group "sqlalchemy.sql.expression.Label.self_group") 메서드는 단순히 self를 반환합니다.

***class* sqlalchemy.sql.expression.Null**
  *상속 원본*: `sqlalchemy.sql.expression.SingletonConstant`, `sqlalchemy.sql.roles.ConstExprRole`, [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  SQL 문에서 NULL 키워드를 나타냅니다.

  [`Null`](#sqlalchemy.sql.expression.Null "sqlalchemy.sql.expression.Null")은 [`null()`](#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 함수를 통해 상수로 접근합니다.

***class* sqlalchemy.sql.expression.OperatorClass**
  *상속 원본*: `enum.Flag`

  특정 타입에서 사용할 수 있어야 하는 SQLAlchemy 내장 연산자의 클래스를 기술합니다.

  [`OperatorClass`](#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")는 모든 특정 타입의 [`TypeEngine.operator_classes`](type_api.md#sqlalchemy.types.TypeEngine.operator_classes "sqlalchemy.types.TypeEngine.operator_classes") 어트리뷰트에 있어야 합니다.

  여기의 enum은 OR로 결합하여 병합된 연산자 집합을 제공할 수 있습니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [ANY](#sqlalchemy.sql.expression.OperatorClass.ANY) |  |
  | [ARRAY](#sqlalchemy.sql.expression.OperatorClass.ARRAY) |  |
  | [BASE](#sqlalchemy.sql.expression.OperatorClass.BASE) |  |
  | [BINARY](#sqlalchemy.sql.expression.OperatorClass.BINARY) |  |
  | [BITWISE](#sqlalchemy.sql.expression.OperatorClass.BITWISE) |  |
  | [BOOLEAN](#sqlalchemy.sql.expression.OperatorClass.BOOLEAN) |  |
  | [BOOLEAN_ALGEBRA](#sqlalchemy.sql.expression.OperatorClass.BOOLEAN_ALGEBRA) |  |
  | [COMPARISON](#sqlalchemy.sql.expression.OperatorClass.COMPARISON) |  |
  | [CONCATENABLE](#sqlalchemy.sql.expression.OperatorClass.CONCATENABLE) |  |
  | [CONTAINS](#sqlalchemy.sql.expression.OperatorClass.CONTAINS) |  |
  | [DATETIME](#sqlalchemy.sql.expression.OperatorClass.DATETIME) |  |
  | [DATE_ARITHEMETIC](#sqlalchemy.sql.expression.OperatorClass.DATE_ARITHEMETIC) |  |
  | [EQUALITY](#sqlalchemy.sql.expression.OperatorClass.EQUALITY) |  |
  | [INDEXABLE](#sqlalchemy.sql.expression.OperatorClass.INDEXABLE) |  |
  | [INTEGER](#sqlalchemy.sql.expression.OperatorClass.INTEGER) |  |
  | [JSON](#sqlalchemy.sql.expression.OperatorClass.JSON) |  |
  | [JSON_GETITEM](#sqlalchemy.sql.expression.OperatorClass.JSON_GETITEM) |  |
  | [MATH](#sqlalchemy.sql.expression.OperatorClass.MATH) |  |
  | [NUMERIC](#sqlalchemy.sql.expression.OperatorClass.NUMERIC) |  |
  | [ORDERING](#sqlalchemy.sql.expression.OperatorClass.ORDERING) |  |
  | [STRING](#sqlalchemy.sql.expression.OperatorClass.STRING) |  |
  | [STRING_MATCH](#sqlalchemy.sql.expression.OperatorClass.STRING_MATCH) |  |
  | [TUPLE](#sqlalchemy.sql.expression.OperatorClass.TUPLE) |  |
  | [UNSPECIFIED](#sqlalchemy.sql.expression.OperatorClass.UNSPECIFIED) |  |

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)ANY *= 8190***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)ARRAY *= 250***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)BASE *= 2***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)BINARY *= 250***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)BITWISE *= 1024***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)BOOLEAN *= 30***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)BOOLEAN_ALGEBRA *= 4***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)COMPARISON *= 24***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)CONCATENABLE *= 128***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)CONTAINS *= 64***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)DATETIME *= 2074***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)DATE_ARITHEMETIC *= 2048***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)EQUALITY *= 8***
    버전 2.1.9에 추가.

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)INDEXABLE *= 32***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)INTEGER *= 1562***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)JSON *= 4154***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)JSON_GETITEM *= 4096***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)MATH *= 512***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)NUMERIC *= 1562***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)ORDERING *= 16***
    버전 2.1.9에 추가.

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)STRING *= 506***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)STRING_MATCH *= 256***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)TUPLE *= 250***

  ***attribute* [`sqlalchemy.sql.expression.OperatorClass.`](#sqlalchemy.sql.expression.OperatorClass)UNSPECIFIED *= 1***

***class* sqlalchemy.sql.expression.Operators**
  비교 및 논리 연산자의 기반입니다.

  기본 메서드인 `Operators.operate()` 및 `Operators.reverse_operate()`와 함께 `Operators.__and__()`, `Operators.__or__()`, `Operators.__invert__()`를 구현합니다.

  보통 가장 흔한 서브클래스인 [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 통해 사용합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__and__](#sqlalchemy.sql.expression.Operators.__and__)() | `&` 연산자를 구현합니다. |
  | [__invert__](#sqlalchemy.sql.expression.Operators.__invert__)() | `~` 연산자를 구현합니다. |
  | [__or__](#sqlalchemy.sql.expression.Operators.__or__)() | `|` 연산자를 구현합니다. |
  | [__sa_operate__](#sqlalchemy.sql.expression.Operators.__sa_operate__)() | 인수에 대해 연산합니다. |
  | [bool_op](#sqlalchemy.sql.expression.Operators.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [op](#sqlalchemy.sql.expression.Operators.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.sql.expression.Operators.operate)() | 인수에 대해 연산합니다. |
  | [reverse_operate](#sqlalchemy.sql.expression.Operators.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)__and__(*other: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    `&` 연산자를 구현합니다.

    SQL 표현식과 함께 사용하면 [`and_()`](#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")와 동등한 AND 연산이 됩니다. 즉 다음은:

    ```python
    a & b
    ```

    다음과 동등합니다:

    ```python
    from sqlalchemy import and_

    and_(a, b)
    ```

    `&`를 사용할 때는 연산자 우선순위에 주의해야 합니다. `&` 연산자는 우선순위가 가장 높습니다. 피연산자가 추가 하위 표현식을 포함하면 괄호로 묶어야 합니다:

    ```python
    (a == 2) & (b == 4)
    ```

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)__invert__() → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    `~` 연산자를 구현합니다.

    SQL 표현식과 함께 사용하면 [`not_()`](#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")과 동등한 NOT 연산이 됩니다. 즉 다음은:

    ```python
    ~a
    ```

    다음과 동등합니다:

    ```python
    from sqlalchemy import not_

    not_(a)
    ```

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)__or__(*other: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    `|` 연산자를 구현합니다.

    SQL 표현식과 함께 사용하면 [`or_()`](#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")와 동등한 OR 연산이 됩니다. 즉 다음은:

    ```python
    a | b
    ```

    다음과 동등합니다:

    ```python
    from sqlalchemy import or_

    or_(a, b)
    ```

    `|`를 사용할 때는 연산자 우선순위에 주의해야 합니다. `|` 연산자는 우선순위가 가장 높습니다. 피연산자가 추가 하위 표현식을 포함하면 괄호로 묶어야 합니다:

    ```python
    (a == 2) | (b == 4)
    ```

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)__sa_operate__(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../orm/join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. [`ColumnOperators.contains()`](#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.Operators.`](#sqlalchemy.sql.expression.Operators)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [Operators](#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate")와 같습니다.

***class* sqlalchemy.sql.expression.OrderByList**
  *상속 원본*: `sqlalchemy.sql.roles.OrderByRole`, `sqlalchemy.sql.expression.OrderingOperators`, `sqlalchemy.sql.expression.DQLDMLClauseElement`

  ORDER BY 안에 중첩되도록 쉼표로 구분될 절의 목록을 기술합니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [asc](#sqlalchemy.sql.expression.OrderByList.asc)() | 부모 객체에 대한 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [desc](#sqlalchemy.sql.expression.OrderByList.desc)() | 부모 객체에 대한 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [nulls_first](#sqlalchemy.sql.expression.OrderByList.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.sql.expression.OrderByList.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [self_group](#sqlalchemy.sql.expression.OrderByList.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.OrderByList.`](#sqlalchemy.sql.expression.OrderByList)asc() → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.elements.OrderByList")**
    부모 객체에 대한 [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.OrderByList.`](#sqlalchemy.sql.expression.OrderByList)desc() → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.elements.OrderByList")**
    부모 객체에 대한 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***method* [`sqlalchemy.sql.expression.OrderByList.`](#sqlalchemy.sql.expression.OrderByList)nulls_first() → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.elements.OrderByList")**
    부모 객체에 대한 [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.OrderByList.`](#sqlalchemy.sql.expression.OrderByList)nulls_last() → [OrderByList](#sqlalchemy.sql.expression.OrderByList "sqlalchemy.sql.elements.OrderByList")**
    부모 객체에 대한 [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.OrderByList.`](#sqlalchemy.sql.expression.OrderByList)self_group(*against: OperatorType | None = None*) → Self | Grouping[Any]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.OrderByList.self_group "sqlalchemy.sql.expression.OrderByList.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.OrderByList.self_group "sqlalchemy.sql.expression.OrderByList.self_group") 메서드는 단순히 self를 반환합니다.

***class* sqlalchemy.sql.expression.Over**
  *상속 원본*: [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  OVER 절을 나타냅니다.

  이는 이른바 “윈도” 함수와 모든 집계 함수에 대한 특별한 연산자로, 결과 집합 자체에 상대적인 결과를 생성합니다. 이제 대부분의 최신 SQL 백엔드는 윈도 함수를 지원합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [element](#sqlalchemy.sql.expression.Over.element) | 이 [`Over`](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 객체가 참조하는 기반 표현식 객체입니다. |

  ***attribute* [`sqlalchemy.sql.expression.Over.`](#sqlalchemy.sql.expression.Over)element*: [ColumnElement](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T]***
    이 [`Over`](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 객체가 참조하는 기반 표현식 객체입니다.

***class* sqlalchemy.sql.expression.FrameClause**
  *상속 원본*: [`sqlalchemy.sql.expression.ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")

  [`Over`](#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over")를 사용하는 것과 같은 윈도 함수의 ‘rows’, ‘range’ 또는 ‘group’ 필드를 나타냅니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.expression.FrameClause.__init__)() | 윈도 프레임의 경계를 지정하는 새 FrameClause를 생성합니다. |

  ***method* [`sqlalchemy.sql.expression.FrameClause.`](#sqlalchemy.sql.expression.FrameClause)__init__(*start: Any*, *end: Any*, *start_frame_type: [FrameClauseType](#sqlalchemy.sql.expression.FrameClauseType "sqlalchemy.sql.elements.FrameClauseType")*, *end_frame_type: [FrameClauseType](#sqlalchemy.sql.expression.FrameClauseType "sqlalchemy.sql.elements.FrameClauseType")*, *_validate: bool = True*) → None**
    윈도 프레임의 경계를 지정하는 새 FrameClause를 생성합니다.

    **매개변수:**
      - **start** – 시작 값입니다.
      - **end** – 끝 값입니다.
      - **start_frame_type** – 시작 값의 [`FrameClauseType`](#sqlalchemy.sql.expression.FrameClauseType "sqlalchemy.sql.expression.FrameClauseType")입니다.
      - **end_frame_type** – 끝 값의 [`FrameClauseType`](#sqlalchemy.sql.expression.FrameClauseType "sqlalchemy.sql.expression.FrameClauseType")입니다.

***class* sqlalchemy.sql.expression.FrameClauseType**
  *상속 원본*: `enum.Enum`

  FrameClause의 lower_type 및 upper_type에 대한 프레임 절 타입 enum입니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [CURRENT](#sqlalchemy.sql.expression.FrameClauseType.CURRENT) | “CURRENT ROW” 프레임 절을 생성합니다. 대응하는 경계 값이 `None`이어야 합니다. |
  | [FOLLOWING](#sqlalchemy.sql.expression.FrameClauseType.FOLLOWING) | “FOLLOWING” 프레임 절을 생성합니다. |
  | [PRECEDING](#sqlalchemy.sql.expression.FrameClauseType.PRECEDING) | “PRECEDING” 프레임 절을 생성합니다. |
  | [UNBOUNDED](#sqlalchemy.sql.expression.FrameClauseType.UNBOUNDED) | 위치에 따라 “UNBOUNDED PRECEDING” 또는 “UNBOUNDED FOLLOWING” 프레임 절을 생성합니다. 대응하는 경계 값이 `None`이어야 합니다. |

  ***attribute* [`sqlalchemy.sql.expression.FrameClauseType.`](#sqlalchemy.sql.expression.FrameClauseType)CURRENT *= 1***
    “CURRENT ROW” 프레임 절을 생성합니다. 대응하는 경계 값이 `None`이어야 합니다.

  ***attribute* [`sqlalchemy.sql.expression.FrameClauseType.`](#sqlalchemy.sql.expression.FrameClauseType)FOLLOWING *= 3***
    “FOLLOWING” 프레임 절을 생성합니다.

  ***attribute* [`sqlalchemy.sql.expression.FrameClauseType.`](#sqlalchemy.sql.expression.FrameClauseType)PRECEDING *= 2***
    “PRECEDING” 프레임 절을 생성합니다.

  ***attribute* [`sqlalchemy.sql.expression.FrameClauseType.`](#sqlalchemy.sql.expression.FrameClauseType)UNBOUNDED *= 0***
    위치에 따라 “UNBOUNDED PRECEDING” 또는 “UNBOUNDED FOLLOWING” 프레임 절을 생성합니다. 대응하는 경계 값이 `None`이어야 합니다.

***class* sqlalchemy.sql.expression.SQLColumnExpression**
  *상속 원본*: `sqlalchemy.sql.expression.SQLCoreOperations`, `sqlalchemy.sql.roles.ExpressionElementRole`, `sqlalchemy.util.langhelpers.TypingOnly`

  모든 SQL 열 요소 또는 이를 대신하는 객체를 나타내는 데 사용할 수 있는 타입입니다.

  [`SQLColumnExpression`](#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression")은 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 기반이자 [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")와 같은 ORM 요소의 기반에도 포함되며, [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정에서 열 표현식처럼 동작해야 하는 인수나 반환값을 나타내는 데 사용할 수 있습니다.

  버전 2.0.0b4에 추가.

***class* sqlalchemy.sql.expression.TextClause**
  *상속 원본*: `sqlalchemy.sql.expression.AbstractTextClause`, `sqlalchemy.inspection.Inspectable`

  리터럴 SQL 텍스트 조각을 나타냅니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import text

  t = text("SELECT * FROM users")
  result = connection.execute(t)
  ```

  [`TextClause`](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소는 [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 함수를 사용하여 생성합니다. 전체 문서는 해당 함수를 참고하세요.

  더 보기

  [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")

  | Member Name | 설명 |
  | --- | --- |
  | [bindparams](#sqlalchemy.sql.expression.TextClause.bindparams)() | 이 [`TextClause`](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소 안에 있는 바인딩된 매개변수의 값 및/또는 타입을 설정합니다. |
  | [columns](#sqlalchemy.sql.expression.TextClause.columns)() | 이 `AbstractTextClause` 객체를 SELECT 문과 같은 역할을 하는 [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체로 변환합니다. |
  | [compare](#sqlalchemy.sql.expression.TextClause.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.sql.expression.TextClause.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [execution_options](#sqlalchemy.sql.expression.TextClause.execution_options)() | 실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다. |
  | [get_children](#sqlalchemy.sql.expression.TextClause.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_execution_options](#sqlalchemy.sql.expression.TextClause.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.TextClause.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [options](#sqlalchemy.sql.expression.TextClause.options)() | 이 문에 옵션을 적용합니다. |
  | [params](#sqlalchemy.sql.expression.TextClause.params)() | 제공된 bindparam 값을 가진 복사본을 반환합니다. |
  | [self_group](#sqlalchemy.sql.expression.TextClause.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [unique_params](#sqlalchemy.sql.expression.TextClause.unique_params)() | [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)bindparams(binds: [BindParameter](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.elements.BindParameter")[Any]*, *names_to_values: Any*) → Self**
    이 [`TextClause`](#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 구성 요소 안에 있는 바인딩된 매개변수의 값 및/또는 타입을 설정합니다.

    다음과 같은 텍스트 구성 요소가 주어지면:

    ```python
    from sqlalchemy import text

    stmt = text(
        "SELECT id, name FROM user WHERE name=:name AND timestamp=:timestamp"
    )
    ```

    [`TextClause.bindparams()`](#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams") 메서드를 사용하여 단순한 키워드 인수로 `:name`과 `:timestamp`의 초깃값을 설정할 수 있습니다:

    ```python
    stmt = stmt.bindparams(
        name="jack", timestamp=datetime.datetime(2012, 10, 8, 15, 12, 5)
    )
    ```

    위에서는 각각 이름이 `name`과 `timestamp`이고 값이 `jack`과 `datetime.datetime(2012, 10, 8, 15, 12, 5)`인 새 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 생성됩니다. 타입은 주어진 값에서 추론되며, 이 경우 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")과 [`DateTime`](type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")입니다.

    특정한 타입 지정 동작이 필요한 경우, [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소를 직접 지정할 수 있는 위치 인수 `*binds`를 사용할 수 있습니다. 이러한 구성 요소에는 최소한 `key` 인수가 포함되어야 하며, 그다음에 선택적 값과 타입이 올 수 있습니다:

    ```python
    from sqlalchemy import bindparam

    stmt = stmt.bindparams(
        bindparam("name", value="jack", type_=String),
        bindparam("timestamp", type_=DateTime),
    )
    ```

    위에서 `timestamp` 바인드에는 [`DateTime`](type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 타입을, `name` 바인드에는 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 타입을 지정했습니다. `name`의 경우 기본값 `"jack"`도 설정했습니다.

    문 실행 시점에 추가 바인딩된 매개변수를 제공할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    result = connection.execute(
        stmt, timestamp=datetime.datetime(2012, 10, 8, 15, 12, 5)
    )
    ```

    [`TextClause.bindparams()`](#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams") 메서드는 반복해서 호출할 수 있으며, 이때 기존 [`BindParameter`](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 재사용하여 새 정보를 추가합니다. 예를 들어 처음에는 타입 정보로, 두 번째에는 값 정보로 [`TextClause.bindparams()`](#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams")를 호출하면 두 정보가 결합됩니다:

    ```python
    stmt = text(
        "SELECT id, name FROM user WHERE name=:name "
        "AND timestamp=:timestamp"
    )
    stmt = stmt.bindparams(
        bindparam("name", type_=String), bindparam("timestamp", type_=DateTime)
    )
    stmt = stmt.bindparams(
        name="jack", timestamp=datetime.datetime(2012, 10, 8, 15, 12, 5)
    )
    ```

    [`TextClause.bindparams()`](#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams") 메서드는 **고유한** 바인딩된 매개변수의 개념도 지원합니다. 이는 문 컴파일 시점에 이름이 “고유화”되는 매개변수로, 여러 [`text()`](#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 이름 충돌 없이 함께 결합할 수 있습니다. 이 기능을 사용하려면 각 [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 객체에 [`BindParameter.unique`](#sqlalchemy.sql.expression.BindParameter.params.unique "sqlalchemy.sql.expression.BindParameter") 플래그를 지정하세요:

    ```python
    stmt1 = text("select id from table where name=:name").bindparams(
        bindparam("name", value="name1", unique=True)
    )
    stmt2 = text("select id from table where name=:name").bindparams(
        bindparam("name", value="name2", unique=True)
    )

    union = union_all(stmt1.columns(column("id")), stmt2.columns(column("id")))
    ```

    위 문은 다음과 같이 렌더링됩니다.

    ```sql
    select id from table where name=:name_1
    UNION ALL select id from table where name=:name_2
    ```

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)columns(cols: _OnlyColumnArgument[Any]*, *types: _TypeEngineArgument[Any]*) → [TextualSelect](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")**
    *상속 원본*: `AbstractTextClause`의 `AbstractTextClause.columns()` 메서드

    이 `AbstractTextClause` 객체를 SELECT 문과 같은 역할을 하는 [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체로 변환합니다.

    [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")는 [`SelectBase`](selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 계층 구조의 일부이며, [`TextualSelect.subquery()`](selectable.md#sqlalchemy.sql.expression.TextualSelect.subquery "sqlalchemy.sql.expression.TextualSelect.subquery") 메서드를 사용하여 SELECT의 대상이 될 수 있는 [`Subquery`](selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 생성함으로써 다른 문에 포함할 수 있습니다.

    이 함수는 본질적으로 완전히 텍스트로 된 SELECT 문과 “선택 가능 객체”라는 SQL 표현식 언어 개념 사이의 간격을 메웁니다:

    ```python
    from sqlalchemy.sql import column, text

    stmt = text("SELECT id, name FROM some_table")
    stmt = stmt.columns(column("id"), column("name")).subquery("st")

    stmt = (
        select(mytable)
        .select_from(mytable.join(stmt, mytable.c.name == stmt.c.name))
        .where(stmt.c.id > 5)
    )
    ```

    위에서는 일련의 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 요소를 `AbstractTextClause.columns()` 메서드에 위치 인수로 전달합니다. 이제 이러한 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 요소는 [`TextualSelect.selected_columns`](selectable.md#sqlalchemy.sql.expression.TextualSelect.selected_columns "sqlalchemy.sql.expression.TextualSelect.selected_columns") 열 컬렉션의 일급 요소가 되며, [`TextualSelect.subquery()`](selectable.md#sqlalchemy.sql.expression.TextualSelect.subquery "sqlalchemy.sql.expression.TextualSelect.subquery")가 호출된 후 `Subquery.c` 컬렉션의 일부가 됩니다.

    `AbstractTextClause.columns()`에 전달하는 열 표현식에는 타입을 지정할 수도 있습니다. 이렇게 하면 이러한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체가 열의 실질적인 반환 타입이 되어, SQLAlchemy의 결과 집합 처리 시스템을 반환값에 사용할 수 있습니다. 이는 날짜나 불리언 타입과 같은 타입, 그리고 일부 방언 구성의 유니코드 처리에 흔히 필요합니다:

    ```python
    stmt = text("SELECT id, name, timestamp FROM some_table")
    stmt = stmt.columns(
        column("id", Integer),
        column("name", Unicode),
        column("timestamp", DateTime),
    )

    for id, name, timestamp in connection.execute(stmt):
        print(id, name, timestamp)
    ```

    위 구문의 축약형으로, 타입 변환만 필요한 경우 타입만 참조하는 키워드 인수를 사용할 수 있습니다:

    ```python
    stmt = text("SELECT id, name, timestamp FROM some_table")
    stmt = stmt.columns(id=Integer, name=Unicode, timestamp=DateTime)

    for id, name, timestamp in connection.execute(stmt):
        print(id, name, timestamp)
    ```

    위치 인수 형태의 `AbstractTextClause.columns()`는 **위치 기반 열 지정**이라는 고유한 기능도 제공하며, 이는 복잡한 텍스트 쿼리와 함께 ORM을 사용할 때 특히 유용합니다. 모델의 열을 `AbstractTextClause.columns()`에 지정하면 결과 집합이 위치에 따라 해당 열과 일치하므로, 텍스트 SQL에서 열의 이름이나 출처는 중요하지 않습니다:

    ```python
    stmt = text(
        "SELECT users.id, addresses.id, users.id, "
        "users.name, addresses.email_address AS email "
        "FROM users JOIN addresses ON users.id=addresses.user_id "
        "WHERE users.id = 1"
    ).columns(
        User.id,
        Address.id,
        Address.user_id,
        User.name,
        Address.email_address,
    )

    query = (
        session.query(User)
        .from_statement(stmt)
        .options(contains_eager(User.addresses))
    )
    ```

    `AbstractTextClause.columns()` 메서드는 텍스트 SELECT 문에 대해 `FromClause.subquery()`와 [`SelectBase.cte()`](selectable.md#sqlalchemy.sql.expression.SelectBase.cte "sqlalchemy.sql.expression.SelectBase.cte")를 호출하는 직접적인 경로를 제공합니다:

    ```python
    stmt = stmt.columns(id=Integer, name=String).cte("st")

    stmt = select(sometable).where(sometable.c.id == stmt.c.id)
    ```

    **매개변수:**
      - ***cols** – 이 텍스트 문자열이 SELECT할 열 집합을 나타내는 일련의 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체입니다. 일반적으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이거나 ORM 수준의 열 매핑된 어트리뷰트입니다.
      - ****types** – 텍스트 문자열에서 SELECT되는 이름에 사용할 데이터 타입을 나타내는, 문자열 이름에서 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입 객체로의 매핑입니다. `*cols` 인수는 위치 순서도 나타내므로 이를 사용하는 것이 좋습니다.

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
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

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)execution_options(*kw: Any*) → Self**
    *상속 원본*: [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드

    실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다.

    실행 옵션은 [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 같은 메서드, 그리고 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 및 [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")와 같이 옵션 딕셔너리를 받는 매개변수를 사용하여 문별, 연결별 또는 실행별을 포함한 여러 범위에서 설정할 수 있습니다.

    ORM 로더 옵션과 같은 다른 종류의 옵션과 대비되는 실행 옵션의 주된 특징은 **실행 옵션이 쿼리의 컴파일된 SQL에 절대 영향을 주지 않으며, SQL 문 자체가 호출되는 방식이나 결과를 가져오는 방식에만 영향을 준다**는 것입니다. 즉 실행 옵션은 SQL 컴파일이 수용하는 것의 일부가 아니며, 문의 캐시된 상태의 일부로 간주되지도 않습니다.

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용되는 메서드와 마찬가지로 [생성적](../glossary.md#term-generative)입니다. 즉 메서드가 호출되면 객체의 복사본이 반환되며, 주어진 매개변수는 그 새 복사본에 적용되고 원본은 변경되지 않은 상태로 남습니다:

    ```python
    statement = select(table.c.x, table.c.y)
    new_statement = statement.execution_options(my_option=True)
    ```

    이 동작의 예외는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체이며, [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 명시적으로 생성적이지 **않습니다**.

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 및 기타 관련 메서드와 매개변수 딕셔너리에 전달할 수 있는 옵션의 종류에는 SQLAlchemy Core 또는 ORM이 명시적으로 사용하는 매개변수뿐만 아니라 SQLAlchemy가 정의하지 않은 임의의 키워드 인수도 포함됩니다. 이는 메서드 및/또는 매개변수 딕셔너리를 사용자 정의 코드와 상호작용하는 사용자 정의 매개변수에 사용할 수 있다는 의미입니다. 사용자 정의 코드는 [`Executable.get_execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 및 [`Connection.get_execution_options()`](connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")와 같은 메서드를 사용하거나, 선택된 이벤트 훅 안에서 [`ConnectionEvents.before_execute.execution_options`](events.md#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute") 또는 [`ORMExecuteState.execution_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")와 같은 전용 `execution_options` 이벤트 매개변수를 사용하여 매개변수에 접근할 수 있습니다. 예를 들면 다음과 같습니다:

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
    - [`Connection.execution_options.stream_results`](connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") - 서버 측 커서를 사용하여 결과를 가져와야 함을 나타냅니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 매개변수, 추가로 SQL 문 객체의 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.
    - [`Connection.execution_options.compiled_cache`](connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드의 [SQL 컴파일 캐시](connections.md#sql-caching) 역할을 할 딕셔너리를 나타냅니다. 문의 캐싱을 비활성화하려면 `None`으로 전달할 수 있습니다. 문 객체 안에 컴파일 캐시를 함께 전달하는 것은 바람직하지 않으므로 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")는 이 옵션을 받지 않습니다.
    - [`Connection.execution_options.schema_translate_map`](connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") - [스키마 변환 맵](connections.md#schema-translating) 기능이 사용하는 스키마 이름의 매핑입니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.

    더 보기

    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute")

    [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)get_execution_options() → _ExecuteOptions**
    *상속 원본*: [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.get_execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 메서드

    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

  ***attribute* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)options(options: ExecutableOption*) → Self**
    *상속 원본*: [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.options()`](selectable.md#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드

    이 문에 옵션을 적용합니다.

    일반적인 의미에서 옵션은 일반 SQL 컴파일러 체인 밖에서 문을 사용하는 시스템이 해석할 수 있는 모든 종류의 Python 객체입니다. 구체적으로 이러한 옵션은 ORM 쿼리에 “즉시 로드” 및 기타 로딩 동작을 적용하는 ORM 수준 옵션입니다.

    특정 종류의 문에 대한 특정 종류의 옵션에 관한 배경 설명은 해당 옵션 객체의 문서를 참고하세요.

    버전 1.4에서 변경: - added [`Executable.options()`](selectable.md#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") to
    Core statement objects towards the goal of allowing unified
    Core / ORM querying capabilities.

    더 보기

    [열 로딩 옵션](../orm/queryguide/columns.md#loading-columns) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

    [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)params(*_ExecutableStatement__optionaldict: _CoreSingleExecuteParams | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ExecutableStatement`](selectable.md#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement")의 [`ExecutableStatement.params()`](selectable.md#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드

    제공된 bindparam 값을 가진 복사본을 반환합니다.

    bindparam 값이 주어진 딕셔너리로 설정된 이 Executable의 복사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo': None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo': 7}
    ```

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)self_group(*against: OperatorType | None = None*) → Self | Grouping[Any]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.TextClause.self_group "sqlalchemy.sql.expression.TextClause.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.TextClause.self_group "sqlalchemy.sql.expression.TextClause.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.TextClause.`](#sqlalchemy.sql.expression.TextClause)unique_params(*_ClauseElement__optionaldict: Dict[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.unique_params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드

    [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

***class* sqlalchemy.sql.expression.TString**
  *상속 원본*: `sqlalchemy.sql.expression.AbstractTextClause`, `sqlalchemy.inspection.Inspectable`

  Python 3.14 이상의 t-string을 사용하는 SQL 템플릿 문자열을 나타냅니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import tstring, column

  a = 5
  b = 10
  stmt = tstring(t"select {a}, {b}")
  result = connection.execute(stmt)
  ```

  [`TString`](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString") 구성 요소는 [`tstring()`](#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 함수를 사용하여 생성합니다. 전체 문서는 해당 함수를 참고하세요.

  버전 2.1에 추가.

  더 보기

  [`tstring()`](#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.expression.TString.__init__)() | Python 3.14 이상의 템플릿 문자열에서 [`TString`](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString")을 생성합니다. |
  | [bindparams](#sqlalchemy.sql.expression.TString.bindparams)() | TString 구성 요소에서는 지원되지 않습니다. |
  | [columns](#sqlalchemy.sql.expression.TString.columns)() | 이 `AbstractTextClause` 객체를 SELECT 문과 같은 역할을 하는 [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체로 변환합니다. |
  | [compare](#sqlalchemy.sql.expression.TString.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.sql.expression.TString.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [execution_options](#sqlalchemy.sql.expression.TString.execution_options)() | 실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다. |
  | [get_children](#sqlalchemy.sql.expression.TString.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_execution_options](#sqlalchemy.sql.expression.TString.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.TString.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [options](#sqlalchemy.sql.expression.TString.options)() | 이 문에 옵션을 적용합니다. |
  | [params](#sqlalchemy.sql.expression.TString.params)() | 제공된 bindparam 값을 가진 복사본을 반환합니다. |
  | [self_group](#sqlalchemy.sql.expression.TString.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [unique_params](#sqlalchemy.sql.expression.TString.unique_params)() | [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)__init__(*template: Template*)**
    Python 3.14 이상의 템플릿 문자열에서 [`TString`](#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString")을 생성합니다.

    **매개변수:**
      **template** – SQL 조각과 보간될 Python 표현식을 포함하는 Python 3.14 이상의 템플릿 문자열(t-string)입니다.

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)bindparams(binds: [BindParameter](#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.elements.BindParameter")[Any]*, *names_to_values: Any*) → Self**
    TString 구성 요소에서는 지원되지 않습니다.

    TString 구성 요소는 .bindparams()를 지원하지 않습니다. 바인드 매개변수는 보간된 값에서 자동으로 생성됩니다.

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)columns(cols: _OnlyColumnArgument[Any]*, *types: _TypeEngineArgument[Any]*) → [TextualSelect](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")**
    *상속 원본*: `AbstractTextClause`의 `AbstractTextClause.columns()` 메서드

    이 `AbstractTextClause` 객체를 SELECT 문과 같은 역할을 하는 [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체로 변환합니다.

    [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")는 [`SelectBase`](selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 계층 구조의 일부이며, [`TextualSelect.subquery()`](selectable.md#sqlalchemy.sql.expression.TextualSelect.subquery "sqlalchemy.sql.expression.TextualSelect.subquery") 메서드를 사용하여 SELECT의 대상이 될 수 있는 [`Subquery`](selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 생성함으로써 다른 문에 포함할 수 있습니다.

    이 함수는 본질적으로 완전히 텍스트로 된 SELECT 문과 “선택 가능 객체”라는 SQL 표현식 언어 개념 사이의 간격을 메웁니다:

    ```python
    from sqlalchemy.sql import column, text

    stmt = text("SELECT id, name FROM some_table")
    stmt = stmt.columns(column("id"), column("name")).subquery("st")

    stmt = (
        select(mytable)
        .select_from(mytable.join(stmt, mytable.c.name == stmt.c.name))
        .where(stmt.c.id > 5)
    )
    ```

    위에서는 일련의 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 요소를 `AbstractTextClause.columns()` 메서드에 위치 인수로 전달합니다. 이제 이러한 [`column()`](#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 요소는 [`TextualSelect.selected_columns`](selectable.md#sqlalchemy.sql.expression.TextualSelect.selected_columns "sqlalchemy.sql.expression.TextualSelect.selected_columns") 열 컬렉션의 일급 요소가 되며, [`TextualSelect.subquery()`](selectable.md#sqlalchemy.sql.expression.TextualSelect.subquery "sqlalchemy.sql.expression.TextualSelect.subquery")가 호출된 후 `Subquery.c` 컬렉션의 일부가 됩니다.

    `AbstractTextClause.columns()`에 전달하는 열 표현식에는 타입을 지정할 수도 있습니다. 이렇게 하면 이러한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체가 열의 실질적인 반환 타입이 되어, SQLAlchemy의 결과 집합 처리 시스템을 반환값에 사용할 수 있습니다. 이는 날짜나 불리언 타입과 같은 타입, 그리고 일부 방언 구성의 유니코드 처리에 흔히 필요합니다:

    ```python
    stmt = text("SELECT id, name, timestamp FROM some_table")
    stmt = stmt.columns(
        column("id", Integer),
        column("name", Unicode),
        column("timestamp", DateTime),
    )

    for id, name, timestamp in connection.execute(stmt):
        print(id, name, timestamp)
    ```

    위 구문의 축약형으로, 타입 변환만 필요한 경우 타입만 참조하는 키워드 인수를 사용할 수 있습니다:

    ```python
    stmt = text("SELECT id, name, timestamp FROM some_table")
    stmt = stmt.columns(id=Integer, name=Unicode, timestamp=DateTime)

    for id, name, timestamp in connection.execute(stmt):
        print(id, name, timestamp)
    ```

    위치 인수 형태의 `AbstractTextClause.columns()`는 **위치 기반 열 지정**이라는 고유한 기능도 제공하며, 이는 복잡한 텍스트 쿼리와 함께 ORM을 사용할 때 특히 유용합니다. 모델의 열을 `AbstractTextClause.columns()`에 지정하면 결과 집합이 위치에 따라 해당 열과 일치하므로, 텍스트 SQL에서 열의 이름이나 출처는 중요하지 않습니다:

    ```python
    stmt = text(
        "SELECT users.id, addresses.id, users.id, "
        "users.name, addresses.email_address AS email "
        "FROM users JOIN addresses ON users.id=addresses.user_id "
        "WHERE users.id = 1"
    ).columns(
        User.id,
        Address.id,
        Address.user_id,
        User.name,
        Address.email_address,
    )

    query = (
        session.query(User)
        .from_statement(stmt)
        .options(contains_eager(User.addresses))
    )
    ```

    `AbstractTextClause.columns()` 메서드는 텍스트 SELECT 문에 대해 `FromClause.subquery()`와 [`SelectBase.cte()`](selectable.md#sqlalchemy.sql.expression.SelectBase.cte "sqlalchemy.sql.expression.SelectBase.cte")를 호출하는 직접적인 경로를 제공합니다:

    ```python
    stmt = stmt.columns(id=Integer, name=String).cte("st")

    stmt = select(sometable).where(sometable.c.id == stmt.c.id)
    ```

    **매개변수:**
      - ***cols** – 이 텍스트 문자열이 SELECT할 열 집합을 나타내는 일련의 [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체입니다. 일반적으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이거나 ORM 수준의 열 매핑된 어트리뷰트입니다.
      - ****types** – 텍스트 문자열에서 SELECT되는 이름에 사용할 데이터 타입을 나타내는, 문자열 이름에서 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입 객체로의 매핑입니다. `*cols` 인수는 위치 순서도 나타내므로 이를 사용하는 것이 좋습니다.

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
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

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)execution_options(*kw: Any*) → Self**
    *상속 원본*: [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드

    실행 중에 적용되는, 문에 대한 SQL이 아닌 옵션을 설정합니다.

    실행 옵션은 [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 같은 메서드, 그리고 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 및 [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")와 같이 옵션 딕셔너리를 받는 매개변수를 사용하여 문별, 연결별 또는 실행별을 포함한 여러 범위에서 설정할 수 있습니다.

    ORM 로더 옵션과 같은 다른 종류의 옵션과 대비되는 실행 옵션의 주된 특징은 **실행 옵션이 쿼리의 컴파일된 SQL에 절대 영향을 주지 않으며, SQL 문 자체가 호출되는 방식이나 결과를 가져오는 방식에만 영향을 준다**는 것입니다. 즉 실행 옵션은 SQL 컴파일이 수용하는 것의 일부가 아니며, 문의 캐시된 상태의 일부로 간주되지도 않습니다.

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용되는 메서드와 마찬가지로 [생성적](../glossary.md#term-generative)입니다. 즉 메서드가 호출되면 객체의 복사본이 반환되며, 주어진 매개변수는 그 새 복사본에 적용되고 원본은 변경되지 않은 상태로 남습니다:

    ```python
    statement = select(table.c.x, table.c.y)
    new_statement = statement.execution_options(my_option=True)
    ```

    이 동작의 예외는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체이며, [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 명시적으로 생성적이지 **않습니다**.

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 및 기타 관련 메서드와 매개변수 딕셔너리에 전달할 수 있는 옵션의 종류에는 SQLAlchemy Core 또는 ORM이 명시적으로 사용하는 매개변수뿐만 아니라 SQLAlchemy가 정의하지 않은 임의의 키워드 인수도 포함됩니다. 이는 메서드 및/또는 매개변수 딕셔너리를 사용자 정의 코드와 상호작용하는 사용자 정의 매개변수에 사용할 수 있다는 의미입니다. 사용자 정의 코드는 [`Executable.get_execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 및 [`Connection.get_execution_options()`](connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")와 같은 메서드를 사용하거나, 선택된 이벤트 훅 안에서 [`ConnectionEvents.before_execute.execution_options`](events.md#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute") 또는 [`ORMExecuteState.execution_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")와 같은 전용 `execution_options` 이벤트 매개변수를 사용하여 매개변수에 접근할 수 있습니다. 예를 들면 다음과 같습니다:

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
    - [`Connection.execution_options.stream_results`](connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") - 서버 측 커서를 사용하여 결과를 가져와야 함을 나타냅니다. 이 옵션은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 매개변수, 추가로 SQL 문 객체의 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.
    - [`Connection.execution_options.compiled_cache`](connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드의 [SQL 컴파일 캐시](connections.md#sql-caching) 역할을 할 딕셔너리를 나타냅니다. 문의 캐싱을 비활성화하려면 `None`으로 전달할 수 있습니다. 문 객체 안에 컴파일 캐시를 함께 전달하는 것은 바람직하지 않으므로 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")는 이 옵션을 받지 않습니다.
    - [`Connection.execution_options.schema_translate_map`](connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") - [스키마 변환 맵](connections.md#schema-translating) 기능이 사용하는 스키마 이름의 매핑입니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), 그리고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 구성 요소가 받습니다.

    더 보기

    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Connection.execute.execution_options`](connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute")

    [`Session.execute.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)get_execution_options() → _ExecuteOptions**
    *상속 원본*: [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.get_execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options") 메서드

    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

  ***attribute* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)options(options: ExecutableOption*) → Self**
    *상속 원본*: [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")의 [`Executable.options()`](selectable.md#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드

    이 문에 옵션을 적용합니다.

    일반적인 의미에서 옵션은 일반 SQL 컴파일러 체인 밖에서 문을 사용하는 시스템이 해석할 수 있는 모든 종류의 Python 객체입니다. 구체적으로 이러한 옵션은 ORM 쿼리에 “즉시 로드” 및 기타 로딩 동작을 적용하는 ORM 수준 옵션입니다.

    특정 종류의 문에 대한 특정 종류의 옵션에 관한 배경 설명은 해당 옵션 객체의 문서를 참고하세요.

    버전 1.4에서 변경: - added [`Executable.options()`](selectable.md#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") to
    Core statement objects towards the goal of allowing unified
    Core / ORM querying capabilities.

    더 보기

    [열 로딩 옵션](../orm/queryguide/columns.md#loading-columns) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

    [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - ORM 쿼리의 사용에 특화된 옵션을 다룹니다

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)params(*_ExecutableStatement__optionaldict: _CoreSingleExecuteParams | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ExecutableStatement`](selectable.md#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement")의 [`ExecutableStatement.params()`](selectable.md#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드

    제공된 bindparam 값을 가진 복사본을 반환합니다.

    bindparam 값이 주어진 딕셔너리로 설정된 이 Executable의 복사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo': None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo': 7}
    ```

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)self_group(*against: OperatorType | None = None*) → Self | Grouping[Any]**
    *상속 원본*: `AbstractTextClause`의 `AbstractTextClause.self_group()` 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.TString.self_group "sqlalchemy.sql.expression.TString.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.TString.self_group "sqlalchemy.sql.expression.TString.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.TString.`](#sqlalchemy.sql.expression.TString)unique_params(*_ClauseElement__optionaldict: Dict[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.unique_params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드

    [`bindparam()`](#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

***class* sqlalchemy.sql.expression.TryCast**
  *상속 원본*: [`sqlalchemy.sql.expression.Cast`](#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")

  TRY_CAST 표현식을 나타냅니다.

  [`TryCast`](#sqlalchemy.sql.expression.TryCast "sqlalchemy.sql.expression.TryCast") 사용에 관한 자세한 내용은 [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")에 있습니다.

  더 보기

  [`try_cast()`](#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")

  [데이터 캐스트와 타입 강제 변환](../tutorial/data_select.md#tutorial-casts)

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.sql.expression.TryCast.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |

  ***attribute* [`sqlalchemy.sql.expression.TryCast.`](#sqlalchemy.sql.expression.TryCast)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

***class* sqlalchemy.sql.expression.Tuple**
  *상속 원본*: [`sqlalchemy.sql.expression.ClauseList`](#sqlalchemy.sql.expression.ClauseList "sqlalchemy.sql.expression.ClauseList"), [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  SQL 튜플을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [self_group](#sqlalchemy.sql.expression.Tuple.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.Tuple.`](#sqlalchemy.sql.expression.Tuple)self_group(*against: OperatorType | None = None*) → Self**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.Tuple.self_group "sqlalchemy.sql.expression.Tuple.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.Tuple.self_group "sqlalchemy.sql.expression.Tuple.self_group") 메서드는 단순히 self를 반환합니다.

***class* sqlalchemy.sql.expression.WithinGroup**
  *상속 원본*: [`sqlalchemy.sql.expression.AggregateOrderBy`](#sqlalchemy.sql.expression.AggregateOrderBy "sqlalchemy.sql.expression.AggregateOrderBy")

  WITHIN GROUP (ORDER BY) 절을 나타냅니다.

  이는 `percentile_cont()`, `rank()`, `dense_rank()` 등을 포함한 이른바 “순서 집합 집계” 및 “가상 집합 집계” 함수에 대한 특별한 연산자입니다.

  PostgreSQL, Oracle Database, MS SQL Server와 같은 특정 데이터베이스 백엔드에서만 지원됩니다.

  [`WithinGroup`](#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구성 요소는 [`FunctionElement.within_group_type()`](functions.md#sqlalchemy.sql.functions.FunctionElement.within_group_type "sqlalchemy.sql.functions.FunctionElement.within_group_type") 메서드에서 자신의 타입을 추출합니다. 이것이 `None`을 반환하면 함수의 `.type`이 사용됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.sql.expression.WithinGroup.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |

  ***attribute* [`sqlalchemy.sql.expression.WithinGroup.`](#sqlalchemy.sql.expression.WithinGroup)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

***class* sqlalchemy.sql.elements.WrapsColumnExpression**
  *상속 원본*: [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  [`ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")를, 이미 이름이 있는 표현식에 대해 특별한 레이블 지정 동작을 갖는 래퍼로 정의하는 믹스인입니다.

  버전 1.4에 추가.

  더 보기

  [Improved column labeling for simple column expressions using CAST or similar](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4449)

***class* sqlalchemy.sql.expression.True_**
  *상속 원본*: `sqlalchemy.sql.expression.SingletonConstant`, `sqlalchemy.sql.roles.ConstExprRole`, [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  SQL 문에서 `true` 키워드 또는 이와 동등한 것을 나타냅니다.

  [`True_`](#sqlalchemy.sql.expression.True_ "sqlalchemy.sql.expression.True_")는 [`true()`](#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 함수를 통해 상수로 접근합니다.

***class* sqlalchemy.sql.expression.TypeCoerce**
  *상속 원본*: `sqlalchemy.sql.expression.WrapsColumnExpression`

  Python 쪽 타입 강제 변환 래퍼를 나타냅니다.

  [`TypeCoerce`](#sqlalchemy.sql.expression.TypeCoerce "sqlalchemy.sql.expression.TypeCoerce")는 [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수를 제공합니다. 사용법에 관한 자세한 내용은 해당 함수를 참고하세요.

  더 보기

  [`type_coerce()`](#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")

  [`cast()`](#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")

  | Member Name | 설명 |
  | --- | --- |
  | [self_group](#sqlalchemy.sql.expression.TypeCoerce.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.TypeCoerce.`](#sqlalchemy.sql.expression.TypeCoerce)self_group(*against: OperatorType | None = None*) → [TypeCoerce](#sqlalchemy.sql.expression.TypeCoerce "sqlalchemy.sql.expression.TypeCoerce")[_T]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.TypeCoerce.self_group "sqlalchemy.sql.expression.TypeCoerce.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.TypeCoerce.self_group "sqlalchemy.sql.expression.TypeCoerce.self_group") 메서드는 단순히 self를 반환합니다.

***class* sqlalchemy.sql.expression.UnaryExpression**
  *상속 원본*: [`sqlalchemy.sql.expression.ColumnElement`](#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")

  ‘단항’ 표현식을 정의합니다.

  단항 표현식에는 하나의 열 표현식과 하나의 연산자가 있습니다. 연산자는 열 표현식의 왼쪽(‘operator’라고 함) 또는 오른쪽(‘modifier’라고 함)에 놓일 수 있습니다.

  [`UnaryExpression`](#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression")은 [`desc()`](#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc"), [`asc()`](#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc"), [`distinct()`](#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct"), [`nulls_first()`](#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first"), [`nulls_last()`](#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")가 사용하는 것을 포함하여 여러 단항 연산자의 기반입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [self_group](#sqlalchemy.sql.expression.UnaryExpression.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |

  ***method* [`sqlalchemy.sql.expression.UnaryExpression.`](#sqlalchemy.sql.expression.UnaryExpression)self_group(*against: OperatorType | None = None*) → Self | Grouping[_T]**
    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.UnaryExpression.self_group "sqlalchemy.sql.expression.UnaryExpression.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.UnaryExpression.self_group "sqlalchemy.sql.expression.UnaryExpression.self_group") 메서드는 단순히 self를 반환합니다.

## 열 요소 타입 지정 유틸리티

타입 검사기의 지원을 향상시키기 위한, `sqlalchemy` 네임스페이스에서 임포트되는 독립 유틸리티 함수입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [NotNullable](#sqlalchemy.NotNullable)(val) | 열 또는 ORM 클래스의 타입을 널을 허용하지 않는 것으로 지정합니다. |
| [Nullable](#sqlalchemy.Nullable)(val) | 열 또는 ORM 클래스의 타입을 널을 허용하는 것으로 지정합니다. |

***function* sqlalchemy.NotNullable(*val: _TypedColumnClauseArgument[_T | None] | Type[_T] | None*) → _TypedColumnClauseArgument[_T]**
  열 또는 ORM 클래스의 타입을 널을 허용하지 않는 것으로 지정합니다.

  이는 select 및 기타 컨텍스트에서, 예를 들어 널을 허용하는 열에 대한 where 조건 때문에 열의 값이 null일 수 없음을 표현하는 데 사용할 수 있습니다:

  ```python
  stmt = select(NotNullable(A.value)).where(A.value.is_not(None))
  ```

  런타임에 이 메서드는 입력을 변경 없이 반환합니다.

  버전 2.0.20에 추가.

***function* sqlalchemy.Nullable(*val: _TypedColumnClauseArgument[_T]*) → _TypedColumnClauseArgument[_T | None]**
  열 또는 ORM 클래스의 타입을 널을 허용하는 것으로 지정합니다.

  이는 select 및 기타 컨텍스트에서, 예를 들어 외부 조인 때문에 열의 값이 null일 수 있음을 표현하는 데 사용할 수 있습니다:

  ```python
  stmt1 = select(A, Nullable(B)).outerjoin(A.bs)
  stmt2 = select(A.data, Nullable(B.data)).outerjoin(A.bs)
  ```

  런타임에 이 메서드는 입력을 변경 없이 반환합니다.

  버전 2.0.20에 추가.
