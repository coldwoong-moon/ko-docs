<!-- 원문: https://docs.sqlalchemy.org/en/21/core/visitors.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 방문자 및 순회 유틸리티

[`sqlalchemy.sql.visitors`](#module-sqlalchemy.sql.visitors "sqlalchemy.sql.visitors") 모듈은 Core SQL 표현식 구조를 일반적인 방식으로 **순회**하는 목적의 클래스와 함수로 구성됩니다. 이는 프로그램이 SQL 표현식의 각 구성 요소에 대해 동작할 수 있는 시스템을 제공한다는 점에서 Python `ast` 모듈과 비슷합니다. 일반적인 목적으로는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체와 같은 다양한 종류의 요소를 찾는 것과, 특정 FROM 절을 다른 것으로 교체하는 것과 같이 구조의 상태를 변경하는 것이 있습니다.

참고

[`sqlalchemy.sql.visitors`](#module-sqlalchemy.sql.visitors "sqlalchemy.sql.visitors") 모듈은 내부 API이며 완전히 공개되어 있지 않습니다. 변경될 수 있으며, SQLAlchemy 자체의 내부에서 고려되지 않은 사용 패턴에서는 예상대로 동작하지 않을 수도 있습니다.

[`sqlalchemy.sql.visitors`](#module-sqlalchemy.sql.visitors "sqlalchemy.sql.visitors") 모듈은 SQLAlchemy **내부**의 일부이며 보통 호출하는 애플리케이션 코드에서는 사용하지 않습니다. 그러나 캐싱 루틴을 구성하거나 [사용자 정의 SQL 구성 요소와 컴파일 확장](compiler.md#sqlalchemy-ext-compiler-toplevel)을 사용하여 사용자 정의 SQL 표현식을 만들 때와 같은 특정 예외적인 경우에 사용됩니다.

방문자/순회 인터페이스 및 라이브러리 함수입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [anon_map](#sqlalchemy.sql.visitors.anon_map) |  |
| [cloned_traverse](#sqlalchemy.sql.visitors.cloned_traverse)(obj, opts, visitors) | 주어진 표현식 구조를 복제하며, 가변 객체에 대해 방문자가 수정할 수 있게 합니다. |
| [ExternalTraversal](#sqlalchemy.sql.visitors.ExternalTraversal) | [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse") 함수를 사용하여 외부에서 순회할 수 있는 방문자 객체의 기본 클래스입니다. |
| [InternalTraversal](#sqlalchemy.sql.visitors.InternalTraversal) | 내부 순회에 사용되는 방문자 심볼을 정의합니다. |
| [iterate](#sqlalchemy.sql.visitors.iterate)(obj[, opts]) | 주어진 표현식 구조를 순회하며 이터레이터를 반환합니다. |
| [replacement_traverse](#sqlalchemy.sql.visitors.replacement_traverse)(obj, opts, replace) | 주어진 표현식 구조를 복제하며, 주어진 교체 함수로 요소를 교체할 수 있게 합니다. |
| [traverse](#sqlalchemy.sql.visitors.traverse)(obj, opts, visitors) | 기본 이터레이터를 사용하여 주어진 표현식 구조를 순회하고 방문합니다. |
| [traverse_using](#sqlalchemy.sql.visitors.traverse_using)(iterator, obj, visitors) | 주어진 객체 이터레이터를 사용하여 주어진 표현식 구조를 방문합니다. |
| [Visitable](#sqlalchemy.sql.visitors.Visitable) | 방문할 수 있는 객체의 기본 클래스입니다. |

***class* sqlalchemy.sql.visitors.ExternalTraversal**
  *상속 원본*: `sqlalchemy.util.langhelpers.MemoizedSlots`

  [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse") 함수를 사용하여 외부에서 순회할 수 있는 방문자 객체의 기본 클래스입니다.

  보통 [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse") 함수를 직접 사용하는 것이 좋습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [chain](#sqlalchemy.sql.visitors.ExternalTraversal.chain)() | 이 ExternalTraversal에 추가 ExternalTraversal을 ‘연쇄’합니다 |
  | [iterate](#sqlalchemy.sql.visitors.ExternalTraversal.iterate)() | 주어진 표현식 구조를 순회하며 모든 요소의 이터레이터를 반환합니다. |
  | [traverse](#sqlalchemy.sql.visitors.ExternalTraversal.traverse)() | 주어진 표현식 구조를 순회하고 방문합니다. |
  | [visitor_iterator](#sqlalchemy.sql.visitors.ExternalTraversal.visitor_iterator) | 이 방문자와 각 ‘연쇄된’ 방문자를 순회합니다. |

  ***method* [`sqlalchemy.sql.visitors.ExternalTraversal.`](#sqlalchemy.sql.visitors.ExternalTraversal)chain(*visitor: [ExternalTraversal](#sqlalchemy.sql.visitors.ExternalTraversal "sqlalchemy.sql.visitors.ExternalTraversal")*) → _ExtT**
    이 ExternalTraversal에 추가 ExternalTraversal을 ‘연쇄’합니다

    연쇄된 방문자는 이 방문자 다음에 모든 방문 이벤트를 받습니다.

  ***method* [`sqlalchemy.sql.visitors.ExternalTraversal.`](#sqlalchemy.sql.visitors.ExternalTraversal)iterate(*obj: ExternallyTraversible | None*) → Iterator[ExternallyTraversible]**
    주어진 표현식 구조를 순회하며 모든 요소의 이터레이터를 반환합니다.

  ***method* [`sqlalchemy.sql.visitors.ExternalTraversal.`](#sqlalchemy.sql.visitors.ExternalTraversal)traverse(*obj: ExternallyTraversible | None*) → ExternallyTraversible | None**
    주어진 표현식 구조를 순회하고 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.ExternalTraversal.`](#sqlalchemy.sql.visitors.ExternalTraversal)visitor_iterator**
    이 방문자와 각 ‘연쇄된’ 방문자를 순회합니다.

***class* sqlalchemy.sql.visitors.InternalTraversal**
  *상속 원본*: `enum.Enum`

  내부 순회에 사용되는 방문자 심볼을 정의합니다.

  [`InternalTraversal`](#sqlalchemy.sql.visitors.InternalTraversal "sqlalchemy.sql.visitors.InternalTraversal") 클래스는 두 가지 방식으로 사용됩니다. 하나는 클래스의 다양한 방문 메서드를 구현하는 객체의 상위 클래스 역할을 할 수 있다는 것입니다. 다른 하나는 [`InternalTraversal`](#sqlalchemy.sql.visitors.InternalTraversal "sqlalchemy.sql.visitors.InternalTraversal")의 심볼 자체가 `_traverse_internals` 컬렉션 안에서 사용된다는 것입니다. 예를 들어 [`Case`](sqlelement.md#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case") 객체는 `_traverse_internals`를 다음과 같이 정의합니다

  ```python
  class Case(ColumnElement[_T]):
      _traverse_internals = [
          ("value", InternalTraversal.dp_clauseelement),
          ("whens", InternalTraversal.dp_clauseelement_tuples),
          ("else_", InternalTraversal.dp_clauseelement),
      ]
  ```

  위에서 [`Case`](sqlelement.md#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case") 클래스는 자신의 내부 상태를 `value`, `whens`, `else_`라는 어트리뷰트로 나타냅니다. 이들은 각각 어트리뷰트가 참조하는 데이터 구조의 타입을 나타내는 [`InternalTraversal`](#sqlalchemy.sql.visitors.InternalTraversal "sqlalchemy.sql.visitors.InternalTraversal") 메서드에 연결됩니다.

  `_traverse_internals` 구조를 사용하면 `InternalTraversible` 타입의 객체에 다음 메서드가 자동으로 구현됩니다.

  - `HasTraverseInternals.get_children()`
  - `HasTraverseInternals._copy_internals()`
  - `HasCacheKey._gen_cache_key()`

  서브클래스는 특별한 단계가 필요한 경우 이러한 메서드, 특히 `HasTraverseInternals._copy_internals()` 메서드를 직접 구현할 수도 있습니다.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [dp_annotations_key](#sqlalchemy.sql.visitors.InternalTraversal.dp_annotations_key) | _annotations_cache_key 요소를 방문합니다. |
  | [dp_anon_name](#sqlalchemy.sql.visitors.InternalTraversal.dp_anon_name) | “익명화”될 수 있는 문자열 값을 방문합니다. |
  | [dp_boolean](#sqlalchemy.sql.visitors.InternalTraversal.dp_boolean) | 불리언 값을 방문합니다. |
  | [dp_clauseelement](#sqlalchemy.sql.visitors.InternalTraversal.dp_clauseelement) | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체를 방문합니다. |
  | [dp_clauseelement_list](#sqlalchemy.sql.visitors.InternalTraversal.dp_clauseelement_list) | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체의 리스트를 방문합니다. |
  | [dp_clauseelement_tuple](#sqlalchemy.sql.visitors.InternalTraversal.dp_clauseelement_tuple) | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체의 튜플을 방문합니다. |
  | [dp_clauseelement_tuples](#sqlalchemy.sql.visitors.InternalTraversal.dp_clauseelement_tuples) | [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체를 포함하는 튜플의 리스트를 방문합니다. |
  | [dp_dialect_options](#sqlalchemy.sql.visitors.InternalTraversal.dp_dialect_options) | 방언 옵션 구조를 방문합니다. |
  | [dp_dml_multi_values](#sqlalchemy.sql.visitors.InternalTraversal.dp_dml_multi_values) | [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체의 values() 다중 값 딕셔너리 리스트를 방문합니다. |
  | [dp_dml_ordered_values](#sqlalchemy.sql.visitors.InternalTraversal.dp_dml_ordered_values) | [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체의 values() 순서 있는 튜플 리스트를 방문합니다. |
  | [dp_dml_values](#sqlalchemy.sql.visitors.InternalTraversal.dp_dml_values) | [`ValuesBase`](dml.md#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")(예: Insert 또는 Update) 객체의 values() 딕셔너리를 방문합니다. |
  | [dp_fromclause_canonical_column_collection](#sqlalchemy.sql.visitors.InternalTraversal.dp_fromclause_canonical_column_collection) | `columns` 어트리뷰트의 맥락에서 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 방문합니다. |
  | [dp_fromclause_ordered_set](#sqlalchemy.sql.visitors.InternalTraversal.dp_fromclause_ordered_set) | [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 순서 있는 집합을 방문합니다. |
  | [dp_has_cache_key](#sqlalchemy.sql.visitors.InternalTraversal.dp_has_cache_key) | [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체를 방문합니다. |
  | [dp_has_cache_key_list](#sqlalchemy.sql.visitors.InternalTraversal.dp_has_cache_key_list) | [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체의 리스트를 방문합니다. |
  | [dp_has_cache_key_tuples](#sqlalchemy.sql.visitors.InternalTraversal.dp_has_cache_key_tuples) | [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체를 포함하는 튜플의 리스트를 방문합니다. |
  | [dp_ignore](#sqlalchemy.sql.visitors.InternalTraversal.dp_ignore) | 완전히 무시해야 하는 객체를 지정합니다. |
  | [dp_inspectable](#sqlalchemy.sql.visitors.InternalTraversal.dp_inspectable) | 반환값이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체인 검사 가능한 객체를 방문합니다. |
  | [dp_multi](#sqlalchemy.sql.visitors.InternalTraversal.dp_multi) | [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체이거나 해시 가능한 일반 객체일 수 있는 객체를 방문합니다. |
  | [dp_multi_list](#sqlalchemy.sql.visitors.InternalTraversal.dp_multi_list) | [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey")이거나 해시 가능한 일반 객체일 수 있는 요소를 포함하는 튜플을 방문합니다. |
  | [dp_named_ddl_element](#sqlalchemy.sql.visitors.InternalTraversal.dp_named_ddl_element) | 이름이 있는 단순한 DDL 요소를 방문합니다. |
  | [dp_operator](#sqlalchemy.sql.visitors.InternalTraversal.dp_operator) | 연산자를 방문합니다. |
  | [dp_params](#sqlalchemy.sql.visitors.InternalTraversal.dp_params) | ExecutableStatement의 _params 컬렉션을 방문합니다 |
  | [dp_plain_dict](#sqlalchemy.sql.visitors.InternalTraversal.dp_plain_dict) | 문자열 키가 있는 딕셔너리를 방문합니다. |
  | [dp_plain_obj](#sqlalchemy.sql.visitors.InternalTraversal.dp_plain_obj) | 일반 Python 객체를 방문합니다. |
  | [dp_prefix_sequence](#sqlalchemy.sql.visitors.InternalTraversal.dp_prefix_sequence) | [`HasPrefixes`](selectable.md#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes") 또는 [`HasSuffixes`](selectable.md#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes")가 나타내는 시퀀스를 방문합니다. |
  | [dp_propagate_attrs](#sqlalchemy.sql.visitors.InternalTraversal.dp_propagate_attrs) | propagate attrs 딕셔너리를 방문합니다. 이는 현재 관심 있는 특정 요소로 하드코딩되어 있습니다. |
  | [dp_statement_hint_list](#sqlalchemy.sql.visitors.InternalTraversal.dp_statement_hint_list) | [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 `_statement_hints` 컬렉션을 방문합니다. |
  | [dp_string](#sqlalchemy.sql.visitors.InternalTraversal.dp_string) | 일반 문자열 값을 방문합니다. |
  | [dp_string_clauseelement_dict](#sqlalchemy.sql.visitors.InternalTraversal.dp_string_clauseelement_dict) | 문자열 키에서 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체로의 딕셔너리를 방문합니다. |
  | [dp_string_list](#sqlalchemy.sql.visitors.InternalTraversal.dp_string_list) | 문자열 리스트를 방문합니다. |
  | [dp_string_multi_dict](#sqlalchemy.sql.visitors.InternalTraversal.dp_string_multi_dict) | 문자열 키에서, 불변이며 해시 가능한 일반 값 또는 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체일 수 있는 값으로의 딕셔너리를 방문합니다. |
  | [dp_table_hint_list](#sqlalchemy.sql.visitors.InternalTraversal.dp_table_hint_list) | [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 `_hints` 컬렉션을 방문합니다. |
  | [dp_type](#sqlalchemy.sql.visitors.InternalTraversal.dp_type) | [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 방문합니다 |
  | [dp_unknown_structure](#sqlalchemy.sql.visitors.InternalTraversal.dp_unknown_structure) | 알 수 없는 구조를 방문합니다. |

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_annotations_key *= 'AK'***
    _annotations_cache_key 요소를 방문합니다.

    이는 ClauseElement의 역할을 수정하는 추가 정보의 딕셔너리입니다. 객체를 비교하거나 캐시할 때 포함해야 하지만, 이 키를 생성하는 비용은 비교적 큽니다. 방문자는 이 키를 생성하기 전에 먼저 “_annotations” 딕셔너리가 None이 아닌지 확인해야 합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_anon_name *= 'AN'***
    “익명화”될 수 있는 문자열 값을 방문합니다.

    문자열 값은 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_boolean *= 'B'***
    불리언 값을 방문합니다.

    불리언 값은 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_clauseelement *= 'CE'***
    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_clauseelement_list *= 'CL'***
    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체의 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_clauseelement_tuple *= 'CT'***
    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체의 튜플을 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_clauseelement_tuples *= 'CTS'***
    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체를 포함하는 튜플의 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_dialect_options *= 'DO'***
    방언 옵션 구조를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_dml_multi_values *= 'DML_MV'***
    [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체의 values() 다중 값 딕셔너리 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_dml_ordered_values *= 'DML_OV'***
    [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체의 values() 순서 있는 튜플 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_dml_values *= 'DML_V'***
    [`ValuesBase`](dml.md#sqlalchemy.sql.expression.ValuesBase "sqlalchemy.sql.expression.ValuesBase")(예: Insert 또는 Update) 객체의 values() 딕셔너리를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_fromclause_canonical_column_collection *= 'FC'***
    `columns` 어트리뷰트의 맥락에서 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 방문합니다.

    열 컬렉션은 “정식(canonical)”이며, 이는 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체가 원래 정의된 위치라는 의미입니다. 현재 이는 방문되는 객체가 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause") 또는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체뿐임을 의미합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_fromclause_ordered_set *= 'CO'***
    [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 순서 있는 집합을 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_has_cache_key *= 'HC'***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_has_cache_key_list *= 'HL'***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체의 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_has_cache_key_tuples *= 'HT'***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체를 포함하는 튜플의 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_ignore *= 'IG'***
    완전히 무시해야 하는 객체를 지정합니다.

    이는 현재 일부 인수를 캐시 키의 일부로 간주해서는 안 되는 함수 호출 인수 캐싱에 적용됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_inspectable *= 'IS'***
    반환값이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체인 검사 가능한 객체를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_multi *= 'M'***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체이거나 해시 가능한 일반 객체일 수 있는 객체를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_multi_list *= 'MT'***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey")이거나 해시 가능한 일반 객체일 수 있는 요소를 포함하는 튜플을 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_named_ddl_element *= 'DD'***
    이름이 있는 단순한 DDL 요소를 방문합니다.

    이 메서드가 사용하는 현재 객체는 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")입니다.

    객체는 이름에 한해서만 캐시 키 생성에 중요한 것으로 간주되며, 다른 측면은 중요하지 않습니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_operator *= 'O'***
    연산자를 방문합니다.

    연산자는 [`sqlalchemy.sql.operators`](operators.md#module-sqlalchemy.sql.operators "sqlalchemy.sql.operators") 모듈의 함수입니다.

    연산자 값은 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_params *= 'PM'***
    ExecutableStatement의 _params 컬렉션을 방문합니다

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_plain_dict *= 'PD'***
    문자열 키가 있는 딕셔너리를 방문합니다.

    딕셔너리의 키는 문자열이어야 하고, 값은 불변이며 해시 가능해야 합니다. 딕셔너리는 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_plain_obj *= 'PO'***
    일반 Python 객체를 방문합니다.

    값은 정수와 같이 불변이며 해시 가능해야 합니다. 값은 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_prefix_sequence *= 'PS'***
    [`HasPrefixes`](selectable.md#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes") 또는 [`HasSuffixes`](selectable.md#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes")가 나타내는 시퀀스를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_propagate_attrs *= 'PA'***
    propagate attrs 딕셔너리를 방문합니다. 이는 현재 관심 있는 특정 요소로 하드코딩되어 있습니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_statement_hint_list *= 'SH'***
    [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 `_statement_hints` 컬렉션을 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_string *= 'S'***
    일반 문자열 값을 방문합니다.

    예로는 테이블 및 열 이름, 바인딩된 매개변수 키, “UNION”, “UNION ALL”과 같은 특수 키워드가 있습니다.

    문자열 값은 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_string_clauseelement_dict *= 'CD'***
    문자열 키에서 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체로의 딕셔너리를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_string_list *= 'SL'***
    문자열 리스트를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_string_multi_dict *= 'MD'***
    문자열 키에서, 불변이며 해시 가능한 일반 값 또는 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 객체일 수 있는 값으로의 딕셔너리를 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_table_hint_list *= 'TH'***
    [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 `_hints` 컬렉션을 방문합니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_type *= 'T'***
    [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 방문합니다

    타입 객체는 캐시 키 생성에 의미가 있는 것으로 간주됩니다.

  ***attribute* [`sqlalchemy.sql.visitors.InternalTraversal.`](#sqlalchemy.sql.visitors.InternalTraversal)dp_unknown_structure *= 'UK'***
    알 수 없는 구조를 방문합니다.

***class* sqlalchemy.sql.visitors.Visitable**
  방문할 수 있는 객체의 기본 클래스입니다.

  [`Visitable`](#sqlalchemy.sql.visitors.Visitable "sqlalchemy.sql.visitors.Visitable")은 SQL 컴파일러 디스패치 함수를 구현하는 데 사용됩니다. 캐시 키 생성과 같은 다른 형태의 순회는 `HasTraverseInternals` 인터페이스를 사용하여 별도로 구현됩니다.

  버전 2.0에서 변경: [`Visitable`](#sqlalchemy.sql.visitors.Visitable "sqlalchemy.sql.visitors.Visitable") 클래스는 1.4 계열에서 `Traversible`이라는 이름이었으며, 2.0에서 1.4 이전의 이름인 [`Visitable`](#sqlalchemy.sql.visitors.Visitable "sqlalchemy.sql.visitors.Visitable")로 다시 변경되었습니다.

  두 이름 모두 1.4와 2.0 버전에서 계속 임포트할 수 있습니다.

***class* sqlalchemy.sql.visitors.anon_map**
  *상속 원본*: `builtins.dict`

***function* sqlalchemy.sql.visitors.cloned_traverse(*obj: ExternallyTraversible | None*, *opts: Mapping[str, Any]*, *visitors: Mapping[str, Callable[[Any], None]]*) → ExternallyTraversible | None**
  주어진 표현식 구조를 복제하며, 가변 객체에 대해 방문자가 수정할 수 있게 합니다.

  순회 사용법은 [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse")와 같습니다. `visitors` 딕셔너리에 있는 방문자 함수는 순회가 진행되면서 주어진 구조의 내부를 수정할 수도 있습니다.

  [`cloned_traverse()`](#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse") 함수는 `Immutable` 인터페이스의 일부인 객체(주로 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause"), [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause"), [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 포함)를 방문 메서드에 제공하지 **않습니다**. 이 순회는 객체의 제자리 변경만을 허용하기 위한 것이므로 `Immutable` 객체는 건너뜁니다. 객체가 자신의 하위 내부의 복제본을 기반으로 한 다른 객체로 스스로를 교체할 수 있도록 각 객체에서 `Immutable._clone()` 메서드는 여전히 호출됩니다(예: 자신의 서브쿼리를 복제하여 새 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")를 반환하는 [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")).

  버전 2.0에서 변경: [`cloned_traverse()`](#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse") 함수는 `Immutable` 인터페이스의 일부인 객체를 생략합니다.

  순회를 수행하는 데 사용되는 [`ClauseElement.get_children()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.get_children "sqlalchemy.sql.expression.ClauseElement.get_children") 함수에 더해, [`cloned_traverse()`](#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse") 및 [`replacement_traverse()`](#sqlalchemy.sql.visitors.replacement_traverse "sqlalchemy.sql.visitors.replacement_traverse") 함수가 사용하는 핵심 API 기능은 `ClauseElement._copy_internals()` 메서드입니다. [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구조가 복제 및 교체 순회를 올바르게 지원하려면 내부 멤버의 복사본을 만들기 위해 복제 함수를 내부 멤버에 전달할 수 있어야 합니다.

  더 보기

  [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse")

  [`replacement_traverse()`](#sqlalchemy.sql.visitors.replacement_traverse "sqlalchemy.sql.visitors.replacement_traverse")

***function* sqlalchemy.sql.visitors.iterate(*obj: ExternallyTraversible | None*, *opts: Mapping[str, Any] = {}*) → Iterator[ExternallyTraversible]**
  주어진 표현식 구조를 순회하며 이터레이터를 반환합니다.

  순회는 너비 우선으로 구성됩니다.

  [`iterate()`](#sqlalchemy.sql.visitors.iterate "sqlalchemy.sql.visitors.iterate") 함수가 사용하는 핵심 API 기능은 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체의 [`ClauseElement.get_children()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.get_children "sqlalchemy.sql.expression.ClauseElement.get_children") 메서드입니다. 이 메서드는 특정 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체와 연관된 모든 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체를 반환해야 합니다. 예를 들어 [`Case`](sqlelement.md#sqlalchemy.sql.expression.Case "sqlalchemy.sql.expression.Case") 구조는 “whens” 및 “else_” 멤버 변수 안에서 일련의 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 참조합니다.

  **매개변수:**
    - **obj** – 순회할 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구조
    - **opts** – 순회 옵션의 딕셔너리입니다. 최신 사용에서 이 딕셔너리는 보통 비어 있습니다.

***function* sqlalchemy.sql.visitors.replacement_traverse(*obj: ExternallyTraversible | None*, *opts: Mapping[str, Any]*, *replace: _TraverseTransformCallableType[Any]*) → ExternallyTraversible | None**
  주어진 표현식 구조를 복제하며, 주어진 교체 함수로 요소를 교체할 수 있게 합니다.

  이 함수는 [`cloned_traverse()`](#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse") 함수와 매우 비슷하지만, 방문자의 딕셔너리를 전달받는 대신 모든 요소가 주어진 교체 함수에 무조건 전달된다는 점이 다릅니다. 교체 함수는 주어진 객체를 대체할 완전히 새로운 객체를 반환할 수 있습니다. `None`을 반환하면 객체가 그 자리에 유지됩니다.

  [`cloned_traverse()`](#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse")와 [`replacement_traverse()`](#sqlalchemy.sql.visitors.replacement_traverse "sqlalchemy.sql.visitors.replacement_traverse")의 사용상 차이점은, 전자의 경우 이미 복제된 객체가 방문자 함수에 전달되며 방문자 함수가 객체의 내부 상태를 조작할 수 있다는 것입니다. 후자의 경우 방문자 함수는 완전히 다른 객체를 반환하거나 아무것도 하지 않아야 합니다.

  [`replacement_traverse()`](#sqlalchemy.sql.visitors.replacement_traverse "sqlalchemy.sql.visitors.replacement_traverse")의 사용 사례는 ORM 안에서 흔한 사용 사례인, SQL 구조 안의 FROM 절을 다른 것으로 교체하는 것입니다.

***function* sqlalchemy.sql.visitors.traverse(*obj: ExternallyTraversible | None*, *opts: Mapping[str, Any]*, *visitors: Mapping[str, Callable[[Any], None]]*) → ExternallyTraversible | None**
  기본 이터레이터를 사용하여 주어진 표현식 구조를 순회하고 방문합니다.

  > e.g.:
  >
  > ```python
  > from sqlalchemy.sql import visitors
  >
  > stmt = select(some_table).where(some_table.c.foo == "bar")
  >
  >
  > def visit_bindparam(bind_param):
  >     print("found bound value: %s" % bind_param.value)
  >
  >
  > visitors.traverse(stmt, {}, {"bindparam": visit_bindparam})
  > ```

  객체의 순회에는 스택을 사용하여 너비 우선 순회를 수행하는 [`iterate()`](#sqlalchemy.sql.visitors.iterate "sqlalchemy.sql.visitors.iterate") 함수가 사용됩니다.

  **매개변수:**
    - **obj** – 순회할 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구조
    - **opts** – 순회 옵션의 딕셔너리입니다. 최신 사용에서 이 딕셔너리는 보통 비어 있습니다.
    - **visitors** – 방문 함수의 딕셔너리입니다. 딕셔너리에는 특정 종류의 SQL 표현식 객체의 `__visit_name__`에 각각 대응하는 문자열이 키로, 해당 종류의 객체에 대한 방문자 함수를 각각 나타내는 콜러블 함수가 값으로 있어야 합니다.

***function* sqlalchemy.sql.visitors.traverse_using(*iterator: Iterable[ExternallyTraversible]*, *obj: ExternallyTraversible | None*, *visitors: Mapping[str, Callable[[Any], None]]*) → ExternallyTraversible | None**
  주어진 객체 이터레이터를 사용하여 주어진 표현식 구조를 방문합니다.

  [`traverse_using()`](#sqlalchemy.sql.visitors.traverse_using "sqlalchemy.sql.visitors.traverse_using")은 보통 [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse") 함수의 결과로 내부적으로 호출됩니다.

  **매개변수:**
    - **iterator** – [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구조를 산출하는 이터러블 또는 시퀀스입니다. 이터레이터는 [`iterate()`](#sqlalchemy.sql.visitors.iterate "sqlalchemy.sql.visitors.iterate") 함수의 산물로 가정합니다.
    - **obj** – [`iterate()`](#sqlalchemy.sql.visitors.iterate "sqlalchemy.sql.visitors.iterate") 함수의 대상으로 사용된 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")입니다.
    - **visitors** – 방문 함수의 딕셔너리입니다. 이 딕셔너리에 관한 자세한 내용은 [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse")를 참고하세요.

  더 보기

  [`traverse()`](#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse")
