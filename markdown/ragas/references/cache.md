<!-- 원문: https://docs.ragas.io/en/stable/references/cache/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 캐시


<a id="ragas.cache"></a>

## `CacheInterface` {#ragas.cache.CacheInterface}

기반 클래스: `ABC`

캐시 구현의 인터페이스를 정의하는 추상 기반 클래스입니다.

이 클래스는 모든 캐시 구현이 따라야 하는 표준 인터페이스를 제공합니다. get, set, 키 확인 같은 기본 캐시 연산을 지원합니다.

### `get` {#ragas.cache.CacheInterface.get}

`abstractmethod`

```python
get(key: str) -> Any
```

키로 캐시에서 값을 가져옵니다.

인수:  
    key: 캐시에서 조회할 키입니다.

반환:  
    키에 연결된 캐시된 값입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L23-L33)의 소스 코드

### `set` {#ragas.cache.CacheInterface.set}

`abstractmethod`

```python
set(key: str, value) -> None
```

주어진 키로 캐시에 값을 저장합니다.

인수:  
    key: 값을 저장할 키입니다.  
    value: 캐시할 값입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L35-L43)의 소스 코드

### `has_key` {#ragas.cache.CacheInterface.has_key}

`abstractmethod`

```python
has_key(key: str) -> bool
```

키가 캐시에 있는지 확인합니다.

인수:  
    key: 확인할 키입니다.

반환:  
    키가 캐시에 있으면 True, 그렇지 않으면 False입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L45-L55)의 소스 코드

## `DiskCacheBackend` {#ragas.cache.DiskCacheBackend}

```python
DiskCacheBackend(cache_dir: str = '.cache')
```

기반 클래스: `CacheInterface`

diskcache 라이브러리를 사용해 디스크에 데이터를 저장하는 캐시 구현입니다.

이 캐시 백엔드는 데이터를 디스크에 영구 저장하므로 프로그램을 다시 실행해도 데이터가 유지됩니다. Ragas의 캐싱 기능에 사용할 수 있도록 CacheInterface를 구현합니다.

인수:  
    cache_dir (str, 선택 사항): 캐시 파일을 저장할 디렉터리입니다. 기본값은 ".cache"입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L80-L88)의 소스 코드

### `get` {#ragas.cache.DiskCacheBackend.get}

```python
get(key: str) -> Any
```

키로 디스크 캐시에서 값을 가져옵니다.

인수:  
    key: 캐시에서 조회할 키입니다.

반환:  
    키에 연결된 캐시된 값입니다. 찾지 못하면 None입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L90-L99)의 소스 코드

### `set` {#ragas.cache.DiskCacheBackend.set}

```python
set(key: str, value) -> None
```

주어진 키로 디스크 캐시에 값을 저장합니다.

인수:  
    key: 값을 저장할 키입니다.  
    value: 캐시할 값입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L101-L108)의 소스 코드

### `has_key` {#ragas.cache.DiskCacheBackend.has_key}

```python
has_key(key: str) -> bool
```

키가 디스크 캐시에 있는지 확인합니다.

인수:  
    key: 확인할 키입니다.

반환:  
    키가 캐시에 있으면 True, 그렇지 않으면 False입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L110-L119)의 소스 코드

## `cacher` {#ragas.cache.cacher}

```python
cacher(cache_backend: Optional[CacheInterface] = None)
```

함수에 캐싱 기능을 추가하는 데코레이터입니다.

이 데코레이터는 동기 함수와 비동기 함수 모두에 적용해 결과를 캐시할 수 있습니다. 캐시 백엔드를 제공하지 않으면 원래 함수를 변경 없이 반환합니다.

인수:  
    cache_backend (Optional[CacheInterface]): 결과를 저장하는 데 사용할 캐시 백엔드입니다. None이면 캐싱이 비활성화됩니다.

반환:  
    Callable: 캐싱 동작을 구현한, 데코레이터가 적용된 함수입니다.

[`ragas/cache.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/cache.py#L198-L249)의 소스 코드

