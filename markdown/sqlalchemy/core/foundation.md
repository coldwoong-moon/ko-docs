<!-- 원문: https://docs.sqlalchemy.org/en/21/core/foundation.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQL 표현식 언어의 기초 구성 요소

SQL 표현식 언어 요소를 구성하는 데 사용되는 기본 클래스와 믹스인입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [CacheKey](#sqlalchemy.sql.expression.CacheKey) | SQL 컴파일 캐시에서 SQL 문 구성 요소를 식별하는 데 사용되는 키입니다. |
| [ClauseElement](#sqlalchemy.sql.expression.ClauseElement) | 프로그래밍 방식으로 구성된 SQL 표현식 요소의 기본 클래스입니다. |
| [DialectKWArgConst](#sqlalchemy.sql.base.DialectKWArgConst) | [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")의 방언 인수 기본값을 위한 상수입니다. |
| [DialectKWArgs](#sqlalchemy.sql.base.DialectKWArgs) | 클래스가 기본값과 생성자 유효성 검사가 있는 방언별 인수를 가질 수 있는 기능을 설정합니다. |
| [HasCacheKey](#sqlalchemy.sql.traversals.HasCacheKey) | 캐시 키를 생성할 수 있는 객체를 위한 믹스인입니다. |
| [LambdaElement](#sqlalchemy.sql.expression.LambdaElement) | 상태가 호출되지 않은 람다로 저장되는 SQL 구성 요소입니다. |
| [StatementLambdaElement](#sqlalchemy.sql.expression.StatementLambdaElement) | 조합할 수 있는 SQL 문을 [`LambdaElement`](#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")로 나타냅니다. |

***class* sqlalchemy.sql.expression.CacheKey**
  *상속 원본*: `builtins.tuple`

  SQL 컴파일 캐시에서 SQL 문 구성 요소를 식별하는 데 사용되는 키입니다.

  더 보기

  [SQL 컴파일 캐싱](connections.md#sql-caching)

  | Member Name | 설명 |
  | --- | --- |
  | [bindparams](#sqlalchemy.sql.expression.CacheKey.bindparams) | 필드 번호 1의 별칭입니다 |
  | [key](#sqlalchemy.sql.expression.CacheKey.key) | 필드 번호 0의 별칭입니다 |
  | [params](#sqlalchemy.sql.expression.CacheKey.params) | 필드 번호 2의 별칭입니다 |
  | [to_offline_string](#sqlalchemy.sql.expression.CacheKey.to_offline_string)() | 이 [`CacheKey`](#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")의 “오프라인 문자열” 형태를 생성합니다 |

  ***attribute* [`sqlalchemy.sql.expression.CacheKey.`](#sqlalchemy.sql.expression.CacheKey)bindparams*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]]***
    필드 번호 1의 별칭입니다

  ***attribute* [`sqlalchemy.sql.expression.CacheKey.`](#sqlalchemy.sql.expression.CacheKey)key*: [Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...]***
    필드 번호 0의 별칭입니다

  ***attribute* [`sqlalchemy.sql.expression.CacheKey.`](#sqlalchemy.sql.expression.CacheKey)params*: _CoreSingleExecuteParams | None***
    필드 번호 2의 별칭입니다

  ***method* [`sqlalchemy.sql.expression.CacheKey.`](#sqlalchemy.sql.expression.CacheKey)to_offline_string(*statement_cache: MutableMapping[Any, str]*, *statement: [ClauseElement](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")*, *parameters: _CoreSingleExecuteParams*) → str**
    이 [`CacheKey`](#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")의 “오프라인 문자열” 형태를 생성합니다

    “오프라인 문자열”은 기본적으로 문의 문자열 SQL에 바인딩된 매개변수 값의 repr을 차례로 더한 것입니다. [`CacheKey`](#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 객체가 캐시 키로 동작하기 위해 메모리 내 아이덴티티에 의존하는 반면, “오프라인” 버전은 다른 프로세스에서도 동작하는 캐시에 적합합니다.

    주어진 `statement_cache`는 문 자체의 문자열 형태가 캐시될 딕셔너리와 비슷한 객체입니다. 문을 문자열화하는 데 드는 시간을 줄이려면 이 딕셔너리는 수명이 더 긴 범위에 있어야 합니다.

***class* sqlalchemy.sql.expression.ClauseElement**
  *상속 원본*: `sqlalchemy.sql.annotation.SupportsWrappingAnnotations`, `sqlalchemy.sql.cache_key.MemoizedHasCacheKey`, `sqlalchemy.sql.traversals.HasCopyInternals`, `sqlalchemy.sql.visitors.ExternallyTraversible`, `sqlalchemy.sql.expression.CompilerElement`

  프로그래밍 방식으로 구성된 SQL 표현식 요소의 기본 클래스입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [compare](#sqlalchemy.sql.expression.ClauseElement.compare)() | 이 [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.sql.expression.ClauseElement.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [get_children](#sqlalchemy.sql.expression.ClauseElement.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [inherit_cache](#sqlalchemy.sql.expression.ClauseElement.inherit_cache) | 이 [`HasCacheKey`](#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [params](#sqlalchemy.sql.expression.ClauseElement.params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [self_group](#sqlalchemy.sql.expression.ClauseElement.self_group)() | 이 [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [unique_params](#sqlalchemy.sql.expression.ClauseElement.unique_params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)compare(*other: [ClauseElement](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    이 [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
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

  ***method* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)params(*_ClauseElement__optionaldict: Mapping[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소가 주어진 딕셔너리에서 가져온 값으로 교체된 이 ClauseElement의 사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo':None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo':7}
    ```

  ***method* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)self_group(*against: OperatorType | None = None*) → [ClauseElement](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")**
    이 [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.sql.expression.ClauseElement.self_group "sqlalchemy.sql.expression.ClauseElement.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.sql.expression.ClauseElement.self_group "sqlalchemy.sql.expression.ClauseElement.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.sql.expression.ClauseElement.`](#sqlalchemy.sql.expression.ClauseElement)unique_params(*_ClauseElement__optionaldict: Dict[str, Any] | None = None*, */*, *kwargs: Any*) → Self**
    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

***class* sqlalchemy.sql.base.DialectKWArgs**
  클래스가 기본값과 생성자 유효성 검사가 있는 방언별 인수를 가질 수 있는 기능을 설정합니다.

  [`DialectKWArgs`](#sqlalchemy.sql.base.DialectKWArgs "sqlalchemy.sql.base.DialectKWArgs")는 방언에 있는 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")와 상호작용합니다.

  더 보기

  [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")

  | Member Name | 설명 |
  | --- | --- |
  | [argument_for](#sqlalchemy.sql.base.DialectKWArgs.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [dialect_kwargs](#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.sql.base.DialectKWArgs.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.sql.base.DialectKWArgs.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [kwargs](#sqlalchemy.sql.base.DialectKWArgs.kwargs) | [`DialectKWArgs.dialect_kwargs`](#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***classmethod* [`sqlalchemy.sql.base.DialectKWArgs.`](#sqlalchemy.sql.base.DialectKWArgs)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
    이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다.

    예를 들면 다음과 같습니다:

    ```python
    Index.argument_for("mydialect", "length", None)

    some_index = Index("a", "b", mydialect_length=5)
    ```

    [`DialectKWArgs.argument_for()`](#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드는 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 딕셔너리에 추가 인수를 인수별로 추가하는 방법입니다. 이 딕셔너리는 방언을 대신하여 다양한 스키마 수준 구성 요소가 받는 인수 이름의 목록을 제공합니다.

    새 방언은 보통 이 딕셔너리를 방언 클래스의 데이터 멤버로 한꺼번에 지정해야 합니다. 인수 이름을 임시로 추가하는 사용 사례는 보통, 추가 인수를 소비하는 사용자 정의 컴파일 체계도 함께 사용하는 최종 사용자 코드를 위한 것입니다.

    **매개변수:**
      - **dialect_name** – 방언의 이름입니다. 방언을 찾을 수 있어야 하며, 그렇지 않으면 [`NoSuchModuleError`](exceptions.md#sqlalchemy.exc.NoSuchModuleError "sqlalchemy.exc.NoSuchModuleError")가 발생합니다. 방언에는 키워드 인수 유효성 검사와 기본값 시스템에 참여함을 나타내는 기존 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 컬렉션도 있어야 하며, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 방언에 이 컬렉션이 없으면 이미 이 방언을 대신하여 어떤 키워드 인수든 지정할 수 있습니다. SQLAlchemy에 포함된 모든 방언에는 이 컬렉션이 있지만, 서드파티 방언의 지원은 다를 수 있습니다.
      - **argument_name** – 매개변수의 이름입니다.
      - **default** – 매개변수의 기본값입니다.

  ***attribute* [`sqlalchemy.sql.base.DialectKWArgs.`](#sqlalchemy.sql.base.DialectKWArgs)dialect_kwargs**
    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.sql.base.DialectKWArgs.`](#sqlalchemy.sql.base.DialectKWArgs)dialect_options**
    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    이는 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 레지스트리입니다. 예를 들어 `postgresql_where` 인수는 다음과 같이 찾을 수 있습니다:

    ```python
    arg = my_object.dialect_options["postgresql"]["where"]
    ```

    버전 0.9.2에 추가.

    방언이 [`DialectKWArgConst.REFLECTED_ONLY`](#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")로 선언한 인수는 이 컬렉션에 포함되지 않으며, [`DialectKWArgs.reflect_only_elements`](#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")에서 사용할 수 있습니다.

    더 보기

    [`DialectKWArgs.dialect_kwargs`](#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs") - 평면 딕셔너리 형식

    [`DialectKWArgs.reflect_only_elements`](#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements") - 리플렉션이 보고한 데이터베이스 상태

  ***method* [`sqlalchemy.sql.base.DialectKWArgs.`](#sqlalchemy.sql.base.DialectKWArgs)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.sql.base.DialectKWArgs.`](#sqlalchemy.sql.base.DialectKWArgs)kwargs**
    [`DialectKWArgs.dialect_kwargs`](#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.sql.base.DialectKWArgs.`](#sqlalchemy.sql.base.DialectKWArgs)reflect_only_elements**
    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***class* sqlalchemy.sql.base.DialectKWArgConst**
  *상속 원본*: `enum.Enum`

  [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")의 방언 인수 기본값을 위한 상수입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [REFLECTED_ONLY](#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY) | 방언 인수를 리플렉션이 보고한 데이터베이스 상태로 표시합니다. |

  ***attribute* [`sqlalchemy.sql.base.DialectKWArgConst.`](#sqlalchemy.sql.base.DialectKWArgConst)REFLECTED_ONLY *= 1***
    방언 인수를 리플렉션이 보고한 데이터베이스 상태로 표시합니다.

    [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 또는 [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")와 같이 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")에 참여하는 모든 구성 요소에 적용됩니다. 값은 DDL을 생성하는 데 사용되는 옵션과 별개로 구성 요소의 읽기 전용 [`DialectKWArgs.reflect_only_elements`](#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements") 매핑에 유지됩니다.

    더 보기

    [`DialectKWArgs.reflect_only_elements`](#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")

    버전 2.1에 추가.

***class* sqlalchemy.sql.traversals.HasCacheKey**
  *상속 원본*: `sqlalchemy.sql._cache_key_cy.BaseHasCacheKey`

  캐시 키를 생성할 수 있는 객체를 위한 믹스인입니다.

  이 클래스는 보통 `HasTraverseInternals` 기본 클래스로 시작하는 계층 구조에 있지만 이는 선택 사항입니다. 현재 이 클래스는 `HasTraverseInternals`를 포함하지 않고도 자체적으로 동작할 수 있어야 합니다.

  더 보기

  [`CacheKey`](#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")

  [SQL 컴파일 캐싱](connections.md#sql-caching)

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache) | 이 [`HasCacheKey`](#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |

  ***attribute* [`sqlalchemy.sql.traversals.HasCacheKey.`](#sqlalchemy.sql.traversals.HasCacheKey)inherit_cache*: bool | None* *= None***
    이 [`HasCacheKey`](#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

***class* sqlalchemy.sql.expression.LambdaElement**
  *상속 원본*: [`sqlalchemy.sql.expression.ClauseElement`](#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")

  상태가 호출되지 않은 람다로 저장되는 SQL 구성 요소입니다.

  [`LambdaElement`](#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")는 다음과 같이 람다 표현식을 SQL 구성 요소에 전달할 때마다 투명하게 생성됩니다:

  ```python
  stmt = select(table).where(lambda: table.c.col == parameter)
  ```

  [`LambdaElement`](#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")는 람다 안의 전체 문을 나타내는 [`StatementLambdaElement`](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")의 기반입니다.

  버전 1.4에 추가.

  더 보기

  [람다를 사용하여 문 생성 속도를 크게 높이기](connections.md#engine-lambda-caching)

***class* sqlalchemy.sql.expression.StatementLambdaElement**
  *상속 원본*: `sqlalchemy.sql.roles.AllowsLambdaRole`, [`sqlalchemy.sql.expression.ExecutableStatement`](selectable.md#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement"), [`sqlalchemy.sql.lambdas.LambdaElement`](#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.lambdas.LambdaElement")

  조합할 수 있는 SQL 문을 [`LambdaElement`](#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")로 나타냅니다.

  [`StatementLambdaElement`](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")는 [`lambda_stmt()`](sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt") 함수를 사용하여 구성합니다:

  ```python
  from sqlalchemy import lambda_stmt

  stmt = lambda_stmt(lambda: select(table))
  ```

  구성한 후에는, 기존 문 객체를 단일 매개변수로 받는 후속 람다를 추가하여 문에 추가 기준을 덧붙일 수 있습니다:

  ```python
  stmt += lambda s: s.where(table.c.col == parameter)
  ```

  버전 1.4에 추가.

  더 보기

  [람다를 사용하여 문 생성 속도를 크게 높이기](connections.md#engine-lambda-caching)

  | Member Name | 설명 |
  | --- | --- |
  | [add_criteria](#sqlalchemy.sql.expression.StatementLambdaElement.add_criteria)() | 이 [`StatementLambdaElement`](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")에 새 기준을 추가합니다. |
  | [is_delete](#sqlalchemy.sql.expression.StatementLambdaElement.is_delete) |  |
  | [is_dml](#sqlalchemy.sql.expression.StatementLambdaElement.is_dml) |  |
  | [is_insert](#sqlalchemy.sql.expression.StatementLambdaElement.is_insert) |  |
  | [is_select](#sqlalchemy.sql.expression.StatementLambdaElement.is_select) |  |
  | [is_text](#sqlalchemy.sql.expression.StatementLambdaElement.is_text) |  |
  | [is_update](#sqlalchemy.sql.expression.StatementLambdaElement.is_update) |  |
  | [spoil](#sqlalchemy.sql.expression.StatementLambdaElement.spoil)() | 매번 모든 람다를 무조건 실행하는 새 [`StatementLambdaElement`](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")를 반환합니다. |

  ***method* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)add_criteria(*other: Callable[[Any], Any]*, *enable_tracking: bool = True*, *track_on: Any | None = None*, *track_closure_variables: bool = True*, *track_bound_values: bool = True*) → [StatementLambdaElement](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.lambdas.StatementLambdaElement")**
    이 [`StatementLambdaElement`](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")에 새 기준을 추가합니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> def my_stmt(parameter):
    ...     stmt = lambda_stmt(
    ...         lambda: select(table.c.x, table.c.y),
    ...     )
    ...     stmt = stmt.add_criteria(lambda: table.c.x > parameter)
    ...     return stmt
    ```

    [`StatementLambdaElement.add_criteria()`](#sqlalchemy.sql.expression.StatementLambdaElement.add_criteria "sqlalchemy.sql.expression.StatementLambdaElement.add_criteria") 메서드는 `track_closure_values` 및 `track_on`을 포함한 추가 인수를 더할 수 있다는 점을 제외하면, Python 덧셈 연산자를 사용하여 새 람다를 추가하는 것과 동등합니다:

    ```python
    >>> def my_stmt(self, foo):
    ...     stmt = lambda_stmt(
    ...         lambda: select(func.max(foo.x, foo.y)),
    ...         track_closure_variables=False,
    ...     )
    ...     stmt = stmt.add_criteria(lambda: self.where_criteria, track_on=[self])
    ...     return stmt
    ```

    받는 매개변수에 관한 설명은 [`lambda_stmt()`](sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt")를 참고하세요.

  ***attribute* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)is_delete*: bool***

  ***attribute* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)is_dml*: bool***

  ***attribute* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)is_insert*: bool***

  ***attribute* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)is_select*: bool***

  ***attribute* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)is_text*: bool***

  ***attribute* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)is_update*: bool***

  ***method* [`sqlalchemy.sql.expression.StatementLambdaElement.`](#sqlalchemy.sql.expression.StatementLambdaElement)spoil() → NullLambdaStatement**
    매번 모든 람다를 무조건 실행하는 새 [`StatementLambdaElement`](#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")를 반환합니다.
