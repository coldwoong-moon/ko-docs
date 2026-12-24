<!-- 원문: https://mypy.readthedocs.io/en/stable/builtin_types.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 내장 타입

이 장에서는 흔히 사용하는 내장 타입 몇 가지를 소개합니다. 다른 여러 종류의 타입은 나중에 다룹니다.

## 단순 타입

흔히 쓰이는 내장 타입의 예는 다음과 같습니다.

| 타입 | 설명 |
| --- | --- |
| `int` | 정수 |
| `float` | 부동 소수점 숫자 |
| `bool` | 불리언 값(`int`의 서브클래스) |
| `str` | 텍스트, 유니코드 코드 포인트의 시퀀스 |
| `bytes` | 8비트 문자열, 바이트 값의 시퀀스 |
| `object` | 임의의 객체(`object`는 공통 기반 클래스) |

모든 내장 클래스를 타입으로 사용할 수 있습니다.

## Any 타입

어떤 값에 알맞은 타입을 찾을 수 없다면 언제든지 `Any`를 대신 사용할 수 있습니다.

| 타입 | 설명 |
| --- | --- |
| `Any` | 임의의 타입을 가진 동적 타입 값 |

`Any` 타입은 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈에 정의되어 있습니다. 자세한 내용은 [동적 타입 코드](dynamic_typing.md#dynamic-typing)을 참고하세요.

## 제네릭 타입

내장 컬렉션 타입 객체는 인덱싱을 지원합니다.

| 타입 | 설명 |
| --- | --- |
| `list[str]` | `str` 객체의 리스트 |
| `tuple[int, int]` | `int` 객체 두 개의 튜플(`tuple[()]`은 빈 튜플) |
| `tuple[int, ...]` | 임의 개수의 `int` 객체로 이루어진 튜플 |
| `dict[str, int]` | `str` 키에서 `int` 값으로의 딕셔너리 |
| `Iterable[int]` | int를 담은 이터러블 객체 |
| `Sequence[bool]` | 불리언의 시퀀스(읽기 전용) |
| `Mapping[str, int]` | `str` 키에서 `int` 값으로의 매핑(읽기 전용) |
| `type[C]` | `C`의 타입 객체(`C`는 클래스/타입 변수/타입의 유니언) |

`dict` 타입은 *제네릭* 클래스이며, `[...]` 안의 타입 인자로 이를 나타냅니다. 예를 들어 `dict[int, str]`은 정수에서 문자열로의 딕셔너리이고 `dict[Any, Any]`는 동적 타입(임의의) 값과 키로 이루어진 딕셔너리입니다. `list`도 제네릭 클래스입니다.

`Iterable`, `Sequence`, `Mapping`은 Python 프로토콜에 대응하는 제네릭 타입입니다. 예를 들어 `Iterable[str]`이나 `Sequence[str]`이 필요한 곳에는 `str` 객체나 `list[str]` 객체를 사용할 수 있습니다. 이들은 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 대신 [`collections.abc`](../python/library/collections.abc.md#module-collections.abc "(in Python v3.15)")에서 임포트할 수 있습니다.

자세한 내용은 [제네릭 내장 타입 사용하기](runtime_troubles.md#generic-builtins)를 참고하세요.

[`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")에 정의된 다음 레거시 타입도 지원합니다.

| 타입 | 설명 |
| --- | --- |
| `List[str]` | `str` 객체의 리스트 |
| `Tuple[int, int]` | `int` 객체 두 개의 튜플(`Tuple[()]`은 빈 튜플) |
| `Tuple[int, ...]` | 임의 개수의 `int` 객체로 이루어진 튜플 |
| `Dict[str, int]` | `str` 키에서 `int` 값으로의 딕셔너리 |
| `Type[C]` | `C`의 타입 객체(`C`는 클래스/타입 변수/타입의 유니언) |
