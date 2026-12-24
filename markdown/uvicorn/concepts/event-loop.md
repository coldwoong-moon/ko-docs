<!-- 원문: https://uvicorn.dev/concepts/event-loop/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 이벤트 루프

Uvicorn은 세 가지 이벤트 루프 구현을 제공하며, [`--loop`](../settings.md#implementation) 옵션으로 선택할 수 있습니다:

```bash
uvicorn main:app --loop <auto|asyncio|uvloop|zuvloop>
```

기본적으로 Uvicorn은 `--loop auto`를 사용하며, 다음과 같이 자동으로 선택합니다:

1. **zuvloop** - [zuvloop](https://zuvloop.marcelotryle.com/)가 설치되어 있으면 Uvicorn은 이를 사용합니다
2. **uvloop** - zuvloop를 사용할 수 없고 [uvloop](https://github.com/MagicStack/uvloop)가 설치되어 있으면 Uvicorn은 이를 사용합니다
3. **asyncio** - 둘 다 사용할 수 없으면 Uvicorn은 Python에 내장된 asyncio 이벤트 루프로 폴백합니다

`uvloop`는 Windows나 PyPy와 호환되지 않으므로 이 플랫폼들에서는 사용할 수 없습니다.

Windows에서 asyncio 구현은 단일 프로세스 모드일 때 표준 [`ProactorEventLoop`][asyncio.ProactorEventLoop]를 사용합니다. `--reload`나 여러 워커로 실행할 때는 대신 [`SelectorEventLoop`][asyncio.SelectorEventLoop]를 사용합니다.

??? info "Windows에서 `ProactorEventLoop`가 여러 프로세스와 함께 실패할 수 있는 이유는 무엇인가요?"
    더 알고 싶다면 [#cpython/122240](https://github.com/python/cpython/issues/122240) 이슈를 읽어 보세요.

!!! warning "psycopg 비동기 모드는 `ProactorEventLoop`에서 동작하지 않습니다"
    Windows에서 psycopg의 비동기 모드는 [`SelectorEventLoop`][asyncio.SelectorEventLoop]가 필요합니다.
    단일 프로세스 모드에서는 [사용자 지정 이벤트 루프](#custom-event-loop) 문법으로 선택하세요:

    ```bash
    uvicorn main:app --loop asyncio:SelectorEventLoop
    ```

## zuvloop

[`zuvloop`](https://zuvloop.marcelotryle.com/)는 libuv로 구동되고 Zig로 작성된 `asyncio` 이벤트 루프입니다. CPython 3.14 이상이 필요합니다.

`zuvloop`는 별도로 설치합니다:

=== "pip"
    ```bash
    pip install zuvloop
    ```
=== "uv"
    ```bash
    uv add zuvloop
    ```

`zuvloop`가 설치되어 있으면 `--loop auto`가 자동으로 선택합니다. 명시적으로 선택할 수도 있습니다:

```bash
uvicorn main:app --loop zuvloop
```

Uvicorn의 `standard` extra에는 `zuvloop`가 포함되어 있지 않습니다.

## 사용자 지정 이벤트 루프

콜론 표기법으로 모듈 경로와 함수 이름을 지정하면 사용자 지정 이벤트 루프 구현을 사용할 수 있습니다:

```bash
uvicorn main:app --loop <module>:<function>
```

함수는 새 이벤트 루프 인스턴스를 만드는 콜러블을 반환해야 합니다.

### rloop

[rloop](https://github.com/gi0baro/rloop)는 [mio](https://github.com/tokio-rs/mio) 크레이트 위에 Rust로 구현된 실험적인 AsyncIO 이벤트 루프입니다. Rust의 시스템 프로그래밍 능력을 통해 높은 성능을 제공하는 것을 목표로 합니다.

다음과 같이 설치할 수 있습니다:

=== "pip"
    ```bash
    pip install rloop
    ```
=== "uv"
    ```bash
    uv add rloop
    ```

다음 명령으로 `rloop`와 함께 `uvicorn`을 실행할 수 있습니다:

```bash
uvicorn main:app --loop rloop:new_event_loop
```

!!! warning "실험적 기능"
    rloop는 현재 **실험적**이며 **프로덕션 사용에 적합하지 않습니다**. **Unix 시스템**에서만 사용할 수 있습니다.

### Winloop

[Winloop](https://github.com/Vizonex/Winloop)는 uvloop와 비슷한 성능을 Windows에 제공하는 대안 라이브러리입니다. uvloop는 libuv에 기반하며 Windows를 지원하지 않으므로, Winloop는 표준 Windows 이벤트 루프 정책보다 성능이 크게 향상된 Windows 호환 구현을 제공합니다.

다음과 같이 설치할 수 있습니다:

=== "pip"
    ```bash
    pip install winloop
    ```
=== "uv"
    ```bash
    uv add winloop
    ```

다음 명령으로 `Winloop`와 함께 `uvicorn`을 실행할 수 있습니다:

```bash
uvicorn main:app --loop winloop:new_event_loop
```

[asyncio.ProactorEventLoop]: https://docs.python.org/3/library/asyncio-eventloop.html#asyncio.ProactorEventLoop

[asyncio.SelectorEventLoop]: https://docs.python.org/3/library/asyncio-eventloop.html#asyncio.SelectorEventLoop
