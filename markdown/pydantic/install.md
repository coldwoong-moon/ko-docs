<!-- 원문: https://docs.pydantic.dev/2.14/install/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

설치는 다음과 같이 간단합니다:

=== "pip"

    ```bash
    pip install pydantic
    ```

=== "uv"

    ```bash
    uv add pydantic
    ```

Pydantic에는 몇 가지 의존성이 있습니다:

* [`pydantic-core`](https://pypi.org/project/pydantic-core/): Rust로 작성된 Pydantic의 핵심 검증 로직.
* [`typing-extensions`](https://pypi.org/project/typing-extensions/): 표준 라이브러리 [typing](../python/library/typing.md#module-typing) 모듈의 백포트.
* [`annotated-types`](https://pypi.org/project/annotated-types/): [`typing.Annotated`](../python/library/typing.md#typing.Annotated)와 함께 사용하는 재사용 가능한 제약 타입.
* [`typing-inspection`](https://pypi.org/project/typing-inspection/): 런타임 타이핑 인트로스펙션 도구.

Python 3.10+와 `pip`가 설치되어 있다면 준비가 끝난 것입니다.

Pydantic은 [conda](https://www.anaconda.com)의 [conda-forge](https://conda-forge.org) 채널에서도
사용할 수 있습니다:

```bash
conda install pydantic -c conda-forge
```

## 선택적 의존성

Pydantic에는 다음과 같은 선택적 의존성이 있습니다:

* `email`: [email-validator](https://pypi.org/project/email-validator/) 패키지가 제공하는 이메일 검증.
* `timezone`: [tzdata](https://pypi.org/project/tzdata/) 패키지가 제공하는 대체 IANA 시간대 데이터베이스.

Pydantic과 함께 선택적 의존성을 설치하려면 다음과 같이 합니다:

=== "pip"

    ```bash
    # with the `email` extra:
    pip install 'pydantic[email]'
    # or with `email` and `timezone` extras:
    pip install 'pydantic[email,timezone]'
    ```

=== "uv"

    ```bash
    # with the `email` extra:
    uv add 'pydantic[email]'
    # or with `email` and `timezone` extras:
    uv add 'pydantic[email,timezone]'
    ```

물론 `pip install email-validator tzdata`로 요구 사항을 수동으로 설치할 수도 있습니다.

## 저장소에서 설치하기

저장소에서 직접 Pydantic을 설치하려면 다음과 같이 합니다:

=== "pip"

    ```bash
    pip install 'git+https://github.com/pydantic/pydantic@main'
    # or with `email` and `timezone` extras:
    pip install 'git+https://github.com/pydantic/pydantic@main#egg=pydantic[email,timezone]'
    ```

=== "uv"

    ```bash
    uv add 'git+https://github.com/pydantic/pydantic@main'
    # or with `email` and `timezone` extras:
    uv add 'git+https://github.com/pydantic/pydantic@main#egg=pydantic[email,timezone]'
    ```
