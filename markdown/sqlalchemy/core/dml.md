<!-- 원문: https://docs.sqlalchemy.org/en/21/core/dml.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 삽입, 업데이트, 삭제

INSERT, UPDATE, DELETE 문은 [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")에서 시작하는 계층 구조를 기반으로 합니다. [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 및 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소는 중간 단계인 [`ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")를 기반으로 합니다.

## DML 기본 생성자

최상위 “INSERT”, “UPDATE”, “DELETE” 생성자입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [delete](#sqlalchemy.sql.expression.delete)(table) | [`Delete`](#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 객체를 생성합니다. |
| [insert](#sqlalchemy.sql.expression.insert)(table) | [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체를 생성합니다. |
| [update](#sqlalchemy.sql.expression.update)(table) | [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체를 생성합니다. |

***function* sqlalchemy.sql.expression.delete(*table: _DMLTableArgument*) → [Delete](#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")**
  [`Delete`](#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 객체를 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import delete

  stmt = delete(user_table).where(user_table.c.id == 5)
  ```

  비슷한 기능을 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`TableClause.delete()`](selectable.md#sqlalchemy.sql.expression.TableClause.delete "sqlalchemy.sql.expression.TableClause.delete") 메서드를 통해 사용할 수 있습니다.

  **매개변수:**
    **table** – 행을 삭제할 테이블입니다.

  더 보기

  [UPDATE 문과 DELETE 문 사용하기](../tutorial/data_update.md#tutorial-core-update-delete) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

***function* sqlalchemy.sql.expression.insert(*table: _DMLTableArgument*) → [Insert](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")**
  [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체를 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import insert

  stmt = insert(user_table).values(name="username", fullname="Full Username")
  ```

  비슷한 기능을 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`TableClause.insert()`](selectable.md#sqlalchemy.sql.expression.TableClause.insert "sqlalchemy.sql.expression.TableClause.insert") 메서드를 통해 사용할 수 있습니다.

  더 보기

  [INSERT 문 사용하기](../tutorial/data_insert.md#tutorial-core-insert) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  **매개변수:**
    - **table** – 삽입의 대상인 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")입니다.
    - **values** – 삽입할 값의 컬렉션입니다. 여기에서 허용되는 형식에 관한 설명은 [`Insert.values()`](#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 참고하세요. 완전히 생략할 수 있습니다. [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달된 매개변수를 기반으로 실행 시점에 VALUES 절을 동적으로 렌더링하기도 합니다.
    - **inline** – True이면 문 안에 제공될 SQL 생성 기본값을 조회하려고 하지 않습니다. 특히 이를 통해 SQL 표현식을 미리 실행할 필요 없이 문 안에 ‘인라인’으로 렌더링할 수 있습니다. “returning”을 지원하는 백엔드에서는 문에 대한 “암묵적 returning” 기능을 끕니다.

  [`insert.values`](#sqlalchemy.sql.expression.insert.params.values "sqlalchemy.sql.expression.insert")와 컴파일 시점 바인드 매개변수가 모두 있으면, 컴파일 시점 바인드 매개변수가 [`insert.values`](#sqlalchemy.sql.expression.insert.params.values "sqlalchemy.sql.expression.insert") 안에 지정된 정보를 키별로 재정의합니다.

  [`Insert.values`](#sqlalchemy.sql.expression.Insert.params.values "sqlalchemy.sql.expression.Insert") 안의 키는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이거나 그 문자열 식별자일 수 있습니다. 각 키는 다음 중 하나를 참조할 수 있습니다.

  - 리터럴 데이터 값(즉 문자열, 숫자 등)
  - Column 객체
  - SELECT 문

  이 `INSERT` 문의 테이블을 참조하는 `SELECT` 문을 지정하면, 그 문은 `INSERT` 문에 대해 상관됩니다.

  더 보기

  [INSERT 문 사용하기](../tutorial/data_insert.md#tutorial-core-insert) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

***function* sqlalchemy.sql.expression.update(*table: _DMLTableArgument*) → [Update](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")**
  [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체를 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import update

  stmt = (
      update(user_table).where(user_table.c.id == 5).values(name="user #5")
  )
  ```

  비슷한 기능을 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`TableClause.update()`](selectable.md#sqlalchemy.sql.expression.TableClause.update "sqlalchemy.sql.expression.TableClause.update") 메서드를 통해 사용할 수 있습니다.

  **매개변수:**
    **table** – 업데이트할 데이터베이스 테이블을 나타내는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다.

  더 보기

  [UPDATE 문과 DELETE 문 사용하기](../tutorial/data_update.md#tutorial-core-update-delete) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

## DML 클래스 문서

[DML 기본 생성자](#dml-foundational-consructors)에 나열된 생성자의 클래스 문서입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [Delete](#sqlalchemy.sql.expression.Delete) | DELETE 구성 요소를 나타냅니다. |
| [Insert](#sqlalchemy.sql.expression.Insert) | INSERT 구성 요소를 나타냅니다. |
| [Update](#sqlalchemy.sql.expression.Update) | Update 구성 요소를 나타냅니다. |
| [UpdateBase](#sqlalchemy.sql.expression.UpdateBase) | `INSERT`, `UPDATE`, `DELETE` 문의 기반을 이룹니다. |
| [ValuesBase](#sqlalchemy.sql.expression.ValuesBase) | INSERT 및 UPDATE 구성 요소에 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 지원을 제공합니다. |

***class* sqlalchemy.sql.expression.Delete**
  *상속 원본*: `sqlalchemy.sql.expression.DMLWhereBase`, [`sqlalchemy.sql.expression.UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase"), `sqlalchemy.sql.expression.HasSyntaxExtensions`

  DELETE 구성 요소를 나타냅니다.

  [`Delete`](#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 객체는 [`delete()`](#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 함수를 사용하여 생성합니다.

  사용할 수 있는 확장 지점은 다음과 같습니다.

  - `post_criteria`: `WHERE` 절 뒤에 추가 로직을 적용합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [where](#sqlalchemy.sql.expression.Delete.where)() | 주어진 표현식(들)이 WHERE 절에 추가된 새 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다. |
  | [filter](#sqlalchemy.sql.expression.Delete.filter)() | [`where()`](#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where") 메서드의 동의어입니다. |
  | [filter_by](#sqlalchemy.sql.expression.Delete.filter_by)() | 키워드 표현식을 사용하여 주어진 필터링 기준을 이 DML 문에 WHERE 절로 적용합니다. |
  | [with_dialect_options](#sqlalchemy.sql.expression.Delete.with_dialect_options)() | 이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다. |
  | [returning](#sqlalchemy.sql.expression.Delete.returning)() | 이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다. |
  | [ext](#sqlalchemy.sql.expression.Delete.ext)() | 이 문에 SQL 구문 확장을 적용합니다. |
  | [apply_syntax_extension_point](#sqlalchemy.sql.expression.Delete.apply_syntax_extension_point)() | 알려진 확장 지점에 [`SyntaxExtension`](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 적용합니다. |
  | [using](#sqlalchemy.sql.expression.Delete.using)() | 이 DELETE에 하나 이상의 명시적 `USING` 표현식을 추가합니다. |

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)where(whereclause: _ColumnExpressionArgument[bool]*) → Self**
    *상속 원본*: `DMLWhereBase`의 `DMLWhereBase.where()` 메서드

    주어진 표현식(들)이 WHERE 절에 추가된 새 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다.

    [`Update.where()`](#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where")와 [`Delete.where()`](#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where")는 모두 데이터베이스별 `UPDATE...FROM` 및 `DELETE..USING`을 포함한 다중 테이블 형식을 지원합니다. 다중 테이블을 지원하지 않는 백엔드에서 여러 테이블을 사용하는, 백엔드에 구애받지 않는 접근 방식은 상관 서브쿼리를 활용하는 것입니다. 예제는 아래에 링크된 튜토리얼 절을 참고하세요.

    더 보기

    [상관 업데이트](../tutorial/data_update.md#tutorial-correlated-updates)

    [UPDATE..FROM](../tutorial/data_update.md#tutorial-update-from)

    [여러 테이블 삭제](../tutorial/data_update.md#tutorial-multi-table-deletes)

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)filter(criteria: ExpressionElementRole[Any]*) → Self**
    *상속 원본*: `DMLWhereBase`의 `DMLWhereBase.filter()` 메서드

    [`where()`](#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where") 메서드의 동의어입니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)filter_by(*kwargs: Any*) → Self**
    *상속 원본*: `DMLWhereBase`의 `DMLWhereBase.filter_by()` 메서드

    키워드 표현식을 사용하여 주어진 필터링 기준을 이 DML 문에 WHERE 절로 적용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = update(User).filter_by(name="some name").values(fullname="New Name")
    ```

    쉼표로 구분하여 여러 기준을 지정할 수 있으며, 그 효과로 기준들이 [`and_()`](sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수를 사용하여 결합됩니다:

    ```python
    stmt = delete(User).filter_by(name="some name", id=5)
    ```

    키워드 표현식은 문의 **FROM 절에 있는 모든 엔티티**를 검색하여 추출됩니다.

    버전 2.1에서 변경: 이제 `DMLWhereBase.filter_by()`는 [`Select.filter_by()`](selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")와 일관되게 모든 FROM 절 엔티티를 검색합니다.

    더 보기

    [`where()`](#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where") - SQL 표현식으로 필터링합니다.

    [`Select.filter_by()`](selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)with_dialect_options(*opt: Any*) → Self**
    *상속 원본*: [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")의 [`UpdateBase.with_dialect_options()`](#sqlalchemy.sql.expression.UpdateBase.with_dialect_options "sqlalchemy.sql.expression.UpdateBase.with_dialect_options") 메서드

    이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다.

    e.g.:

    ```python
    upd = table.update().dialect_options(mysql_limit=10)
    ```

    버전 1.4에 추가: - this method supersedes the dialect options
    associated with the constructor.

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)returning(cols: _ColumnsClauseArgument[Any]*, *sort_by_parameter_order: bool = False*, *_UpdateBase__kw: Any*) → [UpdateBase](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")**
    *상속 원본*: [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")의 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드

    이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다.

    e.g.:

    ```pycon+sql
    >>> stmt = (
    ...     table.update()
    ...     .where(table.c.data == "value")
    ...     .values(status="X")
    ...     .returning(table.c.server_flag, table.c.updated_timestamp)
    ... )
    >>> print(stmt)
    UPDATE some_table SET status=:status
    WHERE some_table.data = :data_1
    RETURNING some_table.server_flag, some_table.updated_timestamp
    ```

    메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    버전 1.4.0b2에 추가: 메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    주어진 열 표현식 컬렉션은 INSERT, UPDATE 또는 DELETE의 대상인 테이블에서 파생된 것이어야 합니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 일반적이지만 요소는 표현식일 수도 있습니다.

    ```pycon+sql
    >>> stmt = table.insert().returning(
    ...     (table.c.first_name + " " + table.c.last_name).label("fullname")
    ... )
    >>> print(stmt)
    INSERT INTO some_table (first_name, last_name)
    VALUES (:first_name, :last_name)
    RETURNING some_table.first_name || :first_name_1 || some_table.last_name AS fullname
    ```

    컴파일 시 RETURNING 절 또는 데이터베이스의 이에 상응하는 절이 문 안에 렌더링됩니다. INSERT와 UPDATE의 경우 값은 새로 삽입/업데이트된 값입니다. DELETE의 경우 값은 삭제된 행의 값입니다.

    실행 시 반환될 열의 값은 결과 집합을 통해 사용할 수 있으며, [`CursorResult.fetchone()`](connections.md#sqlalchemy.engine.CursorResult.fetchone "sqlalchemy.engine.CursorResult.fetchone") 및 이와 비슷한 메서드를 사용하여 순회할 수 있습니다. 값 반환을 네이티브로 지원하지 않는 DBAPI(즉 cx_oracle)의 경우, SQLAlchemy는 합리적인 수준의 동작 중립성을 제공하기 위해 결과 수준에서 이 동작을 근사합니다.

    모든 데이터베이스/DBAPI가 RETURNING을 지원하지는 않는다는 점에 유의하세요. 지원하지 않는 백엔드에서는 컴파일 및/또는 실행 시 예외가 발생합니다. 지원하는 백엔드에서도 executemany() 및 여러 행을 반환하는 기타 문에 대한 제한을 포함하여 백엔드마다 기능이 크게 다릅니다. RETURNING을 사용할 수 있는지 판단하려면 사용 중인 데이터베이스의 문서 참고 사항을 읽어 보세요.

    **매개변수:**
      - ***cols** – 반환할 일련의 열, SQL 표현식 또는 테이블 전체 엔티티입니다.
      - **sort_by_parameter_order** –

        여러 매개변수 집합에 대해 실행되는 일괄 INSERT의 경우, 반환되는 행이 전달된 매개변수 집합의 순서에 대응하도록 RETURNING의 결과를 구성합니다. 이는 지원하는 방언의 [executemany](../glossary.md#term-executemany) 실행에만 적용되며, 일반적으로 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능을 활용합니다.

        버전 2.0.10에 추가.

        더 보기

        [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order) - 대량 INSERT의 RETURNING 행 정렬에 관한 배경 설명(Core 수준 설명)

        [RETURNING 레코드를 입력 데이터 순서와 상관시키기](../orm/queryguide/dml.md#orm-queryguide-bulk-insert-returning-ordered) - [ORM 대량 INSERT 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)와 함께 사용하는 예제(ORM 수준 설명)

    더 보기

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") - 단일 행 INSERT 또는 UPDATE에서 서버 측 기본값과 트리거를 효율적으로 가져오는 데 맞춘 대체 메서드.

    [INSERT…RETURNING](../tutorial/data_insert.md#tutorial-insert-returning) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)ext(*extension: [SyntaxExtension](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.base.SyntaxExtension")*) → Self**
    *상속 원본*: `HasSyntaxExtensions`의 `HasSyntaxExtensions.ext()` 메서드

    이 문에 SQL 구문 확장을 적용합니다.

    SQL 구문 확장은 SQL 문의 특정 부분에 놓이는, 공급업체별 구문 구성 요소를 정의하는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체입니다. 예로는 PostgreSQL / SQLite의 “ON DUPLICATE KEY UPDATE”, PostgreSQL의 “DISTINCT ON”, UPDATE 및 DELETE 문에 적용할 수 있는 MySQL의 “LIMIT”와 같은 공급업체 확장이 있습니다.

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

    [`limit()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") - MySQL용 DML LIMIT

    [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") - PostgreSQL용 DISTINCT ON

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)apply_syntax_extension_point(*apply_fn: Callable[[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]], [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]]*, *position: _L*) → None**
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

    [`ext()`](#sqlalchemy.sql.expression.Delete.ext "sqlalchemy.sql.expression.Delete.ext")

  ***method* [`sqlalchemy.sql.expression.Delete.`](#sqlalchemy.sql.expression.Delete)using(froms: _FromClauseArgument*) → Self**
    이 DELETE에 하나 이상의 명시적 `USING` 표현식을 추가합니다.

    이 메서드는 MySQL의 `DELETE FROM table USING <join>` 형식과 같이 보조 FROM 표현식을 명시해야 하는, 백엔드별 다중 테이블 DELETE 형식에 사용할 수 있습니다.

    버전 2.1에 추가.

    더 보기

    [여러 테이블 삭제](../tutorial/data_update.md#tutorial-multi-table-deletes)

***class* sqlalchemy.sql.expression.Insert**
  *상속 원본*: [`sqlalchemy.sql.expression.ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase"), `sqlalchemy.sql.expression.HasSyntaxExtensions`

  INSERT 구성 요소를 나타냅니다.

  [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체는 [`insert()`](#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 함수를 사용하여 생성합니다.

  사용할 수 있는 확장 지점은 다음과 같습니다.

  - `post_values`: `VALUES` 절 뒤에 추가 로직을 적용합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [with_dialect_options](#sqlalchemy.sql.expression.Insert.with_dialect_options)() | 이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다. |
  | [values](#sqlalchemy.sql.expression.Insert.values)() | INSERT 문의 고정된 VALUES 절 또는 UPDATE의 SET 절을 지정합니다. |
  | [returning](#sqlalchemy.sql.expression.Insert.returning)() | 이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다. |
  | [ext](#sqlalchemy.sql.expression.Insert.ext)() | 이 문에 SQL 구문 확장을 적용합니다. |
  | [apply_syntax_extension_point](#sqlalchemy.sql.expression.Insert.apply_syntax_extension_point)() | 알려진 확장 지점에 [`SyntaxExtension`](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 적용합니다. |
  | [from_select](#sqlalchemy.sql.expression.Insert.from_select)() | `INSERT...FROM SELECT` 문을 나타내는 새 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 반환합니다. |
  | [inline](#sqlalchemy.sql.expression.Insert.inline)() | 이 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 “인라인”으로 만듭니다. |
  | [select](#sqlalchemy.sql.expression.Insert.select) | INSERT .. FROM SELECT를 위한 SELECT 문 |

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)with_dialect_options(*opt: Any*) → Self**
    *상속 원본*: [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")의 [`UpdateBase.with_dialect_options()`](#sqlalchemy.sql.expression.UpdateBase.with_dialect_options "sqlalchemy.sql.expression.UpdateBase.with_dialect_options") 메서드

    이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다.

    e.g.:

    ```python
    upd = table.update().dialect_options(mysql_limit=10)
    ```

    버전 1.4에 추가: - this method supersedes the dialect options
    associated with the constructor.

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)values(args: _DMLColumnKeyMapping[Any] | [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Any]*, *kwargs: Any*) → Self**
    *상속 원본*: [`ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")의 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드

    INSERT 문의 고정된 VALUES 절 또는 UPDATE의 SET 절을 지정합니다.

    [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 및 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소는 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달된 인수를 기반으로 실행 시점별로 VALUES 및/또는 SET 절의 형식을 지정하는 것을 지원한다는 점에 유의하세요. 그러나 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드를 사용하여 특정 매개변수 집합을 문에 “고정”할 수 있습니다.

    [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values")를 여러 번 호출하면, 전송된 새 매개변수를 포함하도록 매개변수 목록이 수정된 새 구성 요소가 매번 생성됩니다. 단일 매개변수 딕셔너리인 일반적인 경우, 새로 전달된 키가 이전 구성 요소의 같은 키를 교체합니다. 리스트 기반 “다중 값” 구성 요소의 경우, 각각의 새 값 리스트가 기존 값 리스트에 확장됩니다.

    **매개변수:**
      - ****kwargs** –

        VALUES 또는 SET 절에 렌더링될 값에 매핑된 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 문자열 키를 나타내는 키-값 쌍입니다:

        ```python
        users.insert().values(name="some name")

        users.update().where(users.c.id == 5).values(name="some name")
        ```
      - ***args** –

        키/값 매개변수를 전달하는 대신, 문의 VALUES 또는 SET 절을 형성하기 위해 딕셔너리, 튜플, 또는 딕셔너리나 튜플의 리스트를 단일 위치 인수로 전달할 수 있습니다. 허용되는 형식은 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소인지 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소인지에 따라 다릅니다.

        [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소 모두에 단일 딕셔너리를 전달할 수 있으며, 이는 kwargs 형식과 똑같이 동작합니다:

        ```python
        users.insert().values({"name": "some name"})

        users.update().values({"name": "some new name"})
        ```

        역시 두 형식 모두에 해당하지만 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소에서 더 일반적으로, 테이블의 모든 열에 대한 항목을 포함하는 튜플도 허용됩니다:

        ```python
        users.insert().values((5, "some name"))
        ```

        [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 딕셔너리 리스트 또는 전체 테이블 튜플을 전달받는 것도 지원하며, 이는 서버에서 덜 일반적인 SQL 구문인 “다중 값”을 렌더링합니다. 이 구문은 SQLite, PostgreSQL, MySQL과 같은 백엔드에서 지원되지만 다른 백엔드에서 반드시 지원되는 것은 아닙니다:

        ```python
        users.insert().values(
            [
                {"name": "some name"},
                {"name": "some other name"},
                {"name": "yet another name"},
            ]
        )
        ```

        위 형식은 다음과 비슷한 다중 VALUES 문을 렌더링합니다.

        ```sql
        INSERT INTO users (name) VALUES
                        (:name_1),
                        (:name_2),
                        (:name_3)
        ```

        **다중 값을 전달하는 것은 전통적인 executemany() 형식을 사용하는 것과 같지 않다**는 점에 반드시 유의해야 합니다. 위 구문은 일반적으로 사용되지 않는 **특별한** 구문입니다. 여러 행에 대해 INSERT 문을 내보내는 일반적인 방법은 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 다중 값 리스트를 전달하는 것이며, 이는 모든 데이터베이스 백엔드에서 지원되고 매우 많은 수의 매개변수에 대해 일반적으로 더 효율적입니다.

        > > 더 보기
        > >
        > > [여러 매개변수 보내기](../tutorial/dbapi_transactions.md#tutorial-multiple-parameters) - INSERT 및 기타 문에 대해 여러 매개변수 집합을 호출하는 전통적인 Core 방법의 소개.
        > >
        > > [INSERT는 보통 “values” 절을 자동으로 생성합니다](../tutorial/data_insert.md#tutorial-core-insert-values-clause) - 다중 값 구문의 대안을 자세히 설명하는 Insert 튜토리얼.
        >
        > UPDATE 구성 요소는 SET 매개변수를 특정 순서로 렌더링하는 것도 지원합니다. 이 기능에 대해서는 [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드를 참고하세요.
        >
        > > 더 보기
        > >
        > > [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values")

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)returning(cols: _ColumnsClauseArgument[Any]*, *sort_by_parameter_order: bool = False*, *_UpdateBase__kw: Any*) → [UpdateBase](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")**
    *상속 원본*: [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")의 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드

    이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다.

    e.g.:

    ```pycon+sql
    >>> stmt = (
    ...     table.update()
    ...     .where(table.c.data == "value")
    ...     .values(status="X")
    ...     .returning(table.c.server_flag, table.c.updated_timestamp)
    ... )
    >>> print(stmt)
    UPDATE some_table SET status=:status
    WHERE some_table.data = :data_1
    RETURNING some_table.server_flag, some_table.updated_timestamp
    ```

    메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    버전 1.4.0b2에 추가: 메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    주어진 열 표현식 컬렉션은 INSERT, UPDATE 또는 DELETE의 대상인 테이블에서 파생된 것이어야 합니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 일반적이지만 요소는 표현식일 수도 있습니다.

    ```pycon+sql
    >>> stmt = table.insert().returning(
    ...     (table.c.first_name + " " + table.c.last_name).label("fullname")
    ... )
    >>> print(stmt)
    INSERT INTO some_table (first_name, last_name)
    VALUES (:first_name, :last_name)
    RETURNING some_table.first_name || :first_name_1 || some_table.last_name AS fullname
    ```

    컴파일 시 RETURNING 절 또는 데이터베이스의 이에 상응하는 절이 문 안에 렌더링됩니다. INSERT와 UPDATE의 경우 값은 새로 삽입/업데이트된 값입니다. DELETE의 경우 값은 삭제된 행의 값입니다.

    실행 시 반환될 열의 값은 결과 집합을 통해 사용할 수 있으며, [`CursorResult.fetchone()`](connections.md#sqlalchemy.engine.CursorResult.fetchone "sqlalchemy.engine.CursorResult.fetchone") 및 이와 비슷한 메서드를 사용하여 순회할 수 있습니다. 값 반환을 네이티브로 지원하지 않는 DBAPI(즉 cx_oracle)의 경우, SQLAlchemy는 합리적인 수준의 동작 중립성을 제공하기 위해 결과 수준에서 이 동작을 근사합니다.

    모든 데이터베이스/DBAPI가 RETURNING을 지원하지는 않는다는 점에 유의하세요. 지원하지 않는 백엔드에서는 컴파일 및/또는 실행 시 예외가 발생합니다. 지원하는 백엔드에서도 executemany() 및 여러 행을 반환하는 기타 문에 대한 제한을 포함하여 백엔드마다 기능이 크게 다릅니다. RETURNING을 사용할 수 있는지 판단하려면 사용 중인 데이터베이스의 문서 참고 사항을 읽어 보세요.

    **매개변수:**
      - ***cols** – 반환할 일련의 열, SQL 표현식 또는 테이블 전체 엔티티입니다.
      - **sort_by_parameter_order** –

        여러 매개변수 집합에 대해 실행되는 일괄 INSERT의 경우, 반환되는 행이 전달된 매개변수 집합의 순서에 대응하도록 RETURNING의 결과를 구성합니다. 이는 지원하는 방언의 [executemany](../glossary.md#term-executemany) 실행에만 적용되며, 일반적으로 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능을 활용합니다.

        버전 2.0.10에 추가.

        더 보기

        [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order) - 대량 INSERT의 RETURNING 행 정렬에 관한 배경 설명(Core 수준 설명)

        [RETURNING 레코드를 입력 데이터 순서와 상관시키기](../orm/queryguide/dml.md#orm-queryguide-bulk-insert-returning-ordered) - [ORM 대량 INSERT 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)와 함께 사용하는 예제(ORM 수준 설명)

    더 보기

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") - 단일 행 INSERT 또는 UPDATE에서 서버 측 기본값과 트리거를 효율적으로 가져오는 데 맞춘 대체 메서드.

    [INSERT…RETURNING](../tutorial/data_insert.md#tutorial-insert-returning) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)ext(*extension: [SyntaxExtension](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.base.SyntaxExtension")*) → Self**
    *상속 원본*: `HasSyntaxExtensions`의 `HasSyntaxExtensions.ext()` 메서드

    이 문에 SQL 구문 확장을 적용합니다.

    SQL 구문 확장은 SQL 문의 특정 부분에 놓이는, 공급업체별 구문 구성 요소를 정의하는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체입니다. 예로는 PostgreSQL / SQLite의 “ON DUPLICATE KEY UPDATE”, PostgreSQL의 “DISTINCT ON”, UPDATE 및 DELETE 문에 적용할 수 있는 MySQL의 “LIMIT”와 같은 공급업체 확장이 있습니다.

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

    [`limit()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") - MySQL용 DML LIMIT

    [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") - PostgreSQL용 DISTINCT ON

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)apply_syntax_extension_point(*apply_fn: Callable[[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]], [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]]*, *position: _L*) → None**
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

    [`ext()`](#sqlalchemy.sql.expression.Insert.ext "sqlalchemy.sql.expression.Insert.ext")

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)from_select(*names: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_DMLColumnArgument]*, *select: [Selectable](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")*, *include_defaults: bool = True*) → Self**
    `INSERT...FROM SELECT` 문을 나타내는 새 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 반환합니다.

    e.g.:

    ```python
    sel = select(table1.c.a, table1.c.b).where(table1.c.c > 5)
    ins = table2.insert().from_select(["a", "b"], sel)
    ```

    **매개변수:**
      - **names** – 대상 열을 나타내는 문자열 열 이름 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 시퀀스입니다.
      - **select** – [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 또는 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 등과 같이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")로 해석되는 기타 구성 요소입니다. 이 FROM 절에서 반환되는 열의 순서는 `names` 매개변수로 전송된 열의 순서에 대응해야 합니다. 데이터베이스에 전달하기 전에 이를 확인하지는 않지만, 이러한 열 목록이 대응하지 않으면 데이터베이스가 일반적으로 예외를 발생시킵니다.
      - **include_defaults** –

        True이면, 이름 목록에 달리 지정되지 않은, [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 지정된 비서버 기본값과 SQL 표현식([열 INSERT/UPDATE 기본값](defaults.md#metadata-defaults-toplevel)에 문서화됨)이 INSERT 및 SELECT 문에 렌더링되어, 삽입될 데이터에 이러한 값도 포함됩니다.

        참고

        Python 콜러블 함수를 사용하는 Python 쪽 기본값은 전체 문에 대해 **한 번만** 호출되며, **행마다 호출되지 않습니다**.

  ***method* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)inline() → Self**
    이 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 “인라인”으로 만듭니다.

    설정하면 문 안에 제공될 SQL 생성 기본값을 조회하려고 하지 않습니다. 특히 이를 통해 SQL 표현식을 미리 실행할 필요 없이 문 안에 ‘인라인’으로 렌더링할 수 있습니다. “returning”을 지원하는 백엔드에서는 문에 대한 “암묵적 returning” 기능을 끕니다.

    버전 1.4에서 변경: 이제 [`Insert.inline`](#sqlalchemy.sql.expression.Insert.params.inline "sqlalchemy.sql.expression.Insert") 매개변수는 [`Insert.inline()`](#sqlalchemy.sql.expression.Insert.inline "sqlalchemy.sql.expression.Insert.inline") 메서드로 대체되었습니다.

  ***attribute* [`sqlalchemy.sql.expression.Insert.`](#sqlalchemy.sql.expression.Insert)select*: [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]] | None* *= None***
    INSERT .. FROM SELECT를 위한 SELECT 문

***class* sqlalchemy.sql.expression.Update**
  *상속 원본*: `sqlalchemy.sql.expression.DMLWhereBase`, [`sqlalchemy.sql.expression.ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase"), `sqlalchemy.sql.expression.HasSyntaxExtensions`

  Update 구성 요소를 나타냅니다.

  [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체는 [`update()`](#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 함수를 사용하여 생성합니다.

  사용할 수 있는 확장 지점은 다음과 같습니다.

  - `post_criteria`: `WHERE` 절 뒤에 추가 로직을 적용합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [returning](#sqlalchemy.sql.expression.Update.returning)() | 이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다. |
  | [where](#sqlalchemy.sql.expression.Update.where)() | 주어진 표현식(들)이 WHERE 절에 추가된 새 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다. |
  | [filter](#sqlalchemy.sql.expression.Update.filter)() | [`where()`](#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where") 메서드의 동의어입니다. |
  | [filter_by](#sqlalchemy.sql.expression.Update.filter_by)() | 키워드 표현식을 사용하여 주어진 필터링 기준을 이 DML 문에 WHERE 절로 적용합니다. |
  | [with_dialect_options](#sqlalchemy.sql.expression.Update.with_dialect_options)() | 이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다. |
  | [values](#sqlalchemy.sql.expression.Update.values)() | INSERT 문의 고정된 VALUES 절 또는 UPDATE의 SET 절을 지정합니다. |
  | [ext](#sqlalchemy.sql.expression.Update.ext)() | 이 문에 SQL 구문 확장을 적용합니다. |
  | [apply_syntax_extension_point](#sqlalchemy.sql.expression.Update.apply_syntax_extension_point)() | 알려진 확장 지점에 [`SyntaxExtension`](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")을 적용합니다. |
  | [inline](#sqlalchemy.sql.expression.Update.inline)() | 이 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 “인라인”으로 만듭니다. |
  | [ordered_values](#sqlalchemy.sql.expression.Update.ordered_values)() | 결과 UPDATE 문의 SET 절에서 유지될 명시적 매개변수 순서로 이 UPDATE 문의 VALUES 절을 지정합니다. |

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)returning(cols: _ColumnsClauseArgument[Any]*, *sort_by_parameter_order: bool = False*, *_UpdateBase__kw: Any*) → [UpdateBase](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")**
    *상속 원본*: [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")의 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드

    이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다.

    e.g.:

    ```pycon+sql
    >>> stmt = (
    ...     table.update()
    ...     .where(table.c.data == "value")
    ...     .values(status="X")
    ...     .returning(table.c.server_flag, table.c.updated_timestamp)
    ... )
    >>> print(stmt)
    UPDATE some_table SET status=:status
    WHERE some_table.data = :data_1
    RETURNING some_table.server_flag, some_table.updated_timestamp
    ```

    메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    버전 1.4.0b2에 추가: 메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    주어진 열 표현식 컬렉션은 INSERT, UPDATE 또는 DELETE의 대상인 테이블에서 파생된 것이어야 합니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 일반적이지만 요소는 표현식일 수도 있습니다.

    ```pycon+sql
    >>> stmt = table.insert().returning(
    ...     (table.c.first_name + " " + table.c.last_name).label("fullname")
    ... )
    >>> print(stmt)
    INSERT INTO some_table (first_name, last_name)
    VALUES (:first_name, :last_name)
    RETURNING some_table.first_name || :first_name_1 || some_table.last_name AS fullname
    ```

    컴파일 시 RETURNING 절 또는 데이터베이스의 이에 상응하는 절이 문 안에 렌더링됩니다. INSERT와 UPDATE의 경우 값은 새로 삽입/업데이트된 값입니다. DELETE의 경우 값은 삭제된 행의 값입니다.

    실행 시 반환될 열의 값은 결과 집합을 통해 사용할 수 있으며, [`CursorResult.fetchone()`](connections.md#sqlalchemy.engine.CursorResult.fetchone "sqlalchemy.engine.CursorResult.fetchone") 및 이와 비슷한 메서드를 사용하여 순회할 수 있습니다. 값 반환을 네이티브로 지원하지 않는 DBAPI(즉 cx_oracle)의 경우, SQLAlchemy는 합리적인 수준의 동작 중립성을 제공하기 위해 결과 수준에서 이 동작을 근사합니다.

    모든 데이터베이스/DBAPI가 RETURNING을 지원하지는 않는다는 점에 유의하세요. 지원하지 않는 백엔드에서는 컴파일 및/또는 실행 시 예외가 발생합니다. 지원하는 백엔드에서도 executemany() 및 여러 행을 반환하는 기타 문에 대한 제한을 포함하여 백엔드마다 기능이 크게 다릅니다. RETURNING을 사용할 수 있는지 판단하려면 사용 중인 데이터베이스의 문서 참고 사항을 읽어 보세요.

    **매개변수:**
      - ***cols** – 반환할 일련의 열, SQL 표현식 또는 테이블 전체 엔티티입니다.
      - **sort_by_parameter_order** –

        여러 매개변수 집합에 대해 실행되는 일괄 INSERT의 경우, 반환되는 행이 전달된 매개변수 집합의 순서에 대응하도록 RETURNING의 결과를 구성합니다. 이는 지원하는 방언의 [executemany](../glossary.md#term-executemany) 실행에만 적용되며, 일반적으로 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능을 활용합니다.

        버전 2.0.10에 추가.

        더 보기

        [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order) - 대량 INSERT의 RETURNING 행 정렬에 관한 배경 설명(Core 수준 설명)

        [RETURNING 레코드를 입력 데이터 순서와 상관시키기](../orm/queryguide/dml.md#orm-queryguide-bulk-insert-returning-ordered) - [ORM 대량 INSERT 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)와 함께 사용하는 예제(ORM 수준 설명)

    더 보기

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") - 단일 행 INSERT 또는 UPDATE에서 서버 측 기본값과 트리거를 효율적으로 가져오는 데 맞춘 대체 메서드.

    [INSERT…RETURNING](../tutorial/data_insert.md#tutorial-insert-returning) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)where(whereclause: _ColumnExpressionArgument[bool]*) → Self**
    *상속 원본*: `DMLWhereBase`의 `DMLWhereBase.where()` 메서드

    주어진 표현식(들)이 WHERE 절에 추가된 새 구성 요소를 반환합니다. 기존 절이 있으면 AND를 통해 결합됩니다.

    [`Update.where()`](#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where")와 [`Delete.where()`](#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where")는 모두 데이터베이스별 `UPDATE...FROM` 및 `DELETE..USING`을 포함한 다중 테이블 형식을 지원합니다. 다중 테이블을 지원하지 않는 백엔드에서 여러 테이블을 사용하는, 백엔드에 구애받지 않는 접근 방식은 상관 서브쿼리를 활용하는 것입니다. 예제는 아래에 링크된 튜토리얼 절을 참고하세요.

    더 보기

    [상관 업데이트](../tutorial/data_update.md#tutorial-correlated-updates)

    [UPDATE..FROM](../tutorial/data_update.md#tutorial-update-from)

    [여러 테이블 삭제](../tutorial/data_update.md#tutorial-multi-table-deletes)

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)filter(criteria: ExpressionElementRole[Any]*) → Self**
    *상속 원본*: `DMLWhereBase`의 `DMLWhereBase.filter()` 메서드

    [`where()`](#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where") 메서드의 동의어입니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)filter_by(*kwargs: Any*) → Self**
    *상속 원본*: `DMLWhereBase`의 `DMLWhereBase.filter_by()` 메서드

    키워드 표현식을 사용하여 주어진 필터링 기준을 이 DML 문에 WHERE 절로 적용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = update(User).filter_by(name="some name").values(fullname="New Name")
    ```

    쉼표로 구분하여 여러 기준을 지정할 수 있으며, 그 효과로 기준들이 [`and_()`](sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수를 사용하여 결합됩니다:

    ```python
    stmt = delete(User).filter_by(name="some name", id=5)
    ```

    키워드 표현식은 문의 **FROM 절에 있는 모든 엔티티**를 검색하여 추출됩니다.

    버전 2.1에서 변경: 이제 `DMLWhereBase.filter_by()`는 [`Select.filter_by()`](selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")와 일관되게 모든 FROM 절 엔티티를 검색합니다.

    더 보기

    [`where()`](#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where") - SQL 표현식으로 필터링합니다.

    [`Select.filter_by()`](selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)with_dialect_options(*opt: Any*) → Self**
    *상속 원본*: [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")의 [`UpdateBase.with_dialect_options()`](#sqlalchemy.sql.expression.UpdateBase.with_dialect_options "sqlalchemy.sql.expression.UpdateBase.with_dialect_options") 메서드

    이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다.

    e.g.:

    ```python
    upd = table.update().dialect_options(mysql_limit=10)
    ```

    버전 1.4에 추가: - this method supersedes the dialect options
    associated with the constructor.

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)values(args: _DMLColumnKeyMapping[Any] | [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Any]*, *kwargs: Any*) → Self**
    *상속 원본*: [`ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")의 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드

    INSERT 문의 고정된 VALUES 절 또는 UPDATE의 SET 절을 지정합니다.

    [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 및 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소는 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달된 인수를 기반으로 실행 시점별로 VALUES 및/또는 SET 절의 형식을 지정하는 것을 지원한다는 점에 유의하세요. 그러나 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드를 사용하여 특정 매개변수 집합을 문에 “고정”할 수 있습니다.

    [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values")를 여러 번 호출하면, 전송된 새 매개변수를 포함하도록 매개변수 목록이 수정된 새 구성 요소가 매번 생성됩니다. 단일 매개변수 딕셔너리인 일반적인 경우, 새로 전달된 키가 이전 구성 요소의 같은 키를 교체합니다. 리스트 기반 “다중 값” 구성 요소의 경우, 각각의 새 값 리스트가 기존 값 리스트에 확장됩니다.

    **매개변수:**
      - ****kwargs** –

        VALUES 또는 SET 절에 렌더링될 값에 매핑된 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 문자열 키를 나타내는 키-값 쌍입니다:

        ```python
        users.insert().values(name="some name")

        users.update().where(users.c.id == 5).values(name="some name")
        ```
      - ***args** –

        키/값 매개변수를 전달하는 대신, 문의 VALUES 또는 SET 절을 형성하기 위해 딕셔너리, 튜플, 또는 딕셔너리나 튜플의 리스트를 단일 위치 인수로 전달할 수 있습니다. 허용되는 형식은 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소인지 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소인지에 따라 다릅니다.

        [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소 모두에 단일 딕셔너리를 전달할 수 있으며, 이는 kwargs 형식과 똑같이 동작합니다:

        ```python
        users.insert().values({"name": "some name"})

        users.update().values({"name": "some new name"})
        ```

        역시 두 형식 모두에 해당하지만 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소에서 더 일반적으로, 테이블의 모든 열에 대한 항목을 포함하는 튜플도 허용됩니다:

        ```python
        users.insert().values((5, "some name"))
        ```

        [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 딕셔너리 리스트 또는 전체 테이블 튜플을 전달받는 것도 지원하며, 이는 서버에서 덜 일반적인 SQL 구문인 “다중 값”을 렌더링합니다. 이 구문은 SQLite, PostgreSQL, MySQL과 같은 백엔드에서 지원되지만 다른 백엔드에서 반드시 지원되는 것은 아닙니다:

        ```python
        users.insert().values(
            [
                {"name": "some name"},
                {"name": "some other name"},
                {"name": "yet another name"},
            ]
        )
        ```

        위 형식은 다음과 비슷한 다중 VALUES 문을 렌더링합니다.

        ```sql
        INSERT INTO users (name) VALUES
                        (:name_1),
                        (:name_2),
                        (:name_3)
        ```

        **다중 값을 전달하는 것은 전통적인 executemany() 형식을 사용하는 것과 같지 않다**는 점에 반드시 유의해야 합니다. 위 구문은 일반적으로 사용되지 않는 **특별한** 구문입니다. 여러 행에 대해 INSERT 문을 내보내는 일반적인 방법은 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 다중 값 리스트를 전달하는 것이며, 이는 모든 데이터베이스 백엔드에서 지원되고 매우 많은 수의 매개변수에 대해 일반적으로 더 효율적입니다.

        > > 더 보기
        > >
        > > [여러 매개변수 보내기](../tutorial/dbapi_transactions.md#tutorial-multiple-parameters) - INSERT 및 기타 문에 대해 여러 매개변수 집합을 호출하는 전통적인 Core 방법의 소개.
        > >
        > > [INSERT는 보통 “values” 절을 자동으로 생성합니다](../tutorial/data_insert.md#tutorial-core-insert-values-clause) - 다중 값 구문의 대안을 자세히 설명하는 Insert 튜토리얼.
        >
        > UPDATE 구성 요소는 SET 매개변수를 특정 순서로 렌더링하는 것도 지원합니다. 이 기능에 대해서는 [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드를 참고하세요.
        >
        > > 더 보기
        > >
        > > [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values")

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)ext(*extension: [SyntaxExtension](compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.base.SyntaxExtension")*) → Self**
    *상속 원본*: `HasSyntaxExtensions`의 `HasSyntaxExtensions.ext()` 메서드

    이 문에 SQL 구문 확장을 적용합니다.

    SQL 구문 확장은 SQL 문의 특정 부분에 놓이는, 공급업체별 구문 구성 요소를 정의하는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체입니다. 예로는 PostgreSQL / SQLite의 “ON DUPLICATE KEY UPDATE”, PostgreSQL의 “DISTINCT ON”, UPDATE 및 DELETE 문에 적용할 수 있는 MySQL의 “LIMIT”와 같은 공급업체 확장이 있습니다.

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

    [`limit()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") - MySQL용 DML LIMIT

    [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") - PostgreSQL용 DISTINCT ON

    버전 2.1에 추가.

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)apply_syntax_extension_point(*apply_fn: Callable[[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]], [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]]*, *position: _L*) → None**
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

    [`ext()`](#sqlalchemy.sql.expression.Update.ext "sqlalchemy.sql.expression.Update.ext")

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)inline() → Self**
    이 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 “인라인”으로 만듭니다.

    설정하면 `default` 키워드를 통해 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 있는 SQL 기본값이 미리 실행되지 않고 문에 ‘인라인’으로 컴파일됩니다. 이는 [`CursorResult.last_updated_params()`](connections.md#sqlalchemy.engine.CursorResult.last_updated_params "sqlalchemy.engine.CursorResult.last_updated_params")에서 반환되는 딕셔너리에서 그 값을 사용할 수 없다는 의미입니다.

    버전 1.4에서 변경: 이제 [`update.inline`](#sqlalchemy.sql.expression.update.params.inline "sqlalchemy.sql.expression.update") 매개변수는 [`Update.inline()`](#sqlalchemy.sql.expression.Update.inline "sqlalchemy.sql.expression.Update.inline") 메서드로 대체되었습니다.

  ***method* [`sqlalchemy.sql.expression.Update.`](#sqlalchemy.sql.expression.Update)ordered_values(args: [Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[_DMLColumnArgument, Any]*) → Self**
    결과 UPDATE 문의 SET 절에서 유지될 명시적 매개변수 순서로 이 UPDATE 문의 VALUES 절을 지정합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = table.update().ordered_values(("name", "ed"), ("ident", "foo"))
    ```

    더 보기

    [매개변수 순서를 지정하는 업데이트](../tutorial/data_update.md#tutorial-parameter-ordered-updates) - [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드의 전체 예제.

    버전 1.4에서 변경: [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드는 SQLAlchemy 2.0에서 제거될 [`update.preserve_parameter_order`](#sqlalchemy.sql.expression.update.params.preserve_parameter_order "sqlalchemy.sql.expression.update") 매개변수를 대체합니다.

***class* sqlalchemy.sql.expression.UpdateBase**
  *상속 원본*: `sqlalchemy.sql.roles.DMLRole`, [`sqlalchemy.sql.expression.HasCTE`](selectable.md#sqlalchemy.sql.expression.HasCTE "sqlalchemy.sql.expression.HasCTE"), `sqlalchemy.sql.expression.HasCompileState`, `sqlalchemy.sql.expression.DialectKWArgs`, [`sqlalchemy.sql.expression.HasPrefixes`](selectable.md#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes"), `sqlalchemy.sql.expression.Generative`, `sqlalchemy.sql.expression.ExecutableReturnsRows`, [`sqlalchemy.sql.expression.ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")

  `INSERT`, `UPDATE`, `DELETE` 문의 기반을 이룹니다.

  | Member Name | 설명 |
  | --- | --- |
  | [entity_description](#sqlalchemy.sql.expression.UpdateBase.entity_description) | 이 DML 구성 요소가 작업하는 테이블 및/또는 엔티티에 대한 [플러그인이 활성화된](../glossary.md#term-plugin-enabled) 설명을 반환합니다. |
  | [exported_columns](#sqlalchemy.sql.expression.UpdateBase.exported_columns) | RETURNING 열을 이 문의 열 컬렉션으로 반환합니다. |
  | [is_derived_from](#sqlalchemy.sql.expression.UpdateBase.is_derived_from)() | 이 [`ReturnsRows`](selectable.md#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다. |
  | [params](#sqlalchemy.sql.expression.UpdateBase.params)() | 문의 매개변수를 설정합니다. |
  | [return_defaults](#sqlalchemy.sql.expression.UpdateBase.return_defaults)() | 이를 지원하는 백엔드에서만, 서버 측 표현식과 기본값을 가져오기 위한 목적으로 [RETURNING](../glossary.md#term-RETURNING) 절을 활용합니다. |
  | [returning](#sqlalchemy.sql.expression.UpdateBase.returning)() | 이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다. |
  | [returning_column_descriptions](#sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions) | 이 DML 구성 요소가 RETURNING하는 열, 즉 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")의 일부로 설정된 표현식에 대한 [플러그인이 활성화된](../glossary.md#term-plugin-enabled) 설명을 반환합니다. |
  | [with_dialect_options](#sqlalchemy.sql.expression.UpdateBase.with_dialect_options)() | 이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다. |
  | [with_hint](#sqlalchemy.sql.expression.UpdateBase.with_hint)() | 이 INSERT/UPDATE/DELETE 문에 단일 테이블에 대한 테이블 힌트를 추가합니다. |

  ***attribute* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)entity_description**
    이 DML 구성 요소가 작업하는 테이블 및/또는 엔티티에 대한 [플러그인이 활성화된](../glossary.md#term-plugin-enabled) 설명을 반환합니다.

    이 어트리뷰트는 매핑된 엔티티에 관한 정보를 포함하는 확장된 구조가 반환되므로 일반적으로 ORM을 사용할 때 유용합니다. 자세한 배경 설명은 [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](../orm/queryguide/api.md#queryguide-inspection) 절에 있습니다.

    Core 문의 경우 이 접근자가 반환하는 구조는 `UpdateBase.table` 어트리뷰트에서 파생되며, 삽입, 업데이트 또는 삭제되는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 참조합니다:

    ```python
    >>> stmt = insert(user_table)
    >>> stmt.entity_description
    {
        "name": "user_table",
        "table": Table("user_table", ...)
    }
    ```

    버전 1.4.33에 추가.

    더 보기

    [`UpdateBase.returning_column_descriptions`](#sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions "sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions")

    [`Select.column_descriptions`](selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions") - [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 엔티티 정보

    [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](../orm/queryguide/api.md#queryguide-inspection) - ORM 배경 설명

  ***attribute* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)exported_columns**
    RETURNING 열을 이 문의 열 컬렉션으로 반환합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)is_derived_from(*fromclause: [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    이 [`ReturnsRows`](selectable.md#sqlalchemy.sql.expression.ReturnsRows "sqlalchemy.sql.expression.ReturnsRows")가 주어진 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 ‘파생된’ 것이면 `True`를 반환합니다.

    이들은 DML이므로 이러한 문이 조정되는 것을 절대 원하지 않습니다. 따라서 derives에 False를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)params(arg: Any*, *kw: Any*) → NoReturn**
    문의 매개변수를 설정합니다.

    이 메서드는 기본 클래스에서 `NotImplementedError`를 발생시키며, UPDATE와 INSERT의 SET/VALUES 절을 제공하기 위해 [`ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")에서 재정의됩니다.

  ***method* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)return_defaults(cols: _DMLColumnArgument*, *supplemental_cols: Iterable[_DMLColumnArgument] | None = None*, *sort_by_parameter_order: bool = False*) → Self**
    이를 지원하는 백엔드에서만, 서버 측 표현식과 기본값을 가져오기 위한 목적으로 [RETURNING](../glossary.md#term-RETURNING) 절을 활용합니다.

    Deep Alchemy

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 메서드는 ORM이 새로 생성된 기본 키와 서버 기본값을 가져오는 내부 작업에 사용하며, 특히 [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") ORM 기능의 기반 구현을 제공하고 대량 ORM 삽입에서 RETURNING 지원을 허용하는 데 사용합니다. 이 메서드의 동작은 상당히 독특하며 일반적인 사용을 위한 것이 아닙니다. 최종 사용자는 INSERT, UPDATE, DELETE 문에 RETURNING 절을 추가하기 위해 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 사용해야 합니다.

    일반적으로 단일 행 INSERT 문은 실행될 때 [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트를 자동으로 채우며, 이는 방금 삽입된 행의 기본 키를 열 이름을 이름이 있는 튜플 키로 갖는 [`Row`](connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 형태로 저장합니다([`Row._mapping`](connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 뷰도 완전히 채워집니다). 사용 중인 방언은 이 데이터를 채우는 데 사용할 전략을 선택합니다. 서버 측 기본값 및/또는 SQL 표현식을 사용하여 생성되었다면, 일반적으로 `cursor.lastrowid` 또는 `RETURNING`과 같은 방언별 접근 방식을 사용하여 새 기본 키 값을 얻습니다.

    그러나 문을 실행하기 전에 [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")를 호출하여 문을 수정하면, RETURNING을 지원하는 백엔드와 [`Table.implicit_returning`](metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table") 매개변수를 기본값인 `True`로 유지하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 경우에**만** 추가 동작이 일어납니다. 이러한 경우 문의 실행에서 [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 반환될 때, 항상 그렇듯이 [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")가 채워질 뿐만 아니라, [`CursorResult.returned_defaults`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults "sqlalchemy.engine.CursorResult.returned_defaults") 어트리뷰트도 해당 단일 행에서 서버가 생성한 전체 값을 나타내는 [`Row`](connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 네임드 튜플로 채워집니다. 여기에는 [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")를 지정하거나 SQL 표현식을 사용하는 [`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")를 활용하는 모든 열의 값이 포함됩니다.

    [insertmanyvalues](connections.md#engine-insertmanyvalues)를 사용하여 여러 행으로 INSERT 문을 호출할 때, [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 수정자는 [`CursorResult.inserted_primary_key_rows`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key_rows "sqlalchemy.engine.CursorResult.inserted_primary_key_rows") 및 [`CursorResult.returned_defaults_rows`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults_rows "sqlalchemy.engine.CursorResult.returned_defaults_rows") 어트리뷰트가, 삽입된 각 행에 대해 새로 삽입된 기본 키 값과 새로 삽입된 서버 생성 값을 나타내는 [`Row`](connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 리스트로 완전히 채워지는 효과가 있습니다. [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 및 [`CursorResult.returned_defaults`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults "sqlalchemy.engine.CursorResult.returned_defaults") 어트리뷰트도 이 두 컬렉션의 첫 번째 행으로 계속 채워집니다.

    백엔드가 RETURNING을 지원하지 않거나 사용 중인 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 [`Table.implicit_returning`](metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table")을 비활성화했다면, RETURNING 절이 추가되지 않고 추가 데이터도 가져오지 않지만, INSERT, UPDATE 또는 DELETE 문은 정상적으로 진행됩니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = table.insert().values(data="newdata").return_defaults()

    result = connection.execute(stmt)

    server_created_at = result.returned_defaults["created_at"]
    ```

    UPDATE 문에 사용하면, 명시적 열이 지정되지 않은 경우 [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")는 기본적으로 RETURNING 절에 포함될 열을 구성할 때 대신 [`Column.onupdate`](metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 또는 [`Column.server_onupdate`](metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column") 매개변수가 할당된 열을 찾습니다. DELETE 문에 사용하면 기본적으로 RETURNING에 열이 포함되지 않습니다. DELETE 문이 진행될 때 일반적으로 값이 변경되는 열이 없으므로 대신 명시적으로 지정해야 합니다.

    버전 2.0에 추가: [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")는 DELETE 문에서도 지원되며, [`ValuesBase`](#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")에서 [`UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")로 이동되었습니다.

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 메서드는 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드와 상호 배타적이며, 하나의 문에서 둘을 동시에 사용하면 SQL 컴파일 과정에서 오류가 발생합니다. 따라서 INSERT, UPDATE 또는 DELETE 문의 RETURNING 절은 한 번에 이 메서드 중 하나로만 제어됩니다.

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 메서드는 다음과 같은 점에서 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")과 다릅니다.

    1. [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 메서드는 [`CursorResult.returned_defaults`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults "sqlalchemy.engine.CursorResult.returned_defaults") 컬렉션을 RETURNING 결과의 첫 번째 행으로 채웁니다. [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 사용할 때는 이 어트리뷰트가 채워지지 않습니다.
    2. [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")는 자동 생성된 기본 키 값을 가져와 [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트에 채우는 데 사용되는 기존 로직과 호환됩니다. 반면 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 사용하면 [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트가 채워지지 않은 상태로 남는 효과가 있습니다.
    3. [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")는 모든 백엔드에 대해 호출할 수 있습니다. RETURNING을 지원하지 않는 백엔드는 `supplemental_cols`가 전달되지 *않는 한* 예외를 발생시키지 않고 이 기능의 사용을 건너뜁니다. RETURNING을 지원하지 않는 백엔드이거나 대상 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 [`Table.implicit_returning`](metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table")을 `False`로 설정한 경우 [`CursorResult.returned_defaults`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults "sqlalchemy.engine.CursorResult.returned_defaults")의 반환값은 `None`입니다.
    4. 백엔드 데이터베이스 드라이버가 [insertmanyvalues](connections.md#engine-insertmanyvalues) 기능을 지원하면 executemany()로 호출되는 INSERT 문이 지원되며, 이제 SQLAlchemy에 포함된 대부분의 백엔드가 이 기능을 지원합니다. executemany를 사용하면 [`CursorResult.returned_defaults_rows`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults_rows "sqlalchemy.engine.CursorResult.returned_defaults_rows") 및 [`CursorResult.inserted_primary_key_rows`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key_rows "sqlalchemy.engine.CursorResult.inserted_primary_key_rows") 접근자가 삽입된 기본값과 기본 키를 반환합니다.

       버전 1.4에 추가: [`CursorResult.returned_defaults_rows`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults_rows "sqlalchemy.engine.CursorResult.returned_defaults_rows") 및 [`CursorResult.inserted_primary_key_rows`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key_rows "sqlalchemy.engine.CursorResult.inserted_primary_key_rows") 접근자를 추가했습니다. 버전 2.0에서는 이러한 어트리뷰트의 데이터를 가져와 채우는 기반 구현이 대부분의 백엔드에서 지원되도록 일반화되었습니다. 1.4에서는 `psycopg2` 드라이버에서만 지원되었습니다.

    **매개변수:**
      - **cols** – 가져올 열에 대한 필터 역할을 하는 열 키 이름 또는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 선택적 리스트입니다.
      - **supplemental_cols** –

        [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드에 전달하는 것과 같은 형식의 선택적 RETURNING 표현식 리스트입니다. 있으면 추가 열이 RETURNING 절에 포함되며, [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 객체는 반환될 때 “되감기”되어 [`CursorResult.all()`](connections.md#sqlalchemy.engine.CursorResult.all "sqlalchemy.engine.CursorResult.all")과 같은 메서드가 대체로 문이 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 직접 사용한 것처럼 새 행을 반환합니다. 그러나 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 직접 사용할 때와 달리 **열의 순서가 정의되지 않으므로**, 이름 또는 [`Row._mapping`](connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 키를 사용해서만 지정할 수 있습니다. 위치로는 안정적으로 지정할 수 없습니다.

        버전 2.0에 추가.
      - **sort_by_parameter_order** –

        여러 매개변수 집합에 대해 실행되는 일괄 INSERT의 경우, 반환되는 행이 전달된 매개변수 집합의 순서에 대응하도록 RETURNING의 결과를 구성합니다. 이는 지원하는 방언의 [executemany](../glossary.md#term-executemany) 실행에만 적용되며, 일반적으로 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능을 활용합니다.

        버전 2.0.10에 추가.

        더 보기

        [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order) - 대량 INSERT의 RETURNING 행 정렬에 관한 배경 설명

    더 보기

    [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")

    [`CursorResult.returned_defaults`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults "sqlalchemy.engine.CursorResult.returned_defaults")

    [`CursorResult.returned_defaults_rows`](connections.md#sqlalchemy.engine.CursorResult.returned_defaults_rows "sqlalchemy.engine.CursorResult.returned_defaults_rows")

    [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")

    [`CursorResult.inserted_primary_key_rows`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key_rows "sqlalchemy.engine.CursorResult.inserted_primary_key_rows")

  ***method* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)returning(cols: _ColumnsClauseArgument[Any]*, *sort_by_parameter_order: bool = False*, *_UpdateBase__kw: Any*) → [UpdateBase](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")**
    이 문에 [RETURNING](../glossary.md#term-RETURNING) 또는 이와 동등한 절을 추가합니다.

    e.g.:

    ```pycon+sql
    >>> stmt = (
    ...     table.update()
    ...     .where(table.c.data == "value")
    ...     .values(status="X")
    ...     .returning(table.c.server_flag, table.c.updated_timestamp)
    ... )
    >>> print(stmt)
    UPDATE some_table SET status=:status
    WHERE some_table.data = :data_1
    RETURNING some_table.server_flag, some_table.updated_timestamp
    ```

    메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    버전 1.4.0b2에 추가: 메서드를 여러 번 호출하여 반환할 표현식 목록에 새 항목을 추가할 수 있습니다.

    주어진 열 표현식 컬렉션은 INSERT, UPDATE 또는 DELETE의 대상인 테이블에서 파생된 것이어야 합니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 일반적이지만 요소는 표현식일 수도 있습니다.

    ```pycon+sql
    >>> stmt = table.insert().returning(
    ...     (table.c.first_name + " " + table.c.last_name).label("fullname")
    ... )
    >>> print(stmt)
    INSERT INTO some_table (first_name, last_name)
    VALUES (:first_name, :last_name)
    RETURNING some_table.first_name || :first_name_1 || some_table.last_name AS fullname
    ```

    컴파일 시 RETURNING 절 또는 데이터베이스의 이에 상응하는 절이 문 안에 렌더링됩니다. INSERT와 UPDATE의 경우 값은 새로 삽입/업데이트된 값입니다. DELETE의 경우 값은 삭제된 행의 값입니다.

    실행 시 반환될 열의 값은 결과 집합을 통해 사용할 수 있으며, [`CursorResult.fetchone()`](connections.md#sqlalchemy.engine.CursorResult.fetchone "sqlalchemy.engine.CursorResult.fetchone") 및 이와 비슷한 메서드를 사용하여 순회할 수 있습니다. 값 반환을 네이티브로 지원하지 않는 DBAPI(즉 cx_oracle)의 경우, SQLAlchemy는 합리적인 수준의 동작 중립성을 제공하기 위해 결과 수준에서 이 동작을 근사합니다.

    모든 데이터베이스/DBAPI가 RETURNING을 지원하지는 않는다는 점에 유의하세요. 지원하지 않는 백엔드에서는 컴파일 및/또는 실행 시 예외가 발생합니다. 지원하는 백엔드에서도 executemany() 및 여러 행을 반환하는 기타 문에 대한 제한을 포함하여 백엔드마다 기능이 크게 다릅니다. RETURNING을 사용할 수 있는지 판단하려면 사용 중인 데이터베이스의 문서 참고 사항을 읽어 보세요.

    **매개변수:**
      - ***cols** – 반환할 일련의 열, SQL 표현식 또는 테이블 전체 엔티티입니다.
      - **sort_by_parameter_order** –

        여러 매개변수 집합에 대해 실행되는 일괄 INSERT의 경우, 반환되는 행이 전달된 매개변수 집합의 순서에 대응하도록 RETURNING의 결과를 구성합니다. 이는 지원하는 방언의 [executemany](../glossary.md#term-executemany) 실행에만 적용되며, 일반적으로 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능을 활용합니다.

        버전 2.0.10에 추가.

        더 보기

        [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order) - 대량 INSERT의 RETURNING 행 정렬에 관한 배경 설명(Core 수준 설명)

        [RETURNING 레코드를 입력 데이터 순서와 상관시키기](../orm/queryguide/dml.md#orm-queryguide-bulk-insert-returning-ordered) - [ORM 대량 INSERT 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)와 함께 사용하는 예제(ORM 수준 설명)

    더 보기

    [`UpdateBase.return_defaults()`](#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") - 단일 행 INSERT 또는 UPDATE에서 서버 측 기본값과 트리거를 효율적으로 가져오는 데 맞춘 대체 메서드.

    [INSERT…RETURNING](../tutorial/data_insert.md#tutorial-insert-returning) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***attribute* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)returning_column_descriptions**
    이 DML 구성 요소가 RETURNING하는 열, 즉 [`UpdateBase.returning()`](#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")의 일부로 설정된 표현식에 대한 [플러그인이 활성화된](../glossary.md#term-plugin-enabled) 설명을 반환합니다.

    이 어트리뷰트는 매핑된 엔티티에 관한 정보를 포함하는 확장된 구조가 반환되므로 일반적으로 ORM을 사용할 때 유용합니다. 자세한 배경 설명은 [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](../orm/queryguide/api.md#queryguide-inspection) 절에 있습니다.

    Core 문의 경우 이 접근자가 반환하는 구조는 [`UpdateBase.exported_columns`](#sqlalchemy.sql.expression.UpdateBase.exported_columns "sqlalchemy.sql.expression.UpdateBase.exported_columns") 접근자가 반환하는 것과 같은 객체에서 파생됩니다:

    ```python
    >>> stmt = insert(user_table).returning(user_table.c.id, user_table.c.name)
    >>> stmt.entity_description
    [
        {
            "name": "id",
            "type": Integer,
            "expr": Column("id", Integer(), table=<user>, ...)
        },
        {
            "name": "name",
            "type": String(),
            "expr": Column("name", String(), table=<user>, ...)
        },
    ]
    ```

    버전 1.4.33에 추가.

    더 보기

    [`UpdateBase.entity_description`](#sqlalchemy.sql.expression.UpdateBase.entity_description "sqlalchemy.sql.expression.UpdateBase.entity_description")

    [`Select.column_descriptions`](selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions") - [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 엔티티 정보

    [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](../orm/queryguide/api.md#queryguide-inspection) - ORM 배경 설명

  ***method* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)with_dialect_options(*opt: Any*) → Self**
    이 INSERT/UPDATE/DELETE 객체에 방언 옵션을 추가합니다.

    e.g.:

    ```python
    upd = table.update().dialect_options(mysql_limit=10)
    ```

    버전 1.4에 추가: - this method supersedes the dialect options
    associated with the constructor.

  ***method* [`sqlalchemy.sql.expression.UpdateBase.`](#sqlalchemy.sql.expression.UpdateBase)with_hint(*text: str*, *selectable: _DMLTableArgument | None = None*, *dialect_name: str = '*'*) → Self**
    이 INSERT/UPDATE/DELETE 문에 단일 테이블에 대한 테이블 힌트를 추가합니다.

    참고

    [`UpdateBase.with_hint()`](#sqlalchemy.sql.expression.UpdateBase.with_hint "sqlalchemy.sql.expression.UpdateBase.with_hint")는 현재 Microsoft SQL Server에만 적용됩니다. MySQL INSERT/UPDATE/DELETE 힌트에는 `UpdateBase.prefix_with()`를 사용하세요.

    힌트 텍스트는 사용 중인 데이터베이스 백엔드에 적합한 위치에, 이 문의 대상인 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 상대적으로, 또는 선택적으로 `selectable` 인수로 전달된 주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 상대적으로 렌더링됩니다.

    `dialect_name` 옵션은 특정 힌트의 렌더링을 특정 백엔드로 제한합니다. 예를 들어 SQL Server에서만 적용되는 힌트를 추가하려면 다음과 같이 합니다:

    ```python
    mytable.insert().with_hint("WITH (PAGLOCK)", dialect_name="mssql")
    ```

    **매개변수:**
      - **text** – 힌트의 텍스트입니다.
      - **selectable** – UPDATE 또는 DELETE 안의 FROM 절에서 힌트의 대상이 될 요소를 지정하는 선택적 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")입니다. 특정 백엔드에만 적용됩니다.
      - **dialect_name** – 기본값은 `*`입니다. 특정 방언의 이름으로 지정하면 해당 방언이 사용 중일 때만 이러한 힌트를 적용합니다.

***class* sqlalchemy.sql.expression.ValuesBase**
  *상속 원본*: [`sqlalchemy.sql.expression.UpdateBase`](#sqlalchemy.sql.expression.UpdateBase "sqlalchemy.sql.expression.UpdateBase")

  INSERT 및 UPDATE 구성 요소에 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 지원을 제공합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [select](#sqlalchemy.sql.expression.ValuesBase.select) | INSERT .. FROM SELECT를 위한 SELECT 문 |
  | [values](#sqlalchemy.sql.expression.ValuesBase.values)() | INSERT 문의 고정된 VALUES 절 또는 UPDATE의 SET 절을 지정합니다. |

  ***attribute* [`sqlalchemy.sql.expression.ValuesBase.`](#sqlalchemy.sql.expression.ValuesBase)select*: [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]] | None* *= None***
    INSERT .. FROM SELECT를 위한 SELECT 문

  ***method* [`sqlalchemy.sql.expression.ValuesBase.`](#sqlalchemy.sql.expression.ValuesBase)values(args: _DMLColumnKeyMapping[Any] | [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Any]*, *kwargs: Any*) → Self**
    INSERT 문의 고정된 VALUES 절 또는 UPDATE의 SET 절을 지정합니다.

    [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 및 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소는 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달된 인수를 기반으로 실행 시점별로 VALUES 및/또는 SET 절의 형식을 지정하는 것을 지원한다는 점에 유의하세요. 그러나 [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드를 사용하여 특정 매개변수 집합을 문에 “고정”할 수 있습니다.

    [`ValuesBase.values()`](#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values")를 여러 번 호출하면, 전송된 새 매개변수를 포함하도록 매개변수 목록이 수정된 새 구성 요소가 매번 생성됩니다. 단일 매개변수 딕셔너리인 일반적인 경우, 새로 전달된 키가 이전 구성 요소의 같은 키를 교체합니다. 리스트 기반 “다중 값” 구성 요소의 경우, 각각의 새 값 리스트가 기존 값 리스트에 확장됩니다.

    **매개변수:**
      - ****kwargs** –

        VALUES 또는 SET 절에 렌더링될 값에 매핑된 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 문자열 키를 나타내는 키-값 쌍입니다:

        ```python
        users.insert().values(name="some name")

        users.update().where(users.c.id == 5).values(name="some name")
        ```
      - ***args** –

        키/값 매개변수를 전달하는 대신, 문의 VALUES 또는 SET 절을 형성하기 위해 딕셔너리, 튜플, 또는 딕셔너리나 튜플의 리스트를 단일 위치 인수로 전달할 수 있습니다. 허용되는 형식은 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소인지 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소인지에 따라 다릅니다.

        [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소 모두에 단일 딕셔너리를 전달할 수 있으며, 이는 kwargs 형식과 똑같이 동작합니다:

        ```python
        users.insert().values({"name": "some name"})

        users.update().values({"name": "some new name"})
        ```

        역시 두 형식 모두에 해당하지만 [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소에서 더 일반적으로, 테이블의 모든 열에 대한 항목을 포함하는 튜플도 허용됩니다:

        ```python
        users.insert().values((5, "some name"))
        ```

        [`Insert`](#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 딕셔너리 리스트 또는 전체 테이블 튜플을 전달받는 것도 지원하며, 이는 서버에서 덜 일반적인 SQL 구문인 “다중 값”을 렌더링합니다. 이 구문은 SQLite, PostgreSQL, MySQL과 같은 백엔드에서 지원되지만 다른 백엔드에서 반드시 지원되는 것은 아닙니다:

        ```python
        users.insert().values(
            [
                {"name": "some name"},
                {"name": "some other name"},
                {"name": "yet another name"},
            ]
        )
        ```

        위 형식은 다음과 비슷한 다중 VALUES 문을 렌더링합니다.

        ```sql
        INSERT INTO users (name) VALUES
                        (:name_1),
                        (:name_2),
                        (:name_3)
        ```

        **다중 값을 전달하는 것은 전통적인 executemany() 형식을 사용하는 것과 같지 않다**는 점에 반드시 유의해야 합니다. 위 구문은 일반적으로 사용되지 않는 **특별한** 구문입니다. 여러 행에 대해 INSERT 문을 내보내는 일반적인 방법은 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 다중 값 리스트를 전달하는 것이며, 이는 모든 데이터베이스 백엔드에서 지원되고 매우 많은 수의 매개변수에 대해 일반적으로 더 효율적입니다.

        > > 더 보기
        > >
        > > [여러 매개변수 보내기](../tutorial/dbapi_transactions.md#tutorial-multiple-parameters) - INSERT 및 기타 문에 대해 여러 매개변수 집합을 호출하는 전통적인 Core 방법의 소개.
        > >
        > > [INSERT는 보통 “values” 절을 자동으로 생성합니다](../tutorial/data_insert.md#tutorial-core-insert-values-clause) - 다중 값 구문의 대안을 자세히 설명하는 Insert 튜토리얼.
        >
        > UPDATE 구성 요소는 SET 매개변수를 특정 순서로 렌더링하는 것도 지원합니다. 이 기능에 대해서는 [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드를 참고하세요.
        >
        > > 더 보기
        > >
        > > [`Update.ordered_values()`](#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values")
