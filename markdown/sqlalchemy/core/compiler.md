<!-- 원문: https://docs.sqlalchemy.org/en/21/core/compiler.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 정의 SQL 구성 요소와 컴파일 확장

사용자 정의 ClauseElement와 컴파일러를 생성하기 위한 API를 제공합니다.

## 개요

사용법은 하나 이상의 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 서브클래스와, 그 컴파일을 정의하는 하나 이상의 콜러블을 생성하는 것입니다:

```python
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.sql.expression import ColumnClause

class MyColumn(ColumnClause):
    inherit_cache = True

@compiles(MyColumn)
def compile_mycolumn(element, compiler, **kw):
    return "[%s]" % element.name
```

위에서 `MyColumn`은 이름이 있는 열 객체의 기본 표현식 요소인 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 확장합니다. `compiles` 데코레이터는 객체가 문자열로 컴파일될 때 호출되도록 `MyColumn` 클래스에 자신을 등록합니다:

```python
from sqlalchemy import select

s = select(MyColumn("x"), MyColumn("y"))
print(str(s))
```

다음을 생성합니다.

```sql
SELECT [x], [y]
```

## 방언별 컴파일 규칙

컴파일러를 방언별로 만들 수도 있습니다. 사용 중인 방언에 적절한 컴파일러가 호출됩니다:

```python
from sqlalchemy.schema import DDLElement

class AlterColumn(DDLElement):
    inherit_cache = False

    def __init__(self, column, cmd):
        self.column = column
        self.cmd = cmd

@compiles(AlterColumn)
def visit_alter_column(element, compiler, **kw):
    return "ALTER COLUMN %s ..." % element.column.name

@compiles(AlterColumn, "postgresql")
def visit_alter_column(element, compiler, **kw):
    return "ALTER TABLE %s ALTER COLUMN %s ..." % (
        element.table.name,
        element.column.name,
    )
```

두 번째 `visit_alter_table`은 `postgresql` 방언을 사용할 때 호출됩니다.

## 사용자 정의 표현식 구성 요소의 하위 요소 컴파일하기

`compiler` 인수는 사용 중인 `Compiled` 객체입니다. 이 객체를 검사하여 `compiler.dialect`, `compiler.statement` 등 진행 중인 컴파일에 관한 모든 정보를 얻을 수 있습니다. [`SQLCompiler`](internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")와 [`DDLCompiler`](internals.md#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler")는 모두 포함된 어트리뷰트를 컴파일하는 데 사용할 수 있는 `process()` 메서드를 포함합니다:

```python
from sqlalchemy.sql.expression import Executable, ClauseElement

class InsertFromSelect(Executable, ClauseElement):
    inherit_cache = False

    def __init__(self, table, select):
        self.table = table
        self.select = select

@compiles(InsertFromSelect)
def visit_insert_from_select(element, compiler, **kw):
    return "INSERT INTO %s (%s)" % (
        compiler.process(element.table, asfrom=True, **kw),
        compiler.process(element.select, **kw),
    )

insert = InsertFromSelect(t1, select(t1).where(t1.c.x > 5))
print(insert)
```

다음을 생성합니다(가독성을 위해 서식을 지정함).

```sql
INSERT INTO mytable (
    SELECT mytable.x, mytable.y, mytable.z
    FROM mytable
    WHERE mytable.x > :x_1
)
```

참고

