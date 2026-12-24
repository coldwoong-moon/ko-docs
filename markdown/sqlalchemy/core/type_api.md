<!-- 원문: https://docs.sqlalchemy.org/en/21/core/type_api.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 기본 타입 API

| 객체 이름 | 설명 |
| --- | --- |
| [Concatenable](#sqlalchemy.types.Concatenable) | 타입이 ‘연결(concatenation)’을 지원함을 표시하는 믹스인이며, 일반적으로 문자열에 사용합니다. |
| [ExternalType](#sqlalchemy.types.ExternalType) | 서드 파티 데이터 타입에 특정한 어트리뷰트와 동작을 정의하는 믹스인입니다. |
| [Indexable](#sqlalchemy.types.Indexable) | 타입이 배열이나 JSON 구조와 같은 인덱싱 연산을 지원함을 표시하는 믹스인입니다. |
| [NullType](#sqlalchemy.types.NullType) | 알 수 없는 타입입니다. |
| [TypeEngine](#sqlalchemy.types.TypeEngine) | 모든 SQL 데이터 타입의 최종 기본 클래스입니다. |
| [Variant](#sqlalchemy.types.Variant) | 사용 중단되었습니다. 이 심볼은 우회 방법 레시피와의 하위 호환성을 위해 존재하지만, 이 실제 타입을 사용해서는 안 됩니다. |

***class* sqlalchemy.types.TypeEngine**
  *상속 원본*: [`sqlalchemy.sql.visitors.Visitable`](visitors.md#sqlalchemy.sql.visitors.Visitable "sqlalchemy.sql.visitors.Visitable"), `typing.Generic`

  모든 SQL 데이터 타입의 최종 기본 클래스입니다.

  [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 일반적인 서브클래스에는 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String"), [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이 포함됩니다.

  SQLAlchemy 타입 시스템의 개요는 [SQL 데이터 타입 객체](types.md#types-toplevel)을 참고하세요.

  더 보기

  [SQL 데이터 타입 객체](types.md#types-toplevel)

  | Member Name | 설명 |
  | --- | --- |
  | [operate](#sqlalchemy.types.TypeEngine.Comparator.operate)() | 인수에 대해 연산합니다. |
  | [reverse_operate](#sqlalchemy.types.TypeEngine.Comparator.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [adapt](#sqlalchemy.types.TypeEngine.adapt)() | 함께 동작할 “impl” 클래스가 주어지면 이 타입의 “조정된” 형태를 생성합니다. |
  | [as_generic](#sqlalchemy.types.TypeEngine.as_generic)() | 휴리스틱 규칙을 사용하여 이 타입에 대응하는 제네릭 타입의 인스턴스를 반환합니다. 이 휴리스틱 규칙으로 충분하지 않으면 메서드를 재정의할 수 있습니다. |
  | [bind_expression](#sqlalchemy.types.TypeEngine.bind_expression)() | 바인드 값(즉 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 인스턴스)이 주어지면 그 자리에 SQL 표현식을 반환합니다. |
  | [bind_processor](#sqlalchemy.types.TypeEngine.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [coerce_compared_value](#sqlalchemy.types.TypeEngine.coerce_compared_value)() | 표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다. |
  | [column_expression](#sqlalchemy.types.TypeEngine.column_expression)() | SELECT 열 표현식이 주어지면 이를 감싸는 SQL 표현식을 반환합니다. |
  | [comparator_factory](#sqlalchemy.types.TypeEngine.comparator_factory) | [`Comparator`](#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.sql.type_api.TypeEngine.Comparator")의 별칭 |
  | [compare_values](#sqlalchemy.types.TypeEngine.compare_values)() | 두 값의 동등성을 비교합니다. |
  | [compile](#sqlalchemy.types.TypeEngine.compile)() | 이 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 문자열로 컴파일된 형태를 생성합니다. |
  | [dialect_impl](#sqlalchemy.types.TypeEngine.dialect_impl)() | 이 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 방언별 구현을 반환합니다. |
  | [evaluates_none](#sqlalchemy.types.TypeEngine.evaluates_none)() | [`should_evaluate_none`](#sqlalchemy.types.TypeEngine.should_evaluate_none "sqlalchemy.types.TypeEngine.should_evaluate_none") 플래그가 True로 설정된 이 타입의 복사본을 반환합니다. |
  | [get_dbapi_type](#sqlalchemy.types.TypeEngine.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |
  | [hashable](#sqlalchemy.types.TypeEngine.hashable) | 플래그입니다. False이면 이 타입의 값이 해시 가능하지 않음을 뜻합니다. |
  | [literal_processor](#sqlalchemy.types.TypeEngine.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.TypeEngine.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.TypeEngine.python_type) | 이 타입의 인스턴스가 반환할 것으로 예상되는 Python 타입 객체를 반환합니다. |
  | [render_bind_cast](#sqlalchemy.types.TypeEngine.render_bind_cast) | [`BindTyping.RENDER_CASTS`](internals.md#sqlalchemy.engine.BindTyping.RENDER_CASTS "sqlalchemy.engine.BindTyping.RENDER_CASTS") 모드를 위한 바인드 캐스트를 렌더링합니다. |
  | [render_literal_cast](#sqlalchemy.types.TypeEngine.render_literal_cast) | 예를 들어 [`TypeEngine.literal_processor()`](#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")를 사용하여 값을 인라인 리터럴로 렌더링할 때 캐스트를 렌더링합니다. |
  | [repr_struct](#sqlalchemy.types.TypeEngine.repr_struct)() | 이 타입을 나타내는 `GenericRepr` 객체를 반환합니다. |
  | [result_processor](#sqlalchemy.types.TypeEngine.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |
  | [should_evaluate_none](#sqlalchemy.types.TypeEngine.should_evaluate_none) | True이면 Python 상수 `None`을 이 타입이 명시적으로 처리하는 것으로 간주합니다. |
  | [sort_key_function](#sqlalchemy.types.TypeEngine.sort_key_function) | sorted에 key로 전달할 수 있는 정렬 함수입니다. |
  | [with_variant](#sqlalchemy.types.TypeEngine.with_variant)() | 주어진 이름의 방언에 적용될 때 주어진 타입을 활용하는 이 타입 객체의 복사본을 생성합니다. |

  ***class* Comparator**
    *상속 원본*: [`sqlalchemy.sql.expression.ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators"), `typing.Generic`

    타입 수준에서 정의되는 사용자 정의 비교 연산의 기본 클래스입니다. [`TypeEngine.comparator_factory`](#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")를 참고하세요.

    ***method* [`sqlalchemy.types.TypeEngine.Comparator.`](#sqlalchemy.types.TypeEngine.Comparator)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
      인수에 대해 연산합니다.

      이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

      서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

      ```python
      class MyComparator(ColumnOperators):
          def operate(self, op, other, **kwargs):
              return op(func.lower(self), func.lower(other), **kwargs)
      ```

      **매개변수:**
        - **op** – 연산자 콜러블입니다.
        - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
        - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

    ***method* [`sqlalchemy.types.TypeEngine.Comparator.`](#sqlalchemy.types.TypeEngine.Comparator)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_CT]**
      인수에 대해 역방향으로 연산합니다.

      사용법은 [`operate()`](#sqlalchemy.types.TypeEngine.Comparator.operate "sqlalchemy.types.TypeEngine.Comparator.operate")와 같습니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)adapt(*cls: Type[[TypeEngine](#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine") | TypeEngineMixin]*, *kw: Any*) → [TypeEngine](#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine")**
    함께 동작할 “impl” 클래스가 주어지면 이 타입의 “조정된” 형태를 생성합니다.

    이 메서드는 제네릭 타입을 특정 방언에 특정한 “구현” 타입과 연관시키기 위해 내부적으로 사용됩니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)as_generic(*allow_nulltype: bool = False*) → [TypeEngine](#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine")**
    휴리스틱 규칙을 사용하여 이 타입에 대응하는 제네릭 타입의 인스턴스를 반환합니다. 이 휴리스틱 규칙으로 충분하지 않으면 메서드를 재정의할 수 있습니다.

    ```python
    >>> from sqlalchemy.dialects.mysql import INTEGER
    >>> INTEGER(display_width=4).as_generic()
    Integer()
    ```

    ```python
    >>> from sqlalchemy.dialects.mysql import NVARCHAR
    >>> NVARCHAR(length=100).as_generic()
    Unicode(length=100)
    ```

    버전 1.4.0b2에 추가.

    더 보기

    [데이터베이스에 독립적인 타입으로 리플렉션하기](reflection.md#metadata-reflection-dbagnostic-types) - 의도된 용도인 `DDLEvents.column_reflect()` 이벤트와 함께 [`TypeEngine.as_generic()`](#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic")을 사용하는 방법을 설명합니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)bind_expression(*bindvalue: [BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[_T]*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T] | None**
    바인드 값(즉 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 인스턴스)이 주어지면 그 자리에 SQL 표현식을 반환합니다.

    이는 일반적으로 문 안의 기존 바인딩된 매개변수를 감싸는 SQL 함수입니다. 애플리케이션 수준 값을 데이터베이스별 형식으로 강제 변환하기 위해 리터럴을 특별한 데이터베이스 함수로 감싸야 하는 특수 데이터 타입에 사용됩니다. 이는 [`TypeEngine.bind_processor()`](#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드의 SQL 대응물입니다.

    이 메서드는 SQL 문자열을 렌더링할 때 문의 **SQL 컴파일** 단계에서 호출됩니다. 특정 값에 대해 호출되는 것이 **아닙니다**.

    이 메서드를 구현할 때는 임의 개수의 바인딩된 매개변수 집합에 대한 executemany() 호출에서 사용될 수 있으므로, 조건부 로직 없이 항상 정확히 같은 구조를 반환해야 한다는 점에 유의하세요.

    참고

    이 메서드는 **방언별 타입 객체**에 대해서만 호출되며, 이는 흔히 **사용 중인 방언에 비공개**이고 공개용 타입 객체와 같은 타입 객체가 아닙니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스를 명시적으로 서브클래싱하지 않는 한, 대체 [`TypeEngine.bind_expression()`](#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 메서드를 제공하기 위해 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스를 서브클래싱하는 것은 실현 가능하지 않습니다.

    [`TypeEngine.bind_expression()`](#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression")의 대체 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.bind_expression()`](custom_types.md#sqlalchemy.types.TypeDecorator.bind_expression "sqlalchemy.types.TypeDecorator.bind_expression")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    더 보기

    [SQL 수준 바인딩/결과 처리 적용하기](custom_types.md#types-sql-value-processing)

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)bind_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _BindProcessorType[_T] | None**
    바인딩 값을 처리하는 변환 함수를 반환합니다.

    바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.bind_processor()`](#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)coerce_compared_value(*op: OperatorType | None*, *value: Any*) → [TypeEngine](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]**
    표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다.

    연산자와 값이 주어지면, 값을 강제 변환해야 하는 타입을 반환할 기회를 타입에 줍니다.

    여기의 기본 동작은 보수적입니다. 오른쪽이 Python 타입을 바탕으로 이미 SQL 타입으로 강제 변환되어 있으면 보통 그대로 둡니다.

    여기서 최종 사용자 기능 확장은 일반적으로 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 통해야 합니다. 이 클래스는 기본적으로 표현식의 다른 쪽을 이 타입으로 강제 변환하여 DBAPI에 필요한 것 이상의 특별한 Python 변환을 양쪽에 적용한다는 점에서 더 관대한 동작을 제공합니다. 또한 이 동작을 최종 사용자가 사용자 정의하기 위한 공개 메서드 [`TypeDecorator.coerce_compared_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value")도 제공합니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)column_expression(*colexpr: [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T]*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T] | None**
    SELECT 열 표현식이 주어지면 이를 감싸는 SQL 표현식을 반환합니다.

    이는 일반적으로 SELECT 문의 열 절에 렌더링되는 열 표현식을 감싸는 SQL 함수입니다. 애플리케이션으로 돌려보내기 전에 값을 강제 변환하기 위해 열을 특별한 데이터베이스 함수로 감싸야 하는 특수 데이터 타입에 사용됩니다. 이는 [`TypeEngine.result_processor()`](#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드의 SQL 대응물입니다.

    참고

    `column_expression()` 메서드는 SELECT 문의 **가장 바깥쪽 열 절**, 즉 반환되는 결과 행에 직접 전달될 열에만 적용됩니다. 서브쿼리 안의 열 절에는 적용되지 **않습니다**. 이는 열에 대한 이중 변환을 필연적으로 방지하며, 클라이언트에 반환할 준비가 되었을 때만 변환을 실행합니다.

    이 메서드는 SQL 문자열을 렌더링할 때 문의 **SQL 컴파일** 단계에서 호출됩니다. 특정 값에 대해 호출되는 것이 **아닙니다**.

    팁

    이 메서드는 **방언별 타입 객체**에 대해서만 호출되며, 이는 흔히 **사용 중인 방언에 비공개**이고 공개용 타입 객체와 같은 타입 객체가 아닙니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스를 명시적으로 서브클래싱하지 않는 한, 대체 [`TypeEngine.column_expression()`](#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 메서드를 제공하기 위해 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스를 서브클래싱하는 것은 실현 가능하지 않습니다.

    [`TypeEngine.column_expression()`](#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression")의 대체 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.column_expression()`](custom_types.md#sqlalchemy.types.TypeDecorator.column_expression "sqlalchemy.types.TypeDecorator.column_expression")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    더 보기

    [SQL 수준 바인딩/결과 처리 적용하기](custom_types.md#types-sql-value-processing)

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)comparator_factory**
    [`Comparator`](#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.sql.type_api.TypeEngine.Comparator")의 별칭

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)compare_values(*x: Any*, *y: Any*) → bool**
    두 값의 동등성을 비교합니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)compile(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*) → str**
    이 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 문자열로 컴파일된 형태를 생성합니다.

    인수 없이 호출하면 “기본” 방언을 사용하여 문자열 결과를 생성합니다.

    **매개변수:**
      **dialect** – [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)dialect_impl(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → [TypeEngine](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[_T]**
    이 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 방언별 구현을 반환합니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)evaluates_none() → Self**
    [`should_evaluate_none`](#sqlalchemy.types.TypeEngine.should_evaluate_none "sqlalchemy.types.TypeEngine.should_evaluate_none") 플래그가 True로 설정된 이 타입의 복사본을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    Table(
        "some_table",
        metadata,
        Column(
            String(50).evaluates_none(),
            nullable=True,
            server_default="no value",
        ),
    )
    ```

    ORM은 열 수준 기본값을 발생시키는 효과가 있는, INSERT 문에서 열을 생략하는 방식 대신, 명시적인 `None` 값이 INSERT 문의 열에 전달됨을 나타내기 위해 이 플래그를 사용합니다. 또한 Python None 값과 연관된 특별한 동작이 있는 타입이 이 값이 반드시 SQL NULL로 변환되는 것은 아님을 나타낼 수 있게 합니다. 대표적인 예는 JSON 값 `'null'`을 영속화하려는 JSON 타입입니다.

    모든 경우에 INSERT 문에서 [`null`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") SQL 구성 요소를 사용하거나 이를 ORM 매핑된 어트리뷰트와 연관시켜, 실제 NULL SQL 값을 항상 모든 열에 영속화할 수 있습니다.

    참고

    “evaluates none” 플래그는 [`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 또는 [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 `None` 값에는 적용되지 **않습니다**. 이러한 경우 `None`은 여전히 “기본값 없음”을 의미합니다.

    더 보기

    [기본값이 있는 열에 NULL 강제하기](../orm/persistence_techniques.md#session-forcing-null) - ORM 문서

    [`JSON.none_as_null`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.params.none_as_null "sqlalchemy.dialects.postgresql.JSON") - 이 플래그와 PostgreSQL JSON의 상호작용.

    [`TypeEngine.should_evaluate_none`](#sqlalchemy.types.TypeEngine.should_evaluate_none "sqlalchemy.types.TypeEngine.should_evaluate_none") - 클래스 수준 플래그

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)get_dbapi_type(*dbapi: DBAPIModule*) → Any | None**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)hashable *= True***
    플래그입니다. False이면 이 타입의 값이 해시 가능하지 않음을 뜻합니다.

    ORM이 결과 목록을 고유하게 만들 때 사용합니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)literal_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _LiteralProcessorType[_T] | None**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 1***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)python_type**
    이 타입의 인스턴스가 반환할 것으로 예상되는 Python 타입 객체를 반환합니다.

    기본적으로, 반환 타입을 강제하거나 모든 일반적인 DBAPI에서 그렇게 하는 것으로 알려진 타입(예: `int`)의 경우 해당 타입을 반환합니다.

    기본적으로 제네릭 `object` 타입이 반환됩니다.

    모든 타입은 SQL의 NULL도 수용하므로, 실제로는 모든 타입에서 `None`을 돌려받을 수도 있다는 점에 유의하세요.

    버전 2.1에서 변경: - The default implementation now returns
    `object` instead of raising `NotImplementedError`.

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)render_bind_cast *= False***
    [`BindTyping.RENDER_CASTS`](internals.md#sqlalchemy.engine.BindTyping.RENDER_CASTS "sqlalchemy.engine.BindTyping.RENDER_CASTS") 모드를 위한 바인드 캐스트를 렌더링합니다.

    True이면 이 타입(보통 방언 수준의 impl 타입)은 이 타입의 바인딩된 매개변수 주위에 캐스트를 렌더링해야 함을 컴파일러에 알립니다.

    버전 2.0에 추가.

    더 보기

    [`BindTyping`](internals.md#sqlalchemy.engine.BindTyping "sqlalchemy.engine.BindTyping")

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)render_literal_cast *= False***
    예를 들어 [`TypeEngine.literal_processor()`](#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")를 사용하여 값을 인라인 리터럴로 렌더링할 때 캐스트를 렌더링합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)repr_struct() → GenericRepr**
    이 타입을 나타내는 `GenericRepr` 객체를 반환합니다.

    이 메서드는 타입의 repr 문자열을 생성하는 데 사용됩니다. 서브클래스는 이를 재정의하여 repr 구조를 사용자 정의할 수 있습니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)result_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *coltype: object*) → _ResultProcessorType[_T] | None**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)should_evaluate_none*: bool* *= False***
    True이면 Python 상수 `None`을 이 타입이 명시적으로 처리하는 것으로 간주합니다.

    ORM은 이 플래그를 사용하여, INSERT 문에서 열을 생략하여 열 수준 기본값을 발동시키는 대신 열에 명시적인 `None` 값을 전달한다는 것을 나타냅니다. JSON 타입처럼 Python None에 대해 특별한 동작을 하는 타입이 None 값을 명시적으로 처리하고 싶음을 나타낼 수도 있습니다.

    기존 타입에 이 플래그를 설정하려면 [`TypeEngine.evaluates_none()`](#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none") 메서드를 사용하세요.

    더 보기

    [`TypeEngine.evaluates_none()`](#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none")

  ***attribute* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)sort_key_function*: Callable[[Any], Any] | None* *= None***
    sorted에 key로 전달할 수 있는 정렬 함수입니다.

    기본값 `None`은 이 타입이 저장하는 값이 스스로 정렬됨을 나타냅니다.

  ***method* [`sqlalchemy.types.TypeEngine.`](#sqlalchemy.types.TypeEngine)with_variant(*type_: _TypeEngineArgument[Any]*, dialect_names: str*) → Self**
    주어진 이름의 방언에 적용될 때 주어진 타입을 활용하는 이 타입 객체의 복사본을 생성합니다.

    e.g.:

    ```python
    from sqlalchemy.types import String
    from sqlalchemy.dialects import mysql

    string_type = String()

    string_type = string_type.with_variant(
        mysql.VARCHAR(collation="foo"), "mysql", "mariadb"
    )
    ```

    변형(variant) 매핑은 이 타입이 특정 방언에 의해 해석될 때 기본 타입을 사용하지 않고 대신 주어진 타입으로 변환됨을 나타냅니다.

    버전 2.0에서 변경: 이제 [`TypeEngine.with_variant()`](#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드는 감싸는 객체를 반환하지 않고 원래 타입의 복사본을 반환하여 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체와 “제자리에서” 동작합니다. `Variant` 클래스는 더 이상 사용되지 않습니다.

    **매개변수:**
      - **type_** – 주어진 이름의 방언을 사용할 때 원래 타입의 변형으로 선택될 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")입니다.
      - ***dialect_names** –

        이 타입을 사용하는 방언의 하나 이상의 기본 이름입니다(예: `'postgresql'`, `'mysql'` 등).

        버전 2.0에서 변경: 하나의 변형에 여러 방언 이름을 지정할 수 있습니다.

    더 보기

    [여러 백엔드에서 “UPPERCASE” 타입과 백엔드별 타입 사용하기](type_basics.md#types-with-variant) - [`TypeEngine.with_variant()`](#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")의 사용을 보여 줍니다.

***class* sqlalchemy.types.Concatenable**
  *상속 원본*: `sqlalchemy.types.TypeEngineMixin`

  타입이 ‘연결(concatenation)’을 지원함을 표시하는 믹스인이며, 일반적으로 문자열에 사용합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [comparator_factory](#sqlalchemy.types.Concatenable.comparator_factory) | [`Comparator`](#sqlalchemy.types.Concatenable.Comparator "sqlalchemy.sql.sqltypes.Concatenable.Comparator")의 별칭 |

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.types.Comparator`

  ***attribute* [`sqlalchemy.types.Concatenable.`](#sqlalchemy.types.Concatenable)comparator_factory**
    [`Comparator`](#sqlalchemy.types.Concatenable.Comparator "sqlalchemy.sql.sqltypes.Concatenable.Comparator")의 별칭

***class* sqlalchemy.types.Indexable**
  *상속 원본*: `sqlalchemy.types.TypeEngineMixin`

  타입이 배열이나 JSON 구조와 같은 인덱싱 연산을 지원함을 표시하는 믹스인입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [comparator_factory](#sqlalchemy.types.Indexable.comparator_factory) | [`Comparator`](#sqlalchemy.types.Indexable.Comparator "sqlalchemy.sql.sqltypes.Indexable.Comparator")의 별칭 |

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.types.Comparator`

  ***attribute* [`sqlalchemy.types.Indexable.`](#sqlalchemy.types.Indexable)comparator_factory**
    [`Comparator`](#sqlalchemy.types.Indexable.Comparator "sqlalchemy.sql.sqltypes.Indexable.Comparator")의 별칭

***class* sqlalchemy.types.NullType**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  알 수 없는 타입입니다.

  [`NullType`](#sqlalchemy.types.NullType "sqlalchemy.types.NullType")은 타입을 결정할 수 없는 경우에 기본 타입으로 사용되며, 다음과 같은 경우가 포함됩니다.

  - 테이블 리플렉션 중에 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가 열의 타입을 인식하지 못하는 경우
  - 알 수 없는 타입의 일반 Python 객체를 사용하여 SQL 표현식을 구성하는 경우(예: `somecolumn == my_special_object`)
  - 새 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 생성되고 주어진 타입이 `None`으로 전달되거나 전혀 전달되지 않은 경우.

  [`NullType`](#sqlalchemy.types.NullType "sqlalchemy.types.NullType")은 SQL 표현식 호출 안에서 문제없이 사용할 수 있으며, 표현식 구성 수준이나 바인드 매개변수/결과 처리 수준에서 아무 동작도 하지 않을 뿐입니다. [`cast()`](sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 연산에서 사용되거나 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 또는 [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소가 호출하는 것과 같은 스키마 생성 연산 안에서 사용되는 경우처럼, 컴파일러가 타입 자체를 렌더링하도록 요청받으면 [`NullType`](#sqlalchemy.types.NullType "sqlalchemy.types.NullType")은 [`CompileError`](exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 일으킵니다.

***class* sqlalchemy.types.ExternalType**
  *상속 원본*: `sqlalchemy.types.TypeEngineMixin`

  서드 파티 데이터 타입에 특정한 어트리뷰트와 동작을 정의하는 믹스인입니다.

  “서드 파티”는 최종 사용자 애플리케이션 코드나 SQLAlchemy의 외부 확장 안에서 SQLAlchemy의 범위 밖에 정의된 데이터 타입을 가리킵니다.

  현재 서브클래스에는 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 및 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")이 포함됩니다.

  버전 1.4.28에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [cache_ok](#sqlalchemy.types.ExternalType.cache_ok) | 이 [`ExternalType`](#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다. |

  ***attribute* [`sqlalchemy.types.ExternalType.`](#sqlalchemy.types.ExternalType)cache_ok*: bool | None* *= None***
    이 [`ExternalType`](#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다.

    기본값 `None`은 경고를 내보낸 다음 이 타입을 포함하는 문의 캐싱을 허용하지 않습니다. 경고 없이 이 타입을 사용하는 문이 전혀 캐시되지 않게 하려면 `False`로 설정하세요. `True`로 설정하면 객체의 클래스와 상태에서 선택된 요소가 캐시 키의 일부로 사용됩니다. 예를 들어 다음과 같은 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하면:

    ```python
    class MyType(TypeDecorator):
        impl = String

        cache_ok = True

        def __init__(self, choices):
            self.choices = tuple(choices)
            self.internal_only = True
    ```

    위 타입의 캐시 키는 다음과 동등합니다:

    ```python
    >>> MyType(["a", "b", "c"])._static_cache_key
    (<class '__main__.MyType'>, ('choices', ('a', 'b', 'c')))
    ```

    캐싱 체계는 타입에서 `__init__()` 메서드의 매개변수 이름에 대응하는 어트리뷰트를 추출합니다. 위에서 “choices” 어트리뷰트는 캐시 키의 일부가 되지만, “internal_only”라는 매개변수가 없으므로 “internal_only”는 캐시 키의 일부가 되지 않습니다.

    캐시할 수 있는 요소의 요구 사항은 해시 가능해야 한다는 것과, 주어진 캐시 값에 대해 이 타입을 사용하는 표현식에 매번 같은 SQL이 렌더링됨을 나타내야 한다는 것입니다.

    딕셔너리, 집합, 리스트처럼 해시할 수 없는 구조를 참조하는 데이터 타입을 수용하기 위해, 인수 이름에 대응하는 이름의 어트리뷰트에 해시 가능한 구조를 할당하여 이런 객체를 “캐시 가능하게” 만들 수 있습니다. 예를 들어 조회 값의 딕셔너리를 받는 데이터 타입은 이를 정렬된 튜플의 시퀀스로 공개할 수 있습니다. 이전에 캐시할 수 없던 타입이 다음과 같다고 합시다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        this is the non-cacheable version, as "self.lookup" is not
        hashable.

        """

        def __init__(self, lookup):
            self.lookup = lookup

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self.lookup" ...
    ```

    여기서 “lookup”은 딕셔너리입니다. 이 타입은 캐시 키를 생성할 수 없습니다:

    ```python
    >>> type_ = LookupType({"a": 10, "b": 20})
    >>> type_._static_cache_key
    <stdin>:1: SAWarning: UserDefinedType LookupType({'a': 10, 'b': 20}) will not
    produce a cache key because the ``cache_ok`` flag is not set to True.
    Set this flag to True if this type object's state is safe to use
    in a cache key, or False to disable this warning.
    symbol('no_cache')
    ```

    그런 캐시 키를 **실제로** 설정하더라도 사용할 수 없습니다. 안에 딕셔너리가 들어 있는 튜플 구조를 얻게 되는데, Python 딕셔너리는 해시할 수 없으므로 이는 SQLAlchemy의 문 캐시 같은 “캐시 딕셔너리”에서 키로 사용할 수 없습니다:

    ```python
    >>> # set cache_ok = True
    >>> type_.cache_ok = True

    >>> # this is the cache key it would generate
    >>> key = type_._static_cache_key
    >>> key
    (<class '__main__.LookupType'>, ('lookup', {'a': 10, 'b': 20}))

    >>> # however this key is not hashable, will fail when used with
    >>> # SQLAlchemy statement cache
    >>> some_cache = {key: "some sql value"}
    Traceback (most recent call last): File "<stdin>", line 1,
    in <module> TypeError: unhashable type: 'dict'
    ```

    “.lookup” 어트리뷰트에 튜플로 이루어진 정렬된 튜플을 할당하여 타입을 캐시 가능하게 만들 수 있습니다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        The dictionary is stored both as itself in a private variable,
        and published in a public variable as a sorted tuple of tuples,
        which is hashable and will also return the same value for any
        two equivalent dictionaries.  Note it assumes the keys and
        values of the dictionary are themselves hashable.

        """

        cache_ok = True

        def __init__(self, lookup):
            self._lookup = lookup

            # assume keys/values of "lookup" are hashable; otherwise
            # they would also need to be converted in some way here
            self.lookup = tuple((key, lookup[key]) for key in sorted(lookup))

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self._lookup" ...
    ```

    위에서 `LookupType({"a": 10, "b": 20})`의 캐시 키는 다음과 같습니다:

    ```python
    >>> LookupType({"a": 10, "b": 20})._static_cache_key
    (<class '__main__.LookupType'>, ('lookup', (('a', 10), ('b', 20))))
    ```

    버전 1.4.14에 추가: - added the `cache_ok` flag to allow
    some configurability of caching for [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") classes.

    버전 1.4.28에 추가: - added the [`ExternalType`](#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType") mixin which
    generalizes the `cache_ok` flag to both the [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")
    and [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") classes.

    더 보기

    [SQL 컴파일 캐싱](connections.md#sql-caching)

***class* sqlalchemy.types.Variant**
  *상속 원본*: [`sqlalchemy.types.TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")

  사용 중단되었습니다. 이 심볼은 우회 방법 레시피와의 하위 호환성을 위해 존재하지만, 이 실제 타입을 사용해서는 안 됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [with_variant](#sqlalchemy.types.Variant.with_variant)() | 주어진 이름의 방언에 적용될 때 주어진 타입을 활용하는 이 타입 객체의 복사본을 생성합니다. |

  ***method* [`sqlalchemy.types.Variant.`](#sqlalchemy.types.Variant)with_variant(*type_: _TypeEngineArgument[Any]*, dialect_names: str*) → Self**
    *상속 원본*: [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 [`TypeEngine.with_variant()`](#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드

    주어진 이름의 방언에 적용될 때 주어진 타입을 활용하는 이 타입 객체의 복사본을 생성합니다.

    e.g.:

    ```python
    from sqlalchemy.types import String
    from sqlalchemy.dialects import mysql

    string_type = String()

    string_type = string_type.with_variant(
        mysql.VARCHAR(collation="foo"), "mysql", "mariadb"
    )
    ```

    변형(variant) 매핑은 이 타입이 특정 방언에 의해 해석될 때 기본 타입을 사용하지 않고 대신 주어진 타입으로 변환됨을 나타냅니다.

    버전 2.0에서 변경: 이제 [`TypeEngine.with_variant()`](#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드는 감싸는 객체를 반환하지 않고 원래 타입의 복사본을 반환하여 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체와 “제자리에서” 동작합니다. `Variant` 클래스는 더 이상 사용되지 않습니다.

    **매개변수:**
      - **type_** – 주어진 이름의 방언을 사용할 때 원래 타입의 변형으로 선택될 [`TypeEngine`](#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")입니다.
      - ***dialect_names** –

        이 타입을 사용하는 방언의 하나 이상의 기본 이름입니다(예: `'postgresql'`, `'mysql'` 등).

        버전 2.0에서 변경: 하나의 변형에 여러 방언 이름을 지정할 수 있습니다.

    더 보기

    [여러 백엔드에서 “UPPERCASE” 타입과 백엔드별 타입 사용하기](type_basics.md#types-with-variant) - [`TypeEngine.with_variant()`](#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")의 사용을 보여 줍니다.
