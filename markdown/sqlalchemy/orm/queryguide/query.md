<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/query.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [쿼리를 위한 ORM API 기능](api.md)

# 레거시 Query API

레거시 Query API 소개

이 페이지에는 오랫동안 SQLAlchemy ORM을 사용할 때의 유일한 SQL 인터페이스였던 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구성 요소에 대해 Python으로 생성된 문서가 담겨 있습니다. 버전 2.0부터는 완전히 새로운 작업 방식이 표준 접근 방식이 되었으며, Core에서 동작하는 것과 같은 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 ORM에서도 똑같이 잘 동작하여 쿼리를 구성하는 일관된 인터페이스를 제공합니다.

2.0 API 이전의 SQLAlchemy ORM을 기반으로 만들어진 애플리케이션에서는 일반적으로 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") API가 애플리케이션 내 데이터베이스 접근 코드의 대부분을 차지하므로, [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") API의 대부분은 **SQLAlchemy에서 제거되지 않습니다**. [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 이제 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 실행될 때 내부적으로 자신을 2.0 스타일의 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체로 변환하므로, 이제는 매우 얇은 어댑터 API에 불과합니다.

[`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 기반 애플리케이션을 2.0 스타일로 마이그레이션하는 방법은 [2.0 Migration - ORM Usage](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-query-usage)를 참고하세요.

2.0 스타일로 ORM 객체에 대한 SQL을 작성하는 방법에 관한 소개는 [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)부터 시작하세요. 2.0 스타일 쿼리에 관한 추가 레퍼런스는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

## Query 객체

[`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 [`Session.query()`](../session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") 메서드를 사용하여 특정 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 기준으로 생성됩니다:

```pycon+sql
q = session.query(SomeMappedClass)
```

다음은 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 전체 인터페이스입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [Query](#sqlalchemy.orm.Query) | ORM 수준의 SQL 구성 객체입니다. |

***class* sqlalchemy.orm.Query**
  *상속 원본*: `sqlalchemy.sql.expression._SelectFromElements`, `sqlalchemy.sql.annotation.SupportsCloneAnnotations`, [`sqlalchemy.sql.expression.HasPrefixes`](../../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes"), [`sqlalchemy.sql.expression.HasSuffixes`](../../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes"), `sqlalchemy.sql.expression.HasHints`, `sqlalchemy.event.registry.EventTarget`, [`sqlalchemy.log.Identified`](../../core/internals.md#sqlalchemy.log.Identified "sqlalchemy.log.Identified"), `sqlalchemy.sql.expression.Generative`, [`sqlalchemy.sql.expression.Executable`](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), `typing.Generic`

  ORM 수준의 SQL 구성 객체입니다.

  Legacy Feature

  ORM [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 SQLAlchemy 2.0부터 레거시 구성 요소입니다. 마이그레이션 문서 링크를 포함한 개요는 [레거시 Query API](#query-api-toplevel) 상단의 참고 사항을 참고하세요.

  [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 보통 처음에 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.query()`](../session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") 메서드를 사용하여 생성하며, 덜 흔한 경우에는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 직접 인스턴스화하고 [`Query.with_session()`](#sqlalchemy.orm.Query.with_session "sqlalchemy.orm.Query.with_session") 메서드를 사용하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관시킵니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.Query.__init__)() | [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 직접 생성합니다. |
  | [add_column](#sqlalchemy.orm.Query.add_column)() | 반환할 결과 열 목록에 열 표현식을 추가합니다. |
  | [add_columns](#sqlalchemy.orm.Query.add_columns)() | 반환할 결과 열 목록에 하나 이상의 열 표현식을 추가합니다. |
  | [add_entity](#sqlalchemy.orm.Query.add_entity)() | 반환할 결과 열 목록에 매핑된 엔티티를 추가합니다. |
  | [all](#sqlalchemy.orm.Query.all)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 결과를 리스트로 반환합니다. |
  | [apply_labels](#sqlalchemy.orm.Query.apply_labels)() |  |
  | [as_scalar](#sqlalchemy.orm.Query.as_scalar)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 스칼라 서브쿼리로 변환하여 반환합니다. |
  | [autoflush](#sqlalchemy.orm.Query.autoflush)() | 특정 ‘autoflush’ 설정을 가진 Query를 반환합니다. |
  | [column_descriptions](#sqlalchemy.orm.Query.column_descriptions) | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 반환할 열에 관한 메타데이터를 반환합니다. |
  | [correlate](#sqlalchemy.orm.Query.correlate)() | 주어진 FROM 절을 둘러싼 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 또는 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절과 상관시키는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구성 요소를 반환합니다. |
  | [count](#sqlalchemy.orm.Query.count)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 형성하는 SQL이 반환할 행의 수를 반환합니다. |
  | [cte](#sqlalchemy.orm.Query.cte)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 공통 테이블 표현식(CTE)으로 표현하여 반환합니다. |
  | [delete](#sqlalchemy.orm.Query.delete)() | 임의의 WHERE 절로 DELETE를 수행합니다. |
  | [distinct](#sqlalchemy.orm.Query.distinct)() | 쿼리에 `DISTINCT`를 적용하고 새로 만들어진 `Query`를 반환합니다. |
  | [enable_assertions](#sqlalchemy.orm.Query.enable_assertions)() | 어서션을 생성할지 여부를 제어합니다. |
  | [enable_eagerloads](#sqlalchemy.orm.Query.enable_eagerloads)() | 즉시 조인과 서브쿼리를 렌더링할지 여부를 제어합니다. |
  | [except_](#sqlalchemy.orm.Query.except_)() | 하나 이상의 쿼리에 대해 이 Query의 EXCEPT를 생성합니다. |
  | [except_all](#sqlalchemy.orm.Query.except_all)() | 하나 이상의 쿼리에 대해 이 Query의 EXCEPT ALL을 생성합니다. |
  | [execution_options](#sqlalchemy.orm.Query.execution_options)() | 실행 중에 적용되는 비SQL 옵션을 설정합니다. |
  | [exists](#sqlalchemy.orm.Query.exists)() | 쿼리를 EXISTS (SELECT 1 FROM … WHERE …) 형식의 EXISTS 서브쿼리로 바꾸는 편의 메서드입니다. |
  | [ext](#sqlalchemy.orm.Query.ext)() | 이 문에 SQL 구문 확장을 적용합니다. |
  | [filter](#sqlalchemy.orm.Query.filter)() | SQL 표현식을 사용하여, 주어진 필터링 기준을 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 복사본에 적용합니다. |
  | [filter_by](#sqlalchemy.orm.Query.filter_by)() | 키워드 표현식을 사용하여, 주어진 필터링 기준을 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 복사본에 적용합니다. |
  | [first](#sqlalchemy.orm.Query.first)() | 이 `Query`의 첫 번째 결과를 반환하거나, 결과에 행이 없으면 None을 반환합니다. |
  | [from_statement](#sqlalchemy.orm.Query.from_statement)() | 주어진 SELECT 문을 실행하고 결과를 반환합니다. |
  | [get](#sqlalchemy.orm.Query.get)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다. |
  | [get_children](#sqlalchemy.orm.Query.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_execution_options](#sqlalchemy.orm.Query.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [get_label_style](#sqlalchemy.orm.Query.get_label_style) | 현재 레이블 스타일을 조회합니다. |
  | [group_by](#sqlalchemy.orm.Query.group_by)() | 쿼리에 하나 이상의 GROUP BY 기준을 적용하고 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [having](#sqlalchemy.orm.Query.having)() | 쿼리에 HAVING 기준을 적용하고 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [instances](#sqlalchemy.orm.Query.instances)() | [`CursorResult`](../../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")와 [`QueryContext`](../internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")가 주어졌을 때 ORM 결과를 반환합니다. |
  | [intersect](#sqlalchemy.orm.Query.intersect)() | 하나 이상의 쿼리에 대해 이 Query의 INTERSECT를 생성합니다. |
  | [intersect_all](#sqlalchemy.orm.Query.intersect_all)() | 하나 이상의 쿼리에 대해 이 Query의 INTERSECT ALL을 생성합니다. |
  | [is_single_entity](#sqlalchemy.orm.Query.is_single_entity) | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 튜플을 반환하는지 단일 엔티티를 반환하는지 나타냅니다. |
  | [join](#sqlalchemy.orm.Query.join)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 기준에 대해 SQL JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [label](#sqlalchemy.orm.Query.label)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 주어진 이름의 레이블이 있는 스칼라 서브쿼리로 변환하여 반환합니다. |
  | [lazy_loaded_from](#sqlalchemy.orm.Query.lazy_loaded_from) | 지연 로드 연산에 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하고 있는 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")입니다. |
  | [limit](#sqlalchemy.orm.Query.limit)() | 쿼리에 `LIMIT`를 적용하고 새로 만들어진 `Query`를 반환합니다. |
  | [merge_result](#sqlalchemy.orm.Query.merge_result)() | 결과를 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 Session에 병합합니다. |
  | [offset](#sqlalchemy.orm.Query.offset)() | 쿼리에 `OFFSET`을 적용하고 새로 만들어진 `Query`를 반환합니다. |
  | [one](#sqlalchemy.orm.Query.one)() | 정확히 하나의 결과를 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.orm.Query.one_or_none)() | 최대 하나의 결과를 반환하거나 예외를 발생시킵니다. |
  | [only_return_tuples](#sqlalchemy.orm.Query.only_return_tuples)() | True로 설정하면 쿼리 결과는 항상 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 됩니다. |
  | [options](#sqlalchemy.orm.Query.options)() | 주어진 매퍼 옵션 리스트를 적용한 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다. |
  | [order_by](#sqlalchemy.orm.Query.order_by)() | 쿼리에 하나 이상의 ORDER BY 기준을 적용하고 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [outerjoin](#sqlalchemy.orm.Query.outerjoin)() | 이 `Query` 객체의 기준에 대해 왼쪽 외부 조인을 생성하고 생성적으로 적용하여, 새로 만들어진 `Query`를 반환합니다. |
  | [params](#sqlalchemy.orm.Query.params)() | filter()에서 지정되었을 수 있는 바인딩 매개변수의 값을 추가합니다. |
  | [populate_existing](#sqlalchemy.orm.Query.populate_existing)() | 로드되거나 현재 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 재사용되는 모든 인스턴스를 만료시키고 새로 고치는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [prefix_with](#sqlalchemy.orm.Query.prefix_with)() | 문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다. |
  | [reset_joinpoint](#sqlalchemy.orm.Query.reset_joinpoint)() | “조인 지점”이 쿼리의 기본 FROM 엔티티로 다시 재설정된 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [scalar](#sqlalchemy.orm.Query.scalar)() | 첫 번째 결과의 첫 번째 요소를 반환하거나, 행이 없으면 None을 반환합니다. 여러 행이 반환되면 [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")를 발생시킵니다. |
  | [scalar_subquery](#sqlalchemy.orm.Query.scalar_subquery)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 스칼라 서브쿼리로 변환하여 반환합니다. |
  | [select_from](#sqlalchemy.orm.Query.select_from)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 FROM 절을 명시적으로 설정합니다. |
  | [selectable](#sqlalchemy.orm.Query.selectable) | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 내보내는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 반환합니다. |
  | [set_label_style](#sqlalchemy.orm.Query.set_label_style)() | Query.statement의 반환값에 열 레이블을 적용합니다. |
  | [slice](#sqlalchemy.orm.Query.slice)() | 주어진 인덱스가 나타내는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 “슬라이스”를 계산하고 결과 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [statement](#sqlalchemy.orm.Query.statement) | 이 Query가 나타내는 전체 SELECT 문입니다. |
  | [subquery](#sqlalchemy.orm.Query.subquery)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 안에 포함하여 반환합니다. |
  | [suffix_with](#sqlalchemy.orm.Query.suffix_with)() | 문 전체의 뒤에 하나 이상의 표현식을 추가합니다. |
  | [tuples](#sqlalchemy.orm.Query.tuples)() | 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 튜플 타입 형태를 반환합니다. |
  | [union](#sqlalchemy.orm.Query.union)() | 하나 이상의 쿼리에 대해 이 Query의 UNION을 생성합니다. |
  | [union_all](#sqlalchemy.orm.Query.union_all)() | 하나 이상의 쿼리에 대해 이 Query의 UNION ALL을 생성합니다. |
  | [update](#sqlalchemy.orm.Query.update)() | 임의의 WHERE 절로 UPDATE를 수행합니다. |
  | [value](#sqlalchemy.orm.Query.value)() | 주어진 열 표현식에 해당하는 스칼라 결과를 반환합니다. |
  | [values](#sqlalchemy.orm.Query.values)() | 주어진 열 리스트에 해당하는 결과 튜플을 산출하는 이터레이터를 반환합니다 |
  | [where](#sqlalchemy.orm.Query.where)() | [`Query.filter()`](#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")의 동의어입니다. |
  | [whereclause](#sqlalchemy.orm.Query.whereclause) | 이 Query의 현재 WHERE 기준을 반환하는 읽기 전용 어트리뷰트입니다. |
  | [with_entities](#sqlalchemy.orm.Query.with_entities)() | SELECT 목록을 주어진 엔티티로 교체한 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [with_for_update](#sqlalchemy.orm.Query.with_for_update)() | `FOR UPDATE` 절에 지정된 옵션을 적용한 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [with_hint](#sqlalchemy.orm.Query.with_hint)() | 주어진 선택 가능 객체에 대한 인덱싱 힌트나 다른 실행 컨텍스트 힌트를 이 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 추가합니다. |
  | [with_labels](#sqlalchemy.orm.Query.with_labels)() |  |
  | [with_parent](#sqlalchemy.orm.Query.with_parent)() | 주어진 인스턴스의 어트리뷰트 상태와 이미 설정된 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성을 사용하여, 해당 인스턴스를 자식 객체 또는 컬렉션과 연관시키는 필터링 기준을 추가합니다. |
  | [with_session](#sqlalchemy.orm.Query.with_session)() | 주어진 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다. |
  | [with_statement_hint](#sqlalchemy.orm.Query.with_statement_hint)() | 이 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 문 힌트를 추가합니다. |
  | [with_transformation](#sqlalchemy.orm.Query.with_transformation)() | 주어진 함수로 변환된 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다. |
  | [yield_per](#sqlalchemy.orm.Query.yield_per)() | 한 번에 `count`개의 행만 산출합니다. |

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)__init__(*entities: _ColumnsClauseArgument[Any] | [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_ColumnsClauseArgument[Any]]*, *session: [Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") | None = None*)**
    [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 직접 생성합니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    q = Query([User, Address], session=some_session)
    ```

    위의 내용은 다음과 동등합니다:

    ```pycon+sql
    q = some_session.query(User, Address)
    ```

    **매개변수:**
      - **entities** – 엔티티 및/또는 SQL 표현식의 시퀀스입니다.
      - **session** – [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 연관될 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다. 선택 사항이며, [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 [`Query.with_session()`](#sqlalchemy.orm.Query.with_session "sqlalchemy.orm.Query.with_session") 메서드를 통해 생성적으로 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관될 수도 있습니다.

    더 보기

    [`Session.query()`](../session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")

    [`Query.with_session()`](#sqlalchemy.orm.Query.with_session "sqlalchemy.orm.Query.with_session")

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)add_column(*column: _ColumnExpressionArgument[Any]*) → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]**
    반환할 결과 열 목록에 열 표현식을 추가합니다.

    버전 1.4부터 폐지됨: [`Query.add_column()`](#sqlalchemy.orm.Query.add_column "sqlalchemy.orm.Query.add_column")은 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Query.add_columns()`](#sqlalchemy.orm.Query.add_columns "sqlalchemy.orm.Query.add_columns")를 사용하세요

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)add_columns(column: _ColumnExpressionArgument[Any]*) → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]**
    반환할 결과 열 목록에 하나 이상의 열 표현식을 추가합니다.

    더 보기

    [`Select.add_columns()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.add_columns "sqlalchemy.sql.expression.Select.add_columns") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)add_entity(*entity: _EntityType[Any]*, *alias: [Alias](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") | [Subquery](../../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") | None = None*) → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]**
    반환할 결과 열 목록에 매핑된 엔티티를 추가합니다.

    더 보기

    [`Select.add_columns()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.add_columns "sqlalchemy.sql.expression.Select.add_columns") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)all() → List[_T]**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 결과를 리스트로 반환합니다.

    그 결과 기반 SQL 문이 실행됩니다.

    경고

    전체 ORM 매핑 엔티티로 구성된 시퀀스나 이터레이터를 반환하도록 요청받으면, [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 **기본 키를 기준으로 항목의 중복을 제거합니다**. 자세한 내용은 FAQ를 참고하세요.

    > 더 보기
    >
    > [Query가 query.count()가 알려 주는 것과 같은 수의 객체를 반환하지 않는 이유는 무엇인가요?](../../faq/sessions.md#faq-query-deduplicating)

    더 보기

    [`Result.all()`](../../core/connections.md#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") - v2에서 이에 상응하는 메서드.

    [`Result.scalars()`](../../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)apply_labels() → Self**
    버전 2.0부터 폐지됨: [`Query.with_labels()`](#sqlalchemy.orm.Query.with_labels "sqlalchemy.orm.Query.with_labels") 및 [`Query.apply_labels()`](#sqlalchemy.orm.Query.apply_labels "sqlalchemy.orm.Query.apply_labels") 메서드는 SQLAlchemy 1.x 시리즈부터 레거시로 간주되며 2.0에서 레거시 구성 요소가 됩니다. 대신 set_label_style(LABEL_STYLE_TABLENAME_PLUS_COL)을 사용하세요. (SQLAlchemy 2.0에 관한 배경 설명: [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel))

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)as_scalar() → [ScalarSelect](../../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")[Any]**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 스칼라 서브쿼리로 변환하여 반환합니다.

    버전 1.4부터 폐지됨: [`Query.as_scalar()`](#sqlalchemy.orm.Query.as_scalar "sqlalchemy.orm.Query.as_scalar") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Query.scalar_subquery()`](#sqlalchemy.orm.Query.scalar_subquery "sqlalchemy.orm.Query.scalar_subquery")를 참고하세요.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)autoflush(*setting: bool*) → Self**
    특정 ‘autoflush’ 설정을 가진 Query를 반환합니다.

    SQLAlchemy 1.4부터 [`Query.autoflush()`](#sqlalchemy.orm.Query.autoflush "sqlalchemy.orm.Query.autoflush") 메서드는 ORM 수준에서 `autoflush` 실행 옵션을 사용하는 것과 동등합니다. 이 옵션에 관한 자세한 배경 설명은 [자동 플러시](api.md#orm-queryguide-autoflush) 절을 참고하세요.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)column_descriptions**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 반환할 열에 관한 메타데이터를 반환합니다.

    형식은 딕셔너리의 리스트입니다:

    ```pycon+sql
    user_alias = aliased(User, name="user2")
    q = sess.query(User, User.id, user_alias)

    # this expression:
    q.column_descriptions

    # would return:
    [
        {
            "name": "User",
            "type": User,
            "aliased": False,
            "expr": User,
            "entity": User,
        },
        {
            "name": "id",
            "type": Integer(),
            "aliased": False,
            "expr": User.id,
            "entity": User,
        },
        {
            "name": "user2",
            "type": User,
            "aliased": True,
            "expr": user_alias,
            "entity": user_alias,
        },
    ]
    ```

    더 보기

    이 API는 [2.0 스타일](../../glossary.md#term-2.0-style) 쿼리에서도 사용할 수 있으며, 다음 위치에 문서화되어 있습니다.

    - [ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기](api.md#queryguide-inspection)
    - [`Select.column_descriptions`](../../core/selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions")

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)correlate(fromclauses: Literal[None, False] | FromClauseRole | TypedColumnsClauseRole[Any] | Type[Any] | Inspectable[_HasClauseElement[Any]] | _HasClauseElement[Any]*) → Self**
    주어진 FROM 절을 둘러싼 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 또는 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절과 상관시키는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구성 요소를 반환합니다.

    이 메서드는 적절한 표현식 구성 요소 외에도, 표현식 구성 요소로 해석되는 매핑된 클래스, [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소, [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구성 요소를 인수로 받습니다.

    상관 인수는 표현식 구성 요소로 강제 변환된 뒤 최종적으로 [`Select.correlate()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")에 전달됩니다.

    상관 인수는 `Query.from_self()`를 사용하는 경우나, [`Query.subquery()`](#sqlalchemy.orm.Query.subquery "sqlalchemy.orm.Query.subquery")가 반환한 서브쿼리가 다른 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 포함되는 경우 등에 적용됩니다.

    더 보기

    [`Select.correlate()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)count() → int**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 형성하는 SQL이 반환할 행의 수를 반환합니다.

    이는 이 Query에 대해 다음과 같은 SQL을 생성합니다.

    ```sql
    SELECT count(1) AS count_1 FROM (
        SELECT <rest of query follows...>
    ) AS anon_1
    ```

    위의 SQL은 count 함수의 집계 값인 단일 행을 반환하며, [`Query.count()`](#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count") 메서드는 그 단일 정수 값을 반환합니다.

    경고

    count()가 반환하는 값은 **이 Query가 .all() 메서드 같은 메서드에서 반환할 ORM 객체의 수와 같지 않다**는 점에 유의하는 것이 중요합니다. [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 전체 엔티티를 반환하도록 요청하면 **기본 키를 바탕으로 항목의 중복을 제거**합니다. 즉 결과에 같은 기본 키 값이 두 번 이상 나타나더라도 그 기본 키의 객체는 하나만 존재합니다. 이는 개별 열에 대한 쿼리에는 적용되지 않습니다.

    더 보기

    [Query가 query.count()가 알려 주는 것과 같은 수의 객체를 반환하지 않는 이유는 무엇인가요?](../../faq/sessions.md#faq-query-deduplicating)

    개수를 셀 특정 열을 세밀하게 제어하거나, 서브쿼리 사용을 건너뛰거나 달리 FROM 절을 제어하거나, 다른 집계 함수를 사용하려면 [`expression.func`](../../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 표현식을 [`Session.query()`](../session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")와 함께 사용하세요. 즉 다음과 같습니다:

    ```pycon+sql
    from sqlalchemy import func

    # count User records, without
    # using a subquery.
    session.query(func.count(User.id))

    # return count of user "id" grouped
    # by "name"
    session.query(func.count(User.id)).group_by(User.name)

    from sqlalchemy import distinct

    # count distinct "name" values
    session.query(func.count(distinct(User.name)))
    ```

    더 보기

    [2.0 Migration - ORM Usage](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-query-usage)

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)cte(*name: str | None = None*, *recursive: bool = False*, *nesting: bool = False*) → [CTE](../../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 공통 테이블 표현식(CTE)으로 표현하여 반환합니다.

    매개변수와 사용법은 [`SelectBase.cte()`](../../core/selectable.md#sqlalchemy.sql.expression.SelectBase.cte "sqlalchemy.sql.expression.SelectBase.cte") 메서드와 같습니다. 자세한 내용은 해당 메서드를 참고하세요.

    다음은 [PostgreSQL WITH RECURSIVE 예제](https://www.postgresql.org/docs/current/static/queries-with.html)입니다. 이 예제에서 `included_parts` cte와 그 별칭인 `incl_alias`는 Core 선택 가능 객체이며, 이는 열에 `.c.` 어트리뷰트를 통해 접근한다는 의미입니다. `parts_alias` 객체는 `Part` 엔티티의 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 인스턴스이므로, 열에 매핑된 어트리뷰트를 직접 사용할 수 있습니다:

    ```pycon+sql
    from sqlalchemy.orm import aliased

    class Part(Base):
        __tablename__ = "part"
        part = Column(String, primary_key=True)
        sub_part = Column(String, primary_key=True)
        quantity = Column(Integer)

    included_parts = (
        session.query(Part.sub_part, Part.part, Part.quantity)
        .filter(Part.part == "our part")
        .cte(name="included_parts", recursive=True)
    )

    incl_alias = aliased(included_parts, name="pr")
    parts_alias = aliased(Part, name="p")
    included_parts = included_parts.union_all(
        session.query(
            parts_alias.sub_part, parts_alias.part, parts_alias.quantity
        ).filter(parts_alias.part == incl_alias.c.sub_part)
    )

    q = session.query(
        included_parts.c.sub_part,
        func.sum(included_parts.c.quantity).label("total_quantity"),
    ).group_by(included_parts.c.sub_part)
    ```

    더 보기

    [`Select.cte()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.cte "sqlalchemy.sql.expression.Select.cte") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)delete(*synchronize_session: SynchronizeSessionArgument = 'auto'*, *delete_args: Dict[Any, Any] | None = None*) → int**
    임의의 WHERE 절로 DELETE를 수행합니다.

    이 쿼리와 일치하는 행을 데이터베이스에서 삭제합니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    sess.query(User).filter(User.age == 25).delete(synchronize_session=False)

    sess.query(User).filter(User.age == 25).delete(
        synchronize_session="evaluate"
    )
    ```

    경고

    매퍼 상속 구성에서 대량 UPDATE 및 DELETE를 사용할 때의 제한 사항을 포함하여 중요한 주의 사항과 경고는 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md#orm-expression-update-delete) 절을 참고하세요.

    **매개변수:**
      - **synchronize_session** – 세션에 있는 객체의 어트리뷰트를 업데이트하는 전략을 선택합니다. 이러한 전략에 관한 설명은 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md#orm-expression-update-delete) 절을 참고하세요.
      - **delete_args** –

        선택적 딕셔너리로, 있으면 객체의 `**kw`로서 기반 [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소에 전달됩니다. `mysql_limit`와 같은 방언별 인수를 전달하는 데 사용할 수 있습니다.

        버전 2.0.37에 추가.

    **반환:**
      데이터베이스의 “행 수” 기능이 반환한, 일치하는 행의 수입니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md#orm-expression-update-delete)

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)distinct(expr: _ColumnExpressionArgument[Any]*) → Self**
    쿼리에 `DISTINCT`를 적용하고 새로 만들어진 `Query`를 반환합니다.

    참고

    ORM 수준의 [`distinct()`](#sqlalchemy.orm.Query.distinct "sqlalchemy.orm.Query.distinct") 호출에는 쿼리의 ORDER BY에 있는 열을 SELECT 문의 열 절에 자동으로 추가하는 로직이 포함됩니다. 이는 DISTINCT를 사용할 때 ORDER BY 열이 SELECT 목록에 포함되어야 한다는 데이터베이스 백엔드의 일반적인 요구를 충족하기 위한 것입니다. 그러나 이러한 열은 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 실제로 가져오는 열 목록에 추가되지 *않으므로* 결과에는 영향을 주지 않습니다. 다만 [`Query.statement`](#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement") 접근자를 사용할 때는 이러한 열이 그대로 전달됩니다.

    버전 2.0부터 폐지됨: 이 로직은 사용 중단되었으며 SQLAlchemy 2.0에서 제거될 예정입니다. 2.0에서의 이 사용 사례에 관한 설명은 [Using DISTINCT with additional columns, but only select the entity](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-query-distinct)를 참고하세요.

    더 보기

    [`Select.distinct()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct") - v2의 동등한 메서드.

    **매개변수:**
      ***expr** –

      선택적 열 표현식입니다. 있으면 PostgreSQL 방언은 `DISTINCT ON (<expressions>)` 구성 요소를 렌더링합니다.

      버전 2.1부터 폐지됨: [`Query.distinct()`](#sqlalchemy.orm.Query.distinct "sqlalchemy.orm.Query.distinct")에 표현식을 전달하는 것은 사용 중단되었습니다. 대신 [`distinct_on()`](../../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on")을 사용하세요.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)enable_assertions(*value: bool*) → Self**
    어서션을 생성할지 여부를 제어합니다.

    False로 설정하면 반환된 Query는 특정 연산 전에 자신의 상태를 확인하지 않습니다. 여기에는 filter()가 호출될 때 LIMIT/OFFSET이 적용되지 않았는지, get()이 호출될 때 기준이 존재하지 않는지, filter()/order_by()/group_by() 등이 호출될 때 “from_statement()”가 존재하지 않는지에 대한 확인이 포함됩니다. 이 더 관대한 모드는 사용자 정의 Query 서브클래스가 일반적인 사용 패턴을 벗어나 기준이나 다른 수정자를 지정하는 데 사용됩니다.

    그러한 사용 패턴이 애초에 가능한지 주의해서 확인해야 합니다. 예를 들어 from_statement()로 적용된 문은 filter() 또는 order_by()로 설정된 모든 기준을 재정의합니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)enable_eagerloads(*value: bool*) → Self**
    즉시 조인과 서브쿼리를 렌더링할지 여부를 제어합니다.

    False로 설정하면 반환된 Query는 [`joinedload()`](relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`subqueryload()`](relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 옵션이나 매퍼 수준의 `lazy='joined'`/`lazy='subquery'` 구성과 관계없이 즉시 조인을 렌더링하지 않습니다.

    이는 주로 Query의 문을 서브쿼리나 다른 선택 가능 객체 안에 중첩하거나 [`Query.yield_per()`](#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")를 사용할 때 사용됩니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)except_(q: [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → Self**
    하나 이상의 쿼리에 대해 이 Query의 EXCEPT를 생성합니다.

    `Query.union()`과 같은 방식으로 동작합니다. 사용 예제는 해당 메서드를 참고하세요.

    더 보기

    [`Select.except_()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.except_ "sqlalchemy.sql.expression.Select.except_") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)except_all(q: [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → Self**
    하나 이상의 쿼리에 대해 이 Query의 EXCEPT ALL을 생성합니다.

    `Query.union()`과 같은 방식으로 동작합니다. 사용 예제는 해당 메서드를 참고하세요.

    더 보기

    [`Select.except_all()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.except_all "sqlalchemy.sql.expression.Select.except_all") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)execution_options(*kwargs: Any*) → Self**
    실행 중에 적용되는 비SQL 옵션을 설정합니다.

    여기서 허용되는 옵션에는 [`Connection.execution_options()`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 모든 옵션과 일련의 ORM 전용 옵션이 포함됩니다.

    `populate_existing=True` - [`Query.populate_existing()`](#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")을 사용하는 것과 동등합니다

    `autoflush=True|False` - [`Query.autoflush()`](#sqlalchemy.orm.Query.autoflush "sqlalchemy.orm.Query.autoflush")를 사용하는 것과 동등합니다

    `yield_per=<value>` - [`Query.yield_per()`](#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")를 사용하는 것과 동등합니다

    `Query.yield_per()` 메서드 또는 실행 옵션을 사용하면 `stream_results` 실행 옵션이 자동으로 활성화됩니다.

    버전 1.4에 추가: - added ORM options to
    [`Query.execution_options()`](#sqlalchemy.orm.Query.execution_options "sqlalchemy.orm.Query.execution_options")

    [2.0 스타일](../../glossary.md#term-2.0-style) 쿼리를 사용할 때는 [`Session.execution_options`](../session_api.md#sqlalchemy.orm.Session.params.execution_options "sqlalchemy.orm.Session") 매개변수를 통해 실행별로 실행 옵션을 지정할 수도 있습니다.

    경고

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 하나의 세션 안에서 서로 다른 스키마 변환 맵의 객체를 추적하지 않으므로, [`Connection.execution_options.stream_results`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 매개변수를 개별 ORM 문 실행 수준에서 사용해서는 안 됩니다. 하나의 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 범위 안에서 여러 스키마 변환 맵을 사용하는 방법은 [수평 샤딩](../examples.md#examples-sharding)을 참고하세요.

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](../../core/connections.md#engine-stream-results)

    [`Query.get_execution_options()`](#sqlalchemy.orm.Query.get_execution_options "sqlalchemy.orm.Query.get_execution_options")

    [`Select.execution_options()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.execution_options "sqlalchemy.sql.expression.Select.execution_options") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)exists() → [Exists](../../core/selectable.md#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.selectable.Exists")**
    쿼리를 EXISTS (SELECT 1 FROM … WHERE …) 형식의 EXISTS 서브쿼리로 바꾸는 편의 메서드입니다.

    e.g.:

    ```pycon+sql
    q = session.query(User).filter(User.name == "fred")
    session.query(q.exists())
    ```

    다음과 비슷한 SQL이 생성됩니다.

    ```sql
    SELECT EXISTS (
        SELECT 1 FROM users WHERE users.name = :name_1
    ) AS anon_1
    ```

    EXISTS 구성 요소는 보통 WHERE 절에서 사용됩니다:

    ```pycon+sql
    session.query(User.id).filter(q.exists()).scalar()
    ```

    SQL Server와 같은 일부 데이터베이스는 SELECT의 열 절에 EXISTS 표현식이 있는 것을 허용하지 않습니다. WHERE로서의 exists를 기반으로 단순한 불리언 값을 선택하려면 [`literal()`](../../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")을 사용하세요:

    ```pycon+sql
    from sqlalchemy import literal

    session.query(literal(True)).filter(q.exists()).scalar()
    ```

    더 보기

    [`Select.exists()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.exists "sqlalchemy.sql.expression.Select.exists") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)ext(*extension: [SyntaxExtension](../../core/compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")*) → Self**
    이 문에 SQL 구문 확장을 적용합니다.

    더 보기

    [SELECT, INSERT 등의 문 확장하기](../examples.md#examples-syntax-extensions)

    [`limit()`](../../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") - MySQL용 DML LIMIT

    [`distinct_on()`](../../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") - PostgreSQL용 DISTINCT ON

    버전 2.1에 추가.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)filter(criterion: _ColumnExpressionArgument[bool]*) → Self**
    SQL 표현식을 사용하여, 주어진 필터링 기준을 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 복사본에 적용합니다.

    e.g.:

    ```pycon+sql
    session.query(MyClass).filter(MyClass.name == "some name")
    ```

    쉼표로 구분하여 여러 기준을 지정할 수 있으며, 그 효과로 기준들이 [`and_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수를 사용하여 결합됩니다:

    ```pycon+sql
    session.query(MyClass).filter(MyClass.name == "some name", MyClass.id > 5)
    ```

    기준은 select의 WHERE 절에 적용할 수 있는 모든 SQL 표현식 객체입니다. 문자열 표현식은 [`text()`](../../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 통해 SQL 표현식 구성 요소로 강제 변환됩니다.

    더 보기

    [`Query.filter_by()`](#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") - 키워드 표현식으로 필터링합니다.

    [`Select.where()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)filter_by(*kwargs: Any*) → Self**
    키워드 표현식을 사용하여, 주어진 필터링 기준을 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 복사본에 적용합니다.

    e.g.:

    ```pycon+sql
    session.query(MyClass).filter_by(name="some name")
    ```

    쉼표로 구분하여 여러 기준을 지정할 수 있으며, 그 효과로 기준들이 [`and_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수를 사용하여 결합됩니다:

    ```pycon+sql
    session.query(MyClass).filter_by(name="some name", id=5)
    ```

    키워드 표현식은 쿼리의 기본 엔티티 또는 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 호출의 대상이었던 마지막 엔티티에서 추출됩니다.

    참고

    [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 SQLAlchemy 2.0부터 레거시 구성 요소입니다. 2.0 스타일 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에서 이에 상응하는 메서드는 [`Select.filter_by()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")를 참고하세요. 이 메서드의 동작은 버전 2.1에서 모든 FROM 절 엔티티를 검색하도록 개선되었습니다. 배경 설명은 [filter_by() now searches across all FROM clause entities](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-8601)을 참고하세요.

    더 보기

    [`Query.filter()`](#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter") - SQL 표현식으로 필터링합니다.

    [`Select.filter_by()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)first() → _T | None**
    이 `Query`의 첫 번째 결과를 반환하거나, 결과에 행이 없으면 None을 반환합니다.

    first()는 생성된 SQL 안에 1의 제한을 적용하므로, 서버 쪽에서 기본 엔티티 행이 하나만 생성됩니다(조인으로 로드된 컬렉션이 있으면 이것이 여러 결과 행으로 구성될 수 있습니다).

    [`Query.first()`](#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first")를 호출하면 기반 쿼리가 실행됩니다.

    더 보기

    [`Query.one()`](#sqlalchemy.orm.Query.one "sqlalchemy.orm.Query.one")

    [`Query.one_or_none()`](#sqlalchemy.orm.Query.one_or_none "sqlalchemy.orm.Query.one_or_none")

    [`Result.first()`](../../core/connections.md#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first") - v2에서 이에 상응하는 메서드.

    [`Result.scalars()`](../../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)from_statement(*statement: SelectStatementRole*) → Self**
    주어진 SELECT 문을 실행하고 결과를 반환합니다.

    이 메서드는 모든 내부 문 컴파일을 우회하며, 문은 수정 없이 실행됩니다.

    이 문은 일반적으로 [`text()`](../../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 또는 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소이며, 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 엔티티 클래스에 적합한 열 집합을 반환해야 합니다.

    더 보기

    [`Select.from_statement()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)get(*ident: _PKIdentityArgument*) → _T | None**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다.

    버전 2.0부터 폐지됨: [`Query.get()`](#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드는 SQLAlchemy 1.x 시리즈부터 레거시로 간주되며 2.0에서 레거시 구성 요소가 됩니다. 이 메서드는 이제 [`Session.get()`](../session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")으로 사용할 수 있습니다 (SQLAlchemy 2.0에 관한 배경 설명: [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel))

    예를 들면 다음과 같습니다:

    ```pycon+sql
    my_user = session.query(User).get(5)

    some_object = session.query(VersionedFoo).get((5, 10))

    some_object = session.query(VersionedFoo).get({"id": 5, "version_id": 10})
    ```

    [`Query.get()`](#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")은 소유 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 아이덴티티 맵에 직접 접근할 수 있게 한다는 점에서 특별합니다. 주어진 기본 키 식별자가 로컬 아이덴티티 맵에 있으면, 객체가 완전히 만료된 것으로 표시되지 않은 한 이 컬렉션에서 객체를 직접 반환하며 SQL을 내보내지 않습니다. 없으면 객체를 찾기 위해 SELECT를 수행합니다.

    [`Query.get()`](#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")은 객체가 아이덴티티 맵에 있으면서 만료된 것으로 표시되어 있는지도 확인합니다. 이 경우 객체를 새로 고치고 행이 여전히 존재하는지 확인하기 위해 SELECT를 내보냅니다. 행이 없으면 [`ObjectDeletedError`](../exceptions.md#sqlalchemy.orm.exc.ObjectDeletedError "sqlalchemy.orm.exc.ObjectDeletedError")가 발생합니다.

    [`Query.get()`](#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")은 여러 인스턴스나 개별 열 구성 요소가 아니라 하나의 매핑된 인스턴스를 반환하는 데에만, 그리고 엄격하게 하나의 기본 키 값에 대해서만 사용됩니다. 원본 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")도 이러한 방식으로, 즉 추가 필터링 기준 없이 하나의 매핑된 엔티티에 대해 생성되어야 합니다. 다만 [`Query.options()`](#sqlalchemy.orm.Query.options "sqlalchemy.orm.Query.options")를 통한 로딩 옵션은 적용할 수 있으며, 객체가 아직 로컬에 없을 때 사용됩니다.

    **매개변수:**
      **ident** –

      기본 키를 나타내는 스칼라, 튜플 또는 딕셔너리입니다. 복합(예: 여러 열) 기본 키의 경우 튜플이나 딕셔너리를 전달해야 합니다.

      단일 열 기본 키에는 보통 스칼라 호출 형식이 가장 편리합니다. 행의 기본 키가 값 “5”이면 호출은 다음과 같습니다:

      ```pycon+sql
      my_object = query.get(5)
      ```

      튜플 형식은 보통 매핑된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 기본 키 열에 대응하는 순서로, 또는 [`Mapper.primary_key`](../mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 구성 매개변수를 사용한 경우 그 매개변수에 사용한 순서로 기본 키 값을 담습니다. 예를 들어 행의 기본 키가 정수 숫자 “5, 10”으로 표현되면 호출은 다음과 같습니다:

      ```pycon+sql
      my_object = query.get((5, 10))
      ```

      딕셔너리 형식은 기본 키의 각 요소에 대응하는 매핑된 어트리뷰트 이름을 키로 포함해야 합니다. 매핑된 클래스에 객체의 기본 키 값을 저장하는 어트리뷰트로 `id`, `version_id`가 있으면 호출은 다음과 같습니다:

      ```pycon+sql
      my_object = query.get({"id": 5, "version_id": 10})
      ```

    **반환:**
      객체 인스턴스 또는 `None`입니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)get_execution_options() → _ImmutableExecuteOptions**
    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Query.execution_options()`](#sqlalchemy.orm.Query.execution_options "sqlalchemy.orm.Query.execution_options")

    [`Select.get_execution_options()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.get_execution_options "sqlalchemy.sql.expression.Select.get_execution_options") - v2에서 이에 상응하는 메서드.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)get_label_style**
    현재 레이블 스타일을 조회합니다.

    버전 1.4에 추가.

    더 보기

    [`Select.get_label_style()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.get_label_style "sqlalchemy.sql.expression.Select.get_label_style") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)group_by(*_Query__first: Literal[None, False, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any]*) → Self**
    쿼리에 하나 이상의 GROUP BY 기준을 적용하고 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    `None`을 전달하면 기존의 모든 GROUP BY 설정을 억제할 수 있습니다. 이렇게 하면 매퍼에 구성된 모든 GROUP BY도 억제됩니다.

    더 보기

    다음 절에서는 [2.0 스타일](../../glossary.md#term-2.0-style) 호출을 기준으로 GROUP BY를 설명하지만 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에도 적용됩니다.

    [GROUP BY / HAVING을 사용하는 집계 함수](../../tutorial/data_select.md#tutorial-group-by-w-aggregates) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있음

    [`Select.group_by()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)having(having: _ColumnExpressionArgument[bool]*) → Self**
    쿼리에 HAVING 기준을 적용하고 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    [`Query.having()`](#sqlalchemy.orm.Query.having "sqlalchemy.orm.Query.having")은 [`Query.group_by()`](#sqlalchemy.orm.Query.group_by "sqlalchemy.orm.Query.group_by")와 함께 사용됩니다.

    HAVING 기준을 사용하면 COUNT, SUM, AVG, MAX, MIN과 같은 집계 함수에 필터를 사용할 수 있습니다. 예를 들면 다음과 같습니다:

    ```pycon+sql
    q = (
        session.query(User.id)
        .join(User.addresses)
        .group_by(User.id)
        .having(func.count(Address.id) > 2)
    )
    ```

    더 보기

    [`Select.having()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.having "sqlalchemy.sql.expression.Select.having") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)instances(*result_proxy: [CursorResult](../../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")[Any]*, *context: [QueryContext](../internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext") | None = None*) → Any**
    [`CursorResult`](../../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")와 [`QueryContext`](../internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")가 주어졌을 때 ORM 결과를 반환합니다.

    버전 2.0부터 폐지됨: [`Query.instances()`](#sqlalchemy.orm.Query.instances "sqlalchemy.orm.Query.instances") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 Select.from_statement() 메서드 또는 aliased() 구성 요소를 Session.execute()와 함께 사용하세요.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)intersect(q: [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → Self**
    하나 이상의 쿼리에 대해 이 Query의 INTERSECT를 생성합니다.

    `Query.union()`과 같은 방식으로 동작합니다. 사용 예제는 해당 메서드를 참고하세요.

    더 보기

    [`Select.intersect()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.intersect "sqlalchemy.sql.expression.Select.intersect") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)intersect_all(q: [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → Self**
    하나 이상의 쿼리에 대해 이 Query의 INTERSECT ALL을 생성합니다.

    `Query.union()`과 같은 방식으로 동작합니다. 사용 예제는 해당 메서드를 참고하세요.

    더 보기

    [`Select.intersect_all()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.intersect_all "sqlalchemy.sql.expression.Select.intersect_all") - v2의 동등한 메서드.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)is_single_entity**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 튜플을 반환하는지 단일 엔티티를 반환하는지 나타냅니다.

    이 쿼리가 결과 리스트의 각 인스턴스에 대해 단일 엔티티를 반환하면 True를, 각 결과에 대해 엔티티의 튜플을 반환하면 False를 반환합니다.

    더 보기

    [`Query.only_return_tuples()`](#sqlalchemy.orm.Query.only_return_tuples "sqlalchemy.orm.Query.only_return_tuples")

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)join(*target: _JoinTargetArgument*, *onclause: _OnClauseArgument | None = None*, *, *isouter: bool = False*, *full: bool = False*) → Self**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 기준에 대해 SQL JOIN을 생성하고 생성적으로 적용하여, 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    **단순한 관계 조인**

    두 클래스 `User`와 `Address` 사이의 매핑이 있고, `User.addresses` 관계가 각 `User`와 연관된 `Address` 객체의 컬렉션을 나타낸다고 생각해 보겠습니다. [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 가장 일반적인 사용법은 `User.addresses` 어트리뷰트를 조인이 이루어져야 하는 방식의 지표로 사용하여 이 관계를 따라 JOIN을 생성하는 것입니다:

    ```pycon+sql
    q = session.query(User).join(User.addresses)
    ```

    위에서 `User.addresses`를 따라 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 호출하면 다음과 거의 동등한 SQL이 생성됩니다.

    ```sql
    SELECT user.id, user.name
    FROM user JOIN address ON user.id = address.user_id
    ```

    위 예제에서 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")에 전달된 `User.addresses`를 “on 절”이라고 합니다. 즉 JOIN의 “ON” 부분이 어떻게 구성되어야 하는지를 나타냅니다.

    조인 체인을 구성하려면 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 여러 번 호출할 수 있습니다. 관계에 바인딩된 어트리뷰트는 조인의 왼쪽과 오른쪽을 한 번에 암시합니다:

    ```pycon+sql
    q = (
        session.query(User)
        .join(User.orders)
        .join(Order.items)
        .join(Item.keywords)
    )
    ```

    참고

    위 예제에서 보듯이 **join() 메서드를 호출하는 순서가 중요합니다**. 예를 들어 조인 체인에서 `User`, `Item`, `Order` 순으로 지정하면 Query는 올바르게 조인하는 방법을 알지 못합니다. 이러한 경우 전달된 인수에 따라 조인 방법을 모른다는 오류를 발생시킬 수도 있고, 유효하지 않은 SQL을 생성하여 데이터베이스가 오류를 발생시킬 수도 있습니다. 올바른 방식은 SQL의 JOIN 절이 렌더링되기를 원하는 순서에 맞추어 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드를 호출하는 것이며, 각 호출은 앞에 오는 것과의 명확한 연결을 나타내야 합니다.

    **대상 엔티티 또는 선택 가능 객체에 대한 조인**

    [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 두 번째 형식은 모든 매핑된 엔티티 또는 Core 선택 가능 구성 요소를 대상으로 허용합니다. 이 사용법에서 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")은 두 엔티티 사이의 자연스러운 외래 키 관계를 따라 JOIN을 생성하려고 시도합니다:

    ```pycon+sql
    q = session.query(User).join(Address)
    ```

    위 호출 형식에서는 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 “on 절”을 자동으로 생성하도록 요청됩니다. 두 엔티티 사이에 외래 키가 없거나, 대상 엔티티와 왼쪽에 이미 있는 엔티티(들) 사이에 외래 키 연결이 여러 개 있어 조인을 생성하는 데 추가 정보가 필요하면, 이 호출 형식은 결국 오류를 발생시킵니다. ON 절 없이 대상에 대한 조인을 나타낼 때는 ORM에 구성된 관계가 고려되지 않는다는 점에 유의하세요.

    **ON 절을 사용한 대상에 대한 조인**

    세 번째 호출 형식에서는 대상 엔티티와 ON 절을 모두 명시적으로 전달할 수 있습니다. SQL 표현식을 ON 절로 포함하는 예는 다음과 같습니다:

    ```pycon+sql
    q = session.query(User).join(Address, User.id == Address.user_id)
    ```

    위 형식은 관계에 바인딩된 어트리뷰트를 ON 절로 사용할 수도 있습니다:

    ```pycon+sql
    q = session.query(User).join(Address, User.addresses)
    ```

    위 구문은 특정 대상 엔티티의 별칭에 조인하려는 경우에 유용할 수 있습니다. `Address`에 두 번 조인하려면, [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수를 사용하여 설정한 두 별칭으로 이를 달성할 수 있습니다:

    ```pycon+sql
    a1 = aliased(Address)
    a2 = aliased(Address)

    q = (
        session.query(User)
        .join(a1, User.addresses)
        .join(a2, User.addresses)
        .filter(a1.email_address == "ed@foo.com")
        .filter(a2.email_address == "ed@bar.com")
    )
    ```

    관계에 바인딩된 호출 형식은 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 메서드를 사용하여 대상 엔티티를 지정할 수도 있습니다. 위와 동등한 쿼리는 다음과 같습니다:

    ```pycon+sql
    a1 = aliased(Address)
    a2 = aliased(Address)

    q = (
        session.query(User)
        .join(User.addresses.of_type(a1))
        .join(User.addresses.of_type(a2))
        .filter(a1.email_address == "ed@foo.com")
        .filter(a2.email_address == "ed@bar.com")
    )
    ```

    **내장 ON 절 보강하기**

    기존 관계에 대해 완전한 사용자 정의 ON 조건을 제공하는 대신, [`PropComparator.and_()`](../internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 함수를 관계 어트리뷰트에 적용하여 ON 절에 추가 기준을 보강할 수 있습니다. 추가 기준은 AND를 사용하여 기본 기준과 결합됩니다:

    ```pycon+sql
    q = session.query(User).join(
        User.addresses.and_(Address.email_address != "foo@bar.com")
    )
    ```

    버전 1.4에 추가.

    **테이블 및 서브쿼리에 조인하기**

    조인의 대상은 모든 테이블 또는 SELECT 문일 수도 있으며, 대상 엔티티와 관련이 있을 수도 있고 없을 수도 있습니다. 쿼리로 서브쿼리를 만들려면 적절한 `.subquery()` 메서드를 사용하세요:

    ```pycon+sql
    subq = (
        session.query(Address)
        .filter(Address.email_address == "ed@foo.com")
        .subquery()
    )

    q = session.query(User).join(subq, User.id == subq.c.user_id)
    ```

    특정 관계 및/또는 대상 엔티티를 기준으로 서브쿼리에 조인하려면, [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용하여 서브쿼리를 엔티티에 연결하면 됩니다:

    ```pycon+sql
    subq = (
        session.query(Address)
        .filter(Address.email_address == "ed@foo.com")
        .subquery()
    )

    address_subq = aliased(Address, subq)

    q = session.query(User).join(User.addresses.of_type(address_subq))
    ```

    **조인의 출발점 제어하기**

    [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 현재 상태에서 왼쪽이 조인하려는 출발점과 맞지 않는 경우, [`Query.select_from()`](#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드를 사용할 수 있습니다:

    ```pycon+sql
    q = (
        session.query(Address)
        .select_from(User)
        .join(User.addresses)
        .filter(User.name == "ed")
    )
    ```

    이는 다음과 비슷한 SQL을 생성합니다.

    ```sql
    SELECT address.* FROM user
        JOIN address ON user.id=address.user_id
        WHERE user.name = :name_1
    ```

    더 보기

    [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") - v2의 동등한 메서드.

    **매개변수:**
      - ***props** – [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")에 전달되는 인수입니다. 최신 사용법에서 props 컬렉션은 하나 또는 두 개의 인수 형식으로 간주해야 합니다. 즉 하나의 “대상” 엔티티나 ORM 어트리뷰트에 바인딩된 관계이거나, 대상 엔티티와 SQL 표현식 또는 ORM 어트리뷰트에 바인딩된 관계일 수 있는 “on 절”의 조합입니다.
      - **isouter=False** – True이면 [`Query.outerjoin()`](#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin") 메서드를 호출한 것과 똑같이 왼쪽 외부 조인이 사용됩니다.
      - **full=False** – FULL OUTER JOIN을 렌더링합니다. `isouter`를 암시합니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)label(*name: str | None*) → [Label](../../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")[Any]**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 주어진 이름의 레이블이 있는 스칼라 서브쿼리로 변환하여 반환합니다.

    더 보기

    [`Select.label()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.label "sqlalchemy.sql.expression.Select.label") - v2에서 이에 상응하는 메서드.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)lazy_loaded_from**
    지연 로드 연산에 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하고 있는 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")입니다.

    버전 1.4부터 폐지됨: 이 어트리뷰트는 [`SessionEvents.do_orm_execute()`](../events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트의 컨텍스트 안에서 [`ORMExecuteState.lazy_loaded_from`](../session_api.md#sqlalchemy.orm.ORMExecuteState.lazy_loaded_from "sqlalchemy.orm.ORMExecuteState.lazy_loaded_from") 어트리뷰트를 통해 확인해야 합니다.

    더 보기

    [`ORMExecuteState.lazy_loaded_from`](../session_api.md#sqlalchemy.orm.ORMExecuteState.lazy_loaded_from "sqlalchemy.orm.ORMExecuteState.lazy_loaded_from")

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)limit(*limit: _LimitOffsetType*) → Self**
    쿼리에 `LIMIT`를 적용하고 새로 만들어진 `Query`를 반환합니다.

    더 보기

    [`Select.limit()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)merge_result(*iterator: [FrozenResult](../../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")[Any] | Iterable[[Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Any]] | Iterable[object]*, *load: bool = True*) → [FrozenResult](../../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")[Any] | Iterable[Any]**
    결과를 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 Session에 병합합니다.

    버전 2.0부터 폐지됨: [`Query.merge_result()`](#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result") 메서드는 SQLAlchemy 1.x 시리즈부터 레거시로 간주되며 2.0에서 레거시 구성 요소가 됩니다. 이 메서드는 [`merge_frozen_result()`](../internals.md#sqlalchemy.orm.merge_frozen_result "sqlalchemy.orm.merge_frozen_result") 함수로 대체되었습니다. (SQLAlchemy 2.0에 관한 배경 설명: [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel))

    이 객체와 구조가 같은 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 반환한 이터레이터가 주어지면, [`Session.merge()`](../session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 사용하여 모든 매핑된 인스턴스를 세션에 병합한 동일한 결과 이터레이터를 반환합니다. 이는 최적화된 메서드로, 각 값에 대해 [`Session.merge()`](../session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 명시적으로 호출하는 것보다 적은 메서드 오버헤드로 결과 행의 구조와 매핑되지 않은 열을 보존하면서 모든 매핑된 인스턴스를 병합합니다.

    결과의 구조는 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 열 목록을 기준으로 결정됩니다. 이들이 서로 대응하지 않으면 확인되지 않은 오류가 발생합니다.

    ‘load’ 인수는 [`Session.merge()`](../session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 인수와 같습니다.

    [`Query.merge_result()`](#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result")가 사용되는 예는 [Dogpile 캐싱](../examples.md#examples-caching) 예제의 소스 코드를 참고하세요. 여기서 [`Query.merge_result()`](#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result")는 캐시의 상태를 대상 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 효율적으로 복원하는 데 사용됩니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)offset(*offset: _LimitOffsetType*) → Self**
    쿼리에 `OFFSET`을 적용하고 새로 만들어진 `Query`를 반환합니다.

    더 보기

    [`Select.offset()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)one() → _T**
    정확히 하나의 결과를 반환하거나 예외를 발생시킵니다.

    쿼리가 행을 선택하지 않으면 [`NoResultFound`](../../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")를 발생시킵니다. 여러 객체 아이덴티티가 반환되거나, 아이덴티티가 매핑된 전체 엔티티가 아니라 스칼라 값만 반환하는 쿼리에서 여러 행이 반환되면 [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")를 발생시킵니다.

    [`one()`](#sqlalchemy.orm.Query.one "sqlalchemy.orm.Query.one")을 호출하면 기반 쿼리가 실행됩니다.

    더 보기

    [`Query.first()`](#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first")

    [`Query.one_or_none()`](#sqlalchemy.orm.Query.one_or_none "sqlalchemy.orm.Query.one_or_none")

    [`Result.one()`](../../core/connections.md#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one") - v2에서 이에 상응하는 메서드.

    [`Result.scalar_one()`](../../core/connections.md#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)one_or_none() → _T | None**
    최대 하나의 결과를 반환하거나 예외를 발생시킵니다.

    쿼리가 행을 선택하지 않으면 `None`을 반환합니다. 여러 객체 아이덴티티가 반환되거나, 아이덴티티가 매핑된 전체 엔티티가 아니라 스칼라 값만 반환하는 쿼리에서 여러 행이 반환되면 `sqlalchemy.orm.exc.MultipleResultsFound`를 발생시킵니다.

    [`Query.one_or_none()`](#sqlalchemy.orm.Query.one_or_none "sqlalchemy.orm.Query.one_or_none")을 호출하면 기반 쿼리가 실행됩니다.

    더 보기

    [`Query.first()`](#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first")

    [`Query.one()`](#sqlalchemy.orm.Query.one "sqlalchemy.orm.Query.one")

    [`Result.one_or_none()`](../../core/connections.md#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none") - v2에서 이에 상응하는 메서드.

    [`Result.scalar_one_or_none()`](../../core/connections.md#sqlalchemy.engine.Result.scalar_one_or_none "sqlalchemy.engine.Result.scalar_one_or_none") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)only_return_tuples(*value: bool*) → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")**
    True로 설정하면 쿼리 결과는 항상 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 됩니다.

    이를 통해 보통 단일 엔티티를 스칼라로 반환하는 쿼리가 모든 경우에 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 결과를 반환하도록 변경할 수 있습니다.

    더 보기

    [`Query.tuples()`](#sqlalchemy.orm.Query.tuples "sqlalchemy.orm.Query.tuples") - 튜플을 반환하며, 타입 지정 수준에서도 결과의 타입을 `Tuple`로 지정합니다.

    [`Query.is_single_entity()`](#sqlalchemy.orm.Query.is_single_entity "sqlalchemy.orm.Query.is_single_entity")

    [`Result.tuples()`](../../core/connections.md#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)options(args: ExecutableOption*) → Self**
    주어진 매퍼 옵션 리스트를 적용한 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다.

    제공되는 대부분의 옵션은 열 및 관계에 매핑된 어트리뷰트가 로드되는 방식을 변경하는 것과 관련이 있습니다.

    더 보기

    [열 로딩 옵션](columns.md#loading-columns)

    [로더 옵션을 사용한 관계 로딩](relationships.md#relationship-loader-options)

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)order_by(*_Query__first: Literal[None, False, _NoArg.NO_ARG] | _ColumnExpressionOrStrLabelArgument[Any] = _NoArg.NO_ARG*, */*, clauses: _ColumnExpressionOrStrLabelArgument[Any]*) → Self**
    쿼리에 하나 이상의 ORDER BY 기준을 적용하고 새로 만들어진 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    e.g.:

    ```pycon+sql
    q = session.query(Entity).order_by(Entity.id, Entity.name)
    ```

    이 메서드를 여러 번 호출하는 것은 모든 절을 이어 붙여 한 번 호출하는 것과 동등합니다. `None`만 단독으로 전달하면 기존의 모든 ORDER BY 기준을 취소할 수 있습니다. 그런 다음 [`Query.order_by()`](#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")를 다시 호출하여 새 ORDER BY 기준을 추가할 수 있습니다. 예를 들면 다음과 같습니다:

    ```pycon+sql
    # will erase all ORDER BY and ORDER BY new_col alone
    q = q.order_by(None).order_by(new_col)
    ```

    더 보기

    다음 절에서는 [2.0 스타일](../../glossary.md#term-2.0-style) 호출을 기준으로 ORDER BY를 설명하지만 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에도 적용됩니다.

    [ORDER BY](../../tutorial/data_select.md#tutorial-order-by) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있음

    [레이블로 정렬하거나 그룹화하기](../../tutorial/data_select.md#tutorial-order-by-label) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있음

    [`Select.order_by()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)outerjoin(*target: _JoinTargetArgument*, *onclause: _OnClauseArgument | None = None*, *, *full: bool = False*) → Self**
    이 `Query` 객체의 기준에 대해 왼쪽 외부 조인을 생성하고 생성적으로 적용하여, 새로 만들어진 `Query`를 반환합니다.

    사용법은 `join()` 메서드와 같습니다.

    더 보기

    [`Select.outerjoin()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)params(*_Query__params: Dict[str, Any] | None = None*, */*, *kw: Any*) → Self**
    filter()에서 지정되었을 수 있는 바인딩 매개변수의 값을 추가합니다.

    매개변수는 **kwargs를 사용하여 지정하거나, 선택적으로 하나의 딕셔너리를 첫 번째 위치 인수로 지정할 수 있습니다. 둘 다 있는 이유는 **kwargs가 편리하지만, 일부 매개변수 딕셔너리에는 유니코드 키가 포함되어 있어 이 경우 **kwargs를 사용할 수 없기 때문입니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)populate_existing() → Self**
    로드되거나 현재 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 재사용되는 모든 인스턴스를 만료시키고 새로 고치는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    SQLAlchemy 1.4부터 [`Query.populate_existing()`](#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드는 ORM 수준에서 `populate_existing` 실행 옵션을 사용하는 것과 동등합니다. 이 옵션에 관한 자세한 배경 설명은 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing) 절을 참고하세요.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)prefix_with(prefixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    *상속 원본*: [`HasPrefixes`](../../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes")의 [`HasPrefixes.prefix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with") 메서드

    문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다.

    이는 MySQL이 제공하는 것과 같은 백엔드별 접두사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    stmt = table.insert().prefix_with("LOW_PRIORITY", dialect="mysql")

    # MySQL 5.7 optimizer hints
    stmt = select(table).prefix_with("/*+ BKA(t1) */", dialect="mysql")
    ```

    [`HasPrefixes.prefix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with")를 여러 번 호출하여 여러 접두사를 지정할 수 있습니다.

    **매개변수:**
      - ***prefixes** – INSERT, UPDATE, DELETE 키워드 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접두사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)reset_joinpoint() → Self**
    “조인 지점”이 쿼리의 기본 FROM 엔티티로 다시 재설정된 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    이 메서드는 보통 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드의 `aliased=True` 기능과 함께 사용됩니다. 사용 방법은 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 예제를 참고하세요.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)scalar() → Any**
    첫 번째 결과의 첫 번째 요소를 반환하거나, 행이 없으면 None을 반환합니다. 여러 행이 반환되면 [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")를 발생시킵니다.

    ```python
    >>> session.query(Item).scalar()
    <Item>
    >>> session.query(Item.id).scalar()
    1
    >>> session.query(Item.id).filter(Item.id < 0).scalar()
    None
    >>> session.query(Item.id, Item.name).scalar()
    1
    >>> session.query(func.count(Parent.id)).scalar()
    20
    ```

    그 결과 기반 쿼리가 실행됩니다.

    더 보기

    [`Result.scalar()`](../../core/connections.md#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)scalar_subquery() → [ScalarSelect](../../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")[Any]**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 스칼라 서브쿼리로 변환하여 반환합니다.

    [`SelectBase.scalar_subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")와 유사합니다.

    버전 1.4에서 변경: [`Query.scalar_subquery()`](#sqlalchemy.orm.Query.scalar_subquery "sqlalchemy.orm.Query.scalar_subquery") 메서드는 [`Query.as_scalar()`](#sqlalchemy.orm.Query.as_scalar "sqlalchemy.orm.Query.as_scalar") 메서드를 대체합니다.

    더 보기

    [`Select.scalar_subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.scalar_subquery "sqlalchemy.sql.expression.Select.scalar_subquery") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)select_from(from_obj: FromClauseRole | TypedColumnsClauseRole[Any] | Type[Any] | Inspectable[_HasClauseElement[Any]] | _HasClauseElement[Any]*) → Self**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 FROM 절을 명시적으로 설정합니다.

    [`Query.select_from()`](#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")은 조인의 “왼쪽”에서 어떤 엔티티를 선택할지 제어하기 위해 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 함께 자주 사용됩니다.

    여기서 엔티티 또는 선택 가능 객체는 다른 조인 지점이 설정되지 않았을 때 [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 호출의 “왼쪽 끝”을 사실상 대체합니다. 보통 기본 “조인 지점”은 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 선택할 엔티티 목록에서 가장 왼쪽에 있는 엔티티입니다.

    일반적인 예는 다음과 같습니다:

    ```pycon+sql
    q = (
        session.query(Address)
        .select_from(User)
        .join(User.addresses)
        .filter(User.name == "ed")
    )
    ```

    이는 다음과 동등한 SQL을 생성합니다.

    ```sql
    SELECT address.* FROM user
    JOIN address ON user.id=address.user_id
    WHERE user.name = :name_1
    ```

    **매개변수:**
      ***from_obj** – FROM 절에 적용할 하나 이상의 엔티티 컬렉션입니다. 엔티티는 매핑된 클래스, [`AliasedClass`](api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체, [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체, 그리고 서브쿼리와 같은 Core [`FromClause`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소일 수 있습니다.

    더 보기

    [`Query.join()`](#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")

    `Query.select_entity_from()`

    [`Select.select_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") - v2의 동등한 메서드.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)selectable**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 내보내는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 반환합니다.

    [`inspect()`](../../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 호환성을 위해 사용되며, 다음과 동등합니다:

    ```pycon+sql
    query.enable_eagerloads(False).with_labels().statement
    ```

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)set_label_style(*style: [SelectLabelStyle](../../core/selectable.md#sqlalchemy.sql.expression.SelectLabelStyle "sqlalchemy.sql.selectable.SelectLabelStyle")*) → Self**
    Query.statement의 반환값에 열 레이블을 적용합니다.

    이 Query의 statement 접근자가 모든 열에 <tablename>_<columnname> 형식의 레이블을 적용하는 SELECT 문을 반환해야 함을 나타냅니다. 이는 이름이 같은 여러 테이블의 열을 구분하는 데 흔히 사용됩니다.

    Query가 행을 로드하기 위해 실제로 SQL을 실행할 때는 항상 열 레이블을 사용합니다.

    참고

    [`Query.set_label_style()`](#sqlalchemy.orm.Query.set_label_style "sqlalchemy.orm.Query.set_label_style") 메서드는 [`Query.statement`](#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement")의 출력에*만* 적용되며, [`Query.first()`](#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first"), [`Query.all()`](#sqlalchemy.orm.Query.all "sqlalchemy.orm.Query.all") 등 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 자체의 결과 행 호출 시스템에는 적용되지 *않습니다*. [`Query.set_label_style()`](#sqlalchemy.orm.Query.set_label_style "sqlalchemy.orm.Query.set_label_style")을 사용하여 쿼리를 실행하려면 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 사용하여 [`Query.statement`](#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement")를 호출하세요:

    ```pycon+sql
    result = session.execute(
        query.set_label_style(LABEL_STYLE_TABLENAME_PLUS_COL).statement
    )
    ```

    버전 1.4에 추가.

    더 보기

    [`Select.set_label_style()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.set_label_style "sqlalchemy.sql.expression.Select.set_label_style") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)slice(*start: int*, *stop: int*) → Self**
    주어진 인덱스가 나타내는 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 “슬라이스”를 계산하고 결과 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    시작 및 중지 인덱스는 Python 내장 `range()` 함수의 인수처럼 동작합니다. 이 메서드는 쿼리의 슬라이스를 얻기 위해 `LIMIT`/`OFFSET`을 사용하는 방법의 대안을 제공합니다.

    예를 들어,

    ```pycon+sql
    session.query(User).order_by(User.id).slice(1, 3)
    ```

    다음과 같이 렌더링됩니다

    ```sql
    SELECT users.id AS users_id,
           users.name AS users_name
    FROM users ORDER BY users.id
    LIMIT ? OFFSET ?
    (2, 1)
    ```

    더 보기

    [`Query.limit()`](#sqlalchemy.orm.Query.limit "sqlalchemy.orm.Query.limit")

    [`Query.offset()`](#sqlalchemy.orm.Query.offset "sqlalchemy.orm.Query.offset")

    [`Select.slice()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.slice "sqlalchemy.sql.expression.Select.slice") - v2의 동등한 메서드.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)statement**
    이 Query가 나타내는 전체 SELECT 문입니다.

    먼저 with_labels(True)를 호출하지 않으면, 기본적으로 문의 구성 요소에 모호성을 없애는 레이블이 적용되지 않습니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)subquery(*name: str | None = None*, *with_labels: bool = False*, *reduce_columns: bool = False*) → [Subquery](../../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 나타내는 전체 SELECT 문을 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 안에 포함하여 반환합니다.

    쿼리 안에서의 즉시 JOIN 생성은 비활성화됩니다.

    더 보기

    [`Select.subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") - v2에서 이에 상응하는 메서드.

    **매개변수:**
      - **name** – 별칭으로 할당할 문자열 이름입니다. 이는 [`FromClause.alias()`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias")에 그대로 전달됩니다. `None`이면 컴파일 시점에 결정적으로 이름이 생성됩니다.
      - **with_labels** – True이면 먼저 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 [`with_labels()`](#sqlalchemy.orm.Query.with_labels "sqlalchemy.orm.Query.with_labels")를 호출하여 모든 열에 테이블로 한정된 레이블을 적용합니다.
      - **reduce_columns** – True이면 결과 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에서 [`Select.reduce_columns()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.reduce_columns "sqlalchemy.sql.expression.Select.reduce_columns")를 호출하여, 이름이 같은 열 중 하나가 외래 키나 WHERE 절의 동등성을 통해 다른 열을 참조하는 경우 해당 열을 제거합니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)suffix_with(suffixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    *상속 원본*: [`HasSuffixes`](../../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes")의 [`HasSuffixes.suffix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with") 메서드

    문 전체의 뒤에 하나 이상의 표현식을 추가합니다.

    이는 특정 구성 요소에서 백엔드별 접미사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    stmt = (
        select(col1, col2)
        .cte()
        .suffix_with(
            "cycle empno set y_cycle to 1 default 0", dialect="oracle"
        )
    )
    ```

    [`HasSuffixes.suffix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with")를 여러 번 호출하여 여러 접미사를 지정할 수 있습니다.

    **매개변수:**
      - ***suffixes** – 대상 절 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접미사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)tuples() → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")**
    이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 튜플 타입 형태를 반환합니다.

    버전 2.1.0부터 폐지됨: [`Query.tuples()`](#sqlalchemy.orm.Query.tuples "sqlalchemy.orm.Query.tuples") 메서드는 사용 중단되었습니다. 이제 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    이 메서드는 값 `True`로 [`Query.only_return_tuples()`](#sqlalchemy.orm.Query.only_return_tuples "sqlalchemy.orm.Query.only_return_tuples") 메서드를 호출하며, 이것만으로도 쿼리가 단일 엔티티에 대해 만들어졌더라도 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 항상 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 반환하도록 보장합니다. 또한 타입 지정 수준에서는 가능하면 결과 행의 타입을 타입이 지정된 요소를 가진 `Tuple` 객체로 지정하는 “타입이 지정된” 쿼리를 반환합니다.

    이 메서드는 “self”를 반환하지만 타입 지정 관점에서는 결과로 타입이 지정된 `Tuple` 객체를 산출할 객체를 반환하는 [`Result.tuples()`](../../core/connections.md#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") 메서드와 비교할 수 있습니다. 타입 지정은 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 이미 타입이 지정된 쿼리 객체인 경우에만 적용됩니다.

    버전 2.0에 추가.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

    [`Result.tuples()`](../../core/connections.md#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)union(q: [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → Self**
    하나 이상의 쿼리에 대해 이 Query의 UNION을 생성합니다.

    e.g.:

    ```pycon+sql
    q1 = sess.query(SomeClass).filter(SomeClass.foo == "bar")
    q2 = sess.query(SomeClass).filter(SomeClass.bar == "foo")

    q3 = q1.union(q2)
    ```

    이 메서드는 중첩 수준을 제어할 수 있도록 여러 Query 객체를 받습니다. 다음과 같은 일련의 `union()` 호출은:

    ```pycon+sql
    x.union(y).union(z).all()
    ```

    각 `union()`에서 중첩되어 다음을 생성합니다.

    ```sql
    SELECT * FROM (SELECT * FROM (SELECT * FROM X UNION
                    SELECT * FROM y) UNION SELECT * FROM Z)
    ```

    반면:

    ```pycon+sql
    x.union(y, z).all()
    ```

    다음을 생성합니다.

    ```sql
    SELECT * FROM (SELECT * FROM X UNION SELECT * FROM y UNION
                    SELECT * FROM Z)
    ```

    많은 데이터베이스 백엔드는 UNION, EXCEPT 등의 안에서 호출된 쿼리에 ORDER BY가 렌더링되는 것을 허용하지 않습니다. 매퍼에 구성된 것을 포함하여 모든 ORDER BY 절을 비활성화하려면 `query.order_by(None)`을 호출하세요. 결과 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 SELECT 문 안에 ORDER BY를 렌더링하지 않습니다.

    더 보기

    [`Select.union()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.union "sqlalchemy.sql.expression.Select.union") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)union_all(q: [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → Self**
    하나 이상의 쿼리에 대해 이 Query의 UNION ALL을 생성합니다.

    `Query.union()`과 같은 방식으로 동작합니다. 사용 예제는 해당 메서드를 참고하세요.

    더 보기

    [`Select.union_all()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.union_all "sqlalchemy.sql.expression.Select.union_all") - v2의 동등한 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)update(*values: Dict[_DMLColumnArgument, Any]*, *synchronize_session: SynchronizeSessionArgument = 'auto'*, *update_args: Dict[Any, Any] | None = None*) → int**
    임의의 WHERE 절로 UPDATE를 수행합니다.

    이 쿼리와 일치하는 행을 데이터베이스에서 업데이트합니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    sess.query(User).filter(User.age == 25).update(
        {User.age: User.age - 10}, synchronize_session=False
    )

    sess.query(User).filter(User.age == 25).update(
        {"age": User.age - 10}, synchronize_session="evaluate"
    )
    ```

    경고

    매퍼 상속 구성에서 임의의 UPDATE 및 DELETE를 사용할 때의 제한 사항을 포함하여 중요한 주의 사항과 경고는 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md#orm-expression-update-delete) 절을 참고하세요.

    **매개변수:**
      - **values** – 어트리뷰트 이름이나 매핑된 어트리뷰트 또는 SQL 표현식을 키로, 리터럴 값이나 SQL 표현식을 값으로 갖는 딕셔너리입니다. [매개변수 순서 지정 모드](../../tutorial/data_update.md#tutorial-parameter-ordered-updates)를 원하면 값을 2-튜플의 리스트로 전달할 수 있습니다. 이 경우 [`update.preserve_parameter_order`](../../core/dml.md#sqlalchemy.sql.expression.update.params.preserve_parameter_order "sqlalchemy.sql.expression.update") 플래그도 [`Query.update.update_args`](#sqlalchemy.orm.Query.update.params.update_args "sqlalchemy.orm.Query.update") 딕셔너리에 전달해야 합니다.
      - **synchronize_session** – 세션에 있는 객체의 어트리뷰트를 업데이트하는 전략을 선택합니다. 이러한 전략에 관한 설명은 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md#orm-expression-update-delete) 절을 참고하세요.
      - **update_args** – 선택적 딕셔너리로, 있으면 객체의 `**kw`로서 기반 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소에 전달됩니다. `mysql_limit`와 같은 방언별 인수와 [`update.preserve_parameter_order`](../../core/dml.md#sqlalchemy.sql.expression.update.params.preserve_parameter_order "sqlalchemy.sql.expression.update")와 같은 기타 특수 인수를 전달하는 데 사용할 수 있습니다.

    **반환:**
      데이터베이스의 “행 수” 기능이 반환한, 일치하는 행의 수입니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md#orm-expression-update-delete)

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)value(*column: _ColumnExpressionArgument[Any]*) → Any**
    주어진 열 표현식에 해당하는 스칼라 결과를 반환합니다.

    버전 1.4부터 폐지됨: [`Query.value()`](#sqlalchemy.orm.Query.value "sqlalchemy.orm.Query.value")는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Query.with_entities()`](#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities")를 [`Query.scalar()`](#sqlalchemy.orm.Query.scalar "sqlalchemy.orm.Query.scalar")와 함께 사용하세요

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)values(columns: _ColumnsClauseArgument[Any]*) → Iterable[Any]**
    주어진 열 리스트에 해당하는 결과 튜플을 산출하는 이터레이터를 반환합니다

    버전 1.4부터 폐지됨: [`Query.values()`](#sqlalchemy.orm.Query.values "sqlalchemy.orm.Query.values")는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Query.with_entities()`](#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities")를 사용하세요

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)where(criterion: _ColumnExpressionArgument[bool]*) → Self**
    [`Query.filter()`](#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")의 동의어입니다.

    버전 1.4에 추가.

    더 보기

    [`Select.where()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") - v2의 동등한 메서드.

  ***attribute* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)whereclause**
    이 Query의 현재 WHERE 기준을 반환하는 읽기 전용 어트리뷰트입니다.

    반환되는 값은 SQL 표현식 구성 요소이며, 설정된 기준이 없으면 `None`입니다.

    더 보기

    [`Select.whereclause`](../../core/selectable.md#sqlalchemy.sql.expression.Select.whereclause "sqlalchemy.sql.expression.Select.whereclause") - v2에서 이에 상응하는 프로퍼티.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_entities(entities: _ColumnsClauseArgument[Any]*, *_Query__kw: Any*) → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]**
    SELECT 목록을 주어진 엔티티로 교체한 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    e.g.:

    ```pycon+sql
    # Users, filtered on some arbitrary criterion
    # and then ordered by related email address
    q = (
        session.query(User)
        .join(User.address)
        .filter(User.name.like("%ed%"))
        .order_by(Address.email)
    )

    # given *only* User.id==5, Address.email, and 'q', what
    # would the *next* User in the result be ?
    subq = (
        q.with_entities(Address.email)
        .order_by(None)
        .filter(User.id == 5)
        .subquery()
    )
    q = q.join((subq, subq.c.email < Address.email)).limit(1)
    ```

    더 보기

    [`Select.with_only_columns()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") - v2에서 이에 상응하는 메서드.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_for_update(*, *nowait: bool = False*, *read: bool = False*, *of: _ForUpdateOfArgument | None = None*, *skip_locked: bool = False*, *key_share: bool = False*) → Self**
    `FOR UPDATE` 절에 지정된 옵션을 적용한 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    이 메서드의 동작은 [`GenerativeSelect.with_for_update()`](../../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update")와 동일합니다. 인수 없이 호출하면 결과 `SELECT` 문에 `FOR UPDATE` 절이 덧붙습니다. 추가 인수를 지정하면 `FOR UPDATE NOWAIT` 또는 `LOCK IN SHARE MODE`와 같은 백엔드별 옵션이 적용될 수 있습니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    q = (
        sess.query(User)
        .populate_existing()
        .with_for_update(nowait=True, of=User)
    )
    ```

    위 쿼리는 PostgreSQL 백엔드에서 다음과 같이 렌더링됩니다.

    ```sql
    SELECT users.id AS users_id FROM users FOR UPDATE OF users NOWAIT
    ```

    경고

    관계의 즉시 로딩 컨텍스트에서 `with_for_update`를 사용하는 것은 SQLAlchemy가 공식적으로 지원하거나 권장하지 않으며, 다양한 데이터베이스 백엔드의 특정 쿼리에서 동작하지 않을 수 있습니다. [`joinedload()`](relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 포함하는 쿼리에서 `with_for_update`가 성공적으로 사용되면, SQLAlchemy는 관련된 모든 테이블을 잠그는 SQL을 내보내려고 시도합니다.

    참고

    [`Query.with_for_update()`](#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update") 메서드를 사용할 때는 일반적으로 [`Query.populate_existing()`](#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드를 함께 사용하는 것이 좋습니다. [`Query.populate_existing()`](#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")의 목적은 객체가 이미 [아이덴티티 맵](../../glossary.md#term-identity-map)에 있더라도, SELECT에서 읽은 모든 데이터를 반환되는 ORM 객체에 강제로 채우는 것입니다.

    더 보기

    [`GenerativeSelect.with_for_update()`](../../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update") - 전체 인수와 동작 설명이 있는 Core 수준 메서드.

    [`Query.populate_existing()`](#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") - 아이덴티티 맵에 이미 로드된 객체의 어트리뷰트를 덮어씁니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_hint(*selectable: _FromClauseArgument*, *text: str*, *dialect_name: str = '*'*) → Self**
    *상속 원본*: `HasHints`의 `HasHints.with_hint()` 메서드

    주어진 선택 가능 객체에 대한 인덱싱 힌트나 다른 실행 컨텍스트 힌트를 이 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 추가합니다.

    팁

    [`Select.with_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 메서드는 **방언별로 정해진** 위치에 **단일 테이블에만 해당하는** 힌트를 문에 추가합니다. MySQL이나 Oracle Database의 경우처럼 SELECT 키워드 앞쪽, 문의 **시작 부분**에 제네릭 옵티마이저 힌트를 추가하려면 [`Select.prefix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 메서드를 사용하세요. PostgreSQL의 경우처럼 문의 **끝**에 옵티마이저 힌트를 추가하려면 [`Select.with_statement_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint") 메서드를 사용하세요.

    힌트의 텍스트는 `selectable` 인수로 전달된 주어진 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 기준으로, 사용 중인 데이터베이스 백엔드에 적절한 위치에 렌더링됩니다. 방언 구현은 보통 토큰 `%(name)s`와 함께 Python 문자열 치환 구문을 사용하여 테이블이나 별칭의 이름을 렌더링합니다. 예를 들어 Oracle Database를 사용할 때 다음 코드는:

    ```pycon+sql
    select(mytable).with_hint(mytable, "index(%(name)s ix_mytable)")
    ```

    다음과 같은 SQL로 렌더링됩니다.

    ```sql
    select /*+ index(mytable ix_mytable) */ ... from mytable
    ```

    `dialect_name` 옵션은 특정 힌트의 렌더링을 특정 백엔드로 제한합니다. 예를 들어 Oracle Database와 MSSql에 대한 힌트를 동시에 추가하려면 다음과 같이 합니다:

    ```pycon+sql
    select(mytable).with_hint(
        mytable, "index(%(name)s ix_mytable)", "oracle"
    ).with_hint(mytable, "WITH INDEX ix_mytable", "mssql")
    ```

    더 보기

    [`Select.with_statement_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")

    [`Select.prefix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") - MySQL이나 Oracle Database 옵티마이저 힌트 같은 일부 데이터베이스별 HINT 구문에도 적합할 수 있는 제네릭 SELECT 접두사 지정

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_labels() → Self**
    버전 2.0부터 폐지됨: [`Query.with_labels()`](#sqlalchemy.orm.Query.with_labels "sqlalchemy.orm.Query.with_labels") 및 [`Query.apply_labels()`](#sqlalchemy.orm.Query.apply_labels "sqlalchemy.orm.Query.apply_labels") 메서드는 SQLAlchemy 1.x 시리즈부터 레거시로 간주되며 2.0에서 레거시 구성 요소가 됩니다. 대신 set_label_style(LABEL_STYLE_TABLENAME_PLUS_COL)을 사용하세요. (SQLAlchemy 2.0에 관한 배경 설명: [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel))

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_parent(*instance: object*, *property: [attributes.QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any] | None = None*, *from_entity: _ExternalEntityType[Any] | None = None*) → Self**
    주어진 인스턴스의 어트리뷰트 상태와 이미 설정된 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성을 사용하여, 해당 인스턴스를 자식 객체 또는 컬렉션과 연관시키는 필터링 기준을 추가합니다.

    버전 2.0부터 폐지됨: [`Query.with_parent()`](#sqlalchemy.orm.Query.with_parent "sqlalchemy.orm.Query.with_parent") 메서드는 SQLAlchemy 1.x 시리즈부터 레거시로 간주되며 2.0에서 레거시 구성 요소가 됩니다. 독립형 구성 요소인 [`with_parent()`](api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent")를 사용하세요. (SQLAlchemy 2.0에 관한 배경 설명: [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel))

    이 메서드는 [`with_parent()`](api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent") 함수를 사용하여 절을 생성하며, 그 결과는 [`Query.filter()`](#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")에 전달됩니다.

    매개변수는 [`with_parent()`](api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent")와 같지만, 주어진 프로퍼티가 None일 수 있다는 점이 다릅니다. 이 경우 이 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 대상 매퍼에 대해 검색을 수행합니다.

    **매개변수:**
      - **instance** – 어떤 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 가진 인스턴스입니다.
      - **property** – 부모/자식 관계를 맞추기 위해 인스턴스의 어떤 관계를 사용해야 하는지 나타내는, 클래스에 바인딩된 어트리뷰트입니다.
      - **from_entity** – 왼쪽으로 간주할 엔티티입니다. 기본값은 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 자체의 “0번째” 엔티티입니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_session(*session: [Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*) → Self**
    주어진 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환합니다.

    [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 보통 [`Session.query()`](../session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") 메서드를 사용하여 인스턴스화하지만, 반드시 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하지 않고 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 직접 만드는 것도 허용됩니다. 이러한 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 또는 이미 다른 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 모든 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 이 메서드를 사용하여 대상 세션과 연관된 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 생성할 수 있습니다:

    ```pycon+sql
    from sqlalchemy.orm import Query

    query = Query([MyClass]).filter(MyClass.id == 5)

    result = query.with_session(my_session).one()
    ```

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_statement_hint(*text: str*, *dialect_name: str = '*'*) → Self**
    *상속 원본*: `HasHints`의 `HasHints.with_statement_hint()` 메서드

    이 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 문 힌트를 추가합니다.

    팁

    [`Select.with_statement_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")는 일반적으로 SELECT 문의 **맨 끝에** 힌트를 추가합니다. 옵티마이저 힌트 같은 방언별 힌트를 SELECT 키워드 뒤, SELECT 문의 **앞쪽**에 두려면 자유로운 공간에는 [`Select.prefix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 메서드를 사용하고, 테이블별 힌트에는 방언별로 정해진 위치에 힌트를 두는 [`Select.with_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")를 사용할 수 있습니다.

    이 메서드는 개별 테이블을 요구하지 않고 대신 문 전체에 적용된다는 점을 제외하면 [`Select.with_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")와 비슷합니다.

    여기의 힌트는 백엔드 데이터베이스에만 해당하며, 격리 수준, 파일 지시어, 가져오기 지시어 등의 지시어를 포함할 수 있습니다.

    더 보기

    [`Select.with_hint()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")

    [`Select.prefix_with()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") - MySQL이나 Oracle Database 옵티마이저 힌트 같은 일부 데이터베이스별 HINT 구문에도 적합할 수 있는 제네릭 SELECT 접두사 지정

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)with_transformation(*fn: Callable[[[Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")], [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")]*) → [Query](#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")**
    주어진 함수로 변환된 새 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```pycon+sql
    def filter_something(criterion):
        def transform(q):
            return q.filter(criterion)

        return transform

    q = q.with_transformation(filter_something(x == 5))
    ```

    이를 통해 [`Query`](#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 대한 임시 레시피를 만들 수 있습니다.

  ***method* [`sqlalchemy.orm.Query.`](#sqlalchemy.orm.Query)yield_per(*count: int*) → Self**
    한 번에 `count`개의 행만 산출합니다.

    이 메서드의 목적은 매우 큰 결과 집합(10K개 초과의 행)을 가져올 때 결과를 하위 컬렉션으로 나누어 일괄 처리하고 부분적으로 산출하는 것입니다. 이렇게 하면 시간이 많이 걸리고 과도한 메모리 사용으로 이어지는 매우 큰 메모리 영역을 Python 인터프리터가 선언할 필요가 없습니다. 적절한 yield-per 설정(예: 약 1000)을 사용하면, 행을 버퍼링하는 DBAPI(대부분이 그렇습니다)에서도 수십만 개의 행을 가져오는 성능이 두 배가 되는 경우가 많습니다.

    SQLAlchemy 1.4부터 [`Query.yield_per()`](#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 메서드는 ORM 수준에서 `yield_per` 실행 옵션을 사용하는 것과 동등합니다. 이 옵션에 관한 자세한 배경 설명은 [Yield Per로 큰 결과 집합 가져오기](api.md#orm-queryguide-yield-per) 절을 참고하세요.

    더 보기

    [Yield Per로 큰 결과 집합 가져오기](api.md#orm-queryguide-yield-per)

## ORM 전용 쿼리 구성 요소

이 절은 [추가 ORM API 구성 요소](api.md#queryguide-additional)로 이동했습니다.
