<!-- 원문: https://uvicorn.dev/concepts/http-protocols/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# HTTP 프로토콜

Uvicorn은 여러 HTTP 프로토콜 구현을 제공하며, [`--http`](../settings.md#implementation) 옵션으로 선택할 수 있습니다:

```bash
uvicorn main:app --http <auto|h11|httptools|zttp>
```

기본적으로 Uvicorn은 `--http auto`를 사용하며, 다음과 같이 자동으로 선택합니다:

1. **zttp** - [zttp](https://zttp.marcelotryle.com/)가 설치되어 있으면 Uvicorn은 이를 사용합니다
2. **httptools** - zttp를 사용할 수 없고 [httptools](https://github.com/MagicStack/httptools)가 설치되어 있으면 Uvicorn은 이를 사용합니다
3. **h11** - 둘 다 사용할 수 없으면 Uvicorn은 [h11](https://github.com/python-hyper/h11)로 폴백합니다

## h11

[h11](https://github.com/python-hyper/h11)은 순수 Python으로 된 HTTP/1.1 구현입니다. Uvicorn의 필수 의존성이므로 항상 사용할 수 있으며, PyPy와 호환되는 유일한 구현입니다.

## httptools

[httptools](https://github.com/MagicStack/httptools)는 Node.js HTTP 파서의 Python 바인딩입니다. `uvicorn[standard]` 선택적 extra의 일부로 설치되며 h11보다 성능이 좋지만 PyPy와 호환되지 않습니다.

## zttp

[zttp](https://zttp.marcelotryle.com/)는 핵심부가 Zig로 작성된 Python용 sans-IO HTTP 파서입니다. Linux, macOS, Windows의 CPython용으로 미리 빌드된 휠을 사용할 수 있습니다.

다음과 같이 설치할 수 있습니다:

=== "pip"
    ```bash
    pip install zttp
    ```
=== "uv"
    ```bash
    uv add zttp
    ```

다음 명령으로 `zttp`와 함께 `uvicorn`을 실행할 수 있습니다:

```bash
uvicorn main:app --http zttp
```

`zttp` 구현은 기본적으로 HTTP/1.1을 제공합니다. 그래서 실험적인 HTTP/2 지원은 명시적으로 선택해야만 활성화됩니다. HTTP/2 협상은 다음과 같이 활성화할 수 있습니다:

```bash
uvicorn main:app --http zttp --http2
```

자세한 내용은 [HTTP/2 문서](http2.md)를 참고하세요.

!!! warning "실험적 기능"
    zttp 지원은 현재 **실험적**이며 **프로덕션 사용에 적합하지 않습니다**. 사용해 보신다면 문제나 의견을 [이슈 트래커](https://github.com/Kludex/uvicorn/issues)에 알려 주세요.
