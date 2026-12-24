<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/abc.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `abc`: Psycopg 추상 클래스

이 모듈은 정적 타입 검사에 사용할 수 있는 Psycopg 정의를 제공합니다.

더 보기

Psycopg가 이 객체들을 어떻게 사용하는지에 대한 자세한 내용은 [덤퍼와 로더의 수명 주기](../advanced/adapt.md#adapt-life-cycle)을 참고하세요.

**class psycopg.abc.Dumper(*cls*, *context=None*)**
  `cls` 타입의 Python 객체를 PostgreSQL 표현으로 변환합니다.

  이 클래스는 형식적인 [`Protocol`](../../python/library/typing.md#typing.Protocol "(in Python v3.15)")입니다. 이 프로토콜의 부분 구현([`dump()`](#psycopg.abc.Dumper.dump "psycopg.abc.Dumper.dump") 메서드를 제외한 모든 것을 구현)이 [`psycopg.adapt.Dumper`](adapt.md#psycopg.adapt.Dumper "psycopg.adapt.Dumper")로 제공됩니다.

  **매개변수:**
    - **cls** (*type*) – 이 덤퍼가 관리할 타입.
    - **context** ([`AdaptContext`](#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") or None) – 변환이 수행되는 컨텍스트. 지정하지 않으면 변환이 부정확할 수 있습니다. 예를 들어 연결 인코딩이나 서버 날짜 형식을 알 수 없습니다.

  **format: [Format](pq.md#psycopg.pq.Format "psycopg.pq.Format")**
    이 클래스의 [`dump()`](#psycopg.abc.Dumper.dump "psycopg.abc.Dumper.dump") 메서드가 생성하는 형식. [`TEXT`](pq.md#psycopg.pq.Format.TEXT "psycopg.pq.Format.TEXT") 또는 [`BINARY`](pq.md#psycopg.pq.Format.BINARY "psycopg.pq.Format.BINARY")입니다.

    클래스 어트리뷰트입니다.

  **dump(*obj: Any*) → [Buffer](#psycopg.abc.Buffer "psycopg.abc.Buffer") | None**
    `obj` 객체를 PostgreSQL 표현으로 변환합니다.

    **매개변수:**
      **obj** – 변환할 객체.

    dump가 반환하는 형식에는 따옴표나 이스케이프된 값이 들어 있으면 안 됩니다.

    버전 3.2에서 변경: `dump()`는 데이터베이스의 `NULL`을 나타내기 위해 `None`을 반환할 수도 있습니다.

  **quote(*obj: Any*) → [Buffer](#psycopg.abc.Buffer "psycopg.abc.Buffer")**
    `obj` 객체를 이스케이프된 표현으로 변환합니다.

    **매개변수:**
      **obj** – 변환할 객체.

    팁

    이 메서드는 [`Literal`](sql.md#psycopg.sql.Literal "psycopg.sql.Literal")이 클라이언트 측에서 값을 변환할 때 사용합니다.

    이 메서드는 텍스트 덤퍼에서만 의미가 있습니다. 바이너리 덤퍼에서 호출한 결과는 정의되지 않습니다. 자동차에 흠집을 내거나 케이크를 태울 수도 있습니다. 경고하지 않았다고 말하지 마세요.

  **oid: int**
    알고 있다면 서버에 전달할 oid이고, 그렇지 않으면 0입니다(클래스 어트리뷰트).

    OID를 지정하지 않으면 PostgreSQL은 컨텍스트에서 타입을 추론하려고 하지만, 일부 컨텍스트에서는 실패할 수 있고 캐스트가 필요할 수 있습니다(예: 플레이스홀더에 `%s::type` 지정).

    [`psycopg.adapters`](module.md#psycopg.adapters "psycopg.adapters")`.` [`types`](adapt.md#psycopg.adapt.AdaptersMap.types "psycopg.adapt.AdaptersMap.types") 레지스트리를 사용해 내장 타입의 OID를 찾을 수 있고, [`TypeInfo`](types.md#psycopg.types.TypeInfo "psycopg.types.TypeInfo")를 사용해 레지스트리를 사용자 지정 타입으로 확장할 수 있습니다.

  **get_key(*obj: Any*, *format: [PyFormat](adapt.md#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat")*) → type | tuple[DumperKey, ...]**
    `obj`를 나타내도록 덤퍼를 업그레이드할 대체 키를 반환합니다.

    **매개변수:**
      - **obj** – 변환할 객체
      - **format** – 변환할 형식

    보통은 객체의 타입만으로 객체를 데이터베이스에 어떻게 덤프할지 정의하기에 충분합니다. 예를 들어 Python [`date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)")는 간단히 PostgreSQL `date`로 변환할 수 있습니다.

    몇몇 경우에는 타입만으로 충분하지 않습니다. 예를 들면 다음과 같습니다.

    - Python [`datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")은 `tzinfo`를 지정하는지에 따라 `timestamptz`나 `timestamp`로 나타낼 수 있습니다.
    - Python int는 int2, int4, int8, numeric 등 여러 Postgres 타입으로 저장할 수 있습니다. 너무 작은 타입을 사용하면 오버플로가 일어날 수 있습니다. 너무 큰 타입을 사용하면 PostgreSQL이 더 작은 타입으로 캐스팅하지 않으려 할 수 있습니다.
    - Python 리스트는 문자열 배열이나 int 배열(그리고 어떤 크기의 int인지…) 등으로 변환하기 위해 담고 있는 타입에 따라 덤프해야 합니다.

    이런 경우 덤퍼는 `get_key()`를 구현해, 같은 덤퍼를 다시 식별하는 데 사용할 수 있는 새 클래스나 클래스의 시퀀스를 반환할 수 있습니다. 이 메커니즘이 필요하지 않다면 메서드는 생성자에 전달된 것과 같은 `cls` 객체를 반환해야 합니다.

    덤퍼가 [`get_key()`](#psycopg.abc.Dumper.get_key "psycopg.abc.Dumper.get_key")를 구현한다면 [`upgrade()`](#psycopg.abc.Dumper.upgrade "psycopg.abc.Dumper.upgrade")도 구현해야 합니다.

  **upgrade(*obj: Any*, *format: [PyFormat](adapt.md#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat")*) → [Dumper](#psycopg.abc.Dumper "psycopg.abc.Dumper")**
    `obj`를 관리할 새 덤퍼를 반환합니다.

    **매개변수:**
      - **obj** – 변환할 객체
      - **format** – 변환할 형식

    `Transformer.get_dumper()`는 이 Dumper 클래스 자체로 `obj`를 처리할 수 없다는 것을 [`get_key()`](#psycopg.abc.Dumper.get_key "psycopg.abc.Dumper.get_key")를 통해 알게 되면 `upgrade()`를 호출합니다. 이 메서드는 새 [`Dumper`](#psycopg.abc.Dumper "psycopg.abc.Dumper") 인스턴스를 반환해야 하며, 이 인스턴스는 `get_key()`가 같은 결과를 반환하는 모든 객체에 재사용됩니다.

**class psycopg.abc.Loader(*oid*, *context=None*)**
  타입 OID가 `oid`인 PostgreSQL 값을 Python 객체로 변환합니다.

  이 클래스는 형식적인 [`Protocol`](../../python/library/typing.md#typing.Protocol "(in Python v3.15)")입니다. 이 프로토콜의 부분 구현([`load()`](#psycopg.abc.Loader.load "psycopg.abc.Loader.load") 메서드를 제외한 모든 것을 구현)이 [`psycopg.adapt.Loader`](adapt.md#psycopg.adapt.Loader "psycopg.adapt.Loader")로 제공됩니다.

  **매개변수:**
    - **oid** (*int*) – 이 로더가 관리할 타입.
    - **context** ([`AdaptContext`](#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") or None) – 변환이 수행되는 컨텍스트. 지정하지 않으면 변환이 부정확할 수 있습니다. 예를 들어 연결 인코딩이나 서버 날짜 형식을 알 수 없습니다.

  **format: [Format](pq.md#psycopg.pq.Format "psycopg.pq.Format")**
    이 클래스의 [`load()`](#psycopg.abc.Loader.load "psycopg.abc.Loader.load") 메서드가 변환할 수 있는 형식. [`TEXT`](pq.md#psycopg.pq.Format.TEXT "psycopg.pq.Format.TEXT") 또는 [`BINARY`](pq.md#psycopg.pq.Format.BINARY "psycopg.pq.Format.BINARY")입니다.

    클래스 어트리뷰트입니다.

  **load(*data: [Buffer](#psycopg.abc.Buffer "psycopg.abc.Buffer")*) → Any**
    데이터베이스가 반환한 데이터를 Python 객체로 변환합니다.

    **매개변수:**
      **data** – 변환할 데이터.

**class psycopg.abc.AdaptContext(args*, *kwargs*)**
  타입을 어떻게 변환할지 설명하는 컨텍스트.

  `AdaptContext`의 예로는 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection"), [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor"), [`Transformer`](adapt.md#psycopg.adapt.Transformer "psycopg.adapt.Transformer"), [`AdaptersMap`](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")이 있습니다.

  이는 [`Protocol`](../../python/library/typing.md#typing.Protocol "(in Python v3.15)")이므로, `AdaptContext`를 구현하는 객체가 이 클래스를 명시적으로 상속할 필요는 없습니다.

  더 보기

  컨텍스트가 어떻게 연결되는지에 대한 설명은 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 참고하세요.

  **property adapters: [AdaptersMap](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")**
    이 객체가 사용하는 어댑터 설정.

  **property connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection") or [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection") or None**
    사용할 수 있다면, 이 객체가 사용하는 연결.

## 타입 별칭

**type psycopg.abc.Buffer = bytes | bytearray | memoryview**
  덤퍼와 로더가 처리하는 데이터의 타입. 버퍼 프로토콜을 구현하는 객체입니다.

  [`Dumper.dump()`](#psycopg.abc.Dumper.dump "psycopg.abc.Dumper.dump") 메서드는 이 타입 중 무엇이든 반환할 수 있습니다. [`Loader.load()`](#psycopg.abc.Loader.load "psycopg.abc.Loader.load") 메서드는 이 타입을 모두 받아들여야 합니다. `bytes`를 받을 것이라고 가정하지 말고, `decode()` 같은 메서드가 필요하면 `bytes(data)`로 데이터를 변환하세요.

**type psycopg.abc.Query = [QueryNoTemplate](#psycopg.abc.QueryNoTemplate "psycopg.abc.QueryNoTemplate") | Template**
  [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")와 비슷한 메서드에 전달할 수 있는 쿼리의 타입. [SQL 쿼리에 매개변수 전달하기](../basic/params.md#query-parameters)와 [템플릿 문자열 쿼리](../basic/tstrings.md#template-strings)를 참고하세요.

**type psycopg.abc.QueryNoTemplate = [LiteralString](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)") | bytes | [sql.SQL](sql.md#psycopg.sql.SQL "psycopg.sql.SQL") | [sql.Composed](sql.md#psycopg.sql.Composed "psycopg.sql.Composed")**
  템플릿 문자열을 제외한 임의의 [`Query`](#psycopg.abc.Query "psycopg.abc.Query") 타입. 별도의 [`Params`](#psycopg.abc.Params "psycopg.abc.Params")와 함께 사용할 수 있는 쿼리의 타입입니다.

**type psycopg.abc.Params = Sequence[Any] | Mapping[str, Any]**
  쿼리의 매개변수 타입. `%s` 위치 플레이스홀더에는 시퀀스, `%(name)s` 이름 있는 플레이스홀더에는 매핑입니다.
