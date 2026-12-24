<!-- 원문: https://docs.aiohttp.org/en/stable/structures.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공통 데이터 구조

*aiohttp*가 내부적으로 사용하는 공통 데이터 구조입니다.

## FrozenList

[`collections.abc.MutableSequence`](../python/library/collections.abc.md#collections.abc.MutableSequence "(in Python v3.15)")를 구현하는 리스트 비슷한 구조입니다.

이 리스트는 [`FrozenList.freeze()`](#aiohttp.FrozenList.freeze "aiohttp.FrozenList.freeze")를 호출하기 전까지 *가변*이며, 호출한 뒤에 리스트를 수정하면 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")가 발생합니다.

**class aiohttp.FrozenList(*items*)**
  *items* 이터러블에서 *동결되지 않은* 새 리스트를 만듭니다.

  이 리스트는 모든 [`collections.abc.MutableSequence`](../python/library/collections.abc.md#collections.abc.MutableSequence "(in Python v3.15)") 메서드와 두 가지 추가 API를 구현합니다.

  **frozen**
    읽기 전용 프로퍼티로, 리스트가 *동결*되었으면(수정이 금지되면) `True`입니다.

  **freeze()**
    리스트를 동결합니다. 다시 *해동*할 방법은 없습니다.

## ChainMapProxy

[`collections.ChainMap`](../python/library/collections.md#collections.ChainMap "(in Python v3.15)")의 *불변* 버전입니다. 내부적으로 프록시는 매핑(딕셔너리)의 리스트이며, 요청한 키가 첫 번째 매핑에 없으면 두 번째 매핑을 찾아보는 식으로 진행합니다.

이 클래스는 [`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)") 인터페이스를 지원합니다.

**class aiohttp.ChainMapProxy(*maps*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#ChainMapProxy)**
  매핑의 리스트(*maps*)에서 새로운 연쇄 매핑 프록시를 만듭니다.

  버전 3.2에 추가.
