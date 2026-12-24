<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/adapt.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `adapt`: 타입 변환

`psycopg.adapt` 모듈은 *데이터 변환*, 즉 Python 객체를 PostgreSQL 데이터 타입으로 또 그 반대로 변환하는 일을 설정하는 데 유용한 객체를 제공합니다.

이 객체들은 데이터 변환을 설정해야 할 때, 즉 Psycopg가 타입 사이를 변환하는 기본 방식을 바꾸거나 사용자 지정 데이터 타입과 객체를 변환하려는 경우에 유용합니다. Psycopg를 일반적으로 사용할 때는 필요하지 않습니다.

Psycopg 변환 시스템의 개요는 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 참고하세요.

## 덤퍼와 로더

**class psycopg.adapt.Dumper(*cls*, *context=None*)**
  `cls` 타입의 Python 객체를 PostgreSQL 표현으로 변환합니다.

  이 클래스는 [`Dumper`](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper") 프로토콜을 부분적으로 구현하는 [추상 기본 클래스](https://docs.python.org/glossary.html#term-abstract-base-class)입니다. 서브클래스는 *반드시* 적어도 [`dump()`](#psycopg.adapt.Dumper.dump "psycopg.adapt.Dumper.dump") 메서드를 구현해야 하며, 선택적으로 다른 멤버를 재정의할 수 있습니다.

  **abstractmethod dump(*obj: Any*) → [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer") | None**
    `obj` 객체를 PostgreSQL 표현으로 변환합니다.

    **매개변수:**
      **obj** – 변환할 객체.

    버전 3.2에서 변경: `dump()`는 데이터베이스의 `NULL`을 나타내기 위해 `None`을 반환할 수도 있습니다.

  **format: [Format](pq.md#psycopg.pq.Format "psycopg.pq.Format") = TEXT**
    클래스 어트리뷰트. 클래스의 [`dump()`](#psycopg.adapt.Dumper.dump "psycopg.adapt.Dumper.dump") 메서드가 객체를 바이너리 형식으로 변환한다면 [`BINARY`](pq.md#psycopg.pq.Format.BINARY "psycopg.pq.Format.BINARY")로 설정하세요.

  **quote(*obj: Any*) → [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")**
    기본적으로 [`dump()`](#psycopg.adapt.Dumper.dump "psycopg.adapt.Dumper.dump") 값을 따옴표로 감싸고 정리해, 결과를 SQL 문자열을 만드는 데 사용할 수 있게 반환합니다. 대부분의 타입에서 잘 동작하므로 서브클래스에서 이 메서드를 구현할 필요는 거의 없을 것입니다.

  **get_key(*obj: Any*, *format: [PyFormat](#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat")*) → abc.DumperKey**
    [`Dumper`](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper") 프로토콜의 [`get_key()`](abc.md#psycopg.abc.Dumper.get_key "psycopg.abc.Dumper.get_key") 멤버 구현. 자세한 내용은 그 정의를 살펴보세요.

    이 구현은 생성자에 전달된 `cls`를 반환합니다. 덤프하는 객체의 타입뿐 아니라 *값*에 따라 PostgreSQL 타입을 특수화해야 하는 서브클래스는 이 메서드를 재정의해야 합니다.

  **upgrade(*obj: Any*, *format: [PyFormat](#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat")*) → [Dumper](#psycopg.adapt.Dumper "psycopg.adapt.Dumper")**
    [`Dumper`](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper") 프로토콜의 [`upgrade()`](abc.md#psycopg.abc.Dumper.upgrade "psycopg.abc.Dumper.upgrade") 멤버 구현. 자세한 내용은 그 정의를 살펴보세요.

    이 구현은 `self`를 반환하기만 합니다. 서브클래스가 [`get_key()`](#psycopg.adapt.Dumper.get_key "psycopg.adapt.Dumper.get_key")를 구현한다면 아마 `upgrade()`도 재정의해야 할 것입니다.

**class psycopg.adapt.Loader(*oid*, *context=None*)**
  타입 OID가 `oid`인 PostgreSQL 값을 Python 객체로 변환합니다.

  이 클래스는 [`Loader`](abc.md#psycopg.abc.Loader "psycopg.abc.Loader") 프로토콜을 부분적으로 구현하는 [추상 기본 클래스](https://docs.python.org/glossary.html#term-abstract-base-class)입니다. 서브클래스는 *반드시* 적어도 [`load()`](#psycopg.adapt.Loader.load "psycopg.adapt.Loader.load") 메서드를 구현해야 하며, 선택적으로 다른 멤버를 재정의할 수 있습니다.

  **abstractmethod load(*data: [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → Any**
    PostgreSQL 값을 Python 객체로 변환합니다.

  **format: [Format](pq.md#psycopg.pq.Format "psycopg.pq.Format") = TEXT**
    클래스 어트리뷰트. 클래스의 [`load()`](#psycopg.adapt.Loader.load "psycopg.adapt.Loader.load") 메서드가 바이너리 형식에서 객체를 변환한다면 [`BINARY`](pq.md#psycopg.pq.Format.BINARY "psycopg.pq.Format.BINARY")로 설정하세요.

## 변환에 사용되는 그 밖의 객체

**class psycopg.adapt.PyFormat(values*)**
  쿼리 인수에 원하는 형식을 나타내는 Enum.

  [`AUTO`](#psycopg.adapt.PyFormat.AUTO "psycopg.adapt.PyFormat.AUTO") 값을 사용하면 Psycopg가 특정 매개변수에 가장 좋은 형식을 고를 수 있습니다.

  **AUTO**
    자동으로 선택(`%s` 플레이스홀더).

  **TEXT**
    텍스트 매개변수(`%t` 플레이스홀더).

  **BINARY**
    바이너리 매개변수(`%b` 플레이스홀더).

**class psycopg.adapt.AdaptersMap(**

  *template: [AdaptersMap](#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap") | None = None*,

  *types: [TypesRegistry](types.md#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry") | None = None*,

)
  [`AdaptContext`](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext")에서 Python과 PostgreSQL 사이의 타입을 어떻게 변환할지 정합니다.

  `AdaptersMap`은 Python 타입을 [`Dumper`](#psycopg.adapt.Dumper "psycopg.adapt.Dumper") 클래스에 매핑해 Python 타입이 PostgreSQL로 변환되는 방식을 정의하고, OID를 [`Loader`](#psycopg.adapt.Loader "psycopg.adapt.Loader") 클래스에 매핑해 쿼리 결과가 Python으로 변환되는 방식을 정합니다.

  모든 `AdaptContext` 객체에는 그 컨텍스트에서 타입이 변환되는 방식을 정의하는 `AdaptersMap`이 바탕에 있으며, [`adapters`](abc.md#psycopg.abc.AdaptContext.adapters "psycopg.abc.AdaptContext.adapters") 어트리뷰트로 노출됩니다. 이 맵을 변경하면 다른 컨텍스트를 바꾸지 않고 한 컨텍스트의 변환을 사용자 지정할 수 있습니다.

  컨텍스트를 다른 컨텍스트에서 만들면(예를 들어 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection")에서 [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor")를 만들면) 부모의 `adapters`가 자식의 `adapters`를 위한 템플릿으로 사용됩니다. 따라서 같은 연결에서 만든 모든 커서는 그 연결의 타입 설정을 사용하지만, 서로 다른 연결은 독립적인 매핑을 갖습니다.

  `AdaptersMap`은 일단 만들어지면 독립적입니다. 즉 더 넓은 범위(예: 전역)의 맵이 변경되어도 이미 만들어진 객체는 영향을 받지 않습니다.

  연결의 어댑터는 [`psycopg.adapters`](module.md#psycopg.adapters "psycopg.adapters")로 노출되는 전역 `AdaptersMap` 템플릿을 사용해 초기화됩니다. 이 매핑을 변경하면 이후에 만들어지는 모든 연결의 타입 매핑을 사용자 지정할 수 있습니다.

  이 객체는 비어 있는 상태로 시작할 수도 있고 같은 클래스의 다른 객체에서 복사할 수도 있습니다. 복사는 쓰기 시 복사(copy-on-write) 방식이며, 맵이 갱신되면 사본을 만듭니다. 이렇게 하면 연결이 전역 맵을 확장하거나 커서가 연결의 맵을 확장하는 비용이 적습니다. 사용자 지정할 때만 사본을 만들기 때문입니다.

  더 보기

  컨텍스트가 어떻게 연결되는지에 대한 설명은 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 참고하세요.

  **register_dumper(*cls: type | str | None*, *dumper: type[[Dumper](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper")]*)**
    `cls` 타입의 객체를 변환하는 데 `dumper`를 사용하도록 컨텍스트를 설정합니다.

    같은 타입에 [`format`](#psycopg.adapt.Dumper.format "psycopg.adapt.Dumper.format")이 다른 덤퍼 두 개가 등록되어 있으면, 쿼리가 형식을 지정하지 않을 때(즉 값을 `%s` “[`AUTO`](#psycopg.adapt.PyFormat.AUTO "psycopg.adapt.PyFormat.AUTO")” 플레이스홀더와 함께 사용할 때) 마지막에 등록한 것이 선택됩니다.

    **매개변수:**
      - **cls** – 관리할 타입.
      - **dumper** – `cls`에 등록할 덤퍼.

    `cls`를 문자열로 지정하면 지연 로드되므로, 먼저 임포트하지 않고도 등록할 수 있습니다. 이 경우 객체의 정규화된 전체 이름이어야 합니다(예: `"uuid.UUID"`).

    `cls`가 None이면 [`get_dumper_by_oid()`](#psycopg.adapt.AdaptersMap.get_dumper_by_oid "psycopg.adapt.AdaptersMap.get_dumper_by_oid")로 조회할 때만 덤퍼를 사용합니다. 이는 변환할 Postgres 타입은 알지만 변환될 Python 타입은 모를 때 일어납니다(예: [`set_types()`](copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types")를 사용한 뒤의 COPY).

  **register_loader(*oid: int | str*, *loader: type[[Loader](abc.md#psycopg.abc.Loader "psycopg.abc.Loader")]*)**
    oid가 `oid`인 데이터를 변환하는 데 `loader`를 사용하도록 컨텍스트를 설정합니다.

    **매개변수:**
      - **oid** – 관리할 PostgreSQL OID 또는 타입 이름.
      - **loader** – `oid`에 등록할 로더.

    `oid`를 문자열로 지정하면 타입 이름을 가리키며, [`types`](#psycopg.adapt.AdaptersMap.types "psycopg.adapt.AdaptersMap.types") 레지스트리에서 조회합니다.

  **types: [TypesRegistry](types.md#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry")**
    타입 정보를 조회할 객체(지정한 컨텍스트에서 타입 이름과 oid 사이의 매핑 등).

  **get_dumper(*cls: type*, *format: [PyFormat](#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat")*) → type[[Dumper](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper")]**
    주어진 타입과 형식에 대한 덤퍼 클래스를 반환합니다.

    클래스를 사용할 수 없으면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다.

    **매개변수:**
      - **cls** – 변환할 클래스.
      - **format** – 덤프할 형식. [`AUTO`](#psycopg.adapt.PyFormat.AUTO "psycopg.adapt.PyFormat.AUTO")이면 `cls`에 마지막으로 등록된 덤퍼를 사용합니다.

  **get_dumper_by_oid(*oid: int*, *format: [Format](pq.md#psycopg.pq.Format "psycopg.pq.Format")*) → type[[Dumper](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper")]**
    주어진 oid와 형식에 대한 덤퍼 클래스를 반환합니다.

    클래스를 사용할 수 없으면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다.

    **매개변수:**
      - **oid** – 덤프할 타입의 oid.
      - **format** – 덤프할 형식.

  **get_loader(*oid: int*, *format: [Format](pq.md#psycopg.pq.Format "psycopg.pq.Format")*) → type[[Loader](abc.md#psycopg.abc.Loader "psycopg.abc.Loader")] | None**
    주어진 oid와 형식에 대한 로더 클래스를 반환합니다.

    찾지 못하면 `None`을 반환합니다.

    **매개변수:**
      - **oid** – 로드할 타입의 oid.
      - **format** – 로드할 때의 형식.

**class psycopg.adapt.Transformer(*context=None*)**
  Python과 PostgreSQL 사이를 효율적으로 변환할 수 있는 객체.

  이 객체의 수명 주기는 쿼리 하나이므로, 서버 버전이나 연결 인코딩 같은 어트리뷰트는 바뀌지 않는다고 가정합니다. 이 객체는 자체 상태를 가지므로 같은 타입의 여러 값을 변환하는 일을 최적화할 수 있습니다.

  **매개변수:**
    **context** ([`AdaptContext`](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext")) – 변환기가 동작할 컨텍스트.