위 `InsertFromSelect` 구성 요소는 예제일 뿐이며, 이 실제 기능은 이미 [`Insert.from_select()`](dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 메서드를 사용하여 이용할 수 있습니다.

### SQL 컴파일러와 DDL 컴파일러 간 교차 컴파일

SQL 구성 요소와 DDL 구성 요소는 각각 다른 기본 컴파일러인 `SQLCompiler`와 `DDLCompiler`를 사용하여 컴파일됩니다. DDL 표현식 안에서 SQL 표현식의 컴파일 규칙에 접근해야 하는 경우가 흔히 있습니다. 이러한 이유로 `DDLCompiler`에는 접근자 `sql_compiler`가 포함되어 있으며, 아래에서는 이를 사용하여 SQL 표현식을 포함하는 CHECK 제약 조건을 생성합니다:

```python
@compiles(MyConstraint)
def compile_my_constraint(constraint, ddlcompiler, **kw):
    kw["literal_binds"] = True
    return "CONSTRAINT %s CHECK (%s)" % (
        constraint.name,
        ddlcompiler.sql_compiler.process(constraint.expression, **kw),
    )
```

위에서는 `SQLCompiler.process()`가 호출하는 처리 단계에 추가 플래그인 `literal_binds` 플래그를 추가합니다. 이는 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체 또는 문자열이나 정수를 참조하는 것과 같은 기타 “리터럴” 객체를 참조하는 모든 SQL 표현식을, 바인딩된 매개변수로 참조하지 않고 **제자리에** 렌더링해야 함을 나타냅니다. DDL을 내보낼 때는 일반적으로 바인딩된 매개변수가 지원되지 않습니다.

## 기존 구성 요소의 기본 컴파일 변경하기

컴파일러 확장은 기존 구성 요소에도 똑같이 적용됩니다. 내장 SQL 구성 요소의 컴파일을 재정의할 때는 적절한 클래스에 @compiles 데코레이터를 호출합니다(`insert()`나 `select()`와 같은 생성 함수가 아니라 반드시 클래스, 즉 `Insert`나 `Select`를 사용하세요).

새 컴파일 함수 안에서 “원래” 컴파일 루틴을 사용하려면 적절한 visit_XXX 메서드를 사용하세요. compiler.process()는 재정의하는 루틴을 호출하여 무한 루프를 일으키기 때문입니다. 예를 들어 모든 insert 문에 “접두사”를 추가하려면 다음과 같이 합니다:

```python
from sqlalchemy.sql.expression import Insert

@compiles(Insert)
def prefix_inserts(insert, compiler, **kw):
    return compiler.visit_insert(insert.prefix_with("some prefix"), **kw)
```

위 컴파일러는 컴파일될 때 모든 INSERT 문 앞에 “some prefix”를 붙입니다.

## 타입의 컴파일 변경하기

`compiler`는 타입에도 동작합니다. 아래에서는 `String`/`VARCHAR`에 대해 MS-SQL 전용 ‘max’ 키워드를 구현합니다:

```python
@compiles(String, "mssql")
@compiles(VARCHAR, "mssql")
def compile_varchar(element, compiler, **kw):
    if element.length == "max":
        return "VARCHAR('max')"
    else:
        return compiler.visit_VARCHAR(element, **kw)

foo = Table("foo", metadata, Column("data", VARCHAR("max")))
```

## 서브클래싱 지침

컴파일러 확장을 사용하는 데 큰 부분을 차지하는 것은 SQLAlchemy 표현식 구성 요소를 서브클래싱하는 것입니다. 이를 더 쉽게 하기 위해 expression 및 schema 패키지에는 일반적인 작업을 위한 “기본 클래스” 집합이 있습니다. 개요는 다음과 같습니다.

- [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") - 루트 표현식 클래스입니다. 모든 SQL 표현식을 이 기본 클래스에서 파생할 수 있으며, 특수한 INSERT 문과 같은 더 긴 구성 요소에는 아마도 가장 좋은 선택입니다.
- [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") - 모든 “열과 비슷한” 요소의 루트입니다. SELECT 문의 “열” 절(및 order by와 group by)에 넣을 모든 것을 여기에서 파생할 수 있습니다. 객체에는 자동으로 Python “비교” 동작이 생깁니다.

  [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 클래스에는 표현식의 반환 타입인 `type` 멤버가 있는 것이 좋습니다. 이는 생성자에서 인스턴스 수준으로 설정하거나, 일반적으로 상수이면 클래스 수준에서 설정할 수 있습니다:

  ```python
  class timestamp(ColumnElement):
      type = TIMESTAMP()
      inherit_cache = True
  ```
- [`FunctionElement`](functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement") - `ColumnElement`와 “from 절”과 비슷한 객체의 혼합이며, SQL 함수 또는 저장 프로시저 종류의 호출을 나타냅니다. 대부분의 데이터베이스가 “SELECT FROM <some function>”과 같은 문을 지원하므로 `FunctionElement`는 `select()` 구성 요소의 FROM 절에서 사용할 수 있는 기능을 추가합니다:

  ```python
  from sqlalchemy.sql.expression import FunctionElement

  class coalesce(FunctionElement):
      name = "coalesce"
      inherit_cache = True

  @compiles(coalesce)
  def compile(element, compiler, **kw):
      return "coalesce(%s)" % compiler.process(element.clauses, **kw)

  @compiles(coalesce, "oracle")
  def compile(element, compiler, **kw):
      if len(element.clauses) > 2:
          raise TypeError(
              "coalesce only supports two arguments on " "Oracle Database"
          )
      return "nvl(%s)" % compiler.process(element.clauses, **kw)
  ```
- [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") - CREATE TABLE, ALTER TABLE 등과 같은 모든 DDL 표현식의 루트입니다. [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 서브클래스의 컴파일은 [`SQLCompiler`](internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")가 아니라 [`DDLCompiler`](internals.md#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler")가 수행합니다. [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")는 [`DDLEvents.before_create()`](events.md#sqlalchemy.events.DDLEvents.before_create "sqlalchemy.events.DDLEvents.before_create") 및 [`DDLEvents.after_create()`](events.md#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create")와 같은 이벤트 훅과 함께 이벤트 훅으로도 사용할 수 있으며, CREATE TABLE 및 DROP TABLE 과정 중에 구성 요소가 자동으로 호출되게 할 수 있습니다.

  더 보기

  [DDL 사용자 정의하기](ddl.md#metadata-ddl-toplevel) - [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 객체(그 자체가 [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 인스턴스임)를 [`DDLEvents`](events.md#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents") 이벤트 훅과 연관시키는 예제를 포함합니다.
- [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") - `execute()` 메서드에 직접 전달할 수 있는 “독립형” SQL 문을 나타내는 모든 표현식 클래스에 사용해야 하는 믹스인입니다. `DDLElement`와 `FunctionElement`에는 이미 암묵적으로 포함되어 있습니다.

위 구성 요소의 대부분은 SQL 문 캐싱에도 응답합니다. 서브클래싱된 구성 요소에서는 객체의 캐싱 동작을 정의하는 것이 좋으며, 이는 보통 플래그 `inherit_cache`를 `False` 또는 `True` 값으로 설정하는 것을 의미합니다. 배경 설명은 다음 절인 [사용자 정의 구성 요소의 캐싱 지원 활성화하기](#compilerext-caching)을 참고하세요.

## 사용자 정의 구성 요소의 캐싱 지원 활성화하기

SQLAlchemy 1.4부터는 동등한 SQL 구성 요소가 문의 결과를 가져오는 데 사용되는 다른 구조적 정보와 함께 문자열화된 형태를 캐시할 수 있게 하는 [SQL 컴파일 캐싱 기능](connections.md#sql-caching)이 포함되어 있습니다.

[Object will not produce a cache key, Performance Implications](../errors.md#caching-caveats)에서 설명하는 이유로, 이 캐싱 시스템의 구현은 사용자 정의 SQL 구성 요소 및/또는 서브클래스를 캐싱 시스템에 포함하는 데 보수적인 접근 방식을 취합니다. 여기에는 이 확장의 모든 예제를 포함한 사용자 정의 SQL 구성 요소는 캐싱이 가능하다고 명시적으로 선언하지 않는 한 기본적으로 캐싱에 참여하지 않는다는 점이 포함됩니다. [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 특정 서브클래스의 클래스 수준에서 `True`로 설정하면, 바로 위 상위 클래스의 캐시 키 생성 방식을 사용하여 이 클래스의 인스턴스를 안전하게 캐시할 수 있음을 나타냅니다. 이는 예를 들어 앞에서 보여 준 “개요” 예제에 적용됩니다:

```python
class MyColumn(ColumnClause):
    inherit_cache = True

@compiles(MyColumn)
def compile_mycolumn(element, compiler, **kw):
    return "[%s]" % element.name
```

위에서 `MyColumn` 클래스에는 SQL 컴파일에 영향을 주는 새로운 상태가 포함되어 있지 않습니다. `MyColumn` 인스턴스의 캐시 키는 상위 클래스인 `ColumnClause`의 캐시 키를 활용하며, 이는 객체의 클래스(`MyColumn`), 문자열 이름, 데이터 타입을 고려한다는 의미입니다:

```python
>>> MyColumn("some_name", String())._generate_cache_key()
CacheKey(
    key=('0', <class '__main__.MyColumn'>,
    'name', 'some_name',
    'type', (<class 'sqlalchemy.sql.sqltypes.String'>,
             ('length', None), ('collation', None))
), bindparams=[])
```

[`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 서브클래스 및 사용자 정의 SQL 데이터 타입과 같이 **더 큰 여러 문 안에서 구성 요소로 자유롭게 사용될** 가능성이 높은 객체의 경우, **가능한 한 캐싱을 활성화하는 것**이 중요합니다. 그렇지 않으면 성능에 부정적인 영향을 줄 수 있습니다.

SQL 컴파일에 영향을 주는 상태를 **포함하는** 객체의 예는 [사용자 정의 표현식 구성 요소의 하위 요소 컴파일하기](#compilerext-compiling-subelements)에서 보여 준 것입니다. 이는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 함께 결합하는 “INSERT FROM SELECT” 구성 요소이며, 각각은 구성 요소의 SQL 문자열 생성에 독립적으로 영향을 줍니다. 이 클래스의 경우 예제는 단순히 캐싱에 참여하지 않음을 보여 줍니다:

```python
class InsertFromSelect(Executable, ClauseElement):
    inherit_cache = False

    def __init__(self, table, select):
        self.table = table
        self.select = select

@compiles(InsertFromSelect)
def visit_insert_from_select(element, compiler, **kw):
    return "INSERT INTO %s (%s)" % (
        compiler.process(element.table, asfrom=True, **kw),
        compiler.process(element.select, **kw),
    )
```

위 `InsertFromSelect`가 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 캐시 키를 함께 조합한 캐시 키를 생성하도록 만드는 것도 가능하지만, 이를 위한 API는 현재 완전히 공개되어 있지 않습니다. 그러나 특정 연산에 단독으로만 사용되는 “INSERT FROM SELECT” 구성 요소의 경우 캐싱은 이전 예제만큼 중요하지 않습니다.

“INSERT FROM SELECT”와 같은 사용자 정의 [DML](../glossary.md#term-DML) 구성 요소처럼 **비교적 단독으로 사용되며 일반적으로 독립적인** 객체의 경우, 그러한 구성 요소에 캐싱이 없어도 해당 특정 연산에만 국한된 영향을 주므로 **캐싱은 일반적으로 덜 중요합니다**.

## 추가 예제

### “UTC 타임스탬프” 함수

시간이 UTC 시간이 되도록 적절한 변환을 적용한다는 점을 제외하면 “CURRENT_TIMESTAMP”처럼 동작하는 함수입니다. 타임스탬프는 관계형 데이터베이스에 시간대 없이 UTC로 저장하는 것이 가장 좋습니다. UTC를 사용하면 일광 절약 시간이 끝나는 시각에 데이터베이스가 시간이 거꾸로 갔다고 판단하지 않습니다. 시간대를 사용하지 않는 것은 시간대가 문자 인코딩과 비슷하기 때문입니다. 즉 애플리케이션의 끝점에서만 적용하는 것이 가장 좋습니다(사용자 입력 시 UTC로 변환하고, 표시할 때 원하는 시간대를 다시 적용합니다).

PostgreSQL과 Microsoft SQL Server의 경우:

```python
from sqlalchemy.sql import expression
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.types import DateTime

class utcnow(expression.FunctionElement):
    type = DateTime()
    inherit_cache = True

@compiles(utcnow, "postgresql")
def pg_utcnow(element, compiler, **kw):
    return "TIMEZONE('utc', CURRENT_TIMESTAMP)"

@compiles(utcnow, "mssql")
def ms_utcnow(element, compiler, **kw):
    return "GETUTCDATE()"
```

사용 예제:

```python
from sqlalchemy import Table, Column, Integer, String, DateTime, MetaData

metadata = MetaData()
event = Table(
    "event",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("description", String(50), nullable=False),
    Column("timestamp", DateTime, server_default=utcnow()),
)
```

### “GREATEST” 함수

“GREATEST” 함수는 임의 개수의 인수를 받아 가장 큰 값을 가진 인수를 반환합니다. Python의 `max` 함수와 동등합니다. SQL 표준 버전과, 두 개의 인수만 수용하는 CASE 기반 버전은 다음과 같습니다:

```python
from sqlalchemy.sql import expression, case
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.types import Numeric

class greatest(expression.FunctionElement):
    type = Numeric()
    name = "greatest"
    inherit_cache = True

@compiles(greatest)
def default_greatest(element, compiler, **kw):
    return compiler.visit_function(element)

@compiles(greatest, "sqlite")
@compiles(greatest, "mssql")
@compiles(greatest, "oracle")
def case_greatest(element, compiler, **kw):
    arg1, arg2 = list(element.clauses)
    return compiler.process(case((arg1 > arg2, arg1), else_=arg2), **kw)
```

사용 예제:

```python
Session.query(Account).filter(
    greatest(Account.checking_balance, Account.savings_balance) > 10000
)
```

### “false” 표현식

“false” 상수 표현식을 렌더링하며, “false” 상수가 없는 플랫폼에서는 “0”으로 렌더링합니다:

```python
from sqlalchemy.sql import expression
from sqlalchemy.ext.compiler import compiles

class sql_false(expression.ColumnElement):
    inherit_cache = True

@compiles(sql_false)
def default_false(element, compiler, **kw):
    return "false"

@compiles(sql_false, "mssql")
@compiles(sql_false, "mysql")
@compiles(sql_false, "oracle")
def int_false(element, compiler, **kw):
    return "0"
```

사용 예제:

```python
from sqlalchemy import select, union_all

exp = union_all(
    select(users.c.name, sql_false().label("enrolled")),
    select(customers.c.name, customers.c.enrolled),
)
```

| 객체 이름 | 설명 |
| --- | --- |
| [compiles](#sqlalchemy.ext.compiler.compiles)(class_, *specs) | 함수를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 타입의 컴파일러로 등록합니다. |
| [deregister](#sqlalchemy.ext.compiler.deregister)(class_) | 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 타입과 연관된 모든 사용자 정의 컴파일러를 제거합니다. |
| [SyntaxExtension](#sqlalchemy.sql.SyntaxExtension) | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")도 함께 확장할 때, 미리 설정된 SQL 삽입 지점을 활용하여 SQLAlchemy 문 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")에 적용할 수 있는 단위를 정의합니다. |

***function* sqlalchemy.ext.compiler.compiles(*class_: Type[Any]*, specs: str*) → Callable[[_F], _F]**
  함수를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 타입의 컴파일러로 등록합니다.

***function* sqlalchemy.ext.compiler.deregister(*class_: Type[Any]*) → None**
  주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 타입과 연관된 모든 사용자 정의 컴파일러를 제거합니다.

***class* sqlalchemy.sql.SyntaxExtension**
  *상속 원본*: `sqlalchemy.sql.roles.SyntaxExtensionRole`

  [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")도 함께 확장할 때, 미리 설정된 SQL 삽입 지점을 활용하여 SQLAlchemy 문 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")에 적용할 수 있는 단위를 정의합니다.

  버전 2.1에 추가.

  더 보기

  [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

  | Member Name | 설명 |
  | --- | --- |
  | [append_replacing_same_type](#sqlalchemy.sql.SyntaxExtension.append_replacing_same_type)() | 기존 항목에서 같은 타입의 다른 모든 요소를 제거하고 `self`를 리스트에 추가하기 위해 [`Select.apply_syntax_extension_point.apply_fn`](selectable.md#sqlalchemy.sql.expression.Select.apply_syntax_extension_point.params.apply_fn "sqlalchemy.sql.expression.Select.apply_syntax_extension_point")으로 사용할 수 있는 유틸리티 함수입니다. |
  | [apply_to_delete](#sqlalchemy.sql.SyntaxExtension.apply_to_delete)() | 이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")에 적용합니다 |
  | [apply_to_insert](#sqlalchemy.sql.SyntaxExtension.apply_to_insert)() | 이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")에 적용합니다 |
  | [apply_to_select](#sqlalchemy.sql.SyntaxExtension.apply_to_select)() | 이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 적용합니다 |
  | [apply_to_update](#sqlalchemy.sql.SyntaxExtension.apply_to_update)() | 이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")에 적용합니다 |

  ***method* [`sqlalchemy.sql.SyntaxExtension.`](#sqlalchemy.sql.SyntaxExtension)append_replacing_same_type(*existing: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]*) → [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]**
    기존 항목에서 같은 타입의 다른 모든 요소를 제거하고 `self`를 리스트에 추가하기 위해 [`Select.apply_syntax_extension_point.apply_fn`](selectable.md#sqlalchemy.sql.expression.Select.apply_syntax_extension_point.params.apply_fn "sqlalchemy.sql.expression.Select.apply_syntax_extension_point")으로 사용할 수 있는 유틸리티 함수입니다.

    이는 다음과 동등합니다:

    ```python
    stmt.apply_syntax_extension_point(
        lambda existing: [
            *(e for e in existing if not isinstance(e, ReplaceOfTypeExt)),
            self,
        ],
        "post_criteria",
    )
    ```

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

    [`Select.apply_syntax_extension_point()`](selectable.md#sqlalchemy.sql.expression.Select.apply_syntax_extension_point "sqlalchemy.sql.expression.Select.apply_syntax_extension_point") 및 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")의 동등한 메서드

  ***method* [`sqlalchemy.sql.SyntaxExtension.`](#sqlalchemy.sql.SyntaxExtension)apply_to_delete(*delete_stmt: [Delete](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")*) → None**
    이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")에 적용합니다

  ***method* [`sqlalchemy.sql.SyntaxExtension.`](#sqlalchemy.sql.SyntaxExtension)apply_to_insert(*insert_stmt: [Insert](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")*) → None**
    이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")에 적용합니다

  ***method* [`sqlalchemy.sql.SyntaxExtension.`](#sqlalchemy.sql.SyntaxExtension)apply_to_select(*select_stmt: [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[_Ts]]*) → None**
    이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 적용합니다

  ***method* [`sqlalchemy.sql.SyntaxExtension.`](#sqlalchemy.sql.SyntaxExtension)apply_to_update(*update_stmt: [Update](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")*) → None**
    이 [`SyntaxExtension`](#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")에 적용합니다
